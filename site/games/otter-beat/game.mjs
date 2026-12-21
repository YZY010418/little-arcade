import { songs, practice, Round, chart } from './score.mjs';
import { Band } from './music.mjs';
import { Lane } from './lane.mjs';

const $ = (id) => document.getElementById(id);
const game = $('game'),
  panel = $('panel'),
  band = new Band(),
  lane = new Lane(document.querySelector('canvas'));
const sky = $('coast'),
  player = $('band');
const storageKey = 'otter-beat-v1';
let prefs = { level: 75, muted: false, offset: 0, memory: false, records: {} };
try {
  Object.assign(prefs, JSON.parse(localStorage.getItem(storageKey)));
} catch {}
function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(prefs));
  } catch {}
}
const icon = (name, cls = '') =>
  `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true"><use href="#${name}"/></svg>`;
const medals = [
  '<circle cx="12" cy="12" r="11"/><path d="M5 16q7-14 14 0M4 17h16M12 4v3M5 8l2 2m10 0 2-2" fill="none"/>',
  '<circle cx="12" cy="12" r="11"/><path d="M3 15q4-4 8-1t10 0m-16 4h14" fill="none"/><circle cx="12" cy="9" r="4" fill="#ffdc67"/>',
  '<circle cx="12" cy="12" r="11"/><path d="M15 5C3 3 3 21 16 18l3-3Q10 16 15 5Z" fill="#fffaca"/>'
];
let selected = 0,
  round,
  song,
  preview = -1,
  frame = 0,
  request = 0,
  lastBeat = 0;
let toastTimer, faceTimer, resumeTimer, previewTimer;
let mode = 'menu';
const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
function state(next) {
  mode = game.dataset.mode = next;
}
function seconds(value) {
  const t = Math.round(value);
  return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
}
function toast(message) {
  $('toast').textContent = message;
  $('toast').hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($('toast').hidden = true), 2600);
}

function controls() {
  const muted = prefs.muted || prefs.level === 0;
  $('sound-icon').setAttribute('href', muted ? '#quiet' : '#loud');
  $('mute').title = muted ? '开启声音' : '静音';
  $('mute').setAttribute('aria-label', $('mute').title);
  $('level').value = prefs.level;
  $('level-value').value = prefs.level + '%';
  $('offset').value = prefs.offset;
  $('offset-value').value = (prefs.offset > 0 ? '+' : '') + prefs.offset + ' ms';
  $('memory').checked = prefs.memory;
  band.setVolume(muted ? 0 : prefs.level / 100);
}
function mute() {
  prefs.muted = !prefs.muted && prefs.level > 0;
  if (!prefs.level) prefs.level = 75;
  controls();
  save();
}
$('mute').onclick = mute;
$('level').oninput = () => {
  prefs.level = +$('level').value;
  prefs.muted = false;
  controls();
  save();
};
$('offset').oninput = () => {
  prefs.offset = +$('offset').value;
  controls();
  save();
};
$('memory').onchange = () => {
  prefs.memory = $('memory').checked;
  save();
};
function modal(id) {
  for (const section of panel.children) {
    section.hidden = section.id !== id;
    section.querySelector('h2')?.removeAttribute('id');
  }
  $(id).querySelector('h2').id = 'panel-title';
  panel.showModal();
}
$('settings').onclick = () => modal('options');
$('done').onclick = () => panel.close();
panel.addEventListener('cancel', (e) => {
  e.preventDefault();
  if (mode === 'paused') resume();
  else if (mode === 'result') menu();
  else panel.close();
});

