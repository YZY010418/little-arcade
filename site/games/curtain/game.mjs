import { createTheater } from './theater.mjs';
import { scenes } from './story.mjs';
import { mountPuzzle } from './puzzles.mjs';
import { steps, acts, cast, labels, titles, clues, questions, nextStep } from './case.mjs';

const $ = id=>document.getElementById(id);
const key='little-arcade:curtain:1';
const fresh=()=>({step:'intro',history:[],seen:[],pos:null,reading:null,test:0,challenge:null});
const current=()=>steps.find(s=>s[0]===state.step);
const has=id=>state.history.includes(id);
const rank=id=>steps.findIndex(s=>s[0]===id);
const after=id=>rank(state.step)>rank(id);
let stage, state, reading, near, map=false, timer, storageOK=true, muted=false, audio, tab=0;
try{
  const saved = JSON.parse(localStorage.getItem(key));
  if(saved && rank(saved.step)>=0 && Array.isArray(saved.history)) state=saved;
  muted=localStorage.getItem(key+':mute')==='1';
}catch{storageOK=false}
function save(){
  if(!state)return;
  try{localStorage.setItem(key,JSON.stringify(state))}
  catch{if(storageOK)flash('浏览器未允许存档，请保持本页打开');storageOK=false}
}
function unlock(){
  if(muted)return;
  try{
    audio??=new (window.AudioContext||window.webkitAudioContext)();
    if(audio.state==='suspended') audio.resume().catch(()=>{});
  }catch{}
}
// Inharmonic strikes, knocks, and footsteps. All information is also in the text.
function sound(type){
  if(!audio||muted||document.hidden)return;
  const strike=(freq,vol,life,delay=0,fall=1)=>{
    const wave=audio.createOscillator(), gain=audio.createGain(), t=audio.currentTime+delay;
    wave.frequency.setValueAtTime(freq,t);wave.frequency.exponentialRampToValueAtTime(freq*fall,t+life);
    gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(vol,t+.006);gain.gain.exponentialRampToValueAtTime(.0001,t+life);
    wave.connect(gain);gain.connect(audio.destination);wave.start(t);wave.stop(t+life+.01);
  };
  if(type==='gong') [163,236,388,453,643,923,1493].forEach((f,i)=>strike(f,.11/(1+i*.5),2.5-i*.3,0,.94));
  if(type==='step'){strike(124+Math.random()*26,.035,.095,0,.66);strike(422,.009,.05)}
  if(type==='knock')for(const t of [0,.24,.45]){strike(215,.11,.15,t,.8);strike(471,.028,.12,t)}
  if(type==='click')strike(610,.021,.065,0,.45);
  if(type==='paper'){strike(442,.032,.09,0,1.6);strike(732,.022,.09,.08,.6)}
}
function syncSound(){
  document.querySelectorAll('.audio').forEach(b=>{
    b.setAttribute('aria-label',muted?'开启音效':'关闭音效');
    b.querySelector('use').setAttribute('href',muted?'#i-mute':'#i-sound');
  });
}
syncSound();
document.querySelectorAll('.audio').forEach(b=>b.onclick=()=>{
  muted=!muted;
  try{localStorage.setItem(key+':mute',Number(muted))}catch{}
  if(muted)audio?.suspend();else{unlock();sound('paper')}
  syncSound();
});
function flash(message){
  clearTimeout(timer);$('flash').hidden=false;$('flash').textContent=message;
  timer=setTimeout(()=>$('flash').hidden=true,2400);
}
function proximity(id){
  near=id;
  $('near').hidden=!id||map||!!reading||(state.step==='meet'&&id!=='suzu');
  $('near').querySelector('span').textContent=labels[id]||'查看这里';
}
function setPaused(){
  stage?.pause(!!reading||$('paper').open||document.hidden);
}
function sync(load=false){
  const [id,target,goal,why,index]=current();
  $('room').textContent=reading?(['intro','show','ending'].includes(reading.id)?'月见座':$('room').dataset.place||'月见座'):$('room').dataset.place||'月见座';
  $('chapter').textContent=acts[index];
  $('objective').textContent=goal;
  $('why').textContent=why;
  $('route').querySelector('span').textContent=id==='end'?'手记':'带路';
  $('tutorial').hidden=!(id==='meet'&&!map&&!reading);
  $('atlas').hidden=!!reading;
  $('atlas').querySelector('span').textContent=map?'收起':'全图';
  $('novel').hidden=!reading;
  $('play').dataset.step=id;
  if(stage)stage.setState({
    suzu:after('rescue')?'mirror':after('meet')?'hidden':'stage',
    missingCash:after('show'), focus:target,seen:[...state.seen],
    ...(load&&state.pos?{position:state.pos}:{})
  });
  proximity(near);setPaused();
}
function begin(restart=false){
  if(restart||!state)state=fresh();
  unlock();$('poster').hidden=true;$('play').hidden=false;
  stage=createTheater($('theater'),{
    onRoom:name=>{$('room').dataset.place=name;$('room').textContent=name}, onUse:visit,onNear:proximity,onStep:()=>sound('step'),
    onMove:pos=>{state.pos=pos;$('tutorial').hidden=true},
    onMap:open=>{map=open;$('atlas').querySelector('span').textContent=map?'收起':'全图';proximity(near);$('tutorial').hidden=true}
  });
  sync(true);
  if(state.reading && scenes[state.reading.id])read(state.reading.id,state.reading.kind,state.reading.page);
  else if(state.step==='intro'||state.step==='rescue'||state.step==='confront'||/Done$/.test(state.step)) read(state.step);
  else if(state.challenge)challenge(state.challenge);
  else if(state.step==='end')ending();
  save();
}
if(state){
  $('start').querySelector('span').textContent=state.step==='end'?'重温结局':'继续故事';
  $('invite').innerText=acts[current()[4]]+'\n'+(state.reading?titles[state.reading.id]||current()[2]:current()[2]);
  $('reset').hidden=false;
}
if(!storageOK)$('saveNote').textContent='当前浏览器未允许保存，离开页面会丢失进度';
$('start').onclick=()=>begin();
if(!state)$('start').querySelector('span').textContent='入场彩排';
$('start').disabled=false;
$('reset').onclick=()=>{
  modal('重新入场','<div class="stack"><p class="copy">重新开始会覆盖这次演出的存档。回到最初收到邀请的那天吗？</p><div class="row"><button id="no" class="secondary">保留存档</button><button class="primary" id="yes">重新开始</button></div></div>');
  $('no').onclick=closePaper;$('yes').onclick=()=>{closePaper();begin(true)};
};
function toggleMap(){
  if(!stage||reading||$('paper').open)return;
  stage.toggleMap(); sound('paper');
}
$('atlas').onclick=toggleMap;
$('near').onclick=()=>stage.use();
function travel(){
  if(map)stage.toggleMap(false);
  if(!current()[1])return notebook();
  if(near===current()[1])visit(near);
  else stage.go(current()[1],true);
}
$('route').onclick=travel;
function visit(id){
  if(reading||$('paper').open)return;
  if(map)stage.toggleMap(false);
  const [step,target]=current();
  if(!state.seen.includes(id))state.seen.push(id);
  if(id===target || (id==='mirror'&&step==='mirror')){
    if(step==='trial')return trial();
    if(['star','screen','props'].includes(step)&&has(step))return challenge(({star:'star',screen:'shadow',props:'match'})[step]);
    return read(step);
  }
  if(id==='suzu'&&state.step==='end')return aside(id,'铃从镜子里冲我眨了眨眼。那第六瓣花，她说，是个商业机密。');
  if(id==='gong')return aside(id,'我把掌心贴在铜面上。哪怕只用指节轻轻弹一下，那一点振动也能留上好久。');
  if(state.step==='end')return aside(id,({suzu:'铃从镜子里冲我眨眼。她说，下次我可以免费坐第二排了。',kuro:'柜台边只剩一张房租收据。黑川已经跟警察走了。',ren:'莲小心地把那颗星星摘下来，钉回真正的门楣。',aya:'绫倒回最后一段。那一次，我和铃都笑得看不见眼睛。'})[id]||'演出结束了。我把今晚看到的一切都记在了手记里。');
  if(has('show')&&id in cast&& !has(id) && !['suzu'].includes(id))return aside(id,({ren:'那三声锣我都敲了。谁会想到门一直没开呢？',aya:'带子在这里，我正在倒回去。',kuro:'募捐箱不见了。那可是孩子们的钱！'})[id]);
  if(id in cast){
    const side=(has(id)||(id==='suzu'&&has('mirror'))?'after':'chat')+id[0].toUpperCase()+id.slice(1);
    if(scenes[side])return read(side,'side');
  }
  const past=steps.filter(([name,dest])=>dest===id&&has(name)&&clues[name]).at(-1);
  if(past)return aside(id,clues[past[0]][1]);
  const scene=lookAround(id);
  if(scene)return aside(id,scene);
  aside(id,'我把这里记在手记里。眼前更要紧的事，是'+current()[2]+'。');
}
function lookAround(id){
  const early=!has('show');
  return ({
    stage:early?'在漆面上找得到我的倒影。铃小时候把我变不见，靠的是一床棉被。如今她终于有了自己的月亮。':null,
    seat:'椅背上贴着写给我的小纸条，末尾的句号是朵歪歪扭扭的花。铃画画的本事，还是和小学时一样。',
    aisle:early?'一扇寻常的木门，铜把手被蹭得发亮。推开门，正好能看见第一排的座位。':'我站在门前，努力回想彩排时的样子。先从舞台上铃消失的地方把路走一遍吧。',
    star:early?'漆黑的幕后，远远亮着一点星光。站在台下，连它的边都看不见。':'两扇门，几乎一模一样。得先弄明白铃上次走到了哪里。',
    booth:early?'小窗后衬着一层厚厚的棉。门上那三个字褪得只剩浅浅的印子，录音室。':'旧录音室的墙比别处厚得多。从这里听不见前厅，也听不见掌声。',
    cash:early?'零钱落进去，箱子轻轻一响。一个小孩把最后一枚硬币攥得很热，才肯踮起脚，自己把它投进去。':'前厅的桌子空了。钱可以追回来，眼下先找到铃。',
    mirror:'灯泡一颗接一颗围着镜子。桌上有一盒润喉糖，糖纸全叠成了小小的船。',
    props:'一只白手套，两根坏掉的魔杖，三个底朝天的杯子。我翻开中间那个，下面果然有颗糖。',
    screen:'薄纸映着前厅里来往的人，像一出无声的皮影戏。从这里能看清轮廓，脸却完全看不清。'
  })[id];
}
function aside(id,text){
  read('aside','side',0,[['me',text]],labels[id]||'剧场一角');
}
function picture(id,page){
  if(id==='intro')return 'entry';
  if(id==='meet')return 'cover';
  if(id==='show')return page<3?'moon':page<7?'door':'shadow';
  if(['screen','shadowDone','aya'].includes(id))return 'shadow';
  if(['cash','kuro','confront'].includes(id))return 'lobby';
  if(['booth','rescue'].includes(id))return 'wedge';
  if(['ren','props','matchDone'].includes(id))return 'scraps';
  if(id==='rehearse'&&page>=4&&page<=6)return 'cover';
  if(id==='rehearse'||id==='aisle')return 'door';
  if(id==='stage')return 'moon';
  if(id==='mirror'||id==='afterSuzu')return 'mirror';
  if(id==='ending')return page<3?'door':'cover';
  return '';
}
function read(id,kind='main',page=0,lines=scenes[id],name=titles[id]){
  reading={id,kind,page,lines,name};
  sync();renderPage();
}
function renderPage(){
  const {id,kind,page,lines,name}=reading;
  const [who,line]=lines[page], [person,role]=cast[who]||cast.n;
  const last=page===lines.length-1;
  const pic=picture(id,page);
  $('image').hidden=!pic;if(pic)$('image').dataset.pic=pic;
  $('face').dataset.who=who==='suzu'&&['booth','mirror','rescue'].includes(id)?'sad':who;
  $('speaker').textContent=person;$('identity').textContent=role;
  $('line').textContent=line;
  $('sceneName').textContent=(kind==='replay'?'回看 · ':'')+(name||person);
  $('exitRead').hidden=kind!=='replay';
  $('folio').textContent=(page+1)+' / '+lines.length;
  $('back').disabled=!page;
  $('advance').textContent=last?(kind==='main'?lastButton(id):kind==='replay'?'回到手记':'继续探索'):'继续';
  $('advance').classList.toggle('special',last&&kind==='main');
  const action=({rehearse:{4:'把纸花递给铃'},show:{3:'捧起纸花',4:'等铃开门'},booth:{1:'敲三下门'},confront:{5:'打开柜子'},ending:{3:'把纸花递给铃'}})[id]?.[page];
  if(action){$('advance').textContent=action;$('advance').classList.add('special')}
  if(kind==='main'){
    state.reading={id,kind,page};save();
  }
  if(['rehearse','show','ending'].includes(id)&&/第[一二三]声锣[，。]/.test(line))sound('gong');
  else if(/咚|笃笃/.test(line))sound('knock');
  else sound('click');
}
function lastButton(id){
  return ({intro:'走进剧场',meet:'去侧门等铃',rehearse:'收好纸花',show:'去找铃',star:'试试认路',booth:'拔出木楔',screen:'试试投影',props:'拼合纸边',ending:'谢幕'})[id]||'继续调查';
}
function finishReading(){
  const {kind,id}=reading;
  reading=null;
  if(kind==='replay'){sync();return notebook(2)}
  if(kind==='side'){sync();save();return}
  state.reading=null;
  if(!has(id))state.history.push(id);
  const puzzle={star:'star',screen:'shadow',props:'match'}[id];
  if(puzzle){sync();return challenge(puzzle)}
  state.step=nextStep(id);
  sync();save();
  if(id==='booth')return read('rescue');
  if(id==='ending')return ending();
  if(clues[id])flash('记入手记 · '+clues[id][0]);
}
function advance(){
  if(!reading||$('paper').open)return;
  if(reading.page+1>=reading.lines.length)return finishReading();
  reading.page++;renderPage();
}
function previous(){
  if(!reading||!reading.page)return;
  reading.page--;renderPage();
}
$('novel').onclick=event=>{
  if(event.target.closest('#back'))return previous();
  if(event.target.closest('#exitRead'))return finishReading();
  advance();
};
const cinemaSize=new ResizeObserver(([e])=>{
  $('image').style.setProperty('--sceneW',(e.contentRect.height*1.6)+'px');
  $('image').style.setProperty('--sceneH',(e.contentRect.width/1.6)+'px');
});
cinemaSize.observe($('image'));

