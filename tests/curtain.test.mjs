import assert from 'node:assert/strict';
import {steps,acts,questions,clues,cast,titles,labels,nextStep} from '../site/games/curtain/case.mjs';
import {scenes} from '../site/games/curtain/story.mjs';
import {createTheater} from '../site/games/curtain/theater.mjs';
import {mountPuzzle} from '../site/games/curtain/puzzles.mjs';
assert.equal(typeof mountPuzzle,'function');
const storyKeys=new Set(steps.map(([id])=>id));
assert.equal(steps.length,storyKeys.size);
let current='intro',length=0,visited=[];
for(const [id,destination,goal,why,act] of steps){
  assert.equal(current,id);visited.push(id);
  if(destination)assert.ok(labels[destination],destination);
  assert.ok(goal&&why&&acts[act]);
  if(id!=='trial'&&id!=='end'){
    assert.ok(titles[id]&&scenes[id]?.length,id);
    length+=scenes[id].length;
  }
  current=nextStep(id);
}
assert.equal(current,'end');
assert.ok(length>90);
for(const [name,lines] of Object.entries(scenes)){
  for(const [who,line] of lines){
    assert.ok(cast[who]&&typeof line==='string'&&line.length&&line.length<110,name);
  }
}
for(const name of Object.keys(clues))assert.ok(storyKeys.has(name));
for(const q of questions){assert.equal(q.options.length,3);assert.ok(q.options[q.answer]);assert.ok(q.options.every(([s,reply])=>s&&reply))}
assert.equal(nextStep('star'),'booth');assert.equal(nextStep('screen'),'shadowDone');assert.equal(nextStep('props'),'matchDone');
assert.match(scenes.intro[0][1],/私家侦探/);
assert.match(scenes.intro.flat().join(''),/献花/);
assert.match(scenes.rehearse.flat().join(''),/第三声锣/);
assert.match(scenes.show.flat().join(''),/门没有开/);
// Exercise the actual pathfinder in a browser-free environment with a no-op drawing surface.
let raf,now=0,position,used;
const noop=()=>{};
globalThis.matchMedia=()=>({matches:true});globalThis.devicePixelRatio=1;
globalThis.requestAnimationFrame=fn=>{raf=fn;return 1};globalThis.cancelAnimationFrame=noop;
globalThis.ResizeObserver=class{observe(){}disconnect(){}};
const ctx=new Proxy({createRadialGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]??noop});
const element={addEventListener:noop,removeEventListener:noop,getContext:()=>ctx,clientWidth:390,clientHeight:550};
globalThis.window=element;globalThis.document={createElement:()=>element};
const game=createTheater(element,{onUse:id=>used=id,onMove:p=>position=p});
for(const [id,target] of steps){
  if(!target)continue;
  used=null;
  game.setState({focus:target,suzu:visited.indexOf(id)<2?'stage':visited.indexOf(id)>8?'mirror':'hidden',seen:[]});
  game.go(target);
  let ticks=0;
  while(raf&&ticks++<550){const fn=raf;raf=null;fn(now+=32)}
  assert.equal(used,target,id);
  assert.ok(position?.x>0&&position?.y>0);
}
game.destroy();
console.log('PASS Curtain: '+length+' main story pages, all destinations, clues and deductions');
