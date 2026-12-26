// The two-beat figure is played first by the conductor, then by the listener.
// Slots are eighths, including the existing swing of the restaurant tracks.
const gestures = {
  bow:   { name:'横拉', action:'按住，等长音结束再松开', slots:[0], length:1.5 },
  twin:  { name:'下点', action:'一拍一下，点两下', slots:[0,2] },
  skip:  { name:'斜挑', action:'先点一下，第二拍后半再点', slots:[0,3] },
  back:  { name:'上挑', action:'先等半拍，两次都跟着上挑点', slots:[1,3] },
  roll:  { name:'画三角', action:'连点两下，稍等再补一下', slots:[0,1,3] }
};

// Use the actual swung slots and instruments, even at teaching tempo.
export function clubLessons(key) {
  const order=key===3 ? ['bow','twin','skip','back'] : ['twin','skip','back','roll'];
  return order.map(shape=>({shape,...gestures[shape]}));
}

export function lessonTrack(track, index, retry=false) {
  const list=clubLessons(track.key);
  const lesson={...list[index],index,count:list.length,retry};
  return {...track,lesson,bpm:72,phrases:track.phrases.slice(0,1),title:lesson.name};
}

export function turnCue(round,beat) {
  const phase=beat%4;
  const figure=round.concert[Math.floor(beat/4)];
  const answering=!!figure && phase>=2;
  const elapsed=phase-2;
  const press=answering && !!round.lesson && figure.times.some(t=>
    elapsed>=t && elapsed<t+(figure.length || .16/round.step));
  return {figure,phase,answering,press};
}

const setLists = [
  'bow bow twin twin bow twin skip skip bow skip twin bow back back twin bow skip bow back twin bow twin skip bow',
  'twin twin skip skip back back skip twin roll roll twin skip back roll skip back twin roll back roll twin back skip roll',
  'twin skip twin skip back roll back roll skip roll twin back roll skip back twin roll roll back skip twin back roll skip back twin roll back skip roll twin roll'
];

export function arrangeClub(round, key) {
  round.concert = [];
  round.calls = new Map();
  const order = setLists[key-3].split(' ');
  for (let bar=0; bar<round.beats/4; bar++) {
    const shape=round.lesson?.shape ?? order[bar%order.length], figure=gestures[shape];
    const times=figure.slots.map(slot=>Math.floor(slot/2)+(slot%2 ? round.swing : 0));
    round.concert.push({shape, times, ...figure});
    times.forEach((time,i)=>{
      const call={ key:'f', bar, i, shape, hold:figure.length || 0 };
      round.calls.set(bar*8+figure.slots[i],call);
      round.notes.push({...call,beat:bar*4+2+time});
    });
  }
}

