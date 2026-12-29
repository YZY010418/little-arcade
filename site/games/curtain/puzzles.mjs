export function mountPuzzle(id,container,onSolved){
 const get=s=>container.querySelector(s);
 const star=id==='star',shadow=id==='shadow';
 const intro=star?'彩排时，星星指向左门。沿刮痕把布景推到另一头，再熄灯。照铃的方法，她会选哪扇门？':shadow?'拖动滑块，把纸人移向灯光。让它的头顶和衣角对齐录像里的虚线轮廓。':'纸人背面有半个字。试着把它放回不同的纸上，看断边和笔画能否同时接上。';
 const person='M-10 -94q-20 -11 -16 20l-9 16q15 -3 18 -23l5 -3q-4 11 6 16l-13 59 11 -6 3 8 17 0 -6 -42 25 0 0 -24 -22 0 -3 -3q11 -21 -9 -20l-8 -9Z';
 const border='0,0 76,0 76,25 93,42 70,72 87,90 76,122 76,148 0,148';
 const wedge='76,0 148,0 148,148 76,148 76,122 87,90 70,72 93,42 76,25';
 const art=star?`<div class="doors"><div class="rail"><span>★</span></div><div class="portals"><button data-door="l">侧门通道</button><button data-door="r">录音室</button></div></div>
 <div class="row"><button class="secondary" id="shift">推布景 →</button><button class="secondary" id="dark">熄灯</button></div>`:
 shadow?`<svg class="drawing" viewBox="0 0 360 188"><defs><pattern id="lattice" width="45" height="47" patternUnits="userSpaceOnUse"><rect width="45" height="47" fill="#f2c783" stroke="#995527"/></pattern></defs><rect width="360" height="188" fill="url(#lattice)"/><path d="${person}" fill="#291d22" transform="translate(180 187)" id="shade"/><path d="${person}" fill="none" stroke="#fff4d7" stroke-width="1.6" stroke-dasharray="4 2" transform="translate(180 187) scale(1.63)"/></svg>
 <div class="row"><span>灯</span><input type="range" min="0" max="100" value="90" aria-label="纸人与灯的距离" id="distance"><span>纸窗</span></div><button id="compare" class="primary">对比录像</button>`:
 `<svg class="drawing" viewBox="0 0 360 176"><g transform="translate(101 13)"><defs><clipPath id="edge"><polygon points="${wedge}"/></clipPath></defs><g id="half"><polygon points="${border}" fill="#e9bc75"/><text x="75" y="97" font-size="68" text-anchor="middle" fill="#37221e">收</text><rect x="76" width="100" height="148" fill="#2a2727"/></g><g id="piece" clip-path="url(#edge)"><rect width="150" height="148" fill="#f5cd8e"/><text x="75" y="97" font-size="68" text-anchor="middle" fill="#37221e">收</text></g></g></svg>
 <div class="row choices"><button class="secondary">莲</button><button class="secondary">绫</button><button class="secondary">黑川</button></div><button class="primary" id="join">确认拼合</button>`;
 container.innerHTML=`<section class="puz stack"><p class="copy">${intro}</p>${art}<p id="reaction" aria-live="polite"></p><button class="primary" id="solved" hidden>记下发现，继续 →</button><details><summary>需要一点提示</summary><p class="copy">${star?'推布景再熄灯，点星星下面的门。':shadow?'把滑块移到左起约四分之一处，再对比录像。':'依次试三张纸，只有一张会出现完整的“收”字。'}</p></details></section>`;
 const msg=(s,ok=false)=>{
   get('#reaction').textContent=s;
   if(ok){get('#solved').hidden=false;for(const b of container.querySelectorAll('button:not(#solved),input'))b.disabled=true;get('#solved').scrollIntoView({block:'nearest'})}
 };
 get('#solved').onclick=onSolved;
 if(star){
   let shifted=false,dark=false;
   get('#shift').onclick=()=>{shifted=!shifted;get('.rail').classList.toggle('right',shifted);get('#shift').textContent=shifted?'← 推回去':'推布景 →';msg(shifted?'星星跟过去了。试试关灯。':'这是彩排时的位置。')};
   get('#dark').onclick=()=>{dark=!dark;get('.doors').classList.toggle('dark',dark);get('#dark').textContent=dark?'开灯':'熄灯';msg(shifted?'现在点铃会走的门。':'先推布景，还原刮痕。')};
   for(const b of container.querySelectorAll('[data-door]'))b.onclick=()=>{
     if(!shifted)return msg('先沿刮痕推一推布景。');
     if(!dark)return msg('熄灯后才知道铃能看见什么。');
     if(b.dataset.door==='l')msg('你记得路，可铃只认那颗星星。');
     else msg('星星指向右边的旧录音室。铃可能就在那里！',true);
   };
 }else if(shadow){
   const update=()=>{let s=2.15-Number(get('#distance').value)*.02;get('#shade').setAttribute('transform','translate(180 187) scale('+s+')');return s};
   get('#distance').oninput=()=>{update();msg('')};update();
   get('#compare').onclick=()=>{let d=update()-1.63;
     if(Math.abs(d)<.115)msg('影子与录像重合，连衣角的缺口都一样。',true);
     else msg(d<0?'影子太小。让纸人离灯再近一些。':'影子太高。挪回纸窗那边一点。')};
 }else{
   let chosen=-1;
   const select=i=>{
     chosen=i;const offset=[22,-19,0][i];
     get('#piece').setAttribute('transform','translate('+(offset?12:0)+' '+offset+')');
     get('#half text').textContent=['灯','拍','收'][i];
     [...container.querySelectorAll('.choices button')].forEach((b,j)=>b.setAttribute('aria-pressed',i===j));msg('');
   };
   [...container.querySelectorAll('.choices button')].forEach((b,i)=>b.onclick=()=>select(i));select(0);
   get('#join').onclick=()=>chosen===2?msg('纸边对上了，两个半字拼成一个“收”字。',true):msg('笔画断在两处，试试另一张。');
 }
}
