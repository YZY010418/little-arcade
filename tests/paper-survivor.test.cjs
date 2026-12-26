const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const elements = new Map();
const stub = () => ({
  style: {}, addEventListener(){}, replaceChildren(){},
  getContext: () => ({setTransform(){}})
});
const context=vm.createContext({
  window:{}, innerWidth:390, innerHeight:730, devicePixelRatio:1,
  document:{createElement:stub, addEventListener(){}, getElementById(id){
    if(!elements.has(id)) elements.set(id,stub());
    return elements.get(id);
  }},
  localStorage:{getItem(){},setItem(){}},
  addEventListener(){}, setInterval(){}, requestAnimationFrame(){}, assert
});
vm.runInContext(fs.readFileSync('site/games/paper-survivor/game.js','utf8'),context);
vm.runInContext(`
  start();
  for(let i=0;i<3;i++){
    elapsed=player.nextStamp;
    updateNotebook(.01);
    player.x=player.stamp.x;player.y=player.stamp.y;
    updateNotebook(.01);
    assert.equal(player.stamp,null);
  }
  assert.equal(player.stamps,3);
  assert.equal(player.damage,22.5);
  assert.equal(player.rerolls,3);
  levelUp();
  const old=offered;
  $('reroll').onclick();
  assert.ok(offered.every(card=>!old.includes(card)));
  assert.equal(player.rerolls,2);
  choose(0);
  start();
  assert.equal(player.stamps,0);
  assert.equal(profile.stamps,3);
  upgrades[0].apply();
  upgrades[1].apply();
  checkAchievements();
  assert.ok(profile.unlocked.includes('fold'));
  spawn();
  const enemy=enemies[0];
  Object.assign(enemy,{x:80,y:0,hp:500,maxHp:500});
  for(let i=0;i<30;i++){elapsed+=.01;updateNotebook(.01);}
  assert.equal(enemy.hp,500-23-18*1.3);
  enemy.x=5;updateNotebook(.01);
  assert.equal(player.ink.length,0);
  assert.equal(enemy.hp,500-23-18*1.3-46);
  elapsed=36;updateNotebook(.01);
  assert.equal(player.blots.length,3);
  elapsed=38;updateNotebook(.01);
  assert.equal(player.hp,86);
  assert.equal(player.blots.length,0);
`,context);
console.log('PASS stamps, card refresh, upgrade synergy, piercing, trap, and ink warning.');
