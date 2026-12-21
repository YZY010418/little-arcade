import { songs, practice, Round, chart, highest, progress, grade, PASS } from './score.mjs';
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
let prefs = { level: 75, muted: false, offset: 0, records: {} };
try {
  Object.assign(prefs, JSON.parse(localStorage.getItem(storageKey)));
} catch {}
delete prefs.memory;
if (!prefs.records || typeof prefs.records !== 'object') prefs.records = {};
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
  '<circle cx="12" cy="12" r="11"/><path d="M15 5C3 3 3 21 16 18l3-3Q10 16 15 5Z" fill="#fffaca"/>',
  '<circle cx="12" cy="12" r="11"/><path d="M5 10h12v3a6 6 0 0 1-12 0ZM17 11q6 0 1 4h-2M5 19h13" fill="#fff5d3"/><path d="M9 8q-2-2 0-4m4 4q-2-2 0-4" fill="none"/>',
  '<circle cx="12" cy="12" r="11"/><path d="M4 16a8 8 0 0 1 16 0ZM11 6h2m-9 12h16" fill="#ffdc76"/>',
  '<circle cx="12" cy="12" r="11"/><path d="M8 8v4q4 7 8 0V8a4 4 0 0 0-8 0Z" fill="#ffe688"/><path d="M6 11q0 6 6 6t6-6m-6 6v3M9 20h6M9 8h6m-6 3h6" fill="none"/>'
];
let selected = 0,
  round,
  song,
  preview = -1,
  frame = 0,
  request = 0,
  venue = 0;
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

const stages = [songs.filter((s) => !s.style), songs.filter((s) => s.style)];
const unlocked = () => progress(prefs.records) === stages[0].length;
function stage(index) {
  if (index === 1 && !unlocked()) {
    stop();
    paintList();
    $('stamps').innerHTML = stages[0]
      .map((s) => {
        const score = highest(prefs.records, s.key);
        return `<div class="${score >= PASS ? 'cleared' : ''}"><strong>${s.title}</strong><span>${score == null ? '尚未演奏' : grade(score) + ' · ' + score}</span>${icon('spark')}</div>`;
      })
      .join('');
    modal('invite');
    return;
  }
  stop();
  venue = index;
  selected = stages[index][0].key;
  list();
}
$('beach').onclick = () => stage(0);
$('restaurant').onclick = () => stage(1);
$('enter-club').onclick = () => {
  menu();
  stage(1);
};
$('close-invite').onclick = () => panel.close();
$('next-track').onclick = () => {
  panel.close();
  choose(stages[0].find((s) => highest(prefs.records, s.key) < PASS).key);
};
function list() {
  $('beach').setAttribute('aria-pressed', venue === 0);
  $('restaurant').setAttribute('aria-pressed', venue === 1);
  $('progress').textContent = unlocked() ? '' : progress(prefs.records) + '/3';
  $('venue-icon').setAttribute('href', unlocked() ? '#dish' : '#lock');
  $('songs').innerHTML = stages[venue]
    .map((s, i) => {
      const r = chart(s),
        score = highest(prefs.records, s.key);
      const best = score === null ? null : { score, rank: grade(score) };
      return `<div class="song">
      <button class="choose" aria-label="选择${s.title}，难度 ${i + 1} 星">
        <span class="disc" style="--sticker:${s.color}"><svg viewBox="0 0 24 24">${medals[s.key]}</svg></span>
        <span class="song-info"><strong>${s.title}</strong>
          <small><svg viewBox="0 0 24 24"><use href="#music"/><use href="#crotchets"/></svg>${s.bpm} BPM ${icon('clock')}${seconds(r.beats * r.step)}</small>
        </span>
        <span class="record">
          <span class="stars">${[0, 1, 2].map((n) => icon('spark', n <= i ? 'lit' : '')).join('')}</span>
          ${best ? `<b>${best.score >= PASS ? '✓ ' : ''}${best.rank} · ${best.score}</b>` : ''}
        </span>
      </button>
      <button class="listen"></button>
    </div>`;
    })
    .join('');
  document.querySelectorAll('.song').forEach((row, i) => {
    const id = stages[venue][i].key;
    row.querySelector('.choose').onclick = () => choose(id);
    row.querySelector('.listen').onclick = () => listen(id);
  });
  paintList();
}
function paintList() {
  game.dataset.sky = selected;
  game.dataset.venue = venue;
  document.querySelectorAll('.song').forEach((row, index) => {
    const i = stages[venue][index].key;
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
  $('head')?.style.removeProperty('transform');
}
$('return').onclick = $('home').onclick = menu;
$('restart').onclick = $('again').onclick = () => start(song);
$('practice').onclick = () => start(practice);
$('start').onclick = () => start(songs[selected]);
panel.addEventListener('close', () => {
  if (mode === 'menu') list();
});

async function start(track) {
  if (track.style && !unlocked()) return stage(1);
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
  game.dataset.venue = song.style ? 1 : 0;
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
  const id = song.key,
    wasOpen = unlocked();
  const record = song !== practice && score > (highest(prefs.records, id) ?? -1);
  if (record) {
    prefs.records[id] = { score, rank };
    save();
  }
  const awards = [record && score ? '新纪录' : '', miss === 0 ? '全连击！' : ''].filter(Boolean);
  const justOpened = !wasOpen && unlocked();
  $('enter-club').hidden = !justOpened;
  const tip =
    song === practice
      ? '选一首海边曲目，试试正式演奏吧。'
      : justOpened
        ? '海边三曲全部通过！餐厅的演出正在等你。'
        : score < PASS
          ? '达到 70,000 分就能通过，再试一次吧。'
          : !unlocked()
            ? '海边已通过 ' + progress(prefs.records) + '/3 首，全部通过即可解锁爵士餐厅。'
            : score >= 93000
              ? '节拍抓得真稳，这一曲很精彩！'
              : '演奏通过，再试试全连击吧！';
  $('report').innerHTML =
    `<h2>${song.title} · ${song === practice ? '练习结束' : score >= PASS ? '演奏通过' : '演奏结束'}</h2>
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
  let label = song.style || '跟着节拍敲';
  if (beat < 0)
    label = matchMedia('(pointer:coarse)').matches ? '红星点红鼓　闪电点蓝鼓' : '红星按 F　蓝闪电按 J';
  else if (beat >= round.beats) label = '演奏结束';
  else if (song === practice)
    label = [
      '红星到圈，按 F 或点红鼓',
      '闪电到圈，按 J 或点蓝鼓',
      '红蓝交替敲',
      '注意连续的红星',
      '咚，咚，哒',
      '哒，哒，咚',
      '试试快速连打',
      '最后三拍！'
    ][bar];
  else if (bar < 2) label = song.swing ? '听长短拍，跟着摇摆' : '音符进圈，敲对应的鼓';
  if ($('direction').textContent !== label) $('direction').textContent = label;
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
  }
  lane.draw(round, beat);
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
      const tracks = stages[venue];
      const row = tracks.findIndex((s) => s.key === selected);
      choose(tracks[(row + (key === 'ArrowUp' ? -1 : 1) + tracks.length) % tracks.length].key);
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
  await Promise.all([
    illustration(player, 'band.svg'),
    illustration(sky, 'coast.svg'),
    illustration($('club'), 'club.svg')
  ]);
  $('stars').innerHTML = Array.from(
    { length: 82 },
    (_, i) =>
      `<circle cx="${(i * 337) % 1600}" cy="${(i * 197 + Math.floor(i / 7) * 37) % 375}" r="${(i % 4) + 1}"/>`
  ).join('');
} catch {
  toast('舞台加载失败，请刷新页面');
}
