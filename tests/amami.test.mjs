import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { initial, acts, chapters, people, witnesses, exhibits, sites, placeNames, steps,
  openPlace, routes, gain, has, puzzles, trial, nextStep, afterword, otherSide, finale } from '../site/games/amami/case.mjs';
const state=initial();
assert.equal(sites.length,8);
assert.equal(sites.length,placeNames.length);
assert.equal(people.length,6);
assert.equal(acts.length,chapters.length+1);
assert.deepEqual(placeNames.map((_,i)=>openPlace(state,i)),[true,true,false,true,false,true,false,false]);
const records=Object.keys(exhibits);
for(const [id,[title,source,entry,kind]] of Object.entries(exhibits)){
  assert.ok(title && source && entry && kind,id);
}
for(const person of Object.values(witnesses)){
  for(const [key,[reward,text]] of Object.entries(person.press)){
    assert.ok(records.includes(key),key);
    if(reward)assert.ok(records.includes(reward),reward);
    assert.ok(text.length>20);
  }
}
for(const [key] of steps)assert.ok(records.includes(key),key);
for(const [needs] of puzzles)for(const id of needs)assert.ok(records.includes(id),id);
for(const [,,answer] of trial)assert.ok(records.includes(answer),answer);
for(const act of [0,1,2,3,4]){
  state.act=act;
  assert.ok(nextStep(state));
  for(const i of sites.keys())if(openPlace(state,i))assert.ok(routes[i].some(j=>openPlace(state,j)));
  for(const id of [['stop','ticket','horn','permit','timer'],['book','key','rehearsal','photo','testimony','script','reflection'],['bell','sketch','located','ambush','call','circuit','seal'],['trust','file','original','auto','lie','punch'],trial.map(q=>q[2])][act]){
    assert.ok(gain(state,id),id);
    assert.equal(gain(state,id),false);
  }
  assert.deepEqual(JSON.parse(JSON.stringify(state)),state);
}
assert.ok(placeNames.every((_,i)=>openPlace(state,i)));
assert.ok(!has(state,'stars'));
assert.ok(trial.every(q=>has(state,q[2])));
assert.match(afterword,/二。〇。一/);
assert.match(otherSide,/委托费/);
assert.ok(finale.split('|').length>12);
const html=readFileSync(new URL('../site/games/amami/index.html',import.meta.url),'utf8');
const code=readFileSync(new URL('../site/games/amami/game.mjs',import.meta.url),'utf8');
for(const name of ['title','stage','world','actors','rain','panel','spots','action','goal','location','start']){
  assert.ok(html.includes('id="'+name+'"') && code.includes("'"+name+"'"),name);
}
console.log('PASS Amami: '+records.length+' records, witness chains, routes, optional epilogue and final deductions.');