function instrumentArt(key) {
  if (key===3) return `
    <g transform="translate(-8 -54) rotate(-14)">
      <path d="M-13-34Q-6-25 8-36C60-76 96-10 67 19Q57 43 15 30Q5 20-14 35C-39 74-116 52-101 0C-114-58-38-72-13-34Z" fill="#ba5124"/>
      <path d="M-12-29Q2-16 16-32Q60-61 68-12L67 10Q56 47 16 20Q-2 13-20 29Q-80 71-94 5Q-109-53-38-41Z" fill="#ff922a" stroke="#ffca54" stroke-width="5"/>
      <path d="M-10-23q-16 11-20 2M-18 22q11-9 21-6"/>
      <path d="M19-12H156V9H19Z" fill="#713039"/>
      <path d="M139-23h34q22 17-9 38h-25Z" fill="#f58b34"/>
      <path d="M146-24v-10m16 11v-9m-15 47v9m15-9v7" stroke-width="9"/>
      <path d="M-99-7l42-5v23L-98 4Z" fill="#392336"/>
      <path d="M-60-3H142M-60 4H142" stroke="#fff8ce" stroke-width="2.5"/>
      <ellipse cx="112" cy="12" rx="26" ry="22" fill="#d87941"/>
      <path d="M99-2v9m14-10v8" stroke-width="4"/>
    </g>
    <g id="fiddle-bow" transform="translate(-40 -44) rotate(28)">
      <path d="M-11-105V141" stroke="#fff3ca" stroke-width="7"/>
      <path d="M-14-104H1Q18 0 0 135H-14" stroke-width="11"/>
      <path d="M-11-105H1Q18 0 0 135H-10" stroke="#ffc078" stroke-width="4"/>
      <ellipse cy="111" rx="27" ry="22" fill="#e68744"/>
      <path d="M-11 95l2 9m12-9v9" stroke-width="4"/>
    </g>`;
  if (key===4) return `
    <g transform="translate(0 17)">
      <path d="M-163 42v87m326-87v87" stroke-width="22"/>
      <rect x="-200" y="3" width="400" height="59" rx="20" fill="#78405f"/>
      ${Array.from({length:7},(_,i)=>`<g transform="translate(${i*54-162} 0)">
      <rect x="-17" y="49" width="34" height="${66-6*i}" rx="12" fill="#d79238"/>
      <path d="M-7 59v${43-6*i}" stroke="#ffe39b"/>
      <rect id="bar-${i}" x="-24" y="${-49+i*3}" width="48" height="${89-3*i}" rx="8" fill="#ffda67"/>
      <circle cy="25" r="4" fill="#955835" stroke="none"/></g>`).join('')}
    </g>
    ${[-1,1].map(s=>`<g id="mallet${s}"><path d="M0 10V-94" stroke-width="15"/><path d="M0 8V-94" stroke="#ffbe58" stroke-width="7"/>
      <circle cy="-94" r="19" fill="#55e4e6"/><circle cx="-6" cy="-100" r="5" stroke="none" fill="#fff"/>
      <ellipse rx="27" ry="21" fill="#da7d41"/></g>`).join('')}`;
  return `
    <g id="horn">
      <g transform="translate(-6 -139) rotate(-13)">
        <path d="M-7 0H-129Q-177 0-155 47Q-148 61-122 61H-38Q-7 61-7 37Q-7 19-39 19H-170" stroke-width="26"/>
        <path d="M-7 0H-129Q-177 0-155 47Q-148 61-122 61H-38Q-7 61-7 37Q-7 19-39 19H-170" stroke="#ffbd37" stroke-width="15"/>
        <path d="M-147 8Q-192 2-216-42V77Q-192 36-147 30Z" fill="#ffbc30"/>
        <ellipse cx="-217" cy="17" rx="18" ry="61" fill="#fff399"/>
        <ellipse cx="-220" cy="17" rx="9" ry="44" fill="#d27732" stroke-width="4"/>
        <path d="M-115-20v86m26-86v86m26-86v86" stroke-width="22"/>
        <path d="M-115-20v86m26-86v86m26-86v86" stroke="#ffe68a" stroke-width="12"/>
        <ellipse cx="-53" cy="53" rx="32" ry="23" fill="#e77736"/>
        <ellipse id="valves" cx="-90" cy="-29" rx="35" ry="22" fill="#dc8142"/>
        <path id="brass-flare" d="M-259 13h-39m45-30-31-20m31 88-31 20" stroke="#fff798" stroke-width="10"/>
      </g>
    </g>`;
}

