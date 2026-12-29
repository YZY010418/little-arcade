import {createTheater} from './theater.mjs?v=12acts';
import {findings,acts,cast,bios,actPrompts,labels,places,byId,scenes,indexOf,phase,nextScene,available} from './case.mjs?v=12acts';
import {conversations} from './conversations.mjs';
import {observations} from './observations.mjs';
import {mountPuzzle,labTitles} from './lab.mjs';
import {proofs} from './proofs.mjs';

const $=id=>document.getElementById(id);
const key='little-arcade:curtain:summer-1998:2';
const fresh=()=>({done:[],pos:null,reading:null,pending:null,pieces:{},seen:[],topics:{},checks:{},focus:'intro',last:null});
let state,muted=false,storageOK=true,stage,near,map=false,audio,timer,autoTimer,auto=false;
let chatTarget=null,reading=null,display=null,panel='',tab=0,modalExit=null,selectedAct=null,bookScroll=0;
try{
  const saved=JSON.parse(localStorage.getItem(key));
  if(saved?.done?.every(id=>byId[id])&&(!saved.pending||byId[saved.pending]))state=saved;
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
const has=id=>state.done.includes(id);
const focus=()=>byId[state.pending]||available(state.done).find(x=>x.id===state.focus)||nextScene(state.done);
const period=()=>phase(nextScene(state.done)?.id||'sunrise');
const actNum=act=>String(acts.indexOf(act)+1).padStart(2,'0');
const chapter=act=>'第 '+actNum(act)+' 幕　'+act;
const bind=(root,attr,fn)=>$(root).querySelectorAll('['+attr+']').forEach(b=>b.onclick=e=>{e.stopPropagation();fn(b.getAttribute(attr),b)});
const button=(attr,value,body,cls='note')=>'<button class="'+cls+'" '+attr+'="'+value+'">'+body+'</button>';
const portrait=(id)=>'<div class="portrait" data-who="'+id+'"></div>';
const known=id=>id==='me'||has(bios[id][0])||state.seen.includes(id);
const urgent=()=>has('show')&&!has('rescue');
function proximity(id){
  near=id;
  const goal=focus()?.spot;
  $('near').hidden=!id||map||!!reading||(!has('register')&&id!==goal);
  $('near').querySelector('span').textContent=id===goal?(state.pending?'继续推理':focus().goal):(cast[id]?'和'+labels[id]+'聊聊':'查看'+(labels[id]||'这里'));
}
function pause(){
  stage?.pause(!!reading||$('paper').open||document.hidden);
  clearTimeout(autoTimer);
  if(auto&&reading&&!$('paper').open&&!document.hidden)queueAuto();
}
function sync(load=false){
  const s=focus();
  $('room').textContent=reading?'月见座':$('room').dataset.place||'月见座';
  $('chapter').textContent=s?chapter(s.act):'剧终　川濑町';
  $('objective').textContent=state.pending?(s.puzzle?'继续复原现场':'继续核对证据'):s?.goal||'剧终 · 谢幕以后';
  $('why').textContent=s?(state.pending?(labTitles[s.puzzle]||'用已取得的线索完成推理。'):s.why):'可以四处走走，找熟人聊聊，或翻手记重读。';
  $('route').querySelector('span').textContent=!s?'手记':state.pending?'继续':'带路';
  $('tutorial').hidden=has('register')||map||!!reading;
  $('tutorial').textContent='点地面走动 · 点金色名字交谈';
  $('atlas').hidden=!!reading;
  $('atlas').querySelector('span').textContent=map?'收起':'全图';
  $('novel').hidden=!reading;
  $('play').dataset.step=s?.id||'end';
  if(stage)stage.setState({
    suzu:urgent()?'hidden':has('rescue')?'mirror':'stage',away:period()===3,
    missingCash:has('alarm'),covered:has('counter'),focus:s?.spot,
    seen:state.seen, ...(load&&state.pos?{position:state.pos}:{})
  });
  proximity(near);pause();
}
function modal(title,html,kind='sheet',onExit=null){
  panel=kind;modalExit=onExit;$('heading').textContent=title;$('sheet').innerHTML=html;
  $('paper').dataset.view=kind;
  if(!$('paper').open)$('paper').showModal();
  $('paper').scrollTop=0;pause();
}
function closePaper(){
  const callback=modalExit;modalExit=null;panel='';
  $('paper').close();$('sheet').replaceChildren();
  if(callback)callback();pause();
}
$('close').onclick=closePaper;
$('paper').oncancel=e=>{e.preventDefault();closePaper()};
function begin(restart=false){
  if(restart||!state)state=fresh();
  unlock();$('poster').hidden=true;$('play').hidden=false;
  stage=createTheater($('theater'),{
    onRoom:name=>{$('room').dataset.place=name;if(!reading)$('room').textContent=name},
    onUse:visit,onNear:proximity,onStep:()=>sound('step'),
    onMove:pos=>{state.pos=pos;$('tutorial').hidden=true},
    onMap:open=>{map=open;$('atlas').querySelector('span').textContent=map?'收起':'全图';proximity(near);$('tutorial').hidden=true}
  });
  sync(true);
  if(state.reading&&byId[state.reading.id])read(byId[state.reading.id],'main',state.reading);
  else if(state.pending)resumePuzzle();
  else if(!focus())ending();
  else if(!focus().spot)read(focus());
  save();
}
if(state){
  const s=focus();
  $('start').querySelector('span').textContent=s?'继续故事':'谢幕以后';
  $('invite').innerText=s?chapter(s.act)+'\n'+(state.reading?s.title:s.goal):'案件已解开。\n重回月见座，听听大家的近况。';
  $('reset').hidden=false;
}
if(!storageOK)$('saveNote').textContent='当前浏览器未允许保存，离开页面会丢失进度';
$('start').onclick=()=>begin();
if(!state)$('start').querySelector('span').textContent='入场彩排';
$('start').disabled=false;
$('reset').onclick=()=>{
  modal('重新入场','<div class="stack"><p class="copy">重新开始会覆盖长篇版这次演出的存档。回到收到电话那天吗？</p><div class="row"><button id="no" class="secondary">保留存档</button><button class="primary" id="yes">重新开始</button></div></div>');
  $('no').onclick=closePaper;$('yes').onclick=()=>{closePaper();begin(true)};
};
function toggleMap(){
  if(!stage||reading||$('paper').open)return;
  stage.toggleMap();sound('paper');
}
$('atlas').onclick=toggleMap;
$('near').onclick=()=>stage.use();
function travel(id){
  chatTarget=null;
  if(map)stage.toggleMap(false);
  if(id){state.focus=id;sync();save()}
  if(state.pending)return resumePuzzle();
  const s=focus();
  if(!s)return notebook();
  if(!s.spot)return read(s);
  if(near===s.spot)visit(near);
  else stage.go(s.spot,true);
}
$('goal').onclick=()=>notebook(0);
$('route').onclick=()=>travel();
function side(id,part=period()){
  if(urgent())return {id,spot:id,title:'先找到铃',pic:'door',lines:[['me','这边托给工作人员。我得先去找铃。'+focus().why]]};
  if(conversations[id]){
    const info=conversations[id][part];
    if(!info)return null;
    return {id:id+'-'+part,spot:id,title:info.title,pic:id==='suzu'&&!part?'cover':places[id],lines:[...info.intro,['ask','想聊聊什么？',info.options]]};
  }
  if(!observations[id])return null;
  const [title,lines]=observations[id][part===3?2:part?1:0];
  return {id:id+'-'+part,spot:id,title,lines,pic:places[id]};
}
function visit(id){
  if(reading||$('paper').open)return;
  if(map)stage.toggleMap(false);
  if(!state.seen.includes(id))state.seen.push(id);
  const chat=chatTarget===id;chatTarget=null;
  const s=!chat&&available(state.done).find(o=>o.spot===id);
  if(s&&(!state.pending||state.pending===s.id)){
    state.focus=s.id;
    if(state.pending)return resumePuzzle();
    return read(s);
  }
  const story=side(id);
  if(story)return read(story,'side');
}
// Two adjacent short lines can be read together, without erasing pauses,
// scripted buttons, change of background, or the entrance of a new speaker.
function pages(lines){
  const out=[];
  for(const row of lines){
    if(row[0]==='ask'){out.push({question:row[1],options:row[2]});continue}
    const last=out.at(-1);
    if(last?.lines?.length===1 && !last.action&&!row[3]&&last.pic===row[2]&&
       last.lines[0][1].length+row[1].length<=53 && !/声锣|四十秒/.test(last.lines[0][1]+row[1])){
      last.lines.push(row);
    }else out.push({lines:[row],pic:row[2],action:row[3]});
  }
  return out;
}
function read(story,kind='main',saved=null){
  reading={story,kind,parts:pages(story.lines),cursor:saved||{id:story.id,n:0,asked:{},branch:null}};
  if(kind==='main')state.reading=reading.cursor;
  if(kind==='side'||kind==='memory')reading.cursor.asked=state.topics[story.id]||{};
  sync();renderPage();
}
function whoFace(who,story){
  if(who==='suzu'){
    if(['rescue','mWater','mPaper','mMother','mAnswer'].includes(story.id))return 'sad';
    if(!['meet','practice','reply','ending','sunrise'].includes(story.id)&&story.pic!=='morning')return 'quiet';
  }
  if(who==='chiyo'&&story.pic==='morning')return 'happy';
  if(['n','me'].includes(who)&&story.pic==='morning')return 'smile';
  return who;
}
function queueAuto(){
  clearTimeout(autoTimer);
  if(!auto||!reading||!display?.lines||display.action||$('paper').open||document.hidden)return;
  const len=display.lines.reduce((a,r)=>a+r[1].length,0);
  autoTimer=setTimeout(advance,Math.max(2450,len*189+720));
}
function setAuto(v){auto=v;$('readMode').textContent=v?'暂停连读':'连读';queueAuto()}
function renderPage(){
  const {story,kind,parts,cursor:c}=reading,mainPage=parts[c.n];
  const replies=c.branch?pages(mainPage.options[c.branch.option][1]):null;
  const current=replies?replies[c.branch.at]:mainPage;
  display=current;
  const ask=!!current.options, [who,words]=current.lines?.[0]||['me',current.question];
  const last=!replies&&c.n===parts.length-1;
  const pic=current.pic||story.pic;
  $('image').hidden=!pic;$('image').dataset.pic=pic;
  $('face').dataset.who=whoFace(who,story);
  $('speaker').textContent=cast[who][0];$('identity').textContent=ask?'我想问':cast[who][1];
  $('line').textContent=words;
  if(current.lines?.length>1){
    const [other,extra]=current.lines[1],p=document.createElement('div');
    p.className='reply';
    if(other!==who&&other!=='n'){
      const b=document.createElement('b');b.textContent=cast[other][0];p.append(b);
    }
    p.append(extra);$('line').append(p);
  }
  $('sceneName').textContent=(kind==='replay'||kind==='memory'?'回读 · ':kind==='side'?'闲话 · ':'')+story.title;
  $('exitRead').hidden=kind==='main';
  $('exitRead').textContent=kind==='side'?'结束':'返回手记';
  $('readMode').hidden=ask;
  $('folio').textContent=replies?(c.branch.at+1)+' / '+replies.length:(c.n+1)+' / '+parts.length;
  $('back').disabled=!c.n&&!c.branch;
  const action=current.action||'';
  let label='继续';
  if(last)label=kind==='replay'?'回到手记':kind==='side'?'继续探索':story.puzzle?'动手复原':story.hearing?'核对证据':story.id==='intro'?'进入月见座':story.id==='ending'?'谢幕':'继续探索';
  if(replies&&c.branch.at===replies.length-1)label='回到话题';
  const answered=c.asked[c.n]||[];
  if(ask)label=last?(kind==='memory'?'返回手记':'聊完了'):'接着听';
  $('advance').disabled=ask&&!answered.length&&kind==='main';
  $('advance').textContent=action||label;
  $('advance').classList.toggle('special',!!action||last||ask);
  $('topics').hidden=!ask;
  $('topics').innerHTML=ask?current.options.map(([name],i)=>button('data-reply',i,(answered.includes(i)?'✓　':'')+name,answered.includes(i)?'asked':'')).join(''):'';
  if(ask){
    bind('topics','data-reply',i=>{c.branch={option:+i,at:0};renderPage()});
    if(!answered.length&&kind==='main')$('advance').textContent='先选一个问题';
  }
  $('novel').classList.toggle('asking',ask);
  $('line').scrollTop=0;
  if(kind!=='replay')save();
  if(['practice','show'].includes(story.id)&&/^第[一二三]声锣/.test(words))sound('gong');
  else if(/咚、咚|笃笃/.test(words))sound('knock');
  else sound('click');
  queueAuto();
}
function advance(){
  if(!reading||$('paper').open||$('advance').disabled)return;
  const {parts,cursor:c,kind,story}=reading;
  if(c.branch){
    if(c.branch.at+1<pages(parts[c.n].options[c.branch.option][1]).length)c.branch.at++;
    else{
      const asked=c.asked[c.n]||=[];
      if(!asked.includes(c.branch.option))asked.push(c.branch.option);
      if(kind==='side'||kind==='memory')state.topics[story.id]=c.asked;
      c.branch=null;
    }
  }else if(c.n+1<parts.length)c.n++;
  else return finishReading();
  renderPage();
}
function previous(){
  if(!reading)return;
  const c=reading.cursor;
  if(c.branch){if(c.branch.at)c.branch.at--;else c.branch=null}
  else if(c.n)c.n--;
  renderPage();
}
function finishReading(){
  const {kind,story}=reading;
  clearTimeout(autoTimer);reading=null;display=null;
  if(kind==='memory'){sync();notebook(2);$('paper').scrollTop=bookScroll;return}
  if(kind==='replay'){sync();notebook(3,selectedAct);$('paper').scrollTop=bookScroll;return}
  if(kind==='side'){save();sync();return}
  state.reading=null;
  if(story.puzzle||story.hearing){state.pending=story.id;save();sync();return resumePuzzle()}
  complete(story);
}
function complete(story){
  if(!has(story.id))state.done.push(story.id);
  state.last=story.id;state.pending=null;
  const next=nextScene(state.done);
  state.focus=next?.id||null;
  save();sync();
  if(!next)return ending();
  if(!next.spot)return read(next);
  if(available(state.done).length>1)flash('两条线索可查 · 点任务选择先去哪儿');
  else if(story.act!==next.act)flash(chapter(next.act));
  else if(story.id==='register')flash('手记里点「人物」，可以找人闲聊');
  else if(story.note)flash('记入手记 · '+story.note[0]);
}
$('novel').onclick=e=>{
  if(e.target.closest('#topics'))return;
  if(e.target.closest('#back'))return previous();
  if(e.target.closest('#exitRead'))return finishReading();
  if(e.target.closest('#readMode'))return setAuto(!auto);
  if(display?.options&&!e.target.closest('#advance'))return;
  advance();
};
new ResizeObserver(([e])=>{
  $('image').style.setProperty('--sceneW',(e.contentRect.height*1.6)+'px');
  $('image').style.setProperty('--sceneH',(e.contentRect.width/1.6)+'px');
}).observe($('image'));

// A finding and the interpretation of that finding are deliberately separate.
// Each objection can be tried again, without spending evidence or losing progress.
function resumePuzzle(){
  const s=byId[state.pending];
  if(!s)return;
  if(s.hearing)return examine(s);
  modal(labTitles[s.puzzle],'<div id="experiment"></div>','lab');
  mountPuzzle(s.puzzle,$('experiment'),()=>{
    closePaper();sound('paper');complete(s);
  },state.pieces[s.id],p=>{state.pieces[s.id]=p;save()});
}
function examine(s){
  const proof=proofs[s.hearing];
  const record=state.checks[s.id]??={at:0,selected:[],explanation:''};
  const q=proof[record.at];
  const options=q.evidence?q.evidence.map(id=>byId[id].note):q.options;
  const solved=record.right;
  const count=q.answers.length;
  modal('当面对证　'+(record.at+1)+' / '+proof.length,
    '<section id="proof" class="stack"><div class="row"><div class="mini portrait" data-who="'+q.who+'"></div><h3>'+q.claim+'</h3></div>'+
    '<p class="copy">'+q.question+(count===1?'':'　选出 '+count+' 项。')+'</p>'+
    options.map(([name,detail],i)=>button('data-evidence',i,'<b>'+name+'</b>'+(q.evidence?'<p>'+detail+'</p>':''),'note'+(record.selected.includes(i)?' marked':''))).join('')+
    '<p class="nudge" id="reply" role="status">'+record.explanation+'</p><div class="row"><button class="secondary" id="remind">提示</button>'+
    '<button class="primary" id="argue">'+(solved?'接着说':(q.evidence?'出示证据':'回答'))+'</button></div></section>','proof');
  $('proof').dataset.scene=s.hearing;
  const show=msg=>{$('reply').textContent=record.explanation=msg;$('reply').scrollIntoView({block:'nearest'});save()};
  const update=()=>{
    for(const b of $('proof').querySelectorAll('[data-evidence]')){
      const on=record.selected.includes(+b.dataset.evidence);
      b.setAttribute('aria-pressed',on);b.classList.toggle('marked',on);b.disabled=record.right||false;
    }
    $('argue').disabled=record.selected.length!==count;
    $('remind').disabled=!!record.right;save();
  };
  bind('proof','data-evidence',i=>{
    const j=record.selected.indexOf(+i);
    if(j>=0)record.selected.splice(j,1);
    else{if(record.selected.length===count)record.selected.shift();record.selected.push(+i)}
    update();
  });
  $('remind').onclick=()=>{
    record.hint=(record.hint||0)+1;
    show(record.hint>1?'可选「'+q.answers.map(i=>options[i][0]).join('」和「')+'」。':q.hint);
  };
  $('argue').onclick=()=>{
    if(record.right){
      if(record.at+1===proof.length){closePaper();complete(s);return}
      Object.assign(record,{at:record.at+1,right:false,hint:0,explanation:'',selected:[]});save();examine(s);return;
    }
    const wrong=record.selected.find(i=>!q.answers.includes(i));
    if(wrong!=null){show(q.evidence?q.miss:options[wrong][1]);return}
    record.right=true;sound('paper');show(q.success);update();$('argue').textContent='接着说 →';
  };
  update();
}
function noteCard(s){
  if(!s?.note)return '';
  const [head,body,source]=s.note;
  return '<div class="note"><small>'+source+'</small><b>'+head+'</b><p>'+body+'</p></div>';
}
function actMenu(history,act){
  const active=acts.filter(a=>history.some(s=>s.act===a));
  return '<div class="row sectionNav"><button id="older" class="secondary" aria-label="上一幕">‹</button><select aria-label="选择幕次" id="sections">'+active.map(a=>'<option '+(a===act?'selected':'')+' value="'+a+'">'+chapter(a)+'</option>').join('')+'</select><button id="newer" class="secondary" aria-label="下一幕">›</button></div>';
}
function notebook(page=0,act=null){
  const s=focus();
  const history=state.done.map(id=>byId[id]);
  const recent=history.filter(o=>o.note).reverse(),now=s?.act||acts.at(-1);
  const tabs=['进展','证据','人物','回读','操作'];
  tab=page;selectedAct=act;
  const canGo=!reading;
  let content='';
  if(page===0){
    content='<div class="note"><small>'+chapter(now)+'</small><b>'+(s?.goal||'案件已解开')+'</b><p>'+(s?.why||'今后有空，随时回到月见座。')+'</p></div>';
    if(s&&canGo)content+=state.pending?button('data-route',s.id,'继续解谜 →','primary'):available(state.done).sort((a,b)=>Number(b.id===s.id)-Number(a.id===s.id)).map((o,i)=>button('data-route',o.id,i?'也可先去 · '+o.goal:'带我过去 →',i?'secondary':'primary')).join('');
    if(s&&actPrompts[now])content+='<div class="copy chapterQuestion">'+actPrompts[now]+'</div>';
    if(has('alarm'))content+='<div class="case-title"><small>月见座 · 两场义演</small><strong>一只空箱，为什么值得再偷一次？</strong></div>';
    const past=findings.filter(([id])=>has(id)).reverse();
    if(past.length)content+='<details class="recap" '+(!s?'open':'')+'><summary>查到这里 · '+past.length+' 条进展</summary><div>'+
      past.map(([id,name,body])=>'<article><small>第 '+actNum(byId[id].act)+' 幕</small><b>'+name+'</b><p>'+body+'</p></article>').join('')+'</div></details>';
    const last=recent.slice(0,3);
    if(last.length)content+='<strong>刚查到的事</strong>'+last.map(noteCard).join('');
    if(!storageOK)content+='<p class="nudge">浏览器未允许存档，离开会丢失进度。</p>';
  }
  if(page===1||page===3){
    const list=page===1?history.filter(x=>x.note):history;
    if(!list.length)content='<p class="copy">读完一段故事后，就能在这里翻阅。</p>';
    else{
      if(!list.some(o=>o.act===act))act=list.at(-1).act;
      selectedAct=act;
      if(page===1)content='<input type="search" id="lookup" autocomplete="off" placeholder="查全部 '+list.length+' 条证据 · 输入人名或物件" aria-label="跨幕搜索已得证据"><div id="matches" class="stack" hidden></div>';
      content+='<div id="chapters" class="stack">'+actMenu(list,act);
      for(const item of list.filter(x=>x.act===act)){
        if(page===1)content+=noteCard(item);
        else{
          const extra=item.puzzle?'　·　现场复原':item.hearing?'　·　对证':'';
          content+=button('data-read',item.id,'<small>'+labels[item.spot]+extra+'</small><b>'+item.title+'　›</b>').replace('undefined','来电');
        }
      }
      content+='</div>';
      if(!canGo&&page===3)content+='<p class="copy">点章节回看文字，或点「读到这里」翻阅当前对白。</p>';
    }
    if(page===3&&reading)content+=button('data-log','all','读到这里 · 本段对白','secondary');
  }
  if(page===2){
    if(!s&&canGo)content+='<p class="copy">演出前后，大家还有些话想说。错过的闲聊也能在这里补上。</p>';
    for(const [id,[name,role]] of Object.entries(cast)){
      if(id==='n'||!known(id))continue;
      const topics=state.topics[id+'-'+period()];
      const total=Object.values(topics||{}).flat().length;
      const info=conversations[id]?.[period()];
      const hasTalk=canGo&&info&&!urgent();
      const bio='<div class="row">'+portrait(id)+'<div class="person"><b>'+name+'　<span class="stamp">'+role+'</span></b><p>'+bios[id][1]+'</p></div></div>';
      content+=hasTalk?button('data-chat',id,bio+'<div class="talk-link">'+info.title+'　·　'+total+' / '+info.options.length+'　去找'+name+' →</div>'):'<div class="note">'+bio+'</div>';
      if(!s&&canGo&&conversations[id]){
        const older=conversations[id].slice(0,3).map((c,i)=>{
          const asked=Object.values(state.topics[id+'-'+i]||{}).flat().length;
          return button('data-memory',id+'-'+i,['演出前','散场后','查案中'][i]+'　'+c.title+'　'+asked+' / '+c.options.length+'　›','memory-link');
        });
        content+='<details class="recap"><summary>回听和'+name+'的闲聊</summary>'+older.join('')+'</details>';
      }
    }
    if(s)content+='<p class="copy">同一个人，换个时候也许有新话题。闲谈不会错过主线。</p>';
  }
  if(page===4)content='<div class="copy stack"><p>金色名字是当前目标。点人物或物件会走去调查，也可按住拖动或用方向键、WASD 移动。靠近后按 E。</p><p>M 打开全图，点击地图可走到指定位置。点下方的任务看进展，点「带路」前往目的地。</p><p>点画面、空格或回车翻页，左方向键回看。「连读」会在需要选择或动手时停下。问完一个问题可以继续追问。</p><p>按 J 翻手记。复原现场没有计时，随时可退出，回去接着试。最后一级提示会说明完整做法。</p><p>本机浏览器自动保存。旧短篇存档单独保留，不会覆盖。没有现实倒计时。</p></div>';
  modal('遥的手记','<div class="tabs">'+tabs.map((t,i)=>'<button aria-selected="'+(i===page)+'" data-tab="'+i+'">'+t+'</button>').join('')+'</div><div class="stack">'+content+'</div>','journal');
  bind('sheet','data-tab',i=>notebook(+i));
  bind('sheet','data-route',id=>{closePaper();travel(id)});
  bind('sheet','data-memory',entry=>{
    const [id,part]=entry.split('-');
    bookScroll=$('paper').scrollTop;closePaper();if(map)stage.toggleMap(false);
    read(side(id,+part),'memory');
  });
  bind('sheet','data-chat',id=>{closePaper();if(map)stage.toggleMap(false);chatTarget=id;stage.go(id,true)});
  bind('sheet','data-log',()=>transcript(reading.story,reading.cursor.n));
  bind('sheet','data-read',id=>{
    if(reading)return transcript(byId[id]);
    bookScroll=$('paper').scrollTop;closePaper();if(map)stage.toggleMap(false);read(byId[id],'replay');
  });
  if($('lookup'))$('lookup').oninput=e=>{
    const needle=e.target.value.trim(),mt=$('matches');
    mt.hidden=!needle;$('chapters').hidden=!!needle;
    if(!needle)return;
    const found=recent.filter(item=>item.note.join(' ').includes(needle));
    mt.innerHTML=found.length?found.map(item=>'<div><small>'+chapter(item.act)+'</small>'+noteCard(item)+'</div>').join(''):'<p class="copy">已取得的证据里还没找到。可以换个短一点的词试试。</p>';
  };
  if($('sections')){
    const el=$('sections');
    el.onchange=()=>notebook(page,el.value);
    for(const [b,d] of [['older',-1],['newer',1]]){
      $(b).disabled=!el.options[el.selectedIndex+d];
      $(b).onclick=()=>notebook(page,el.options[el.selectedIndex+d].value);
    }
  }
}
function transcript(story,last=Infinity){
  const cursor=reading?.story===story?reading.cursor:null;
  const lines=pages(story.lines).slice(0,last+1).flatMap((p,n)=>{
    if(p.lines)return p.lines;
    const rows=[];
    for(const [i,[option,replies]] of p.options.entries()){
      const inProgress=cursor?.n===n&&cursor.branch?.option===i;
      if(cursor&&!inProgress&&!cursor.asked[n]?.includes(i))continue;
      rows.push(['me','〔'+option+'〕'],...(inProgress?pages(replies).slice(0,cursor.branch.at+1).flatMap(r=>r.lines):replies));
    }
    return rows;
  });
  modal(story.title,'<div class="stack copy">'+lines.map(([who,s])=>'<p><b>'+cast[who][0]+'　</b>'+s+'</p>').join('')+'<button id="backBook" class="secondary">回手记</button></div>','transcript');
  $('backBook').onclick=()=>notebook(3,selectedAct);
}
function ending(){
  modal('剧终 · 月见座','<div class="endcard"><svg><use href="#i-moon"/></svg><p>那年夏天，我又在川濑町<br>多住了一个星期。</p></div><div class="stack"><button id="again" class="primary">按幕回读</button><button id="wander" class="secondary">留在这里，听大家聊聊后来</button></div>','ending');
  $('again').onclick=()=>notebook(3);$('wander').onclick=closePaper;
}
$('journal').onclick=()=>{sound('paper');notebook(0)};
window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
  const k=e.key.toLowerCase();
  if($('paper').open){
    if(k==='j'&&panel==='journal')closePaper();
    return;
  }
  if(!stage){if(k==='enter'&&!e.target.closest('button'))begin();return}
  if(k==='j')return notebook(0);
  if(k==='m'||(k==='escape'&&map))return toggleMap();
  if(!reading)return;
  if(display?.options&&/^[1-9]$/.test(k))return $('topics').children[+k-1]?.click();
  if(['enter',' ','arrowright','arrowleft'].includes(k)){
    if(['enter',' '].includes(k)&&e.target.matches('button:focus-visible:not(#route):not(#advance):not(#near)'))return;
    e.preventDefault();k==='arrowleft'?previous():advance();
  }
});
window.addEventListener('pagehide',()=>{save();audio?.suspend()});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){save();audio?.suspend()}else if(stage)unlock();
  pause();
});
