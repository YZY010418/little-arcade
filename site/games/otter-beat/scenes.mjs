import { arrangeClub, clubArt, playClub } from './ensemble.mjs';
import { tideArt, drawTide } from './tide.mjs';
import { paradeScore, floatArt, drawParade } from './parade.mjs';
// A full beat of motion and an audible pickup precede every landing.
export const scenes = [
  ['浪花冲浪', '浪打到板头时点一下'],
  ['花车鼓队', '兔子、企鹅、海獭依次敲鼓'],
  ['星夜烟火', '火花升到顶时点一下'],
  ['小提琴', '长按拉弓，短点拨弦'],
  ['颤音琴', '跟着指挥敲琴条'],
  ['小号', '跟着指挥吹切分音']
];

export function prepare(round, key, practice) {
  const patterns = [
    [[0,2], [0,2], [0,2], [0,2,3]],
    null, // Parade cues come from the other drummers.
    [[0,2], [0,1,2], [0,2], [0,2,3]],
  ];
  round.notes = [];
  if (key>=3) arrangeClub(round,key);
  else if (key===1) {
    round.parade = paradeScore(round.beats);
    round.parade.forEach((role, beat) => {
      if (role==='O' || role==='A') round.notes.push({beat, key:'f', role});
    });
  } else for (let bar = 0; bar < round.beats / 4; bar++) {
    let taps = patterns[key][bar % 4];
    if (bar < 2 || practice) taps = [0,2];
    if (bar === 0) taps = [2];
    for (const tap of taps) round.notes.push({beat: bar*4 + tap, key: 'f'});
  }
  round.landings = new Set(round.notes.map(n => n.beat));
  round.window = Math.min(0.19, round.step * .41);
  round.perfectWindow = .098;
  round.goodWeight = .75;
  return round;
}

const repeat = (n, fn) => Array.from({length:n}, (_,i) => fn(i)).join('');
export function scenery(key) {
  if (key>=3) return clubArt(key);
  if (key===1) return floatArt();
  const surf = key === 0, fire = key === 2;
  const prop = surf ? `
    <path d="M-148 0Q-100 18 148 0Q95 52-103 31Q-135 28-148 0Z" fill="#ff5c48"/>
    <path d="M-102 16Q0 30 115 12" stroke="#ffe251" stroke-width="7"/>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-350 -370 700 485" width="100%" height="100%" fill="none" stroke="#112f4a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" style="overflow:visible">
    ${surf ? tideArt()
    : `<ellipse cy="10" rx="304" ry="44" fill="#112f4a" opacity=".21"/><path d="M-295 0H295L258 38H-263Z" fill="#e68c54"/><path d="M-295 0H295" stroke="#fff0ae" stroke-width="9"/>`}
    <g id="jumper">
      <path d="M-45-43Q-109-16-131-61Q-163-22-108-9Q-82-5-37-16" fill="#a84c2d"/>
      <path d="M-46-122Q-80-103-98-124Q-123-126-112-93Q-92-60-45-79M46-122Q80-103 98-124Q123-126 112-93Q92-60 45-79" fill="#db7739"/>
      <ellipse cy="-74" rx="66" ry="69" fill="#b9502b"/><ellipse cy="-64" rx="48" ry="48" fill="#ffe5b2"/>
      <ellipse cx="-42" cy="-14" rx="30" ry="16" fill="#d87539"/><ellipse cx="42" cy="-14" rx="30" ry="16" fill="#d87539"/>
      <g transform="translate(-204 -304) scale(.49)" stroke-width="10"><use href="#head"/></g>
    </g>
    ${surf ? `<g id="board">${prop}</g><use id="foam" href="#spray" opacity="0"/>` : ''}
    ${fire ? `<g id="rocket"><path d="M0 75V10" stroke="#ffd947" stroke-width="8" stroke-dasharray="2 12"/><path d="M0-36Q23-21 17 23H-17Q-23-21 0-36Z" fill="#ff4941"/><path d="M-16-7L16 3M-16 8L16 18" stroke="ivory" stroke-width="8"/></g>` : ''}
    <g id="shower">${repeat(fire?22:12,i=>`<g transform="rotate(${i*360/(fire?22:12)})" stroke="${['#ffdf45','#fffde1','#ff7979','#76fff1'][i%4]}"><path d="M0-42v-45" stroke-width="8"/><circle cy="-108" r="6" fill="white"/></g>`)}</g>
  </svg>`;
}

export class Stage {
  constructor(node, key, reduced) {
    this.key = key;
    this.reduced = reduced;
    node.innerHTML = scenery(key);
    const head = document.getElementById('head')?.cloneNode(true);
    if (head) {
      for (const item of [head,...head.querySelectorAll('[id]')]) item.id = 'live-'+item.id;
      head.removeAttribute('style');
      node.querySelector('use[href="#head"]').replaceWith(head);
    }
    this.parts = Object.fromEntries([...node.querySelectorAll('[id]')].map(n=>[n.id,n]));
    this.last = this.target = this.press = this.spill = this.grumble = -100;
    this.side=1;
  }
  input(beat, result) {
    this.press=beat;
    if (this.key===1) {
      this.double=result?.note?.role==='A' && result.type!=='miss';
      this.side=result && result.type!=='miss' ? (result.note.beat%2 ? 1 : -1) : -this.side;
      if (!result || result.type==='miss') this.grumble=beat;
      else this.grumble=-100;
    }
    if (this.key===0 && result && result.type!=='miss') this.spill=-100;
    if (this.key===4) this.barIndex=[1,4,6][result?.note?.i] ?? ((this.barIndex??0)+2)%7;
  }
  draw(round, beat) {
    const k = this.key, p = this.parts;
    const move = (name,x,y,r=0,s=1) => p[name].setAttribute('transform',`translate(${x} ${y}) rotate(${r}) scale(${s})`);
    // Use musical time even when an early tap has already advanced the score.
    const n = Math.floor(beat);
    const t = beat - n;
    const flight = round.landings.has(n+1);
    const u = flight ? t : 0;
    const bob = this.reduced ? 0 : 5*Math.sin(beat*Math.PI*2);
    const fx = (beat-this.last)*round.step;
    if (p['live-head']) {
      const miss=(beat-this.spill)*round.step<.5, smile=!miss && (fx<.18 || !!round.holding);
      p['live-eyes'].style.display = smile || miss ? 'none' : '';
      p['live-happy'].style.display = smile ? '' : 'none';
      p['live-oops'].style.display = miss ? '' : 'none';
      p['live-head'].setAttribute('transform', 'translate(0 '+bob+')');
    }
    if (round.parade) return drawParade(this, round, beat);
    if (k===0) return drawTide(this,round,beat,move);
    if (round.concert) return playClub(this,round,beat,move);
    const bx=135, by=-232;
    p.rocket.style.opacity = flight && this.target!==n+1 ? 1 : 0;
    move('rocket',bx,by+232*(1-u)**1.45);
    move('jumper',-140,bob);
    p.shower.style.opacity = Math.max(0,1-fx/.52);
    if (fx<.52) move('shower',bx,by,0,(.33+Math.sqrt(fx/.52))*1.34);
  }
}