export function clubArt(key) {
  return `<svg viewBox="0 0 900 540" width="100%" height="100%" fill="none" stroke="#112f4a" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" style="overflow:visible">
    <defs><linearGradient id="stageBeam" x2="0" y2="1"><stop stop-color="#fff4b2" stop-opacity="0"/><stop offset="1" stop-color="#ffe7aa" stop-opacity=".64"/></linearGradient></defs>
    <ellipse cx="450" cy="457" rx="437" ry="70" fill="#62253e"/>
    <ellipse cx="450" cy="435" rx="437" ry="70" fill="#bd5056" stroke="#ffce6a" stroke-width="10"/>
    <g fill="url(#stageBeam)" stroke="none">
      <path id="cat-light" d="M250-230H354L365 436Q229 487 30 432Z"/>
      <path id="solo-light" d="M526-230H636L887 428Q689 490 430 436Z"/>
    </g>
    <g transform="translate(194 331)">
      <path d="M-61 60Q-161 91-144 7Q-136-26-155-17Q-184-9-171 51Q-145 111-58 85" fill="#354065"/>
      <path d="M-72-80Q-68-114 54-91L89 89H-95Z" fill="#282f4c"/>
      <path d="M-44-75L0 7L47-75" fill="#fff3da"/>
      <path d="M-66-62L-37-10M68-62L38-10" stroke="#68749b" stroke-width="12"/>
      <path d="M0-64Q-58-96-42-40L0-56L42-40Q57-99 0-64Z" fill="#f55451"/>
      <circle cy="-60" r="12" fill="#ffcf43"/>
      <g id="maestro">
        <path d="M-107-174L-114-283Q-112-302-45-247Q0-257 45-247Q107-302 112-284L106-174Q140-75 0-76Q-144-75-107-174Z" fill="#354065"/>
        <path d="M-93-252l5 42 26-24M93-252l-5 42-26-24" fill="#f79494" stroke="none"/>
        <path d="M0-227Q-16-173-68-163Q-119-149-83-111Q-35-72 61-100Q133-139 67-162Q17-176 0-227" fill="#fff1cc" stroke="none"/>
        <g stroke="#ffdb63"><circle cx="-47" cy="-169" r="32"/><circle cx="47" cy="-169" r="32"/><path d="M-14-169h28"/></g>
        <g fill="#f9db86" stroke="none"><ellipse cx="-45" cy="-170" rx="9" ry="15"/><ellipse cx="49" cy="-170" rx="9" ry="15"/></g>
        <g id="pupils" fill="#112f4a" stroke="none"><circle cx="-42" cy="-167" r="6"/><circle cx="52" cy="-167" r="6"/></g>
        <path d="M-19-124Q-6-114 0-134Q6-114 19-124M-77-132l-52-5m50 17-44 10m199-22 52-5m-50 17 44 10"/>
        <path d="M-9-140H9L0-129Z" fill="#ef7d78"/>
      </g>
      <path id="paw-line" stroke="#283450" stroke-width="39"/>
      <path id="baton-line" stroke="#283450" stroke-width="39"/>
      <g id="cue-paw"><ellipse rx="25" ry="23" fill="#fff6e8"/><path d="M-10-12v8m12-11v9" stroke-width="4"/></g>
      <rect x="-123" y="66" width="244" height="61" rx="18" fill="#9d4053"/>
      <rect x="-135" y="54" width="268" height="28" rx="10" fill="#ffd273"/>
      <path d="M-103 103h206" stroke="#ffbc4c" stroke-width="8" stroke-dasharray="9 18"/>
    </g>
    <g transform="translate(658 317)">
      <ellipse cy="5" rx="108" ry="115" fill="#b74a2a"/>
      <ellipse cy="8" rx="78" ry="88" fill="#ffe0a1"/>
      <ellipse cx="-67" cy="106" rx="45" ry="25" fill="#d97436"/>
      <ellipse cx="67" cy="106" rx="45" ry="25" fill="#d97436"/>
      <g id="otter-arms"><path stroke-width="49"/><path stroke="#d77538" stroke-width="36"/></g>
      <g transform="translate(-256 -339) scale(.61)" stroke-width="10"><use href="#head"/></g>
      ${instrumentArt(key)}
    </g>
    <path id="baton-trace" stroke="#fff2a2" stroke-width="7" opacity=".74"/>
    <g id="conducting">
      <path d="M0 0H150" stroke-width="14"/><path d="M0 0H150" stroke="#fff8cc" stroke-width="7"/>
      <circle cx="151" r="10" fill="#ffdc54" stroke-width="4"/>
      <path id="cue-glint" d="M151-37L160-9L186 0L160 9L151 36L142 9L116 0L142-9Z" fill="#ffea83" stroke="#fff9c9" stroke-width="4"/>
      <ellipse rx="27" ry="24" fill="#fff7ec"/><path d="M-10-14v10m13-12v10" stroke-width="4"/>
    </g>
    <g id="turn-star" opacity="0">
      <circle r="39" fill="#ffdb51" stroke="#fff2ac" stroke-width="4" opacity=".28"/>
      <path d="M0-33L10-11 34-9 16 7 21 31 0 19-21 31-16 7-34-9-10-11Z" fill="#ffdb4a" stroke="#fffbed" stroke-width="5"/>
      <path d="M-7-4v6M7-4v6" stroke-width="5"/>
    </g>
    <g id="chord-flare" stroke="#fff2a5" stroke-width="10"><path d="M496 105l-22-19m16 45-32-4m357-19 25-19m-17 48 26-4"/></g>
  </svg>`;
}

const limitClub = value => Math.min(1, Math.max(0,value));
// Interpolate the baton tip through the same cue times as the demonstration.
// Each gesture travels a different path, even with the sound muted.
function gesturePath(fig,phase) {
  const top=[369,151], low=[380,288], left=[298,173], right=[468,181];
  const [first,second,third]=fig.times;
  let route;
  switch(fig.shape) {
    case 'bow': route=[[0,...left],[1.5,...right]];break;
    case 'twin': route=[[0,...low],[.45,...top],[.72,...top],[second,...low],[1.56,...top]];break;
    case 'back': route=[[0,...low],[first-.29,...low],[first,...top],[first+.55,...low],[second-.25,...low],[second,...top]];break;
    case 'skip': route=[[0,342,300],[.6,414,250],[second-.32,420,260],[second,...right]];break;
    case 'roll': route=[[0,...left],[second,...low],[third,...right],[1.99,...left]];break;
  }
  const segment=route.findIndex(([at])=>at>phase);
  const a=route[segment<0?route.length-1:Math.max(0,segment-1)];
  const b=route[segment]||a;
  const t=limitClub((phase-a[0])/(b[0]-a[0]||1));
  const eased=fig.shape==='bow'?t:t*t*(3-2*t);
  return [a[1]+(b[1]-a[1])*eased,a[2]+(b[2]-a[2])*eased];
}