function recordId(i) {
  return i + (prefs.memory ? '-ear' : '');
}
function list() {
  $('songs').innerHTML = songs
    .map((s, i) => {
      const r = chart(s),
        record = prefs.records[recordId(i)];
      const best =
        record && Number.isInteger(record.score) && /^(S[+]?|[ABCD])$/.test(record.rank) ? record : null;
      return `<div class="song">
      <button class="choose" aria-label="选择${s.title}，难度 ${i + 1} 星">
        <span class="disc" style="--sticker:${s.color}"><svg viewBox="0 0 24 24">${medals[i]}</svg></span>
        <span class="song-info"><strong>${s.title}</strong>
          <small><svg viewBox="0 0 24 24"><use href="#music"/><use href="#crotchets"/></svg>${s.bpm} BPM ${icon('clock')}${seconds(r.beats * r.step)}</small>
        </span>
        <span class="record">
          <span class="stars">${[0, 1, 2].map((n) => icon('spark', n <= i ? 'lit' : '')).join('')}</span>
          ${best ? `<b>${best.rank} · ${best.score}</b>` : ''}
        </span>
      </button>
      <button class="listen"></button>
    </div>`;
    })
    .join('');
  document.querySelectorAll('.song').forEach((row, i) => {
    row.querySelector('.choose').onclick = () => choose(i);
    row.querySelector('.listen').onclick = () => listen(i);
  });
  paintList();
}
function paintList() {
  game.dataset.sky = selected;
  document.querySelectorAll('.song').forEach((row, i) => {
    const playing = i === preview;
    row.classList.toggle('chosen', i === selected);
    row.classList.toggle('listening', playing);
    row.querySelector('.choose').setAttribute('aria-pressed', i === selected);
    const btn = row.querySelector('.listen');
    btn.title = (playing ? '停止试听' : '试听') + songs[i].title;
    btn.setAttribute('aria-label', btn.title);
    btn.innerHTML = icon(playing ? 'pause' : 'play');
  });
}
function stop() {
  request++;
  clearTimeout(previewTimer);
  clearTimeout(resumeTimer);
  cancelAnimationFrame(frame);
  preview = -1;
  band.stop();
}
function choose(i) {
  stop();
  selected = i;
  paintList();
}
async function enable() {
  const id = ++request;
  try {
    await band.open();
    controls();
    return request === id;
  } catch {
    toast('无法启动音频，请检查浏览器声音权限后重试');
    return false;
  }
}
async function listen(i) {
  const playing = preview === i;
  choose(i);
  if (playing) return;
  if (prefs.muted || !prefs.level) mute();
  if (!(await enable())) return;
  preview = i;
  paintList();
  band.start(songs[i], chart(songs[i]), 0, true);
  previewTimer = setTimeout(() => choose(i), 32 * band.round.step * 1000 + 1400);
}
function menu() {
  stop();
  panel.close();
  state('menu');
  $('concert').hidden = $('hold').hidden = true;
  $('menu').hidden = $('settings').hidden = false;
  list();
  player.className = 'scene';
  for (const id of ['head', 'bird-body']) $(id)?.style.removeProperty('transform');
}
$('return').onclick = $('home').onclick = menu;
$('restart').onclick = $('again').onclick = () => start(song);
$('practice').onclick = () => start(practice);
$('start').onclick = () => start(songs[selected]);
panel.addEventListener('close', () => {
  if (mode === 'menu') list();
});

