import { clubLessons, lessonTrack, turnCue } from './ensemble.mjs';
import { scenes, prepare, Stage } from './scenes.mjs';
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
const clubPreview = new URLSearchParams(location.search).get('chapter') === '2';
const storageKey = 'otter-beat-v1'+(clubPreview?'-club-preview':'');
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

let stageView, bowOwner;
function selectStyle(drums) {
  prefs.drums = drums;
  $('action-mode').setAttribute('aria-pressed', !drums);
  $('drum-mode').setAttribute('aria-pressed', drums);
  $('mode-help').textContent = drums ? '红星按 F，蓝闪电按 J，也可以直接点鼓。' : '点画面或按空格。花车上先听兔子和企鹅各敲一拍，再接鼓。三人同时举槌就一起敲。浪到板头点按起跳。餐厅里先听两拍，金星落到海獭头顶时再模仿两拍。长音按住，等弓走完再松开。';
  $('start').lastChild.textContent = drums ? '双鼓演奏' : '开始演奏';
  list();
}
$('action-mode').onclick = () => { selectStyle(false); save(); };
$('drum-mode').onclick = () => { selectStyle(true); save(); };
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
  else if (mode === 'result' || mode === 'lesson-card') menu();
  else panel.close();
});

const stages = [songs.filter((s) => !s.style), songs.filter((s) => s.style)];
const unlocked = () => clubPreview || progress(prefs.records) === stages[0].length;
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
  $('teach').hidden = !venue || prefs.drums;
  $('practice').lastChild.textContent = venue && !prefs.drums ? '慢速练习' : '新手练习';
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
          <small><svg viewBox="0 0 24 24"><use href="#music"/><use href="#crotchets"/></svg>${prefs.drums ? "" : scenes[s.key]+" · "}${s.bpm} BPM ${icon('clock')}${seconds(r.beats * r.step)}</small>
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
$('practice').onclick = () => {
  if(!venue || prefs.drums) return start(practice);
  const track=songs[selected];
  start({...track, rehearsal:true,title:scenes[selected]+'练习',bpm:Math.round(track.bpm*.75),phrases:track.phrases.slice(0,12)});
};
// The lesson is optional and never shares results with a ranked performance.
const paths = {
  bow:'M3 12H31m-6-6 6 6-6 6',
  twin:'M8 4v16l-5-5m5 5 5-5M26 4v16l-5-5m5 5 5-5',
  skip:'M3 20Q22 22 29 4m-8 2 8-2 1 8',
  back:'M8 20V4L3 9m5-5 5 5M26 20V4l-5 5m5-5 5 5',
  roll:'M3 4l14 16L31 4H3'
};
function lessonCard(index=0, reason='') {
  stop();
  paintList();
  state('lesson-card');
  const lessons=clubLessons(selected);
  const finished=index===lessons.length;
  const title=finished ? '合奏准备好了！' : reason ? '再试一次 · '+lessons[index].name : scenes[selected]+' · 手势教学';
  $('lesson-card').querySelector('h2').textContent=title;
  $('lesson-copy').textContent=reason || (finished
    ? '正式演奏时，看金星和聚光灯轮流演奏。节奏和刚才一样，速度会快一些。'
    : '先听猫指挥示范。金星落到海獭头顶后，照着刚才的节奏回应两拍。练习时跟着下方的小手点按或长按。');
  $('figures').innerHTML=lessons.map(({shape,name,action},i)=>
    reason && i!==index ? '' : '<div class="figure"><svg aria-hidden="true" viewBox="0 0 34 24"><path d="'+paths[shape]+'"/></svg><b>'+name+'</b>'+action+'</div>'
  ).join('');
  $('figures').hidden=finished;
  $('skip-lesson').textContent=finished?'再练一轮':'直接演奏';
  $('try-lesson').textContent=finished?'开始演奏':reason?'再试一次':'跟着练';
  $('skip-lesson').onclick=finished ? ()=>lessonCard() : playSong;
  $('try-lesson').onclick=finished ? playSong : ()=>start(lessonTrack(songs[selected],index));
  modal('lesson-card');
}
function rememberLesson() {
  prefs.lessons={...prefs.lessons,[selected]:true};
  save();
}
function playSong() {
  rememberLesson();
  start(songs[selected]);
}
function perform() {
  if (venue && !prefs.drums && !prefs.lessons?.[selected]) return lessonCard();
  start(songs[selected]);
}
function lessonResult() {
  const {index,count,retry}=song.lesson;
  if (round.miss || round.extras) {
    if (!retry) return start(lessonTrack(songs[selected],index,true));
    const reason=round.shortBow ? '这次松得有点早。等金星落到海獭头顶时按住，等小手抬起再松开。'
      : round.early ? '金星还在猫指挥那边时，先听、不用点。等它落到海獭这边再模仿。'
      : round.extras ? '多点了一下。听清中间的停顿，小手按下时才点。'
      : '跟着小手的动作试一次。它按下时，在画面任意位置点按，也可以用空格键。';
    return lessonCard(index,reason);
  }
  if (index+1<count) return start(lessonTrack(songs[selected],index+1));
  rememberLesson();
  lessonCard(count);
}
$('start').onclick = perform;
$('teach').onclick=()=>lessonCard();
$('leave-lesson').onclick=menu;
$('end-lesson').onclick=playSong;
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
  game.classList.toggle('action', !prefs.drums);
  stageView = null;
  bowOwner = null;
  if (!prefs.drums) {
    prepare(round, song.key, song===practice, song.lesson);
    stageView = new Stage($('playfield'), song.key, reduced);
  }
  $('tap').className=round.lesson ? 'coach' : '';
  $('tap').style.removeProperty('--bow');
  $('end-lesson').hidden=!round.lesson;
  $('restart').textContent=round.lesson?'重练这个动作':'从头再来';
  game.classList.toggle('ensemble', !!round.concert);
  (stageView ? $('concert') : $('lane')).append($('count'));
  state('live');
  $('menu').hidden = $('settings').hidden = $('toast').hidden = true;
  $('concert').hidden = $('hold').hidden = false;
  $('track').textContent = round.lesson ? (round.lesson.retry?'再练 · ':'教学 · ')+song.title : song.title;
  $('reaction').textContent = '';
  $('count').textContent = '';
  $('combo').hidden = true;
  showScore();
  game.dataset.sky = song.key;
  game.dataset.venue = song.style ? 1 : 0;
  lane.bursts = [];
  lane.size();
  band.start(song, round,round.lesson?-2:-4);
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
        if(round.holding && bowOwner==null) round.holding.resumeBy=beatNow()+.25/round.step;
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
  const recordKey = stageView ? id+'-scene' : id;
  const record = song !== practice && !song.rehearsal && score > (prefs.records[recordKey]?.score ?? -1);
  if (record) {
    prefs.records[recordKey] = { score, rank };
    save();
  }
  const awards = [record && score ? '新纪录' : '', miss === 0 && !round.extras ? '全连击！' : ''].filter(Boolean);
  const justOpened = !wasOpen && unlocked();
  $('enter-club').hidden = !justOpened;
  const tip =
    song.rehearsal ? '回到选曲，试试原速合奏吧。' : song === practice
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
    `<h2>${song.title} · ${song === practice || song.rehearsal ? '练习结束' : score >= PASS ? '演奏通过' : '演奏结束'}</h2>
    <div id="rank">${rank}</div><div id="total">${score}</div>
    <div id="badge">${awards.join('　')}</div>
    <dl>${[
      ['完美', perfect],
      ['不错', good],
      [round.extras ? '漏拍 / 多点' : '失误', round.extras ? miss+' / '+round.extras : miss],
      ['最高连击', best]
    ]
      .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`)
      .join('')}</dl><p>${tip}</p>`;
  modal('result');
}
function beatNow() {
  return band.beat - prefs.offset / (1000 * round.step);
}
function showScore() {
  const lesson=round.lesson;
  $('score').textContent=lesson ? (lesson.index+1)+' / '+lesson.count : String(round.score).padStart(6,'0');
  $('score').setAttribute('aria-label', lesson?'教学进度':'得分');
}
function feedback(result) {
  if (result?.short) round.shortBow=true;
  if (!result) return;
  const { type, delta } = result;
  const miss = type === 'miss';
  if (result.type==='hold') return;
  if (stageView && miss) {
    stageView.spill=beatNow();
    if(round.parade) stageView.grumble=beatNow();
    if(song.key===0) band.voice(band.ctx.currentTime,980,.37,.33,'noise');
  }
  if (result.note?.hold) {
    bowOwner=null;
    band.damp();
  }
  if (!stageView) lane.hit(result);
  else if (!miss) {
    stageView.spill=-100;
    stageView.last = beatNow();
    stageView.target = result.note.beat;
  }
  $('combo').hidden = round.combo < 2;
  $('combo').firstElementChild.textContent = round.combo;
  showScore();
  const judge = result.short ? '松早了' : miss ? (delta === null ? '漏拍' : '敲错了') : type === 'perfect' ? '完美！' : '不错';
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
function lift(source) {
  if (bowOwner!==source || !round?.holding) return;
  bowOwner=null;
  if (mode==='live') feedback(round.release(beatNow()));
}
function strike(key, source) {
  if (mode==='resuming' && round.holding && bowOwner==null) {
    bowOwner=source;
    return;
  }
  if (mode !== 'live') return;
  const beat = beatNow();
  if (stageView) {
    if(round.holding) {
      if(bowOwner==null) bowOwner=source;
      return;
    }
    const result = round.hit(beat, 'f');
    const onTime=result && result.type!=='miss';
    stageView.input(beat,result);
    if (round.parade) {
      // The player owns the center drum. Scoring never gates a stroke.
      band.drum('f');
    } else if(round.concert) {
      if(result?.type==='hold') bowOwner=source;
      const note=onTime ? result.note : {bar:Math.max(0,Math.floor(beat/4)),i:0};
      band.instrument(note);
    } else if(song.key===0) {
      band.voice(band.ctx.currentTime,390,.17,.16,'sine',780);
      band.voice(band.ctx.currentTime,2400,.19,.13,'noise');
    } else if(onTime) {
      band.drum('j');
      band.voice(band.ctx.currentTime,2900,.34,.19,'noise');
    } else band.voice(band.ctx.currentTime,125,.09,.16,'triangle',70);
    if(!result && beat>=0 && beat<round.beats) {
      round.combo=0;
      round.extras++;
      if (round.lesson && beat<2) round.early=true;
      showScore();
      $('combo').hidden=true;
    }
    if (!reduced) $('tap').animate([{transform:'translateX(-50%) scale(.95)'},{transform:'translateX(-50%)'}],{duration:150});
    feedback(result);
    return;
  }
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
  $('count').textContent = beat < 0 ? Math.min(4, Math.ceil(-beat)) : '';
  if (!round.concert) return;
  const {answering,press}=turnCue(round,beat);
  const tap=$('tap');
  tap.classList.toggle('respond',answering);
  tap.classList.toggle('press',press);
  const bow=round.holding;
  const progress=bow ? Math.min(100,Math.max(0,100*(beat-bow.note.beat)/bow.note.hold)) : 0;
  tap.style.setProperty('--bow',progress+'%');
}
function tick() {
  if (mode !== 'live') return;
  const beat = beatNow();
  if(round.holding && bowOwner==null && beat>round.holding.resumeBy) feedback(round.release(beat));
  feedback(round.advance(beat));
  if (round.lesson && beat>=round.beats+.28) return lessonResult();
  if (beat >= round.beats + 2.85) return finish();
  guide(beat);
  $('meter').firstElementChild.style.transform =
    'scaleX(' + Math.min(1, Math.max(0, beat / round.beats)) + ')';
  if (!stageView && !reduced && $('head')) {
    const bob = Math.cos(beat * 2 * Math.PI);
    $('head').style.transform = `translateY(${8 * bob}px) rotate(${Math.sin(beat * Math.PI) * 4}deg)`;
  }
  if(stageView) stageView.draw(round,beat);
  else lane.draw(round, beat);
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
game.addEventListener('pointerdown', e => {
  if (!stageView || e.target.closest('nav,dialog')) return;
  if (mode !== 'live' && !(mode==='resuming' && round.holding)) return;
  e.preventDefault();
  game.setPointerCapture(e.pointerId);
  strike('f',e.pointerId);
});
for(const type of ['pointerup','pointercancel','lostpointercapture']) {
  game.addEventListener(type,e=>lift(e.pointerId));
}
game.addEventListener('contextmenu',e=>{ if(stageView && mode==='live') e.preventDefault(); });
$('tap').onclick = e => { if(!e.detail) {strike('f','click');lift('click');} };
document.addEventListener('keyup',e=>lift(e.code));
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
      perform();
    }
    return;
  }
  if (['KeyF', 'KeyD', 'KeyJ', 'KeyK', 'KeyP', 'Escape', 'Space'].includes(key)) {
    e.preventDefault();
    if (e.repeat) return;
    if (key==='Space' && stageView) strike('f',key);
    else if (['KeyP', 'Escape', 'Space'].includes(key)) pause();
    else strike(key === 'KeyF' || key === 'KeyD' ? 'f' : 'j',key);
  }
});
controls();
selectStyle(Boolean(prefs.drums));
if(clubPreview) stage(1);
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
