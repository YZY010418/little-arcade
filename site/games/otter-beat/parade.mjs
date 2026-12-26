// One character per quarter note. R = rabbit, P = penguin, O = otter,
// A = all three. Only O and A are player inputs, even in the opening bars.
const paradeBars = [
  'RPO-', 'RPO-', 'RPO-', '-A-A',
  'RPO-', 'RPO-', '-A-A', '-A-A',
  'RPO-', 'RPOO', 'RPO-', '-A-A',
  'RPO-', 'RPOO', 'RPOO', '-A-A',
  'RPO-', '-A-A', 'RPO-', '-A-A',
  'RPOO', 'RPO-', 'RPOO', '-A-A',
  'RPO-', 'RPOO', '-A-A', 'RPOO',
  'RPO-', '-A-A', 'RPOO', '-A-A'
];

export function paradeScore(beats) {
  return Array.from({ length: beats }, (_, i) => paradeBars[Math.floor(i / 4) % paradeBars.length][i % 4]);
}

export function paradeGuide(score, beat) {
  if (beat < 0) return '你是中间的海獭，第三拍接鼓';
  if (beat >= score.length) return '巡游结束';
  const bar = Math.floor(beat / 4) * 4;
  if (score[bar + 1] === 'A') return '齐奏 · 一起举槌，下一拍敲';
  if (score[bar + 3] === 'O') return '轮奏 · 兔子、企鹅，你敲两下';
  return '轮奏 · 兔子、企鹅、你';
}

// Schedule the partners independently. The center drum is never auto-played.
export function paradeSound(band, score, beat, t) {
  const hit = score[beat];
  if (hit === 'R' || hit === 'A') {
    band.voice(t, 530, .17, .38, 'triangle', 321);
    band.voice(t, 2700, .065, .22, 'noise');
  }
  if (hit === 'P' || hit === 'A') {
    band.voice(t, 310, .22, .49, 'sine', 164);
    band.voice(t, 1290, .083, .27, 'noise');
  }
  if (score[beat + 1] === 'A') {
    for (const at of [t, t + band.round.step / 2]) {
      band.voice(at, 1170, .077, .29, 'triangle', 880);
      band.voice(at, 3600, .05, .19, 'noise');
    }
  }
}

const repeatShapes = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
const paradeInk = '#112f4a';
const players = [
  { id: 'R', x: 176, skin: '#fff9e8', drum: '#21b8bd', scale: .86 },
  { id: 'P', x: 784, skin: '#406297', drum: '#9660df', scale: .86 },
  { id: 'O', x: 480, skin: '#dc793a', drum: '#ff5544', scale: 1 }
];