export function playClub(stage,round,beat,move) {
  const p=stage.parts;
  const {figure:fig,phase,answering}=turnCue(round,beat);
  const demo=fig && !answering;
  // The flight starts before the handoff. Landing marks the start of
  // the answering phrase, including the rest in a syncopated response.
  const pass=stage.reduced ? Number(answering) : limitClub((phase-1.32)/.68);
  const pulse=stage.reduced ? 0 : Math.max(0,1-(phase%1)*3);
  p['turn-star'].style.opacity=fig ? 1 : 0;
  move('turn-star',194+464*pass,-38-53*4*pass*(1-pass),0,1+.18*pulse);
  const age=(beat-stage.press)*round.step;
  const noteTime=fig?.times.filter(x=>x<=phase).at(-1);
  const flick=demo && noteTime!=null ? Math.max(0,1-(phase-noteTime)*4) : 0;
  const roll=stage.reduced?0:Math.sin(beat*Math.PI);
  const hit=Math.max(0,1-age/.26);
  const bow=round.holding;
  p['cat-light'].style.opacity=demo ? 1 : .03;
  p['solo-light'].style.opacity=answering ? 1 : .03;
  p['chord-flare'].style.opacity=hit;
  move('maestro',0,roll*5+flick*7,roll*2);
  move('pupils',demo?0:4,0);
  let angle=-58, x=287, y=296;
  if (demo) {
    const [tx,ty]=gesturePath(fig,phase);
    const dx=tx-x, dy=ty-y, distance=Math.hypot(dx,dy)||1;
    angle=Math.atan2(dy,dx)*180/Math.PI;
    x=tx-151*dx/distance;
    y=ty-151*dy/distance;
  } else if(answering) { angle=0; y=304+roll*5; }
  const trace=p['baton-trace'];
  if(demo && !stage.reduced) {
    const span=fig.shape==='roll'?phase:Math.min(.48,phase);
    const points=Array.from({length:13},(_,i)=>gesturePath(fig,phase-span*(1-i/12)));
    trace.setAttribute('d','M'+points.map(pt=>pt.join(' ')).join('L'));
  } else trace.removeAttribute('d');
  move('conducting',x,y,angle);
  const pawY=-50-((demo && fig.shape==='bow')?45:18*flick);
  move('cue-paw',-105,pawY);
  p['paw-line'].setAttribute('d',`M-59 -36 Q-106 10 -105 ${pawY}`);
  p['baton-line'].setAttribute('d',`M57 -35 Q90 3 ${x-194} ${y-331}`);
  p['cue-glint'].style.opacity=demo && fig.shape==='bow' && phase<1.5 ? 1 : flick;
  function connectArms(path) {
    for(const arm of p['otter-arms'].children) arm.setAttribute('d',path);
  }
  if(stage.key===3) {
    const length=bow ? limitClub((beat-bow.note.beat)/bow.note.hold) : 0;
    const travel=bow ? 112*length-56 : -hit*46;
    move('fiddle-bow',-43-travel*.45,-35+travel*.89,27);
    connectArms(`M-70-45 Q-140 9 ${-93-travel*.45} ${64+travel*.89} M69-40 Q143 9 105-70`);
  } else if(stage.key===4) {
    const bar=stage.barIndex ?? 3;
    for(let i=0;i<7;i++) p['bar-'+i].setAttribute('fill',hit>0 && i===bar?'#72fff3':'#ffda67');
    let arms='';
    for(const s of [-1,1]) {
      const active=(bar<3?-1:1)===s ? Math.min(1,hit*2) : 0;
      const pos=(bar-3)*54;
      const handle=s*109+(pos-s*109)*active*.45;
      const lift=-56+active*2;
      const dx=(pos-handle)*active+25*s*(1-active);
      const dy=-80+active*138;
      const angle=Math.atan2(dx,-dy)*180/Math.PI;
      const length=Math.hypot(dx,dy);
      move('mallet'+s,handle,lift,angle);
      const mallet=p['mallet'+s];
      for(const shaft of [mallet.children[0],mallet.children[1]]) shaft.setAttribute('d',`M0 10V${-length}`);
      for(const tip of [mallet.children[2],mallet.children[3]]) tip.setAttribute('transform',`translate(0 ${94-length})`);
      arms+=`M${64*s} -45 Q${118*s} 8 ${handle} ${lift} `;
    }
    connectArms(arms);
  } else {
    connectArms('M-69-41 Q-137-65-100-143 M72-38 Q63 3-46-74');
    p.horn.setAttribute('transform',`rotate(${hit*12} -6 -139)`);
    p.valves.setAttribute('transform',`translate(0 ${hit*16})`);
    p['brass-flare'].style.opacity=hit;
  }
}
