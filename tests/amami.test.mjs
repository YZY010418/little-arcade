import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { initial, acts, chapters, people, witnesses, exhibits, sites, placeNames, steps,
  openPlace, routes, gain, has, puzzles, trial, nextStep, afterword, otherSide, finale } from '../site/games/amami/case.mjs';
import {waterfront,strip,coastLength,entrances,onRoad,roadX,outsideX,landmarkX,itinerary,
 doorstep,bayPoint,nearestRoad,pathBetween} from '../site/games/amami/coast.mjs';
const state=initial();
assert.equal(sites.length,10);
assert.equal(sites.length,placeNames.length);
assert.equal(people.length,6);
assert.equal(acts.length,chapters.length+1);
assert.deepEqual(placeNames.map((_,i)=>openPlace(state,i)),[true,true,false,true,false,true,false,false,true,true]);
assert.match(chapters[0],/站台广播里传了出来。\|PA>「澪/);
assert.match(exhibits.timer[4],/REC>「澪/);
assert.deepEqual(waterfront.map(d=>d.id),[0,8,3,9]);
for(let x=0;x<=coastLength;x+=.25){
  const state=onRoad(x);
  assert.ok(state.x>=0&&state.x<=100);
  assert.ok(Math.abs(roadX(state.place,state.x)-x)<1e-6);
  const pt=bayPoint(x);
  assert.ok(pt[0]>=0&&pt[0]<=1536&&pt[1]>=0&&pt[1]<=1024);
  assert.ok(nearestRoad(...pt).distance<1e-6);
}
assert.equal(pathBetween(9,532),pathBetween(532,9));
assert.equal(outsideX({place:1,x:94}),outsideX({place:2,x:10}));
assert.deepEqual(itinerary(2,1).map(l=>l.door),[1]);
assert.deepEqual(itinerary(0,2).map(l=>l.door),[1,2]);
assert.deepEqual(itinerary(2,7).map(l=>l.door),[1,8,7]);
for(const {room,x} of entrances){
  assert.equal(landmarkX(room),x);
  assert.ok(routes[room].includes(onRoad(x).place));
}
for(const from of sites.keys()){
  for(const to of sites.keys()){
    let current=from;
    for(const leg of itinerary(from,to)){
      if(strip(current))current=onRoad(leg.x).place;
      if(leg.door!==undefined){
        assert.ok(routes[current].includes(leg.door),'Invalid doorway '+current+' to '+leg.door);
        current=doorstep(current,leg.door).place;
        assert.equal(current,leg.door)
      }
    }
    assert.equal(current,to,'Path from '+from+' to '+to);
  }
}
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
  const reachable=new Set([0]);
  for(const point of reachable)for(const next of routes[point])if(openPlace(state,next))reachable.add(next);
  for(const i of sites.keys())assert.equal(reachable.has(i),openPlace(state,i));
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
for(const name of ['title','stage','world','actors','rain','panel','spots','action','goal','location','start','bay','course','atlas','radio','panorama','zoom']){
  assert.ok(html.includes('id="'+name+'"') && code.includes("'"+name+"'"),name);
}
console.log('PASS Amami: '+records.length+' records, witness chains, 100 on-foot routes, map projection, PA, optional epilogue and final deductions.');
