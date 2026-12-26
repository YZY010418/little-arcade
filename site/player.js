'use strict';

const games = {
  'amami': {
    title: '雨见站的末班车',
    edition: 'LAST TRAIN AT AMAMI',
    controls: '点地面、按住拖动或用方向键 / WASD 沿街行走。点门牌或在门前按 ↑ 进屋，向下走出门。点菱形、人物或按 E 调查。按 M 或点「全图」查看位置，点路面或地名沿路前往，途中可随时改方向。J 翻手记，空格或回车翻页。听完口供后可以出示物证。推理时先选证据，再核对。卡住时可以点「思路」。',
    save: '剧情只随调查推进，没有现实倒计时。章节、线索和走访记录自动保存在当前浏览器。可在手记里重读，结案后也可以返回镇上。'
  },
  'paper-survivor': {
    title: '纸上幸存者',
    edition: 'PAPER SURVIVOR',
    controls: '方向键 / WASD 移动，角色会自动攻击。手机可拖动摇杆。Esc 或 P 暂停；升级时选择新的技能。红印章能吸回灵感并恢复生命，每集齐三枚增加伤害和一次换牌机会。紫色墨圈填满前记得跑开。',
    save: '成绩与成就会保存在本机。返回游戏库会结束当前一局；再次进入时可以开始新的冒险。'
  },
  'otter-beat': {
    title: '海獭节拍',
    edition: 'OTTER BEAT',
    controls: '点画面或按空格。《落日巡游》里你是中间的海獭。兔子、企鹅各敲一下后轮到你，三人同时举槌就下一拍齐奏。冲浪看准浪头到板前点按起跳，烟花升顶时点一下。爵士餐厅先听猫指挥示范两拍，金星落到海獭头顶后，用两拍模仿。长音按住直到弓走完。选曲时可点「手势教学」逐个练习。多点会扣分。按 Esc 或 P 暂停。选曲页的设置里可以切换到经典双鼓，用 F / J 演奏。',
    save: '海边三首曲子各得 B 级（70,000 分）或以上，就能去爵士餐厅演奏三首新曲。每首曲子的最高分保存在本机。选曲页可试听、练习或调整判定偏移。'
  },
  'last-ember': {
    title: '最后一炉火',
    edition: 'LAST EMBER',
    controls: '方向键 / WASD、点击地图或触屏摇杆移动。靠近树木和矿石自动采集，靠近敌人自动攻击，回到炉旁自动卸货。按 E 与建筑互动，M 查看全图；升级防寒服保温，体温归零会冻住。点任务查看详情。熔炉升到 3 级、三塔修好后迎接暴风雪。击退巨兽后可继续第二章「北境来信」，跟随金旗救援、校准电台、搭建温室和接力传火。',
    save: '探索进度自动保存在当前浏览器。再次进入后选择「继续上次的远行」即可回到雪原。Esc 可暂停，装备按钮可查看与购买升级。'
  }
};

const gameId = new URLSearchParams(location.search).get('game');
const game = Object.hasOwn(games, gameId) ? games[gameId] : null;
const loading = document.getElementById('loading');
const help = document.getElementById('help-dialog');
const fullscreen = document.getElementById('fullscreen');
let frame;

if (game) {
  document.title = game.title + ' · 玩一会儿';
  document.getElementById('game-title').textContent = game.title;
  document.getElementById('game-edition').textContent = game.edition;
  document.getElementById('game-controls').textContent = game.controls;
  document.getElementById('game-save').textContent = game.save;
  frame = document.createElement('iframe');
  frame.id = 'active-game';
  frame.title = game.title;
  frame.allow = 'autoplay; fullscreen';
  frame.src = './games/' + gameId + '/' + (['last-ember','otter-beat'].includes(gameId) && new URLSearchParams(location.search).get('chapter')==='2'?'?chapter=2':'');
  frame.addEventListener('load', function () { loading.hidden = true; });
  document.getElementById('player').append(frame);
} else {
  loading.hidden = true;
  document.getElementById('missing').hidden = false;
  document.getElementById('help').hidden = true;
}

document.getElementById('help').addEventListener('click', function () {
  help.returnValue = '';
  help.showModal();
});
help.addEventListener('click', function (event) {
  if (event.target !== help) return;
  const bounds = help.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) help.close();
});
help.addEventListener('close', function () {
  if (help.returnValue === 'resume') frame?.contentWindow.focus();
});

if (document.fullscreenEnabled && game) fullscreen.hidden = false;
fullscreen.addEventListener('click', async function () {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    fullscreen.textContent = '全屏暂不可用';
  }
});
document.addEventListener('fullscreenchange', function () {
  fullscreen.textContent = document.fullscreenElement ? '退出全屏 ⛶' : '全屏 ⛶';
});
