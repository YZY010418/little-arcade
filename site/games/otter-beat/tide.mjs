// Each crest approaches from the right, reaching the nose of the board on beat.
export function tideArt() {
  return `<defs>
    <linearGradient id="curlShade" x2="0" y2="1">
      <stop stop-color="#36f1ef"/><stop offset="1" stop-color="#1987d9"/>
    </linearGradient>
    <g id="curl">
      <path d="M-175 43Q-60 28-52-20Q-50-52-95-48Q-44-154 47-76Q95-34 145-8L255 45Z" fill="url(#curlShade)"/>
      <path d="M-109-31Q-90-92-57-91Q-22-133 8-103Q56-112 62-69Q101-61 99-38Q130-37 142-15Q85-22 50-55Q13-41-4-68Q-40-88-60-50Q-78-35-85-58Q-104-6-109-31Z" fill="#fffdef"/>
      <path d="M-49 21Q-1-7-25-43M7-44Q15-6 64 8M76 11l21 5" stroke="#a2fcff" stroke-width="10"/>
      <path d="M-113-73l-17-18M-88-108l-4-17" stroke="#fffde9" stroke-width="10"/>
      <circle cx="-146" cy="-48" r="6" fill="white" stroke="none"/>
    </g>
    <g id="spray">
      <path d="M-172 11Q-149-14-128-10Q-180-56-155-105Q-121-46-90-60L-98-152L-31-74Q-10-137 15-119L51-68Q98-122 142-132Q111-86 134-72L185-81Q176-10 108 0Q22 41-172 11Z" fill="#f8fff7"/>
      <path d="M-105 2L-117-41L-58-13L-40-64L0-13Q63-68 96-43L80-5" fill="#65e1f4" stroke="none"/>
    </g>
    </defs>
    <path d="M-4000 15H4000V2000H-4000Z" fill="#128bc9" stroke="none"/>
    <path d="M-1050 12Q-950-35-850 12T-650 12T-450 12T-250 12T-50 12T150 12T350 12T550 12T750 12T950 12V110H-1050Z" fill="#38d7ee" stroke="#fffbea" stroke-width="9"/>
    <path d="M-385 80h77m25-9h28m300 19h133m29-28h161M-196 96h115M-80 140h170m-470 40h187m290 24h193" stroke="#b9faff" stroke-width="9"/>
    <g id="swell"><ellipse cy="38" rx="156" ry="18" fill="#1268a2" opacity=".4" stroke="none"/></g>
    <use id="crest0" href="#curl"/><use id="crest1" href="#curl"/><use id="crest2" href="#curl"/>`;
}

export function drawTide(stage,round,beat,move) {
  const n=Math.floor(beat), p=stage.parts;
  for (let i=n-1;i<=n+1;i++) {
    const id='crest'+((i%3+3)%3), age=beat-i;
    const visible=round.landings.has(i) && age<1;
    p[id].style.opacity=visible ? Math.min(1,(age+1)*5,(1-age)*3) : 0;
    if(visible) {
      const x=123-(stage.reduced?190:385)*age;
      move(id,x,8,0,Math.min(1,.95+.45*(age+.1)));
    }
  }
  const jump=Math.min(1, Math.max(0,(beat-stage.press)*round.step/.48));
  const fall=Math.min(1, Math.max(0,(beat-stage.spill)*round.step/.52));
  const arc=4*jump*(1-jump), sink=Math.sin(fall*Math.PI);
  const bob=stage.reduced?0:6*Math.sin(beat*Math.PI*2);
  const rise=arc*(stage.reduced?43:111);
  const tilt=stage.reduced?0:Math.sin(jump*Math.PI*2)*-18;
  const drift=stage.reduced?0:-48*sink;
  const roll=(stage.reduced?12:77)*sink;
  p.jumper.setAttribute('transform',`translate(${-43+drift} ${bob-rise+sink*125}) rotate(${tilt}) rotate(${-roll} 0 -124)`);
  move('board',-43-drift*.42,bob-rise+sink*10,tilt+sink*43);
  move('swell',-43,2*arc,0,1-.28*arc);
  p.foam.style.opacity=sink;
  move('foam',65+drift*.4,91,0,.58+.36*sink);
  p.shower.style.opacity=Math.max(0,1-jump*1.3);
  move('shower',-30,18,0,.55+jump*.88);
}
