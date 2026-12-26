export function paintPerson(c,id,x,y,scale,face,walking,t,outdoors) {
  const palette=[
   ['#30202a','#55333a','#c18351','#f5c982','#377986'],
   ['#463739','#715544','#233448','#465975','#9a3842'],
   ['#281e27','#44313a','#563352','#985270','#e4aa67'],
   ['#6d2922','#bb5637','#a53832','#e35c39','#dab895'],
   ['#111a26','#263246','#24313c','#5d6170','#c6d4cf']
  ][id];
  const [hair,glint,coat,shine,scarf]=palette;
  const ink='#100f19',skin='#f1b483';
  const step=walking?Math.sin(t*.014):0,wind=Math.sin(t*.003);
  c.save();c.translate(x,y);c.scale(scale,scale);
  c.fillStyle='#01081288';c.beginPath();c.ellipse(0,0,14,3,0,0,Math.PI*2);c.fill();
  c.scale(face,1);
  const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)};
  const line=(x,y,a,b,color,size=1)=>{
    const n=Math.ceil(Math.hypot(a-x,b-y));
    for(let i=0;i<=n;i++)box(x+(a-x)*i/n,y+(b-y)*i/n,size,size,color);
  };
  for(const side of [-1,1]){
    const dx=side*(3+4*step),dy=side*step>0?-2:0;
    line(side*3-2,-14,dx-2,-5+dy,ink,5);
    line(side*3-1,-14,dx-1,-6+dy,'#394252',3);
    box(dx-3,-3+dy,8,3,ink);box(dx-2,-3+dy,6,1,'#774433');
  }
  c.translate(0,-Math.abs(step)*1.7+(!walking&&wind>.68?1:0));
  box(-8,-28,16,14,ink);box(-7,-28,14,14,coat);
  box(-9,-19,18,9,ink);box(-8,-19,16,7,coat);
  box(-6,-26,2,11,shine);box(4,-26,2,14,shine);
  box(-6,-22,12,2,id===2?scarf:ink);box(2,-21,1,9,glint);
  if(id===2){box(-8,-13,16,10,ink);box(-7,-13,14,9,coat);box(-6,-12,2,7,shine);box(-7,-22,14,5,scarf)}
  if(!id){
    box(-9,-29,15,4,scarf);box(-7,-29,12,1,'#8bbca8');
    line(-6,-29,-13,-27+wind,'#245162',3);
    line(5,-26,-6,-15,'#6d3726',2);
    box(-10,-19,10,8,ink);box(-9,-18,8,6,'#80402b');box(-9,-18,8,2,'#b16237');box(-5,-16,1,2,shine)
  }
  const arm=step*4;
  line(-8,-25,-7+arm,-17,ink,5);line(-7,-25,-6+arm,-18,coat,3);
  box(-6+arm,-15,3,2,skin);box(7,-24,3,9,ink);box(7,-23,2,6,coat);box(7,-17,2,2,skin);
  box(-10,-43,19,13,ink);box(-7,-46,14,18,ink);
  box(-8,-43,17,12,hair);box(-6,-45,12,15,hair);
  box(-5,-40,14,10,skin);box(-3,-30,10,2,skin);
  box(-9,-42,10,6,hair);box(-9,-39,6,10,hair);
  box(-6,-43,13,4,hair);box(3,-41,3,4,hair);
  box(-7,-41,4,1,glint);box(-5,-42,7,1,glint);box(-5,-35,2,3,'#db8864');
  if((t+id*780)%3750>125){box(0,-35,2,3,ink);box(7,-35,2,3,ink)}
  else box(0,-34,8,1,ink);
  box(4,-31,2,1,'#a15549');box(6,-36,3,1,hair);
  if(!id||id===2){box(-9,-34,4,6,hair);box(-4,-40,3,9,hair)}
  if(id===1){
    box(-11,-46,21,6,ink);box(-10,-45,19,4,coat);box(-9,-41,18,2,scarf);
    box(-9,-39,21,2,ink);box(2,-44,3,3,'#ffd37a');box(2,-32,6,2,hair);
    box(-8,-37,3,6,'#998887');box(-4,-26,6,2,shine);box(4,-23,3,1,'#ffd57e')
  }
  if(id===2){box(-11,-48,9,10,hair);box(-12,-41,7,2,scarf);box(-9,-43,3,5,'#e67a43')}
  if(id===3){box(-13,-46,7,6,hair);box(-15,-43,5,14,hair);box(-14,-43,2,10,glint);box(-13,-43,4,2,scarf);line(-4,-27,1,-21,ink);box(-2,-22,10,6,ink);box(2,-21,4,4,'#a3b4b9');box(3,-20,2,2,ink)}
  if(id===4){box(-5,-36,15,1,ink);box(-1,-35,4,3,'#a2bbc6');box(6,-35,4,3,'#a2bbc6');box(-5,-27,10,3,ink);box(-6,-27,4,6,'#53616a');box(5,-27,4,5,'#394459');box(2,-25,1,5,scarf)}
  if(!id&&outdoors){
    line(8,-18,7,-56,'#42313a',1);box(8,-22,2,3,skin);
    for(let i=0;i<10;i++){
      const w=Math.round(20*Math.sqrt(1-((10-i)/11)**2));
      box(6-w,-59+i,w*2+1,1,ink);
      box(7-w,-59+i,w*2-1,1,'#ac2425');box(6-w,-59+i,w,1,'#e2482b');
      box(6-w/2,-59+i,Math.floor(w/2)+2,1,'#f3653a');
    }
    box(6,-61,2,3,ink);box(-13,-49,39,1,ink);
    for(let i=-12;i<27;i+=9)box(i,-50,2,3,'#671e28');
  }
  c.restore()
}
const shapes={
 ticket:'M3 5H29V11Q23 16 29 21V27H3V21Q9 16 3 11ZM20 6V26',
 paper:'M6 2H20L26 8V30H6ZM19 3V10H25M11 15H21M11 20H21M11 25H17',
 tape:'M2 6H30V26H2ZM6 10H26V19H6ZM11 14V15M21 14V15M9 26L11 22H21L23 26',
 key:'M16 12A7 7 0 1 0 13 16L26 29L30 25L27 22L24 24L22 22L24 20ZM8 8H10',
 voice:'M3 14V18M8 9V23M13 3V29M18 10V22M23 7V25M28 14V18',
 phone:'M5 4Q0 11 10 22T28 26L22 20L18 22L10 14L12 10ZM17 4Q27 5 28 15M17 9Q22 10 23 15',
 seal:'M6 16A10 10 0 1 0 26 16A10 10 0 1 0 6 16M17 10A6 6 0 1 0 21 21Q13 20 17 10',
 film:'M2 4H30V28H2ZM8 4V28M24 4V28M3 10H7M3 17H7M3 23H7M25 10H29M25 17H29M25 23H29',
 map:'M3 7L11 3L21 7L29 3V25L21 29L11 25L3 29ZM11 3V25M21 7V29',
 speaker:'M4 13H10L27 4V25L10 18H4ZM10 13V18L12 27H16L14 20',
 thread:'M2 21Q4 4 13 19T30 21M6 27L20 6Q28-3 25 6ZM21 9L23 6',
 bell:'M5 23Q9 20 9 12A7 7 0 1 1 23 12Q23 20 27 23ZM16 3V5M13 27Q16 31 19 27'
};
export const mark=type=>'<svg aria-hidden="true" viewBox="0 0 32 32"><path d="'+(shapes[type]||shapes.paper)+'"/></svg>';
export function documentArt(id,name,type) {
 if(type==='tape')return '<div class="cassette"><b>'+name+'</b><span><i></i><i></i></span></div>';
 const labels={
 ticket:['雨 見 駅　乗車券','雨見駅　入場券','85. 10. 24　18:30','入鋏済'],
 stop:['雨見線　最終日','20 : 40　潮崎行','1997. 10. 24 / 20:45 —','運転終了'],
 script:['RADIO 84.2 / 台本 № 06','澪の特別列車','21 : 17　STANDBY','桐 生'],
 auto:['SIGNAL　20:56 — 21:12','○ ○ ○ ○ ○ ○ ○ ○ ○','MANUAL ●　AUTO ○','雨 見'],
 relay:['SIGNAL　21:12 — 21:20','●　●　●　●　●','12　14　16　18　20','木 戸'],
 circuit:['防 災 回 線','51　　61　　63','灯塔　　 南仓　　 泵房','通話可'],
 seal:['旧隧道　Nº 0427','☾　铅封','AMAMI / 97','回 収'],
 order:['閉鎖記録　Nº 0427','西　＋　中','10. 24　21 : 06','木 戸'],
 post:['POST CARD　日本海','凛 へ　✧ ✧','1985 / OCTOBER','千 夏']
 }[id];
 return labels?'<div class="sheet"><small>'+labels[0]+'</small><b>'+labels[1]+'</b><small>'+labels[2]+'</small><i>'+labels[3]+'</i></div>':'';
}
export function sealSample(n) {
 const chips=['M17 18l10 4-6 7','M50 50l2-10 8 3','M54 14l-2 10 9-2'];
 return '<svg viewBox="0 0 72 72"><circle cx="36" cy="36" r="32" fill="#a7b0aa" stroke="#555e63" stroke-width="3"/><circle cx="36" cy="36" r="25" stroke="#29353b" stroke-width="4"/><path d="M43 20A17 17 0 1 0 50 48Q26 48 43 20" fill="#35464b" stroke="none"/><path d="'+chips[n]+'" stroke="#a7b0aa" fill="#a7b0aa" stroke-width="5"/></svg>';
}
export const negative=`<svg viewBox="0 0 420 200" stroke="#493e33" stroke-width="3" fill="#c5b796">
 <rect width="420" height="200" fill="#161916"/><rect x="9" y="16" width="402" height="168"/>
 <path d="M15 8H404M15 192H404" stroke="#e2d9bc" stroke-width="6" stroke-dasharray="9 8"/>
 <path d="M9 68L107 32H404V43L114 46L9 81M111 43V169H407V42ZM117 56H396V146H117Z" fill="#776751"/>
 <path d="M126 59H389V139H126Z" fill="#948a70"/>
 <path d="M128 129L175 81L213 122L246 91L282 133M29 85V164H90V62" fill="#696851"/>
 <circle cx="65" cy="96" r="18"/><path d="M65 82V96H56M123 87H389M188 53V141M261 54V146M340 54V146"/>
 <path d="M196 140V108H252V140" fill="#443d36"/><circle cx="211" cy="122" r="9"/><circle cx="236" cy="122" r="9"/>
 <g fill="#2e3430"><circle cx="359" cy="90" r="18"/><path d="M325 139Q346 78 388 122V139M365 120L315 102L308 109L351 136"/>
 <path d="M317 112L296 111L287 100L299 103L279 93L281 90L300 96L284 79L287 77L304 92L293 73L297 71L309 90L306 81L310 80L319 101Z" stroke-width="1"/></g>
 <text x="18" y="176" stroke="none" fill="#e6cf96" font-size="17" font-family="monospace">17 ・97 10 24　20:48</text></svg>`;