function face(id) {
  if (id === 'O') return '<g transform="translate(-201 -274) scale(.48)" stroke-width="10"><use href="#head"/></g>';
  const rabbit = id === 'R';
  return `
    ${rabbit ? `<g fill="#fff9e8">
      <rect x="-72" y="-319" width="53" height="147" rx="27" transform="rotate(-13 -45 -185)"/>
      <rect x="19" y="-319" width="53" height="147" rx="27" transform="rotate(13 45 -185)"/>
      <path d="M-56-222l-17-68M56-222l17-68" stroke="#ff9e9a" stroke-width="22"/>
      <path d="M-105-144Q-105-242 0-237Q105-242 105-144C139-29-139-29-105-144Z"/>
      <path d="M-99-183Q0-217 99-183L104-160Q0-190-104-160Z" fill="#20b8b7"/>
      <use href="#daisy" transform="translate(-88 -184) scale(.87)"/>
    </g>` : `<path d="M-110-130Q-101-243 0-241Q101-243 110-130C128-27-128-27-110-130Z" fill="#406297"/>
      <path d="M-93-125Q-88-203-42-197Q-13-193 0-166Q13-193 42-197Q88-203 93-125C104-44-104-44-93-125Z" fill="#fffbea" stroke="none"/>
      <g transform="translate(0 -230) rotate(8)">
        <path d="M-67 19L-78-35Q0-65 78-35L67 19Z" fill="#9156ca"/>
        <path d="M-71-1Q0-20 71-1L70 14H-70Z" fill="#ffcc3f"/>
        <path d="M-79 16Q0-2 79 16L62 28Q0 15-62 28Z" fill="#223954"/>
        <circle cy="-59" r="19" fill="#ff5d72"/>
        <use href="#star" transform="translate(0 -22) scale(.48)" fill="#fff288" stroke-width="8"/>
      </g>`}
    <g fill="#ff9b91" stroke="none"><ellipse cx="-65" cy="-112" rx="17" ry="10"/><ellipse cx="65" cy="-112" rx="17" ry="10"/></g>
    <g id="eyes-${id}" fill="${paradeInk}" stroke="none">
      ${[-1,1].map(side=>`<ellipse cx="${side*42}" cy="-138" rx="10" ry="14"/><circle cx="${side*42+3}" cy="-144" r="3.5" fill="white"/>`).join('')}
    </g>
    <g id="glare-${id}" opacity="0">
      <path d="M-61-151l34 12m54 0 34-12" stroke-width="8"/>
      <path d="M-57-133h26m62 0h26" stroke-width="5"/>
      <path d="M-13-95q13-10 26 0" stroke-width="5"/>
      <path d="M69-194q15 1 14-15m7 1q-2 14 13 15m-34 9q16-1 14 14m8 0q-1-15 12-14" stroke="#ec3940" stroke-width="6"/>
    </g>
    <path id="smile-${id}" d="M-55-135q12-20 24 0M31-135q12-20 24 0" stroke-width="7"/>
    <g id="mouth-${id}">${rabbit ? '<path d="M-19-112q8 15 19-1q11 16 19 1"/><path d="M-8-121h16l-8 8Z" fill="#ff7971"/>'
      : '<path d="M-25-114Q0-143 25-114Q0-83-25-114Z" fill="#ffbf43"/><path d="M-18-113H18" stroke-width="3"/>'}</g>`;
}

function musician({id, x, skin, drum, scale}) {
  const arm = side => `
    <g transform="scale(${side} 1)">
      <g id="hand-${id}-${side}">
        <path d="M92-54L100-73" stroke-width="39"/>
        <path d="M92-54L100-73" stroke="${skin}" stroke-width="28"/>
        <g>
          <path d="M0 12V-79" stroke-width="19"/>
          <path d="M0 12V-79" stroke="#ffb948" stroke-width="10"/>
          <g stroke="#fff7aa" stroke-width="6" id="rays-${id}-${side}">
            <path d="M0-108v-19M-20-103l-11-15M20-103l11-15"/>
          </g>
          <circle cy="-81" r="15" fill="#fff5b2"/>
          <circle cx="-4" cy="-86" r="5" fill="white" stroke="none"/>
          <ellipse rx="22" ry="19" fill="${skin}"/>
          <path d="M-7-13v6m12-6v6" stroke-width="3"/>
        </g>
      </g>
    </g>`;
  return `<g transform="translate(${x} ${id==='O'?345:335}) scale(${scale})">
    <ellipse cy="-36" rx="91" ry="74" fill="${skin}"/>
    <path d="M-69-80Q0-48 69-80L60-48Q0-17-60-48Z" fill="${drum}"/>
    <g id="face-${id}">${face(id)}</g>
    <g id="drum-${id}">
      <use href="#tom" transform="scale(.71 .56)" stroke-width="9" color="${drum}"/>
      <use href="#star" transform="translate(0 60) scale(.48)" fill="#ffe36c" stroke-width="8"/>
    </g>
    <ellipse id="glow-${id}" rx="94" ry="29" fill="#fff680" stroke="#ffbd2d" stroke-width="7"/>
    ${arm(-1)}${arm(1)}
    <g id="spark-${id}" stroke="#fff784" stroke-width="9">
      <path d="M-62-37l-16-21M62-37l16-21M-98-17l-18-7M98-17l18-7"/>
    </g>
  </g>`;
}

