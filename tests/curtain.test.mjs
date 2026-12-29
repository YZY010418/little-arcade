import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {scenes,byId,findings,acts,actPrompts,cast,bios,labels,places,phase,groups,available,nextScene} from '../site/games/curtain/case.mjs';
import {createTheater} from '../site/games/curtain/theater.mjs';
import {conversations} from '../site/games/curtain/conversations.mjs';
import {observations} from '../site/games/curtain/observations.mjs';
import {labTitles,mountPuzzle} from '../site/games/curtain/lab.mjs';
import {proofs} from '../site/games/curtain/proofs.mjs';
const css=readFileSync(new URL('../site/games/curtain/style.css',import.meta.url),'utf8');
const pictures=new Set([...css.matchAll(/data-pic="(\w+)"/g)].map(m=>m[1]));
assert.equal(typeof mountPuzzle,'function');
assert.equal(Object.keys(byId).length,scenes.length);
assert.equal(acts.length,12);
assert.equal(scenes[0].id,'intro');
assert.equal(scenes.at(-1).id,'ending');
const wordCount=text=>text.match(/\p{Script=Han}/gu)?.length||0;
let lines=0,chars=0,questions=0;
function validate(id,script){
  assert.ok(script?.length,id);
  for(const [who,text,pic] of script){
    assert.ok(typeof text==='string' && text.trim(),id);
    assert.doesNotMatch(text,/献花|自己的月亮|蓝联|红联|undefined/);
    chars+=wordCount(text);
    if(who==='ask'){
      questions++;
      assert.ok(pic.length>=2,id);
      for(const [option,replies] of pic){assert.ok(option);validate(id,replies)}
    }else{
      lines++;
      assert.ok(cast[who],id+' / '+who);
      if(pic)assert.ok(pictures.has(pic),id+' / '+pic);
    }
  }
}
let notes=0,rounds=0;
const puzzles=[],hearings=[];
for(const s of scenes){
  const {id,spot,title,goal,why,act,pic,puzzle,hearing,note}=s;
  assert.ok(title&&goal&&why&&actPrompts[act],id);
  if(spot)assert.ok(labels[spot]&&places[spot],spot);
  assert.ok(pictures.has(pic),id+' / '+pic);
  validate(id,s.lines);
  if(note){assert.equal(note.length,3);assert.ok(note.every(Boolean));notes++}
  if(puzzle){puzzles.push(puzzle);assert.ok(labTitles[puzzle]&&note,id)}
  if(hearing){
    hearings.push(hearing);
    for(const q of proofs[hearing]){
      rounds++;
      assert.ok(cast[q.who]&&q.claim&&q.question&&q.hint&&q.success,id);
      assert.ok(q.answers.length>0 && q.answers.length<(q.evidence||q.options).length);
      assert.equal(new Set(q.answers).size,q.answers.length);
      for(const n of q.answers)assert.ok((q.evidence||q.options)[n],id);
      if(q.evidence)assert.ok(q.miss&&q.answers.length===2);
      else q.options.forEach(([title,reply],i)=>assert.ok(title&&(q.answers.includes(i)||reply),id));
    }
  }
}
assert.deepEqual(puzzles.sort(),Object.keys(labTitles).sort());
assert.deepEqual(hearings.sort(),Object.keys(proofs).sort());
assert.equal(puzzles.length,8);
assert.equal(rounds,11);
const main={lines,chars,questions};
let checkpoint=-1;
for(const [id,title,recap] of findings){
  const i=scenes.indexOf(byId[id]);
  assert.ok(i>checkpoint&&title&&recap,id);
  checkpoint=i;
}
assert.ok(main.chars>35000 && scenes.length>=100);
// All orders of paired leads have to converge. A later answer must never need
// a note from an optional dialogue, an unfinished scene or a future act.
for(let mask=0;mask<2**groups.length;mask++){
  const done=[];
  while(done.length<scenes.length){
    const choices=available(done);
    assert.equal(choices[0],nextScene(done));
    const group=groups.findIndex(g=>g.includes(choices[0].id));
    const scene=choices.length>1 && (mask & (1<<group))?choices.at(-1):choices[0];
    assert.ok(!done.includes(scene.id));
    for(const q of proofs[scene.hearing]||[])for(const clue of q.evidence||[]){
      assert.ok(done.includes(clue)&&byId[clue].note,scene.id+' needs '+clue);
    }
    done.push(scene.id);
  }
  assert.deepEqual(available(done),[]);
}
let chats=0,topics=0,inspections=0;
for(const [actor,[id,bio]] of Object.entries(bios)){
  assert.ok(cast[actor]&&byId[id]&&bio);
  if(actor==='me')continue;
  for(let i=0;i<(actor==='shima'?3:4);i++){
    const chat=conversations[actor][i];
    assert.ok(chat.title);
    validate(actor,chat.intro);
    chats++;
    for(const [topic,reply] of chat.options){
      assert.ok(topic);validate(actor,reply);topics++;
    }
  }
}
for(const [spot,place] of Object.entries(places)){
  assert.ok(pictures.has(place),place);
  if(conversations[spot])continue;
  assert.equal(observations[spot].length,3);
  for(const [title,script] of observations[spot]){
    assert.ok(title);validate(spot,script);inspections++;
  }
}
console.log({scenes:scenes.length,main,notes,rounds,topics,chats,inspections,totalChars:chars,lines});
// Exercise puzzle inputs and persisted progress through the same event handler
// as the player. Reopening should keep hints and must not grant completion twice.
const moves={
  route:{bend:1,pull:1,arrive:[31,32,33,34],sign:2,gap:[1,2,3,4]},
  seal:{frame:[2,0,3,1]},
  shadow:{person:[36,32,30],box:[40,45],lift:[4,3,2]},
  sync:{start:[15,16,17],answer:[31,32,33,34],cause:2},
  ledger:[['slip',[2,3]],['group',1],['slip',[0,5]],['group',2],['slip',[1,4]],['cash',0]],
  base:{stand:1,angle:1,push:[15,20]},
  cart:{theatre:1,river:5,gain:[3,4,5],span:1},
  board:{block:[1,2,3,4,11,12,16,23],who:2}
};
for(const [id,path] of Object.entries(moves)){
  let listener,root,progress,committed=0;
  globalThis.document={createElement:()=>({
    dataset:{},scrollIntoView(){},classList:{add(){}},contains:()=>true,
    addEventListener(event,fn){if(event==='click')listener=fn},
    querySelectorAll:()=>[],querySelector:()=>({scrollIntoView(){}})
  })};
  const open=()=>mountPuzzle(id,{replaceChildren:r=>{root=r}},()=>committed++,progress,s=>{progress=s});
  function press(lab,val=0){
    assert.ok(root.innerHTML.includes('data-lab="'+lab+'" data-val="'+val+'"'),id+' / '+lab+' '+val);
    listener({target:{closest:()=>({dataset:{lab,val:String(val)},matches:()=>false})}});
  }
  open();press('try');assert.equal(progress.done,false,id);
  press('hint');press('reset');open();assert.equal(progress.hint,1);
  for(const [key,values] of Array.isArray(path)?path:Object.entries(path)){
    for(const value of [values].flat())press(key,value);
    open();
  }
  press('try');assert.equal(progress.done,true,id);open();
  press('finish');press('finish');assert.equal(committed,1);
}
// Walk through the actual theatre with a no-op rendering surface.
let raf,now=0,position,used;
const noop=()=>{};
globalThis.matchMedia=()=>({matches:true});globalThis.devicePixelRatio=1;
globalThis.requestAnimationFrame=fn=>{raf=fn;return 1};globalThis.cancelAnimationFrame=noop;
globalThis.ResizeObserver=class{observe(){}disconnect(){}};
const ctx=new Proxy({createRadialGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]??noop});
const element={addEventListener:noop,removeEventListener:noop,getContext:()=>ctx,clientWidth:390,clientHeight:550};
globalThis.window=element;globalThis.document={createElement:()=>element};
const game=createTheater(element,{onUse:id=>used=id,onMove:p=>position=p});
const visited=new Set();
function walk(target,id){
  used=null;
  game.setState({focus:target,suzu:visited.has('rescue')?'mirror':visited.has('show')?'hidden':'stage',
    missingCash:visited.has('alarm'),covered:visited.has('counter'),away:phase(id)===3,seen:[]});
  game.go(target);
  let ticks=0;
  while(raf&&ticks++<550){const fn=raf;raf=null;fn(now+=32)}
  assert.equal(used,target,id+' / '+target);
  assert.ok(position?.x>0&&position?.y>0);
}
for(const target of Object.keys(labels))walk(target,'intro');
for(const {id,spot} of scenes){
  if(spot)walk(spot,id);
  visited.add(id);
}
game.destroy();
console.log('PASS Curtain: story, branches, clue dependencies, walking routes and all orders of parallel leads');
