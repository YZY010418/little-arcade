import {people,acts,chapters,arrival,placeNames,routes,openPlace,locks,initial,has,gain,exhibits,sites,witnesses,anecdotes,puzzles,trial,finale,tail,bonus,afterword,otherSide,nextStep} from './case.mjs';
import {paintPerson,mark,documentArt,sealSample,negative,doors,timeline} from './art.mjs';
const el=id=>document.getElementById(id),panel=el('panel'),canvas=el('actors'),ctx=canvas.getContext('2d');
const slot='amami-case-v1';
let s,loaded,muted=false,saveOK=true;
try{
 loaded=JSON.parse(localStorage.getItem(slot));
 if(loaded?.v!==1||!Array.isArray(loaded.facts)||!sites[loaded.place])loaded=null;
 muted=localStorage.getItem(slot+'-quiet')==='1';
}catch{saveOK=false}
function save(){
 if(!s)return;
 try{localStorage.setItem(slot,JSON.stringify(s))}catch{saveOK=false}
}
if(loaded){
 el('start').textContent=loaded.ending?'重读尾声':'继续调查';
 el('reset').hidden=false;
 el('save-note').textContent=acts[loaded.act][0]+'　'+placeNames[loaded.place]+'　·　'+loaded.facts.length+' 件记录';
}
const got=id=>has(s,id);
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
let audio,noise,bed,tipId,captionId;
function sound(){
 if(muted)return;
 try {
 if(!audio){
   audio=new AudioContext();
   noise=audio.createBuffer(1,2*audio.sampleRate,audio.sampleRate);
   const data=noise.getChannelData(0);
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
   const rain=audio.createBufferSource(),filter=audio.createBiquadFilter();
   rain.buffer=noise;rain.loop=true;filter.type='lowpass';filter.frequency.value=1250;bed=audio.createGain();bed.gain.value=0;
   rain.connect(filter).connect(bed).connect(audio.destination);rain.start();
 }
 audio.resume().catch(()=>{});ambience();
 }catch{muted=true}
}
function ambience(){
 if(audio)bed.gain.setTargetAtTime(muted||document.hidden?0:outdoor()?.052:.014,audio.currentTime,.25);
}
function effect(hz=850,end=280,vol=.065,dur=.055,delay=0){
 if(!audio||muted)return;
 const obj=hz?audio.createOscillator():audio.createBufferSource(),g=audio.createGain(),at=audio.currentTime+delay;
 if(hz){obj.type='sine';obj.frequency.setValueAtTime(hz,at);obj.frequency.exponentialRampToValueAtTime(end,at+dur)}
 else obj.buffer=noise;
 g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(vol,at+Math.min(.03,dur*.16));
 g.gain.exponentialRampToValueAtTime(.0001,at+dur);obj.connect(g).connect(audio.destination);
 obj.start(at);obj.stop(at+dur+.02);
}
function whistle(){
 for(const hz of [321,337,478])effect(hz,hz*.966,.062,2);
 for(let i=0;i<8;i++)effect(0,0,.084,.12,.18*i+.27);
}
function tone(id){
 if(id==='timer'||id==='sync')whistle();
 else if(id==='call'||id==='bell')for(const t of [0,.35])effect(580,577,.15,.8,t);
 else {effect(0,0,.07,.12);effect(1210,740,.03,.12,.06)}
}
function toast(text){
 const node=panel.open?panel.querySelector('.result'):null;
 if(node){node.textContent=text;node.scrollIntoView({block:'nearest'});return}
 clearTimeout(tipId);el('toast').hidden=false;el('toast').textContent=text;tipId=setTimeout(()=>el('toast').hidden=true,2100)
}
function caption(text){
 clearTimeout(captionId);el('caption').textContent=text;
 captionId=setTimeout(()=>el('caption').textContent='',Math.min(6500,1800+text.length*80));
}
const portrait=id=>'<div class="portrait" role="img" aria-label="'+people[id][0]+'" style="background-position:'+((id%3)*50)+'% '+(id>=3?100:0)+'%"></div>';
const label=text=>'<small>'+text+'</small>';
const primary=(text,act)=>button(text,act,'primary');
const buttons=(...items)=>'<div class="actions">'+items.join('')+'</div>';
const resultBox='<div class="result" aria-live="polite"></div>';
const bio=id=>'<div class="bio">'+portrait(id)+'<div><strong>'+people[id][0]+'</strong><p class="note">'+people[id][1]+'</p></div></div>';
let events=new Map(),uid=0,escapeFn=null,nextFn=null;
function button(content,fn,cls='',extra=''){
 const key=String(++uid);events.set(key,fn);
 return '<button data-key="'+key+'" class="'+cls+'" '+extra+'>'+content+'</button>';
}
function close(){
 panel.close();events.clear();escapeFn=null;nextFn=null;focusStage();
}
function focusStage(){window.focus();document.activeElement?.blur()}
function clearInput(){dest=null;held.clear();walking=false}
function display(html,cls,back){
 clearInput();escapeFn=back;nextFn=null;
 el('toast').hidden=true;
 el('caption').textContent='';
 panel.className=cls;panel.innerHTML=html;
 if(!panel.open)panel.showModal();
 panel.scrollTop=0;panel.tabIndex=-1;panel.focus({preventScroll:true});
 const ids=new Set([...panel.querySelectorAll('[data-key]')].map(b=>b.dataset.key));
 for(const key of events.keys())if(!ids.has(key))events.delete(key)
}
function sheet(title,sub,body,back=close,cls=''){
 display('<div class="cap"><div>'+label(sub)+'<h2 id="heading">'+title+'</h2></div>'+button('×',back,'close','aria-label="关闭"')+'</div><div class="body">'+body+'</div>',cls,back);
}
function story(raw,done=close,heading='白石澪 · 手记',remember=false,back=close){
 const pages=raw.split('|');
 let n=remember?Math.min(s.page,pages.length-1):0;
 function showPage(){
  if(remember){s.page=n;save()}
  let line=pages[n],id=null;
  if(line[0]==='~'){if(line.includes('汽笛'))whistle();else tone('call');line=line.slice(1)}
  if(/^\d>/.test(line)){id=Number(line[0]);line=line.slice(2)}
  const advance=()=>{if(n+1<pages.length){n++;showPage()}else done()};
  const body='<div class="page">'+(id!==null?portrait(id):'')+'<div class="words"><div class="by"><b id="heading">'+(id!==null?people[id][0]:heading)+'</b>'+label(id!==null?people[id][1]:'雨 見')+'</div><div class="prose">'+line+'</div></div></div>';
  display(body+'<div class="pagefoot">'+(n?button('‹ 上一页',()=>{n--;showPage()}):'')+label((n+1)+' / '+pages.length)+(!remember?button('收起',back):'')+button(n+1<pages.length?'继续':'读完',advance,'advance')+'</div>','novel',remember?null:back);
  nextFn=advance;
 }
 showPage()
}
function record(id){
 if(!gain(s,id))return false;
 save();render();tone(id);
 if(exhibits[id])toast('手记新增　'+exhibits[id][0]);
 return true
}
function logEvent(name,body) {
 if(!s.notes.some(n=>n[0]===name))s.notes.push([name,body]);
 save()
}
function readText(title,body,after=close,back=close){
 logEvent(title,body);
 story(body,after,title,false,back);
}
function collect(id,body,after=close) {
 const e=exhibits[id];
 const added=record(id);
 if(body||e[4])readText(e[0],body||e[4],after,after);
 else if(!added)inspect(id);
 else after()
}
function inspect(id,back=close){
 const [name,source,text,type]=exhibits[id];
 const memo=s.notes.find(n=>n[0]===name);
 sheet(name,source,documentArt(id,name,type)+'<p>'+text+'</p>'+buttons(memo?button('重读原文',()=>story(memo[1],()=>inspect(id,back),name,false,()=>inspect(id,back))):'',primary('收好',back)),back);
}
function mainStory(){
 story(chapters[s.story],()=>{
  s.story=null;s.page=0;save();close();render();caption(s.act===0?'点金色菱形走近调查，点地面或用方向键移动。':arrival(s.place,s.act));
 },acts[s.act][1],true)
}
function enter(act){
 s.act=act;s.story=act;s.page=0;
 if(act===3)s.place=7;
 if(act===4){gain(s,'order');s.place=0;s.x=27;s.y=90}
 save();render();mainStory()
}
function start(fresh=false){
 if(panel.open)close();
 s=fresh||!loaded?initial():loaded;
 sound();el('title').hidden=true;el('world').hidden=false;save();render();
 if(s.ending)return ending();
 if(s.story!==null)return mainStory();
 caption(arrival(s.place,s.act));
}
function restart(){
 sheet('从头调查？','重新开始','<p>这会替换这台设备上《雨见站的末班车》的进度。其他游戏不受影响。</p>'+buttons(button('取消',close),primary('确认重新开始',()=>start(true))));
}
function outdoor(){return !s||[0,3].includes(s.place)}
const pos=i=>'background-position:'+(i%2?100:0)+'% '+(i%4>=2?100:0)+'%';
const ground=i=>'scene '+(i<4?'town':'inside');
let dest=null,walking=false,face=1,near='',held=new Set(),lastFrame=0,lastRain=0,nextFoot=0;
function travel(i){
 if(!openPlace(s,i)){toast(locks[i]);return}
 close();clearInput();s.place=i;s.x=47;s.y=90;face=1;markVisit();render();caption(arrival(i,s.act));save()
}
function markVisit(){if(!s.found.includes(s.place))s.found.push(s.place)}
function adjacent(dir){
 const list=routes[s.place].filter(i=>openPlace(s,i));
 return dir<0?list[0]:list.at(-1)
}
function spotDone(id){
 if(id==='file'&&s.act===3)return got('file');
 const changes={phone:s.act===2?'call':s.act===4?'live':null,machine:s.act===3?'auto':s.act===4?'relay':null,timer:s.act===4?'sync':'timer',locker:s.act>=3?'punch':'script',film:'reflection',box:'original',ambush:s.act===4?'bait':'ambush',door:s.act===4?'slide':'seal'};
 if(changes[id])return got(changes[id]);
 if(isActor(id))return s.talk.includes(+id[1]);
 return got(id)||s.seen.includes(id+'-'+s.act)
}
function prerequisite(){
 if(s.act===0&&!got('ticket'))return '还没检查站台上的长椅。律一定在那里留了什么。';
 if(s.act===1&&!got('book'))return '先去汐见屋核对住客簿。那两个人昨晚都住在哪间房？';
 if(s.act===1&&!got('rehearsal'))return '还有一段录音需要核对。请女将开二〇三的门，看看录音机。';
 if(s.act===2&&!got('call'))return '汐见屋的黑电话还在响，先去听听。';
 return ''
}
function ready(){
 if(prerequisite())return false;
 return s.act<4?puzzles[s.act][0].every(got)&&!(s.act===2&&got('located')):s.act===4&&trial.every(q=>got(q[2]))
}
function render(){
 const i=s.place;
 markVisit();
 for(const name of ['stage','ambient']){
  const node=el(name);node.className=ground(i);node.style.cssText=pos(i)
 }
 el('location').textContent=placeNames[i];
 el('chapter').textContent=acts[s.act][0]+'  /  '+acts[s.act][2];
 el('goal').textContent=s.act===2&&got('located')?'赶往旧隧道，找到泵房。':acts[s.act][3];
 el('board').classList.toggle('ready',ready());
 el('book').title=s.facts.length+' 件记录';
 el('prev').textContent='‹ '+placeNames[adjacent(-1)];
 el('next').textContent=placeNames[adjacent(1)]+' ›';
 if(adjacent(1)===adjacent(-1))el('next').textContent='地图 ›';
 el('spots').innerHTML=sites[i].map(([id,x,y,title])=>'<button aria-label="'+title+'" data-spot="'+id+'" class="pin '+(id[0]==='p'&&id.length===2?'witness ':'')+(spotDone(id)?'read':'')+'" style="left:'+x+'%;top:'+(id[0]==='p'&&id.length===2?y-15:y)+'%"><i></i><span>'+title+'</span></button>').join('');
 near=null;updateNear();ambience()
}
const isActor=id=>/^p\d$/.test(id);
function stand([id,x,y]){
 return {x:isActor(id)?x+(s.x>x?10:-10):Math.min(94,Math.max(6,x)),y:isActor(id)?y+3:Math.max(77,Math.min(91,y+22))};
}
function updateNear(){
 let best=Infinity,spot;
 for(const item of sites[s.place]){
  const p=stand(item),d=Math.hypot((p.x-s.x)*1.55,p.y-s.y);
  if(d<best){best=d;spot=item}
 }
 const id=spot[0];
 if(near!==id||el('spots').dataset.isClose!==String(best<14)){
  el('spots').dataset.isClose=String(best<14);near=id;
  for(const node of el('spots').children)node.classList.toggle('near',node.dataset.spot===id&&best<14);
  el('action').textContent=(isActor(id)?'交谈 · ':'调查 · ')+spot[3];
 }
}
function approach(id){
 const spot=sites[s.place].find(it=>it[0]===id);
 dest={...stand(spot),id};
 el('caption').textContent=''
}
el('stage').addEventListener('click',e=>{
 if(panel.open)return;
 const b=e.target.closest('[data-spot]');
 if(b)return approach(b.dataset.spot);
 const r=el('stage').getBoundingClientRect();
 dest={x:(e.clientX-r.x)/r.width*100,y:(e.clientY-r.y)/r.height*100};
 dest.x=Math.max(4,Math.min(96,dest.x));dest.y=Math.max(74,Math.min(96,dest.y));
 el('caption').textContent=''
});
function walk(dt,t){
 let dx=Number(held.has('right'))-Number(held.has('left')),dy=Number(held.has('down'))-Number(held.has('up'));
 if(dx||dy){dest=null;dy*=1.55}
 if(dest){
  dx=dest.x-s.x;dy=dest.y-s.y;
  if(Math.hypot(dx,dy/1.6)<Math.max(dt*44,.08)){
   const {id,x,y}=dest;dest=null;s.x=x;s.y=y;walking=false;save();updateNear();
   if(id)interact(id);
   return
  }
 }
 walking=!!(dx||dy);
 if(!walking)return;
 if(dx)face=dx>0?1:-1;
 const amount=44*dt/Math.hypot(dx,dy/1.6);
 s.x=Math.max(4,Math.min(96,s.x+dx*amount));s.y=Math.max(74,Math.min(96,s.y+dy*amount));
 updateNear();
 if(t>nextFoot){nextFoot=t+265;effect(110,55,.048,.11);effect(0,0,.024,.065)}
}
const rain=el('rain'),rc=rain.getContext('2d');
function size(){rain.width=innerWidth;rain.height=innerHeight}
window.addEventListener('resize',size);size();
function frame(t){
 const dt=Math.min(.05,(t-lastFrame)/1000);
 if(t-lastFrame>24){
 lastFrame=t;
 if(s){
  if(!panel.open)walk(dt,t);
  ctx.clearRect(0,0,960,600);
  const actors=sites[s.place].filter(([id])=>isActor(id)).map(([id,x,y])=>[+id[1],x,y]);
  actors.push([0,s.x,s.y]);
  for(const [id,x,y] of actors.sort((a,b)=>a[2]-b[2])){
    paintPerson(ctx,id,x*9.6,y*6,3.15+(y-77)*.036,id?(x>s.x?-1:1):face,!id&&walking,t,outdoor());
  }
  if(dest&&!dest.id){ctx.beginPath();ctx.ellipse(dest.x*9.6,dest.y*6,12,4,0,0,7);ctx.strokeStyle='#ffdaa6';ctx.stroke()}
 }
 if(t-lastRain>34){
 lastRain=t;rc.clearRect(0,0,rain.width,rain.height);
 if(outdoor()&&!reduced&&!s?.ending){
  const w=rain.width,h=rain.height;
  rc.save();
  if(s){const b=el('view').getBoundingClientRect();rc.beginPath();rc.rect(b.left,b.top,b.width,b.height);rc.clip()}
  rc.strokeStyle='#cfeafa49';rc.beginPath();
  for(let i=0;i<w*.2;i++){
   const y=(i*197+t*(.31+(i%11)*.017))%(h+60)-30,x=(i*771-y*.13+w)%w;
   rc.moveTo(x,y);rc.lineTo(x-2,y+8+i%14)
  }
  rc.stroke();rc.restore()
 }
 }
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame);
function mapPage(){
 const places=placeNames.map((name,i)=>{
  const open=openPlace(s,i);
  return button('<div class="thumb '+ground(i)+'" style="'+pos(i)+'"></div><span><b>'+name+'</b>'+label(i===s.place?'当前地点':open?(s.found.includes(i)?'去过':'可前往'):locks[i])+'</span>',()=>travel(i),'choice '+(i===s.place?'selected':''),open?'':'disabled');
 }).join('');
 sheet('雨见町','沿海一线　/　点击地点前往','<p class="note">可直接前往已开放的地点。走访过的地方也会随案情发生变化。</p><div class="grid">'+places+'</div>',close,'wide');
}
function options(){
 sheet('夜行须知','调查选项','<p>点地面行走，点发光的菱形或人物，澪会走近调查。也可用方向键或 WASD 移动，按 E 调查附近，M 打开地图，J 看手记。空格或回车翻页。</p><p>先听口供，再从谈话中出示物证。推理需要选出相互印证的材料。没有倒计时，误判也可以重来。</p><p class="note">'+(saveOK?'本机自动保存。':'浏览器不允许写入存档，请勿关闭此页。')+'</p>'+buttons(button(muted?'开启环境音':'关闭环境音',()=>{muted=!muted;try{localStorage.setItem(slot+'-quiet',muted?'1':'0')}catch{}if(!muted)sound();ambience();options()}),button('从头调查',restart),primary('继续',close)));
}
function help(){
 const hints=[
  '同一时刻，眼睛、耳朵和铁路的记录能互相印证吗？',
  '先分清谁会剪录音，谁真的设了定时。汐见屋、照相馆、信号室各留了一截故事。',
  '来电没有人声。找一份线路记录和一份声音记录，再看看哪些地点同时符合。',
  '分别查清封条、值班记录与旧案。先提出最强的假说，别急着认定。',
  '把门与录音各自还原。时间一变，所有人的不在场证明都得重新检查。'
 ];
 sheet('理一理思路',acts[s.act][1],'<h3>'+acts[s.act][3]+'</h3><p>'+hints[s.act]+'</p><div id="tip" class="result" hidden></div>'+buttons(button('给我一条具体提示',()=>{el('tip').hidden=false;el('tip').textContent=nextStep(s)}),primary('继续调查',close)));
}
function docs(pick,selected=[],ids=s.facts.slice().reverse()){
 return '<div class="docs">'+ids.map(id=>{
  const [name,where,,type]=exhibits[id];
  return button('<span class="docIcon">'+mark(type)+'</span><span><b>'+name+'</b>'+label(where)+'</span>',()=>pick(id),'choice '+(selected.includes(id)?'selected':''),'data-fact="'+id+'"');
 }).join('')+'</div>'
}
function journal(tab=0){
 const tabs='<div class="tabs">'+['证物 '+s.facts.length,'人物','时间线','重读'].map((n,i)=>button(n,()=>journal(i),i===tab?'active':'')).join('')+'</div>';
 let content;
 if(tab===0)content=s.facts.length?docs(id=>inspect(id,()=>journal())):'<p>只有一张画了胡子的一万元钞票。去站台的长椅找找吧。</p>';
 if(tab===1)content=people.map(([name,role,profile],i)=>button(portrait(i)+'<span><b>'+name+'</b>'+label(role)+'</span>',()=>sheet(name,role,bio(i)+'<p style="margin-top:1em">'+profile+'</p>'+buttons(button('返回人物',()=>journal(1))),()=>journal(1)),'choice')).join('');
 if(tab===2){
  const timelineData=[
   ['20:40','stop','末班车驶离雨见。'],['20:48','timer','在信号室设定了预约。'],['20:55','photo','律接到纸条后离开。'],['20:59','punch','木户领用二号钳。'],
   ['21:04','ambush',got('sync')?'律报时，随即暂停。':'律报时。紧接着是闷响，间隔尚待确认。'],
   ['21:05','alibi','凛与桐生在汐见屋合影。'],['21:06','order','站长封闭西、中两室。'],
   ['21:11','punch','二号钳归还。'],['21:12','relay','木户开始人工值班，连续到 21:20。'],['21:12','women','凛和美津报案，通话至 21:20。'],
   ['21:14','sync','律在旧隧道遇袭。'],['21:16','sync','钢门落销。'],['21:17',null,'汽笛与哥哥的声音。']
  ];
  content=timelineData.filter(([,id])=>!id||got(id)).map(([t,,line])=>'<p>'+label(t)+'　'+line+'</p>').join('');
 }
 if(tab===3){
  const all=chapters.slice(0,s.act+1).map((text,i)=>[acts[i][1],text]).concat(s.notes.slice().reverse());
  content=all.map(([title,text])=>button(title,()=>story(text,()=>journal(3),title,false,()=>journal(3)),'choice')).join('');
 }
 sheet('澪的调查手记',acts[s.act][0]+'　/　'+acts[s.act][1],tabs+content,close,'wide');
}
function witness(id){
 const w=witnesses[id],name=people[id][0];
 if(!s.talk.includes(id)){
  s.talk.push(id);save();render();return readText(name+' · 初次问话',w.hello,()=>witness(id));
 }
 let topic=w.topics.filter(([,text,act])=>!act||s.act>=act).map(([title,text])=>{
  const key=name+' · '+title;
  return button(title,()=>readText(key,text,()=>witness(id),()=>witness(id)),'choice '+(s.notes.some(n=>n[0]===key)?'done':''));
 }).join('');
 if(id===4&&s.act>=4&&!got('slip'))topic+=button('你亲眼看过当年那卷带子吗？',()=>readText('没见过的原带',`4>你别往我身上绕了。律说他手上有灯塔的原件。直到你开口，我都不知道它长什么样。\n\n他今晚八点半跟我分手，从那以后，我没碰过他的任何东西。`,()=>witness(id)),'choice');
 sheet(name,'问话　/　'+placeNames[s.place],bio(id)+topic+buttons(button('重听最初口供',()=>story(w.hello,()=>witness(id),name,false,()=>witness(id))),primary('出示证据',()=>present(id))));
}
function present(id){
 const back=()=>witness(id);
 sheet('给'+people[id][0]+'看','出示证据',s.facts.length?docs(key=>{
  const target=witnesses[id].press[key];
  const objection=(text)=>toast(people[id][0]+'　“'+text+'”');
  if(id===3&&key==='post'&&!got('stitch'))return objection('小星……我记得它们绣在一件蓝衣服上。你带来了吗？');
  if(id===3&&key==='stitch')return objection('我妈还画过这两颗星。那张明信片，我一定是掉在港口了。');
  if(id===4&&key==='original'&&!got('bait'))return objection('你连律的皮包里少了什么都没弄清楚。我们还有什么好谈的？');
  if(!target)return objection([
    '', '这东西说明不了我在哪儿。你要查广播，看接线；要查值班，机器比我记得清。',
    '你哥交代过的，我只认他的字。要问那通电话，先看看计费的卷纸吧。',
    '让我看看你从玻璃里看到了什么。要查旧事，得有当年的记录。',
    '从人家屋里拿来的东西，怎么能算在我头上？拿出和我有关的来。'
  ][id]);
  const [fact,text]=target;
  if(fact==='alibi'&&s.act<3)return objection('港口成天在下雨。这么多雨衣，有什么特别？');
  if(fact){record(fact);readText(exhibits[fact][0],text,()=>witness(id),()=>witness(id))}
  else readText(people[id][0]+' · '+exhibits[key][0],text,()=>witness(id),()=>witness(id));
 })+resultBox:'<p>手记里还没有物证。先去走走吧。</p>',back,'wide');
}
function field(id){
 if(got(id))return inspect(id);
 const e=exhibits[id];
 if(!e[4])return collect(id);
 collect(id,e[4],()=>inspect(id));
}
function interact(id){
 if(isActor(id))return witness(+id[1]);
 const check=id+'-'+s.act;
 if(!s.seen.includes(check))s.seen.push(check);
 save();render();
 if(anecdotes[id])return readText(...anecdotes[id]);
 if(id==='pillow'&&!got('rehearsal'))return readText('两床被子',anecdotes.pillow[1]+'|枕边的插座上挂着录音机的电源线。机器底下似乎垫着一张白纸。');
 if(id==='ambush'&&s.act===4){
  if(got('bait'))return inspect('bait');
  return collect('bait',`凛把内衬的一条线挑开。里头藏着一张从三联送货单上撕下来的蓝色复写底纸。纸面朝外，笔迹全是反的。我拿它对着皮包的金属扣读。|5>「灯塔原带。值班接线员……野上雪。」|0>名单上没有这个人。|3>当然没有。律当着我把空带封死，又隔着蓝纸写了个假名。字印在纸套内侧。他写的时候用手遮着，我问他，他说活人知道得越少，越好。|医院回了电话。律说，纸包一直放在衬衣里面，直到他在隧道挨打。名字是他从旅馆三本杂志上各挑一个字拼的，谁也没告诉。\n\n底纸上另有一行早就写好的字。笔画全压在一起，我勉强认出一个「澪」。我把底纸收进口袋。要是有人认得这位接线员，我得请他替我听听真正的原带。`);
 }
 if(id==='phone'){
  if(s.act===4){
   if(got('live'))return inspect('live');
   return collect('live',`我把电话底下那个抽屉拉到底。夹在里面的计费纸像一条干掉的鱼骨。\n\n二十点三十八分，对电台的传送结束。之后整整三十四分钟，没有外线呼叫。|二十一点十二分，警署，八分零四秒。\n\n这家旅馆只有一根外线。桐生是怎么把九点钟的「直播」送进三万只耳朵的？`);
  }
  if(s.act!==2)return got('call')?inspect('call'):readText('柜台上的黑电话','外线和防灾内线共用一只听筒。防灾内线接通就会自动录音。来电时，小窗里有两只字轮会转。\n\n我拨了一下，右边那只轮子卡住了。美津说，得等明天有人来修。');
  if(got('call'))return inspect('call');
  return collect('call',`~我把听筒贴到耳朵上。柜台下的自动录音机开始转动。先是两声短促的敲击，接着是指节在金属上拖出的一声长响。\n\n小时候被锁在壁橱里，我们就这么向对方求救。|0>律，别说话。你能听见，就敲一下。|一下。\n\n背景里传来两声闷闷的钟响。我看着腕表的秒针。八秒，又是两声。\n\n来电小窗里，左边那只字轮停在六，右边卡死了。听筒里漫上一阵潮湿的沙沙声。|2>我这就给警察回电话。你去看房牌架上的表。灯塔守夜的人也回来了，让他把今晚的值班日志拿给你！`);
 }
 if(id==='machine'){
  if(s.act<3)return readText('信号杆','木户在杆柄上缠了一圈又一圈绷带。机器每隔两分钟就吐出一点白纸。\n\n我捡起一截，有的圆是空心的，有的圆是实心的。');
  if(s.act===4&&got('sync')){
    if(got('relay'))return inspect('relay');
    return collect('relay',`我把纸带继续往外拉。半夜，警署调来了信号室固定电话的录音。防潮值班规定，每两分钟，值班员得在压下手柄时向调度复诵刚收到的随机校验号。|木户的声音。九点十二，十四，十六，十八，二十。每一次都能听到压杆的咔哒声。每一个校验号都和调度底本对得上。\n\n从这里到隧道口，光是单程就得走三分钟。`)
  }
  return field('auto')
 }
 if(id==='locker'){
   if(!got('script'))return combination();
   if(s.act>=3&&!got('punch'))return sample();
   return inspect(s.act>=3?'punch':'script')
 }
 if(id==='box'){
   if(!got('trust'))return readText('带锁的铁皮箱','锁眼里塞了半截火柴。凛走过来，用手背挡住了它。\n\n「哥哥交代过，先去看灯塔那份事故卷宗。知道少了哪一件，再来找我。」');
   if(got('original'))return inspect('original');
   return collect('original',`铁皮箱里有一盘磁带。凛把手伸过来，犹豫了一下，又缩回去。我这才明白，她至今也没敢听。|「十月二十四日。二十一点零八。北坡塌方，扣住下行。木户，听清了就回话。」\n\n接着是父亲清嗓子的那一声。十二年了，我还是在这里下意识地坐直了。|1>「北坡塌方，下行扣车。听见了，老白，我听见了。」|四分钟后。\n\n「又是几块碎石头吧。让司机压着速过去。下行放行，责任记在我木户头上。」|再往后，整整五分钟，一句话也没有。倒数第二秒，有人喊了一声。\n\n凛用两只手捂着耳朵，没有跑开。\n\n盒盖内侧贴着律的字条。「背面是我从家里那盘旧带子转录的。等一切结束再听。」`)
 }
 if(id==='film')return got('reflection')?inspect('reflection'):film();
 if(id==='door'){
   if(s.act===4)return got('slide')?inspect('slide'):restore();
   if(s.act>=3)return inspect('seal');
   return rescue()
 }
 if(id==='timer'&&s.act===4)return got('sync')?inspect('sync'):align();
 if(id==='file'&&s.act<3)return readText('旧档架','一整排落了灰的硬纸夹。我刚伸手，远处雾钟又急促地响了两下。\n\n先找活着的人。等把哥哥救出来，我一定回来。');
 return field(id)
}
function combination(){
 const digits=[0,0,0,0];
 function change(i,d){digits[i]=(digits[i]+d+10)%10;el('digit'+i).textContent=digits[i]}
 const code=digits.map((v,i)=>'<div>'+button('＋',()=>change(i,1),'','aria-label="第'+(i+1)+'位加一"')+'<b id="digit'+i+'">'+v+'</b>'+button('−',()=>change(i,-1),'','aria-label="第'+(i+1)+'位减一"')+'</div>').join('');
 sheet('四位转轮锁','信号室　/　寄物柜','<p>柜门上夹着哥哥的小字。</p><p>「照旧，填今天最后一趟车真正开走的时刻。用二十四小时制，别信自己的耳朵。」</p><div class="dial">'+code+'</div>'+resultBox+buttons(button('查看时刻表',()=>got('stop')?toast(exhibits.stop[2]):toast('售票窗还没查过。')),primary('开锁',()=>{
  if(digits.join('')!=='2040')return toast(digits.join('')==='2117'?'锁没开。那声汽笛响起时，真的有车经过吗？':'转轮没有咬合。再核对售票窗的时刻表。');
  collect('script',`锁舌弹开了。柜门内面贴着三把压钳的试样。里面那张台本被折过四次，恰好能装进哥哥衬衣的口袋。|「二十一点十七。澪的特别列车。」\n\n标题是哥哥的笔迹。落款却有个鲜红的校样章。桐生。\n\n最后两行被墨水涂掉了。我从背面摸到几道压痕。两道平行线，三个相邻的小方格，一支指向右边的箭头。像一幅小小的分镜图。|「昨晚十点，制作人取走蓝联。」\n\n律写台本总垫复写纸。只要他不小心把稿子翻过来写，画个涂鸦也会印到别人手里。`);
 })))
}
function film(){
 sheet('第十七格','观片灯　/　点选照片中的关键细节','<p>凛说整卷底片都进了水。这一格边缘却很清楚。有什么细节能说明，当时谁在机器旁边？</p><div class="plate">'+negative+['挂钟','录音机','窗户倒影'].map((title,i)=>button('',()=>{
   if(i===0)return toast('站钟早就停了，可靠的时间在底片下沿。');
   if(i===1)return toast('机身恰好挡住了脸。再看看反光的地方。');
   collect('reflection',`我往右挪了半寸放大镜。在一层极薄的反光里，隐约有只手搭着定时器。\n\n那只手的小指只有半截。哥哥八岁那年，替我从一扇铁门里拽出书包，门却合上了。|长大以后，我从没问过他疼不疼。\n\n底片下边缘压出的时间是二十点四十八。我要听凛亲口讲讲，这一格是怎么拍的。`)
 },'','aria-label="'+title+'" style="left:'+i*100/3+'%"')).join('')+'</div>'+resultBox)
}
function sample(){
 sheet('铅印比对','寄物柜　/　选择吻合的试样','<p>铅封上的缺口很小。同一把钳子，每次都会留下相同的月牙和崩口。</p><div class="compare"><div>'+sealSample(1)+'门封</div></div><div class="compare">'+[0,1,2].map(i=>button(sealSample(i)+(i+1)+' 号钳',()=>{
  if(i!==1)return toast('看外圈的三角缺口。形状一样，位置不同。');
  collect('punch',`第二块试样在四点钟方向缺了个三角。与门上的印子严丝合缝。\n\n二号钳的借还机打孔卡就夹在下面。木户宗一，二十点五十九领出，二十一点十一归还。|我在公事包里把这张卡单独装进一个纸袋。\n\n钳子是什么时候还回来的？我在纸袋上把这个时间又抄了一次。`)
 })).join('')+'</div>'+resultBox);
}
function rescue(){
 if(!got('ambush')||!got('sketch'))return sheet('三间检修室','隧道　/　面向大海','<p>锈掉的门牌上认不出字。'+(!got('ambush')?'灯下那只皮包属于哥哥。先看看有没有线索。':'灯塔的海图上应该有检修室的排列。')+'</p>');
 sheet('门牌都掉了','旧隧道　/　救援','<p>'+exhibits.sketch[2]+'</p><p>水声吞没了敲门声。西边露着一间，另外两间由两扇钢门挡住。哪边通往水泵？</p><div class="compare">'+['西室','中室','东室'].map((title,i)=>button(title,()=>{
  if(i!==2)return toast(i?'门后全是电缆。缆线间在另外两间之间。':'排风扇还在转。水泵在它东边。');
  sheet('封死的东室','铅封　/　0427','<p>一条钢丝穿过两扇门相邻的把手。铅印的右下角有个小小的缺口。钢丝没有接到墙上。</p><p>中间地面的落销被泥砂卡住了。东边的墙里有个收门槽，剪断钢丝就能单独把东门推进去。凛递过来一把应急剪。</p>'+buttons(primary('拍照留证，剪断铅丝',()=>{gain(s,'seal');enter(3)})))
 })).join('')+'</div>'+resultBox)
}
function restore(){
 let offset=0,bolt=true;
 function update(){el('rail').innerHTML=doors(offset,bolt);el('bolt').textContent=bolt?'提起落销':'放下落销'}
 sheet('封条是怎样移动的？','现场复原　/　封条 0427','<p>木户的存根上是西、中两室。救援时封住的却是中、东两室。钢丝只穿过相邻把手，轨道贯通，东墙有收门槽。黄销固定中间的门板，潮水灌入后才被砂石卡死。</p><div class="plate" id="rail"></div><div class="actions">'+button('← 左移',()=>{if(bolt)return toast('中间的门板被固定了。');if(!offset)return toast('已经到头了。');offset=0;update()})+button('',()=>{bolt=!bolt;update()},'','id="bolt"')+button('右移 →',()=>{if(bolt)return toast('两扇门连成一体，不能只推一扇。');if(offset)return toast('已经到头了。');offset=1;update()})+'</div>'+resultBox+buttons(primary('验证复原',()=>{
  if(!offset||!bolt)return toast(!offset?'现在还没封住东室。':'整组门仍可滑动。怎样才能把它固定在这里？');
  collect('slide',`在模型里我提起落销。两扇门像戴着一副手铐的犯人，并排朝东挪了一步。销子落进了另一扇门的孔。\n\n木户说的是真话。用他的钳子压出来的封条，可以在他走后，被别人挪走整整一间屋子的距离。|0>两块钢门上各有一个销孔。泵房在门下方十三级台阶的尽头。从西边的窗口，连东边的第一阶都看不见。\n\n如果那个人熟悉防潮值班的安排，他根本不必带工具。只要他来得比木户晚。|我在纸上画下复原图。两道轨，三间房，一个向右的箭头。\n\n这幅图，我是不是在哪儿见过？`)
 })));
 update()
}
function align(){
 let minute=4;
 function update(){
  el('wave').innerHTML=timeline(minute);
  el('moment').textContent='闷响 21:'+String(minute).padStart(2,'0')+'　门响 21:'+String(minute+2).padStart(2,'0')+'　汽笛 21:'+String(minute+3).padStart(2,'0')
 }
 sheet('把两段声音对齐','双轨机　/　模拟带速相同','<p>A 是站台定时带，21:17 汽笛后有两次相同的咳嗽。B 是律的随身带，闷响后两分钟门响，三分钟出现同一声汽笛和两声咳嗽。</p><p class="note">报时与闷响之间有一次机械停机声。此后每八秒都有雾钟，律的石英表每分钟短鸣，整段连续。拖动 B 轨，让青色波形重合。</p><div class="wave" id="wave"></div><input type="range" id="minute" min="4" max="19" step="1" value="4" aria-label="闷响的分钟数"><p id="moment" class="note"></p>'+resultBox+buttons(button('重听汽笛',whistle),primary('比对',()=>{
  if(minute!==14)return toast('两轨上的同一段声音，应该从同一时刻开始。');
  collect('sync',`两声汽笛叠到一起，听上去反倒只剩了一声。远处被隧道拉长的回声里，还有一声干净的、只响了一次的金属脆响。\n\n那是我跑上站台，伞尖在铁栏杆上重重磕了一下。它不在预录带里。|凛抄来防潮日志。干砂堵住落销孔，是九点十八分那阵浪打上来以后的事。录音里，铁销先落，浪声随后压过了汽笛。|录音机没有坏。九点零四，律报完时按下暂停。十分钟后，他看见约他来的人，才重新开机。\n\n闷响是九点十四。落销是九点十六。|0>木户十一分就归还了压钳。现在，倒是那位带着一张九点零五分合影的人，得重新解释一下自己的去向了。`);
 })));
 el('minute').oninput=e=>{minute=Number(e.target.value);update()};update()
}
function board(){
 if(s.act===4)return finalBoard();
 if(s.act===2&&got('located'))return sheet('搜救路线','地点已锁定','<p>'+exhibits.located[2]+'</p>'+buttons(button('去灯塔查图',()=>travel(6)),primary('前往旧隧道',()=>travel(7))));
 const [needs,clue]=puzzles[s.act],picked=[];
 const choose=id=>{
  const i=picked.indexOf(id);
  if(i>=0)picked.splice(i,1);
  else if(picked.length===needs.length)return toast('已经选满。点选中的证物可以撤下。');
  else picked.push(id);
  for(const node of panel.querySelectorAll('[data-fact]'))node.classList.toggle('selected',picked.includes(node.dataset.fact));
  el('chosen').textContent=picked.map(k=>exhibits[k][0]).join('　＋　')||'尚未选择';
  el('evidence').textContent=exhibits[id][2]
 };
 const title=s.act===2?'电话从哪里打来？':acts[s.act][3];
 const body='<p>选出 '+needs.length+' 份可以互相印证的记录。'+(s.act===3?'这是待检验的假说。':'')+'</p><p id="chosen" class="note">尚未选择</p>'+docs(choose)+'<div class="result" id="evidence"></div>'+buttons(button('看看思路',help),primary('核对证据',()=>{
  if(!needs.every(id=>picked.includes(id)))return toast(clue);
  if(prerequisite())return toast(prerequisite());
  if(s.act===0)return enter(1);
  if(s.act===1)return enter(2);
  if(s.act===2)return locate();
  hypothesis()
 }));
 sheet(title,'推理　/　'+acts[s.act][1],body,close,'wide')
}
function locate(){
 sheet('只有一处符合','推理　/　电话里的声音','<p>'+exhibits.call[2]+'</p><p>'+exhibits.circuit[2]+'</p><p>'+exhibits.bell[2]+'</p>'+['灯塔值班室','南仓库','旧隧道泵房'].map((n,i)=>button(n,()=>{
  if(i!==2)return toast(i?'六字头没错，但南仓库只有一声长钟。':'塔里也有两声钟，但号码对不上。');
  record('located');board()
 },'choice')).join('')+resultBox);
}
function hypothesis(){
 const proceed=text=>story(text,()=>enter(4),'候车室',false,()=>enter(4));
 sheet('要在这里结案吗？','第一次推理　/　22:30','<p>工具是木户的。他离开过值班室，也有封住律的理由。可用二号钳压好铅封的人，一定就是把哥哥关进去的人吗？</p>'+button('请木户解释封门经过',()=>proceed('巡警把证物袋摆到木户面前。我从他手里抽走那张被他来回折了十几次的纸。'),'choice')+button('有疑点。铅丝没有连在墙上',()=>proceed('0>我只知道这两扇门没有分开过。是不是一直在原地，谁能证明？|木户抬起头。巡警停下了笔。'),'choice')+button('有疑点。律的报时和闷响未必连续',()=>proceed('0>我听过多少人剪掉一句话里的气口。为什么一听到自己的哥哥开口，就以为他不可能按过暂停？|凛拿起随身机，用指甲去拨那枚细小的按键。'),'choice'))
}
function finalBoard(){
 const remaining=trial.filter(q=>!got(q[2])).length;
 if(remaining)return sheet('重新排一遍时间','最后推理　/　还缺 '+remaining+' 项核实','<p>先查门能否移动，再听完录音。新的时间一旦成立，记得回去核对值班、合影和报案电话。最后找出被拿走的东西。</p><p class="note">可以随时翻阅手记中的时间线，不必记下所有时刻。</p>'+buttons(button('具体提示',help),primary('查看时间线',()=>journal(2))));
 if(s.trial===0){
  sheet('谁在涨潮前封了门？','最后推理　/　指认','<p>请选择嫌疑人。接下来要依次出示证据，任何一步都可以退出重查。</p><div class="grid">'+[1,2,3,4].map(i=>button(portrait(i)+'<span>'+people[i][0]+'</span>',()=>{
   if(i!==4)return toast(i===1?'他确实封了门，但第二次门响时，他又在哪里？':'二十一点十二至二十，警署留有她的声音。');
   s.trial=1;save();finalBoard()
  },'choice')).join('')+'</div>'+resultBox);
  return
 }
 if(s.trial>trial.length)return conclusion();
 const [title,q,answer,why]=trial[s.trial-1];
 let candidate;
 const pick=id=>{
  candidate=id;
  for(const b of panel.querySelectorAll('[data-fact]'))b.classList.toggle('selected',b.dataset.fact===id);
  el('presented').textContent=exhibits[id][2]
 };
 sheet(q,title+'　/　'+s.trial+' · '+trial.length,docs(pick)+'<div id="presented" class="result"></div>'+buttons(button('上一步',()=>{s.trial--;save();finalBoard()}),primary('出示',()=>{
  if(candidate!==answer)return toast(why);
  s.trial++;save();finalBoard()
 })),close,'wide')
}
function conclusion(){
 if(!got('book')||!got('rehearsal'))return sheet('清点委托物','结案前','<p>还缺一份原始材料。'+(!got('book')?'去旅馆柜台，把那晚的住客簿也带上。':'去二〇三检查哥哥的录音机。')+'</p>'+buttons(primary('去调查',()=>travel(got('book')?2:1))));

 sheet('雨停之前','最终陈述','<p>四个人的去向都已核实。警方已经从海那头赶来。</p><p>还有一些与定罪无关的小事，留在这镇上。'+(got('stars')?'那两颗星已经找到了主人。':'若想查到底，或许可以看看二〇三的外套和渔港的邮筒。')+'</p>'+buttons(button('再走走',close),primary('召集众人',()=>{s.act=5;s.ending='case';s.page=0;s.place=0;save();render();ending()})))
}
function ending(){
 const setEnding=key=>{s.ending=key;s.page=0;save();ending()};
 if(s.ending==='case')return story(finale,()=>setEnding('carbon'),'末班车之后',true);
 if(s.ending==='carbon')return story(afterword,()=>setEnding('client'),'委托书的蓝联',true);
 if(s.ending==='client'){
  const puzzle=()=>sheet('我原本应该找谁？','最后的委托　/　白联与蓝联','<p>两张纸的孔眼严丝合缝。委托人是哥哥。寻找对象那一栏，房号二〇一。</p>'+
   button('核对住客簿',()=>toast(exhibits.book[2]),'choice')+
   [5,1,4,3].map(i=>button(people[i][0],()=>i===4?setEnding('other'):toast('这是受托寻找的人。看看二〇一登记的是谁。'),'choice')).join('')+resultBox,()=>setEnding('carbon'));
  return puzzle()
 }
 if(s.ending==='other')return story(otherSide,()=>setEnding('tape'),'病室 · 海的另一边',true);
 if(s.ending==='tape')return story(tail,()=>setEnding(got('stars')?'stars':'end'),'B 面 · 给家里',true);
 if(s.ending==='stars')return story(bonus,()=>setEnding('end'),'迟到的回信',true);
 const back=()=>{s.act=4;s.ending='';s.trial=trial.length+1;s.page=0;save();close();render();caption('结案前的雨见町。可继续走访，或点「推理」重读结局。')};
 sheet(got('stars')?'尾声 · 两颗星':'尾声 · 明天','卷一　/　调查完毕','<p>五点三十六分，天亮了。\n从今天开始，雨见站不再有始发车。第一班巴士经过医院时，凛和我在最后一排睡着了。</p><p class="note">收录 '+s.facts.length+' / '+Object.keys(exhibits).length+' 件记录　·　'+(got('stars')?'凛的十秒回信已收录':'还有一封没有寄出的信')+'</p>'+buttons(button('回到结案前',back),primary('重读终幕',()=>setEnding('case'))),back)
}
const commands={
 start:()=>start(),reset:restart,map:mapPage,book:()=>journal(),board,help,options,
 use:()=>approach(near),prev:()=>travel(adjacent(-1)),next:()=>adjacent(-1)===adjacent(1)?mapPage():travel(adjacent(1))
};
document.addEventListener('click',e=>{
 const btn=e.target.closest('button');
 if(btn){
  const action=btn.dataset.key?events.get(btn.dataset.key):commands[btn.dataset.do];
  if(action){effect();action()}
 }else if(e.target.closest('.page')&&nextFn&&!window.getSelection()?.toString())nextFn()
});
panel.addEventListener('cancel',e=>{e.preventDefault();escapeFn?.()});
const arrows={KeyW:'up',ArrowUp:'up',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyS:'down',ArrowDown:'down'};
document.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey)return;
 if(panel.open){
  if(nextFn&&['Enter','Space','ArrowRight'].includes(e.code)&&e.target.tagName!=='BUTTON'){
   e.preventDefault();if(!e.repeat)nextFn()
  }
  return
 }
 if(!s)return;
 if(arrows[e.code]){e.preventDefault();held.add(arrows[e.code]);return}
 if(e.repeat)return;
 const f={KeyE:commands.use,KeyJ:commands.book,KeyM:mapPage,Escape:options}[e.code];
 if(f){e.preventDefault();f()}
});
document.addEventListener('keyup',e=>{if(arrows[e.code])held.delete(arrows[e.code])});
window.addEventListener('blur',()=>{clearInput();save()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInput();save();audio?.suspend()}else if(s&&!muted)sound()});
window.addEventListener('pagehide',()=>{save();audio?.suspend()});
for(const name of ['cast','town','inside']){const img=new Image();img.src=name+'.jpg'}