function modal(title,html){
  $('heading').textContent=title;$('sheet').innerHTML=html;
  if(!$('paper').open)$('paper').showModal();
  $('paper').scrollTop=0;setPaused();
}
function closePaper(){
  $('paper').close();$('sheet').replaceChildren();
  if(state?.challenge){state.challenge=null;save()}
  setPaused();
}
$('close').onclick=closePaper;
$('paper').oncancel=e=>{e.preventDefault();closePaper()};
function challenge(id){
  state.challenge=id;save();
  modal(({star:'熄灯以后，铃走了哪扇门？',shadow:'试着还原窗影',match:'找出缺了一块的海报'})[id],'<div id="experiment"></div>');
  mountPuzzle(id,$('experiment'),()=>{
    const prev=state.step;
    state.step=nextStep(prev);
    closePaper();sync();save();sound('paper');
    if(id==='star')flash('去录音室！');
    else read(state.step);
  });
}
function trial(){
  const index=state.test,q=questions[index];
  modal('还原演出　'+(index+1)+' / '+questions.length,`
    <div class="stack"><h3>${q.q}</h3>
    ${q.options.map(([claim],i)=>'<button class="note" data-choice="'+i+'">'+claim+'</button>').join('')}
    <p class="nudge" id="verdict" role="status"></p>
    <div class="row"><button id="check" class="secondary">翻看证据</button>
    <button class="primary" id="proceed" hidden>${index===questions.length-1?'追问黑川':'继续推理'} →</button></div></div>`);
  $('check').onclick=()=>notebook(0,true);
  const options=$('sheet').querySelectorAll('[data-choice]');
  options.forEach((btn,i)=>btn.onclick=()=>{
    const ok=i===q.answer;
    btn.classList.add(ok?'ok':'no');$('verdict').textContent=q.options[i][1];
    if(ok){
      sound('paper');$('proceed').hidden=false;
      for(const other of options)other.onclick=null;
    }else sound('click');
    $('verdict').scrollIntoView({block:'nearest'});
  });
  $('proceed').onclick=()=>{
    state.test++;
    if(state.test<questions.length){save();trial()}
    else{state.step='confront';closePaper();read('confront')}
  };
}
function notebook(page=tab,fromTrial=false){
  tab=page;
  const [step,target,goal,why,chapter]=current();
  const entries=state.history.slice().reverse();
  const tabs=['线索','人物','回看','操作'];
  const route=!reading&&target&&!fromTrial;
  const home=`<div class="note"><small>${acts[chapter]}</small><b>${goal}</b><p>${why}</p></div>`;
  let content='';
  if(page===0)content=home+(route?'<button class="primary" id="fromBook">带我过去 →</button>':'')+
    entries.filter(k=>clues[k]&&k!==step).map(k=>{
      const [title,info,place]=clues[k];
      return '<div class="note"><small>'+place+'</small><b>'+title+'</b><p>'+info+'</p></div>';
    }).join('');
  if(page===1){
    const people={me:'我叫遥。今晚来月见座，答应替好友的首演献花。',suzu:'和我从小一起长大。就算演出再忙，她也记得给我留第一排。',kuro:'负责剧场和募捐的经理。',aya:'带着摄像机，在观众席记录这次演出。',ren:'在道具间工作，负责帮铃准备演出。'};
    content=Object.entries(people).filter(([id])=>['me','suzu'].includes(id)||after('show')||state.seen.includes(id)).map(([id,bio])=>
      `<div class="note row"><div class="portrait" data-who="${id}"></div><div class="person"><b>${cast[id][0]}　<span class="stamp">${cast[id][1]}</span></b><p>${bio}</p></div></div>`).join('');
  }
  if(page===2)content=(reading||fromTrial?'<p class="copy">读完当前这段或离开推理后，可以重新翻阅之前的对白。</p>':'')+
   (entries.map(id=>`<button class="note" data-read="${id}" ${reading||fromTrial?'disabled':''}>${titles[id]}　›</button>`).join('')||'<p class="copy">读过的段落会留在这里。</p>');
  if(page===3)content='<div class="copy stack"><p>点地面行走，点人和物会自动走过去调查。也可以在画面上按住拖动，或用方向键、WASD，走近后按 E。</p><p>点「全图」看整座剧场，点「带路」沿路走到目标。没有倒计时，可以放心四处转转。</p><p>轻点画面或按空格、回车翻页。M 打开全图，J 翻手记。谜题中途退出，回到现场可重新试。</p><p>'+(storageOK?'进度已自动保存在本机浏览器中。':'无法在此浏览器中存档。请保持本页打开。')+'</p></div>';
  modal('遥的手记',`<div class="tabs">${tabs.map((t,i)=>'<button aria-selected="'+(i===page)+'" data-tab="'+i+'">'+t+'</button>').join('')}</div><div class="stack">${fromTrial?'<button id="returnTrial" class="primary">回到推理</button>':''}${content}</div>`);
  $('sheet').querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>notebook(Number(b.dataset.tab),fromTrial));
  $('sheet').querySelectorAll('[data-read]').forEach(b=>b.onclick=()=>{closePaper();read(b.dataset.read,'replay')});
  if(route&&page===0)$('fromBook').onclick=()=>{closePaper();travel()};
  if(fromTrial)$('returnTrial').onclick=trial;
}
function ending(){
  modal('剧终 · 谢谢你来',`
    <div class="endcard"><svg><use href="#i-moon"/></svg>
    <p>这一次，花送到了。<br>月见座的灯，一盏一盏地熄了。</p></div>
    <div class="stack"><button id="again" class="primary">重读今晚的故事</button>
    <button id="wander" class="secondary">留在剧场走一走</button></div>`);
  $('again').onclick=()=>notebook(2);
  $('wander').onclick=closePaper;
}
$('journal').onclick=()=>{sound('paper');notebook(0)};
window.addEventListener('keydown',event=>{
  if(event.altKey||event.ctrlKey||event.metaKey||event.repeat)return;
  const k=event.key.toLowerCase();
  if($('paper').open){
    if(k==='j'&&$('sheet').querySelector('.tabs'))closePaper();
    return;
  }
  if(!stage){
    if(k==='enter'&&!event.target.closest('button'))begin();
    return;
  }
  if(k==='j')return notebook(0);
  if(k==='m'||(k==='escape'&&map))return toggleMap();
  if(reading&&['enter',' ','arrowright','arrowleft'].includes(k)){
    if(['journal','back','exitRead'].includes(event.target.id)&&event.target.matches(':focus-visible')&&['enter',' '].includes(k))return;
    event.preventDefault();k==='arrowleft'?previous():advance();
  }
});
window.addEventListener('pagehide',()=>{save();audio?.suspend()});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){save();audio?.suspend()}else if(stage)unlock();
  setPaused();
});