async function start(track) {
  stop();
  if (!(await enable())) return;
  panel.close();
  song = track;
  round = new Round(song);
  state('live');
  $('menu').hidden = $('settings').hidden = $('toast').hidden = true;
  $('concert').hidden = $('hold').hidden = false;
  $('track').textContent = song.title;
  $('reaction').textContent = '';
  $('count').textContent = '';
  $('combo').hidden = true;
  $('score').textContent = '000000';
  $('score').setAttribute('aria-label', '得分');
  game.dataset.sky = song.key;
  lastBeat = -5;
  lane.bursts = [];
  lane.size();
  band.start(song, round);
  tick();
}
function pause() {
  if (mode !== 'live' && mode !== 'resuming') return;
  clearTimeout(resumeTimer);
  cancelAnimationFrame(frame);
  state('paused');
  band.ctx.suspend();
  modal('break');
}
function resume() {
  panel.close();
  state('resuming');
  let n = 3;
  function count() {
    if (mode !== 'resuming') return;
    if (n) {
      $('count').textContent = n--;
      resumeTimer = setTimeout(count, round.step * 1000);
    } else {
      band.ctx.resume().then(() => {
        if (mode !== 'resuming') return;
        state('live');
        tick();
      });
    }
  }
  count();
}
$('hold').onclick = pause;
$('resume').onclick = resume;
window.addEventListener('blur', pause);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    pause();
    if (preview !== -1) choose(selected);
  }
});
window.addEventListener('pagehide', (event) => {
  pause();
  if (!event.persisted || mode === 'menu') stop();
});
function finish() {
  stop();
  state('result');
  const { rank, score, best, perfect, good, miss } = round;
  const id = recordId(selected);
  const record = song !== practice && (!prefs.records[id] || score > prefs.records[id].score);
  if (record) {
    prefs.records[id] = { score, rank };
    save();
  }
  const awards = [record && score ? '新纪录' : '', miss === 0 ? '全连击！' : ''].filter(Boolean);
  const tip =
    score >= 93000
      ? '节拍抓得真稳，海鸥也为你欢呼！'
      : score >= 70000
        ? '听清海鸥的鼓声，再跟着回奏。'
        : '等音符和左边的圆圈重合时再敲。';
  $('report').innerHTML = `<h2>${song.title} · ${prefs.memory ? '听力挑战' : '演奏结束'}</h2>
    <div id="rank">${rank}</div><div id="total">${score}</div>
    <div id="badge">${awards.join('　')}</div>
    <dl>${[
      ['完美', perfect],
      ['不错', good],
      ['失误', miss],
      ['最高连击', best]
    ]
      .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`)
      .join('')}</dl><p>${tip}</p>`;
  modal('result');
}
function beatNow() {
  return band.beat - prefs.offset / (1000 * round.step);
}
function feedback(result) {
  if (!result) return;
  const { type, delta } = result;
  const miss = type === 'miss';
  lane.hit(result);
  $('combo').hidden = round.combo < 2;
  $('combo').firstElementChild.textContent = round.combo;
  $('score').textContent = String(round.score).padStart(6, '0');
  const judge = miss ? (delta === null ? '漏拍' : '敲错了') : type === 'perfect' ? '完美！' : '不错';
  const msg = type === 'good' ? (delta < 0 ? '快了' : '慢了') : '';
  const response = $('reaction');
  response.innerHTML = judge + (msg ? `<small>${msg}</small>` : '');
  response.style.color = miss ? '#fff' : type === 'perfect' ? '#ffdf45' : '#8dfff1';
  response.getAnimations().forEach((a) => a.cancel());
  response.animate(
    [
      { opacity: 1, scale: reduced ? 1 : 1.24 },
      { opacity: 1, scale: 1, offset: 0.54 },
      { opacity: 0, scale: 1 }
    ],
    { duration: 560, fill: 'forwards' }
  );
  player.className = miss ? 'scene flub' : 'scene cheer';
  clearTimeout(faceTimer);
  faceTimer = setTimeout(() => (player.className = 'scene'), 190);
}
function strike(key) {
  if (mode !== 'live') return;
  const beat = beatNow();
  band.drum(key);
  const pad = document.querySelector('[data-key=' + key + ']');
  pad.classList.add('down');
  setTimeout(() => pad.classList.remove('down'), 88);
  if (!reduced && $('head')) {
    const sign = key === 'f' ? 1 : -1;
    $('arm-' + key).animate(
      [
        { transform: 'translateY(-12px)' },
        { transform: `translate(${sign * 32}px,62px) scale(1,.62) rotate(${sign * 137}deg)`, offset: 0.31 },
        { transform: 'translateY(0)' }
      ],
      { duration: 210, easing: 'ease-out' }
    );
    $('tom-' + key).animate([{ transform: 'translateY(12px) scaleY(.94)' }, { transform: 'none' }], {
      duration: 150
    });
  }
  feedback(round.hit(beat, key));
}
function guide(beat) {
  const bar = Math.floor(beat / 4);
  const stage = round.bars[bar];
  const next = round.bars[bar + 1];
  const ready = beat >= 0 && beat % 4 >= 3.24;
  let label = '跟着节拍敲';
  if (beat < 0)
    label = matchMedia('(pointer:coarse)').matches ? '红星点红鼓　闪电点蓝鼓' : '红星按 F　蓝闪电按 J';
  else if (ready && next === 'demo') label = '接下来听海鸥';
  else if (stage === 'demo') label = ready ? '准备接拍！' : '听海鸥示范 · 先别敲';
  else if (stage === 'echo') label = prefs.memory ? '凭记忆回奏！' : '轮到你了！';
  else if (bar >= round.bars.length) label = '演奏结束';
  else if (song === practice || bar < 2) {
    label = ['红星到圈，按 F 或点红鼓', '闪电到圈，按 J 或点蓝鼓', '红蓝交替敲', '注意，海鸥要示范啦'][bar];
    if (song !== practice) label = '音符进圈，敲对应的鼓';
  }
  if ($('direction').textContent !== label) {
    $('direction').className = (ready && next === 'demo' ? 'demo' : stage) || '';
    $('direction').textContent = label;
  }
  $('count').textContent = beat < 0 ? Math.min(4, Math.ceil(-beat)) : '';
}
function tick() {
  if (mode !== 'live') return;
  const beat = beatNow();
  feedback(round.advance(beat));
  if (beat >= round.beats + 2.85) return finish();
  guide(beat);
  $('meter').firstElementChild.style.transform =
    'scaleX(' + Math.min(1, Math.max(0, beat / round.beats)) + ')';
  if (!reduced && $('head')) {
    const bob = Math.cos(beat * 2 * Math.PI);
    $('head').style.transform = `translateY(${8 * bob}px) rotate(${Math.sin(beat * Math.PI) * 4}deg)`;
    $('bird-body').style.transform = `translateY(${bob * 6}px) rotate(${bob * 6}deg)`;
  }
  if (
    !reduced &&
    $('bird-body') &&
    round.notes.some((n) => n.mode === 'demo' && n.beat > lastBeat && n.beat <= beat)
  ) {
    $('bird-body').animate([{ translate: '0 -36px' }, { translate: '0 0' }], { duration: 210 });
  }
  lastBeat = beat;
  lane.draw(round, beat, prefs.memory);
  frame = requestAnimationFrame(tick);
}
for (const button of document.querySelectorAll('.pad')) {
  button.onpointerdown = (e) => {
    e.preventDefault();
    strike(button.dataset.key);
  };
  button.onclick = (e) => {
    if (!e.detail) strike(button.dataset.key);
  };
  button.oncontextmenu = (e) => e.preventDefault();
}
player.onpointerdown = (e) => {
  e.preventDefault();
  const box = player.getBoundingClientRect();
  strike(e.clientX < box.left + box.width * 0.465 ? 'f' : 'j');
};
document.addEventListener('keydown', (e) => {
  if (e.metaKey || e.altKey || e.ctrlKey || panel.open) return;
  const key = e.code;
  if (mode === 'menu') {
    if (e.repeat) return;
    if (key === 'ArrowUp' || key === 'ArrowDown') {
      e.preventDefault();
      choose((selected + (key === 'ArrowUp' ? 2 : 1)) % 3);
    } else if ((key === 'Enter' || key === 'Space') && e.target.tagName !== 'BUTTON') {
      e.preventDefault();
      start(songs[selected]);
    }
    return;
  }
  if (['KeyF', 'KeyD', 'KeyJ', 'KeyK', 'KeyP', 'Escape', 'Space'].includes(key)) {
    e.preventDefault();
    if (e.repeat) return;
    if (['KeyP', 'Escape', 'Space'].includes(key)) pause();
    else strike(key === 'KeyF' || key === 'KeyD' ? 'f' : 'j');
  }
});
controls();
list();
async function illustration(node, file) {
  const response = await fetch(file);
  if (!response.ok) throw new Error(file);
  node.innerHTML = await response.text();
}
try {
  await Promise.all([illustration(player, 'band.svg'), illustration(sky, 'coast.svg')]);
  $('stars').innerHTML = Array.from(
    { length: 82 },
    (_, i) =>
      `<circle cx="${(i * 337) % 1600}" cy="${(i * 197 + Math.floor(i / 7) * 37) % 375}" r="${(i % 4) + 1}"/>`
  ).join('');
} catch {
  toast('舞台加载失败，请刷新页面');
}