export function floatArt() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 574" width="100%" height="100%" fill="none" stroke="${paradeInk}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" style="overflow:visible">
    <defs>
      <pattern id="promenade" width="270" height="84" patternUnits="userSpaceOnUse">
        <rect width="270" height="84" fill="#ef9755" stroke="none"/>
        <path d="M0 0H270M0 42H270M45 0V42M180 42V84" stroke="#a44845" stroke-width="4"/>
        <path d="M0 5H270M0 47H270" stroke="#ffdb84" stroke-width="4"/>
        <path d="M85 24h70m9 0h7M17 68h40m161 1h20" stroke="#ce6640" stroke-width="6" opacity=".6"/>
      </pattern>
      <g id="daisy">
        ${repeatShapes(7,i=>`<ellipse cy="-18" rx="12" ry="15" transform="rotate(${i*360/7})" fill="#fff6cd" stroke-width="3"/>`)}
        <circle r="14" fill="#ffad32" stroke-width="4"/>
      </g>
      <g id="wheel">
        <circle r="52" fill="#26385d"/><circle r="40" fill="#e95657"/>
        ${repeatShapes(8,i=>`<path d="M0-34v21" stroke="#ffdd60" stroke-width="8" transform="rotate(${45*i})"/>`)}
        <circle r="12" fill="#fff5b7"/>
      </g>
    </defs>
    <g id="boardwalk">
      <rect x="-6000" y="504" width="13000" height="4000" fill="url(#promenade)" stroke="none"/>
      <path d="M-6000 504H7000" stroke="#773947" stroke-width="10"/>
      <path d="M-6000 512H7000" stroke="#ffda83" stroke-width="6"/>
    </g>
    <ellipse cx="480" cy="552" rx="433" ry="21" fill="#683058" opacity=".27" stroke="none"/>
    <use id="wheel-left" href="#wheel"/><use id="wheel-right" href="#wheel"/>
    <g id="wagon">
      <path d="M36 392L81 313H879L924 392Z" fill="#ffcb6b"/>
      <path d="M28 393H932L907 499Q480 538 53 499Z" fill="#bd3858" stroke-width="8"/>
      <path d="M54 483Q480 519 906 483" stroke="#ffbe47" stroke-width="12"/>
      ${repeatShapes(20,i=>`<circle cx="${81+i*42}" cy="${489-19*((i-9.5)/9.5)**2}" r="6" fill="#fff5ac" stroke="none"/>`)}
      ${players.map(musician).join('')}
      ${repeatShapes(8,i=>`<path transform="translate(${40+110*i} 408)" d="M0 0Q55 103 110 0Z" fill="${i%2?'#24baba':'#ff7967'}"/>`)}
      <rect x="20" y="393" width="920" height="24" rx="12" fill="#ffbe41"/>
      <path d="M41 399H919" stroke="#fff1a7" stroke-width="5"/>
      ${repeatShapes(9,i=>`<use href="#daisy" transform="translate(${40+110*i} 410) scale(${i===4?1.33:.8})"/>`)}
      <g id="confetti">${repeatShapes(22,i=>`<rect x="${55+i*40}" y="${25+((i*47)%80)}" width="10" height="22" rx="3" transform="rotate(${i*57} ${55+i*40} ${25+((i*47)%80)})" fill="${['#ffe040','#fb5966','#fefad1','#57fceb'][i%4]}" stroke="none"/>`)}</g>
    </g>
  </svg>`;
}

const clamp01 = x => Math.max(0, Math.min(1, x));
const smooth = x => { const t = clamp01(x); return t*t*(3-2*t); };
const plays = (score, beat, id) => score[beat] === id || score[beat] === 'A';

// A single raised mallet passes the beat. All six mallets up means unison.
// The mallets swing toward the viewer, so the shafts shorten in projection.
function pose(parts, id, side, up, impact, together) {
  const hand = parts['hand-'+id+'-'+side];
  parts['rays-'+id+'-'+side].style.opacity = up;
  const x = 111 + up*10 - impact*14;
  const y = -47 - up*(together ? 134 : 101) - impact*10;
  // Interpolate the tip from the resting position to the drum skin.
  const dx = 24 - up*17 - impact*80;
  const dy = -77 - up*4 + impact*135;
  const angle = Math.atan2(dx,-dy)*180/Math.PI;
  const reach = Math.hypot(dx,dy)/81;
  const d = `M70 -46 Q${x+5} ${-37-up*30} ${x} ${y}`;
  hand.children[0].setAttribute('d', d);
  hand.children[1].setAttribute('d', d);
  const mallet = hand.lastElementChild;
  mallet.setAttribute('transform', `translate(${x} ${y}) rotate(${angle})`);
  mallet.firstElementChild.setAttribute('transform', `scale(1 ${reach})`);
  mallet.children[1].setAttribute('transform', `scale(1 ${reach})`);
  for (const tip of [mallet.children[3],mallet.children[4]]) tip.setAttribute('transform', `translate(0 ${81*(1-reach)})`);
}

export function drawParade(stage, round, beat) {
  const score = round.parade, parts = stage.parts;
  const n = Math.floor(beat), t = beat - n;
  const together = score[n+1] === 'A';
  const finish = (beat-stage.last)*round.step;
  const sway = stage.reduced ? 0 : Math.sin(Math.PI*beat);
  if (!stage.reduced) {
    const travel = 52*beat*32*Math.PI/180;
    parts.boardwalk.setAttribute('transform', `translate(${-travel%270} 0)`);
  }
  parts.wagon.setAttribute('transform', `translate(0 ${3*sway})`);
  for (const [wheel, x] of [['left', 167], ['right', 793]]) {
    parts['wheel-'+wheel].setAttribute('transform', `translate(${x} 507) rotate(${stage.reduced?0:beat*32})`);
  }
  const celebration = score[stage.target] === 'A' && finish < .65 && !stage.reduced;
  parts.confetti.style.opacity = celebration ? clamp01(1.5 - finish*2.3) : 0;
  if (celebration) parts.confetti.setAttribute('transform', `translate(${sway*14} ${finish*215})`);

  for (const {id} of players) {
    const me = id==='O';
    const ahead = plays(score, n+1, id) && !(me && stage.target===n+1);
    const age = me ? beat-stage.press : t;
    const struck = me || plays(score, n, id);
    const pulse = struck ? 1 - smooth((age-.10)/.35) : 0;
    const lift = ahead ? smooth(t/.26) * (1-smooth((t-.67)/.33)) : 0;
    const down = ahead ? smooth((t-.70)/.30) * (me ? .58 : 1) : 0;
    for (const side of [-1,1]) {
      const active = together || side === ((n+1)%2 ? 1 : -1);
      const hit = me ? (stage.double || side===stage.side)
                     : score[n]==='A' || side === (n%2 ? 1 : -1);
      pose(parts,id,side,active?lift*(hit?1-pulse:1):0,Math.max(active?down:0,hit?pulse:0),together);
    }
    parts['drum-'+id].setAttribute('transform', `translate(0 ${pulse*6}) scale(1 ${1-pulse*.08})`);
    parts['glow-'+id].style.opacity = .84*pulse + .35*lift;
    parts['spark-'+id].style.opacity = pulse;
    parts['face-'+id].setAttribute('transform', `translate(0 ${pulse*11 - 5*lift}) rotate(${sway*2} 0 -130)`);
    if (!me) {
      const glare = (beat-stage.grumble)*round.step < .62;
      parts['glare-'+id].style.opacity = glare ? 1 : 0;
      parts['mouth-'+id].style.opacity = glare ? 0 : 1;
      parts['eyes-'+id].style.opacity = glare || pulse>.1 ? 0 : 1;
      parts['smile-'+id].style.opacity = !glare && pulse>.1 ? 1 : 0;
    }
  }
}