export function doors(offset,bolt) {
  const plates=[0,1].map(i=>`<g transform="translate(${i*134})"><rect x="13" y="43" width="130" height="118" rx="2" fill="#527380"/><path d="M28 54H128V147H28ZM29 58L126 143M29 143L126 58" stroke="#233b46" stroke-width="7"/><rect x="68" y="137" width="21" height="23" fill="#ad8d57"/></g>`).join('');
  return `<svg viewBox="0 0 424 194" stroke="#c6bb97" stroke-width="1.2">
 <rect width="424" height="194" fill="#081725" stroke="none"/>
 ${['西 · 排风','中 · 缆线','东 · 水泵'].map((s,i)=>`<text x="${78+i*134}" y="25" fill="#fadd9d" stroke="none" font-size="15" text-anchor="middle">${s}</text>`).join('')}
 <path d="M10 37H414M10 166H414" stroke-width="4"/>
 <g transform="translate(${134*offset})">${plates}<path d="M121 87H166V98H121Z" stroke="#e7ce92" stroke-width="3"/><circle cx="145" cy="99" r="10" fill="#b34531"/></g>
 <path d="M212 185V${bolt?143:174}" stroke="#f0b354" stroke-width="9"/>
 </svg>`;
}
export function timeline(start) {
 const bar=(x,y,h,color)=>'<path stroke="'+color+'" stroke-width="2" d="M'+x+' '+(y-h)+'v'+2*h+'"/>';
 const row=(at,y,body)=>Array.from({length:body?43:13},(_,i)=>bar(at+i*2.5,y,3+Math.abs(Math.sin(i*2.4)*Math.sin(i*.5))*14,body?'#ffc078':'#7ed6cc')).join('');
 return `<svg viewBox="0 0 500 135" stroke="none"><g font-size="12" font-family="monospace" fill="#e4d0a3" stroke="none">${[0,4,8,12,16,20].map(i=>`<text x="${52+i*20}" y="16" text-anchor="middle">21:${('0'+i).slice(-2)}</text>`).join('')}
 <text x="9" y="54">A</text><text x="9" y="107">B</text></g>
 <path d="M40 50H488M40 104H488M392 25V126" stroke="#9eb1b9" stroke-width="1" stroke-dasharray="3 2"/>
 ${row(392,50,false)}${bar(52+20*start,104,19,'#ff7055')}${bar(92+20*start,104,13,'#ffcf87')}${row(112+20*start,104,false)}
 </svg>`;
}
