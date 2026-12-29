// A single walkable floor. The overview and follow camera share the same
// world coordinates, collision mask, characters and on-foot routes.
export function createTheater(canvas,hooks){
 const W=1280,H=1168,ctx=canvas.getContext('2d'),bg=document.createElement('canvas');
 bg.width=W;bg.height=H;
 const pen=bg.getContext('2d'), obstacles=[], keys=new Set(), reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let g=pen, cfg={suzu:'stage',focus:null,seen:[]}, w=1,h=1,dpr=1,zoom=1,ox=0,oy=0;
 let paused=false, atlas=false, path=[],pending=null,touch=null,last=0,frame=0,room='',close=null,hot=[],stride=0,walk=false;
 const hero={x:1006,y:761}, rect=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
 function line(x,y,u,v,c,b=1){g.strokeStyle=c;g.lineWidth=b;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
 function oval(x,y,a,b,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fill()}
 function light(x,y,r,shade){let f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,shade);f.addColorStop(1,'transparent');rect(x-r,y-r,2*r,2*r,f)}
 function text(s,x,y,size,c='#ffe7b5',font='sans-serif'){g.font='bold '+size+'px '+font;g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(s,x,y)}
 function solid(x,y,a,b){obstacles.push([x-8,y-4,x+a+8,y+b+5])}
 function floor(x,y,a,b,shade){
   rect(x,y,a,b,'#321c1b');
   let seed=2187,rand=()=>((seed=seed*16807%2147483647)/2147483647);
   for(let j=y;j<y+b;j+=14){
     for(let k=x-rand()*120;k<x+a;k+=128){
       const l=Math.max(x,k),r=Math.min(k+127,x+a),t=Math.min(13,y+b-j);
       rect(l,j,r-l,t,shade);rect(l,j,r-l,t,'rgba(30,10,10,'+rand()*.22+')');
       rect(l,j,r-l,1,'#fac18134');
       if(r-l>40)rect(l+6,j+6,rand()*(r-l-6),1,'#ffc89613');
     }
   }
 }
 function wall(x,y,a,b=13){
   solid(x,y,a,b);rect(x,y+4,a,b+4,'#150e13a6');rect(x,y,a,b,'#241920');rect(x,y,a,3,'#915535');rect(x,y+4,a,2,'#503328');rect(x+1,y,2,b,'#7b4933');
 }
 function lamp(x,y){
   light(x,y,56,'#ffc25664');rect(x-6,y-13,12,28,'#28191a');oval(x,y,10,12,'#e77337');oval(x,y,8,11,'#fbc064');oval(x,y,5,9,'#ffe6a0');
   for(let i=-7;i<10;i+=5)line(x-8,y+i,x+8,y+i,'#b74a273d',1);
   rect(x-4,y+13,8,3,'#3b2324');line(x,y+16,x,y+25,'#e78438',2);
 }
 function wood(x,y,a,b,shade='#864828'){
   solid(x,y,a,b);rect(x-1,y+4,a+2,b+5,'#170c12a6');rect(x,y,a,b,'#321a19');rect(x+3,y+3,a-6,b-6,shade);rect(x+2,y+3,a-4,2,'#db9757');rect(x+2,y+b-6,a-4,4,'#4b2720');
 }
 function carpet(x,y,a,b){
   rect(x,y,a,b,'#491722');rect(x+2,y+2,a-4,b-4,'#b57843');rect(x+4,y+4,a-8,b-8,'#7d2730');rect(x+9,y+9,a-18,b-18,'#9b3534');
   for(let j=y+20;j<y+b-10;j+=32)for(let i=x+17;i<x+a-10;i+=28)text('✦',i,j,10,'#ffbc6473');
 }
 function curtain(x,y,a,b){
   rect(x,y,a,b,'#45131e');
   for(let i=0;i<a-8;i+=13){
     rect(x+i,y,10,b,'#771f2a');rect(x+i+1,y,5,b,'#a42c2c');rect(x+i+2,y,2,b,'#ca4e34');
     rect(x+i,y+b-5,10,3,'#daa046');
   }
 }
 function plant(x,y){
   oval(x,y+3,15,6,'#18181477');rect(x-9,y-9,18,12,'#9c5031');rect(x-12,y-10,24,4,'#c78a55');
   for(let i=0;i<8;i++){let u=x+Math.sin(i*2)*14,v=y-17+Math.cos(i*2)*8;line(x,y-10,u,v,'#2c4c37',3);oval(u,v,7,5,['#38482c','#57805a','#779057'][i%3])}
 }
 function moon(x,y,r,c){oval(x,y,r,r,'#f8c769');oval(x-r*.38,y-r*.27,r*.89,r*.92,c)}
 function annex(){
   floor(944,40,315,788,'#704138');
   for(const y of [477,695])floor(917,y,77,92,'#724430');
   wall(935,22,324);wall(1251,22,14,812);
   wall(938,575,116);wall(1134,575,128);
   for(let x=958;x<1250;x+=96){
     wood(x,51,87,63,'#67402c');wood(x,137,87,48,'#593525');
     for(let q=0;q<7;q++){
       rect(x+6+q*11,62,9,36+(q%3)*5,['#984739','#d1975c','#46716a'][q%3]);
       rect(x+7+q*11,75,7,9,'#ecc384');
     }
     for(let q=0;q<3;q++){
       rect(x+6+q*26,145,22,30,'#936141');rect(x+11+q*26,151,12,6,'#f3c474');
     }
   }
   for(let y=225;y<380;y+=70){
     wood(964,y,172,35);
     for(let q=0;q<6;q++){let x=970+q*27;rect(x,y+7,23,21,'#a77454');rect(x+4,y+10,14,7,'#e8cc93')}
   }
   wood(1178,254,60,62);rect(1187,264,42,40,'#d5954f');rect(1191,268,34,32,'#412c25');oval(1205,283,7,9,'#b4905a');
   wood(1040,453,160,50);
   for(let x of [1052,1090,1129,1168]){rect(x,463,22,30,'#eee0b0');rect(x+3,466,16,19,'#50342b')}
   plant(1219,536);carpet(987,628,203,171);
   wood(974,622,123,52);rect(1007,629,40,32,'#ecd997');
   for(let q=0;q<6;q++)rect(1011,635+4*q,30,1,'#99533c');
   rect(1058,639,27,17,'#102021');oval(1071,633,15,10,'#2f7560');light(1071,641,63,'#ffe86a73');
   wood(1185,603,52,84);for(let y of [612,635,658])rect(1201,y,18,8,'#e7af70');
   for(let y of [227,393,554,737])lamp(1235,y);
   // The old loading shed and river walk connect directly to the west lobby.
   rect(14,832,1251,235,'#595154');
   for(let j=0;j<10;j++)for(let q=0;q<27;q++){
     let x=16+q*46+j%2*16;
     rect(x,835+j*23,44,21,['#655a5a','#6e6264','#585356','#48484f'][(q*7+Math.floor(q*j/2)+j)%4]);
   }
   wall(16,828,108);wall(215,828,218);wall(535,828,724);
   floor(30,864,288,135,'#634132');
   wood(48,878,66,59);wood(216,879,65,32);rect(224,881,45,18,'#1f434d');
   rect(49,884,62,46,'#22314a');for(let x of [53,97])rect(x,886,7,44,'#bd946d');
   rect(49,896,61,3,'#dda76a');rect(47,935,10,7,'#201824');rect(102,935,10,7,'#201824');
   rect(14,1069,1249,99,'#0f3240');rect(14,1057,1249,12,'#29262c');
   for(let q=0;q<240;q++)rect(18+q*173%1210,1072+(q*51)%95,5+q%20,2,q%4?'#24505a':'#41666a');
   for(let x=48;x<1260;x+=145){
     rect(x-5,1014,10,49,'#291f1c');lamp(x,1012);light(x,1094,48,'#ffc85748');
     for(let j=0;j<8;j++)rect(x-8+Math.sin(j*43)*5,1074+j*9,11+j*1.75,2,'#e7a44a95');
   }
   for(let x of [340,628,913,1170]){plant(x,891);plant(x+21,896);plant(x+47,892);light(x,889,60,'#477b5766')}
   wood(768,917,99,22);wood(1012,916,102,22);
   wood(813,565,68,38,'#504342');rect(822,558,44,32,'#1f1e27');rect(825,561,38,25,'#418080');
   for(let j=0;j<11;j++)rect(826,563+j*2,30,1,'#99bcb275');
   rect(868,572,10,16,'#191923');
   wood(831,677,52,41);rect(841,690,28,6,'#ecd08b');
 }
 function build(){
   g=pen;rect(0,0,W,H,'#091a1e');
   floor(24,42,912,784,'#784733');floor(302,42,356,186,'#654433');floor(24,240,912,406,'#613a2c');
   floor(246,238,468,162,'#ab6840');carpet(422,398,116,267);carpet(78,669,804,138);
   for(let x=24;x<936;x+=38){rect(x,29,36,34,'#422928');rect(x,33,36,3,'#855436')}
   wall(16,22,928);wall(16,23,14,805);wall(930,23,14,462);wall(930,565,14,132);wall(930,781,14,47);
   annex();
   for(let x of [290,656]){wall(x,29,14,94);wall(x,188,14,50)}
   for(let [x,a] of [[24,111],[211,224],[525,222],[824,114]])wall(x,227,a);
   for(let [x,a] of [[20,118],[220,214],[526,215],[822,115]])wall(x,647,a);
   // Dressing mirror, powder counter, bulbs and a long rack of red costumes.
   wood(64,80,170,26);rect(103,44,91,47,'#864e26');rect(108,47,81,39,'#ddba7d');rect(112,50,73,33,'#67918b');
   for(let i=0;i<8;i++)oval(109+i*11,48,3,3,'#ffedaa');
   for(let x of [109,189])for(let i=1;i<4;i++)oval(x,47+i*11,3,3,'#ffdf91');
   for(let x of [81,93,200,219])rect(x,83,8,8,x%3?'#db6551':'#fad690');
   carpet(87,124,152,78);
   wood(41,134,24,69);curtain(42,133,24,56);plant(260,94);
   // Two backstage doors and a single movable star.
   for(let x of [401,559]){
     wood(x-33,43,66,56,'#513328');rect(x-25,50,50,40,'#74402a');rect(x-20,54,40,31,'#4a3128');
     oval(x+19,80,3,3,'#e6b455');rect(x-34,94,68,4,'#d08b49');
   }
   rect(348,28,264,17,'#22232c');rect(348,28,264,2,'#c49659');text('★',401,37,24,'#ffeb8c');light(401,35,44,'#ffe56578');
   for(let i=0;i<8;i++)rect(409+i*18,139,9,1,'#b59268');
   text('侧门通道',401,113,11);text('旧录音室',559,113,11);
   // Props room.
   wood(702,65,180,50);wood(883,128,30,72);
   for(let i=0;i<4;i++){rect(721+i*29,76+i%2*10,24,15,'#f6d199');rect(727+i*29,80+i%2*10,12,2,'#a7553b')}
   for(let x of [827,849]){oval(x,89,9,8,'#9e3030');text('★',x,88,10)}
   for(let y of [140,164,188])oval(898,y,9,8,'#de9d4c');
   // Stage, wings, footlights, hanging stars and gilded moon cabinet.
   for(let x of [255,665]){curtain(x,231,40,161);solid(x,234,40,151);rect(x,320,40,5,'#deaa52')}
   curtain(298,228,134,18);curtain(529,228,134,18);
   for(let x of [321,366,397,568,613,641]){const y=269+x%21;line(x,239,x,y,'#f1c276');text('★',x,y,16)}
   for(let x=276;x<704;x+=44){light(x,396,43,'#f7b0484a');rect(x-9,397,18,5,'#45232b');oval(x,396,6,4,'#ffe19a')}
   light(480,342,163,'#ffce745c');
   wood(450,261,60,70,'#9e2827');rect(456,267,48,56,'#edb05b');rect(458,269,44,52,'#922321');moon(480,294,15,'#922321');text('✦',471,286,13);
   wood(60,258,56,50);wood(138,259,66,37);plant(174,337);plant(76,367);
   wood(765,267,105,36);rect(785,250,58,46,'#31201b');oval(814,270,21,22,'#ba7229');oval(814,270,17,18,'#d19745');oval(814,270,7,7,'#795028');plant(881,360);
   wood(38,426,60,50,'#673929');rect(44,433,46,31,'#361e1d');oval(81,453,3,3,'#eab968');curtain(33,412,70,17);
   for(let y of [453,508,563,610])for(let x of [211,548]){
     solid(x-2,y-3,196,24);
     for(let i=0;i<6;i++){
       let a=x+i*33;
       rect(a,y+1,30,26,'#2d131b');rect(a+2,y,26,18,'#812534');rect(a+2,y+10,26,12,'#a73a36');
       rect(a+2,y+10,26,3,'#cf5945');rect(a+2,y+20,26,3,'#541b25');
       rect(a,y+2,3,13,'#c89050');rect(a+27,y+2,3,13,'#c89050');
     }
   }
   rect(361,465,16,7,'#fff0b4');text('✿',369,469,8,'#b1422f');
   for(let x of [53,901])for(let y of [80,212,383,529,626,709,794])lamp(x,y);
   for(let x of [330,628,226,730,119,838])lamp(x,236);
   for(let x of [103,241,401,565,716,860])lamp(x,654);
   // Lobby with reception, shoji, and potted hydrangeas.
   wood(181,696,164,47);wood(365,693,40,38);
   wood(629,673,184,36);rect(637,663,168,38,'#ffd88b');
   for(let x=637;x<=805;x+=21)rect(x,663,3,38,'#744332');
   for(let y=663;y<704;y+=12)rect(637,y,168,2,'#744332');
   light(724,693,93,'#ffb14744');
   for(let x of [91,880]){plant(x,731);plant(x,780)}
   for(let x of [150,810])plant(x,580);
   g=ctx;
 }
 build();
 const spots=()=>[
   ['stage',480,303,'魔术箱',480,349],['seat',370,468,'第一排',370,433],['aisle',67,450,'侧门',121,460],
   ['star',402,70,'星星',402,136],['booth',559,70,'录音室',559,136],['mirror',150,73,'化妆镜',149,130],
   ['props',800,89,'道具桌',800,140],['cash',254,710,cfg.missingCash?'展桌':'老募捐箱',254,763],
   ['screen',724,685,'纸窗',720,734],['ren',864,172,'莲',834,172],['aya',790,506,'绫',787,544],
   ['tape',846,582,'摄像台',800,590],['file',1035,310,'档案柜',1157,313],['frame',1122,471,'老照片',1110,530],
   ['desk',1030,649,'经理桌',1032,704],['ledger',1210,644,'会计柜',1168,692],['lobby',858,700,'寄物架',853,752],
   ['quay',814,937,'河堤',812,972],['cart',81,917,'货棚',148,929],
   ['maki',1115,763,'真纪',1083,763],['chiyo',95,178,'千代',129,178],
   ...(cfg.away?[]:[['shima',357,959,'岛田',395,959]]),
   ['kuro',557,731,'黑川',525,738],['gong',815,279,'铜锣',815,329],
   ...(cfg.suzu==='hidden'?[]:cfg.suzu==='mirror'?[['suzu',203,171,'铃',175,171]]:[['suzu',397,343,'铃',398,374]])
 ];
 const allowed=(x,y)=>x>40&&x<1240&&y>63&&y<1040&&!obstacles.some(([l,t,r,b])=>x>=l&&x<=r&&y>=t&&y<=b);
 const dist=(x,y)=>Math.hypot(hero.x-x,hero.y-y);
 const walkTo=(x,y,id=null)=>{
   const nx=W/8,ny=H/8,prev=new Int32Array(nx*ny).fill(-1),sx=Math.round(hero.x/8),sy=Math.round(hero.y/8);
   const start=sy*nx+sx,front=[start];prev[start]=start;
   let best=start,err=Infinity;
   for(let i=0;i<front.length;i++){
     let k=front[i],u=k%nx,v=(k/nx)|0,e=(u*8-x)**2+(v*8-y)**2;
     if(e<err){err=e;best=k;if(e<32)break}
     for(let d of [1,-1,nx,-nx,nx+1,nx-1,1-nx,-nx-1]){
       let a=k+d,p=(a%nx)*8,q=((a/nx)|0)*8;
       if(prev[a]!==-1||!allowed(p,q))continue;
       if(p!==u*8&&q!==v*8&&(!allowed(u*8,q)||!allowed(p,v*8)))continue;
       prev[a]=k;front.push(a);
     }
   }
   path=[];pending=id;
   for(let k=best;k!==start;k=prev[k])path.unshift([k%nx*8,((k/nx)|0)*8]);
 };
 function go(id,interact=true){
   const spot=spots().find(s=>s[0]===id);if(!spot)return;
   if(atlas)toggleMap(false);walkTo(spot[4],spot[5],interact?id:null);schedule();
 }
 function updatePlace(){
   const r=hero.y>831?(hero.x<310?'河堤货棚':'河堤'):hero.x>937?(hero.y<575?'档案室':'经理室'):hero.y<235?(hero.x<297?'化妆间':hero.x>662?'道具间':'后台'):hero.y<402?'舞台':hero.y<652?'观众席':'前厅';
   if(r!==room){room=r;hooks.onRoom?.(r)}
   const s=spots().map(([id,x,y,,a,b])=>[id,Math.min(dist(x,y),dist(a,b)+7)]).sort((a,b)=>a[1]-b[1])[0];
   const now=s[1]<42?s[0]:null;
   if(now!==close){close=now;hooks.onNear?.(now)}
 }
 function label(x,y,s,focus,seen){
   const size=atlas?Math.max(16,13/zoom):Math.max(10,Math.min(15,13/zoom));
   const width=s.length*size+size*1.25;
   const top=y-size*.9;
   rect(x-width/2-1,top-1,width+2,size*1.75+2,focus?'#fff5b7':seen?'#8f744c':'#b1985d');
   rect(x-width/2,top,width,size*1.75,focus?'#f4cc73':'#102426');
   text(s,x,y,size,focus?'#451e18':seen?'#cfbda3':'#fff0c8');
   if(focus){text('▼',x,y+size+5,12,'#fff1a3');light(x,y+32,37,'#ffe45c45')}
   return [x-width/2,top,width,size*2];
 }
 function actor(id,x,y,moving=false){
   g.save();g.translate(Math.round(x),Math.round(y));
   oval(0,1,14,5,'#160f1388');const alt=moving?Math.cos(stride*.19)*3:0;
   const [hair,coat,trim]=({hero:['#462926','#f3d299','#2a627f'],suzu:['#221b24','#db3933','#fed26d'],ren:['#63372b','#335579','#f6e8c6'],maki:['#864436','#88b599','#ffd795'],chiyo:['#393036','#465176','#f6bf54'],shima:['#e5e3d3','#d3c9af','#fff6d2'],kuro:['#585056','#1d313e','#a33737'],aya:['#edbe79','#438573','#f9d67d']})[id];
   rect(-8,-8,6,9+alt,'#211823');rect(2,-8,6,9-alt,'#211823');
   rect(-11,-24,22,19,coat);rect(-14,-22,5,14,coat);rect(9,-22,5,14,coat);
   rect(-14,-12+alt,4,5,'#e9a66f');rect(10,-12-alt,4,5,'#e9a66f');
   rect(-10,-22,20,4,trim);rect(-4,-20,5,10,trim);rect(-10,-9,20,3,'#25162855');
   rect(-11,-40,22,18,hair);rect(-8,-43,16,3,hair);rect(-8,-35,16,13,'#f2b67e');
   rect(-9,-36,7,4,hair);rect(-4,-37,8,3,hair);rect(-5,-30,2,4,'#261921');rect(4,-30,2,4,'#261921');
   if(id==='hero'){rect(-12,-35,4,14,hair);rect(8,-35,4,14,hair);rect(-8,-40,11,2,'#82503a');rect(-15,-20,10,3,trim)}
   if(id==='suzu'){
     rect(-10,-14,20,6,trim);rect(-14,-46,12,8,'#e2342c');rect(-3,-44,8,7,'#c6292b');rect(-15,-40,4,16,'#a6292b');
     text('✦',-6,-18,9,'#ffe8a5');
   }
   if(id==='aya'){rect(-11,-17,14,9,'#1d2531');oval(-5,-13,4,4,'#71848e');oval(-5,-13,2,2,'#112633')}
   if(id==='chiyo'){oval(-8,-42,7,6,hair);rect(-10,-37,5,2,'#bfb6a2')}
   if(id==='shima'){rect(-5,-26,10,3,'#eee4d9');rect(-14,-13,5,3,'#91272a');rect(-14,-10,5,2,'#24354f')}
   if(id==='maki'){rect(-12,-36,4,12,hair);rect(8,-36,4,12,hair)}
   if(id==='kuro'||id==='maki')rect(-9,-31,18,2,'#604439');
   g.restore()
 }
 function render(){
   zoom=atlas?Math.min((w-12)/W,(h-10)/H):Math.max(.94,Math.min(2.25,Math.max(w/870,h/535,1.18)));
   if(atlas){ox=(w-W*zoom)/2;oy=(h-H*zoom)/2}
   else{
     ox=Math.min(0,Math.max(w-W*zoom,w*.5-hero.x*zoom));
     oy=Math.min(0,Math.max(h-H*zoom,h*.52-hero.y*zoom));
     if(w>W*zoom)ox=(w-W*zoom)/2;if(h>H*zoom)oy=(h-H*zoom)/2
   }
   ctx.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);g.save();g.translate(ox,oy);g.scale(zoom,zoom);g.imageSmoothingEnabled=false;
   g.drawImage(bg,0,0);
   if(!cfg.missingCash){rect(230,681,48,45,'#874229');rect(228,681,52,8,'#fcab54');rect(243,683,22,3,'#452323');text('募金',254,707,13);if(cfg.covered){rect(219,682,70,60,'#344354');rect(223,683,63,4,'#677679')}}
   if(path.length){
     for(let i=1;i<path.length;i+=3)oval(...path[i],2.6,2.6,'#ffefa3');
     oval(...path[path.length-1],7,4,'#ffdb83b8');
   }
   hot=[];
   for(let [id,x,y,s] of spots()){
     const npc=['ren','suzu','aya','kuro','chiyo','maki','shima'].includes(id),focus=cfg.focus===id;
     if(npc)actor(id,x,y);
     if(!atlas||focus){
       let sy=npc?y-63:y-36;
       if(id==='star'||id==='booth')sy=atlas?48:16;
       if(id==='mirror')sy=atlas?55:25;
       const box=label(x,sy,s,focus,cfg.seen.includes(id));
       hot.push({id,x,y,box});
     }
   }
   actor('hero',hero.x,hero.y,walk&&!reduced);
   if(atlas){
     for(let [x,y,t] of [[157,184,'化妆间'],[480,193,'后台'],[787,189,'道具间'],[580,359,'舞台'],[293,554,'观众席'],[459,794,'前厅'],[1094,238,'档案室'],[1109,618,'经理室'],[130,963,'货棚'],[721,1003,'河堤']]){
       if(hot.some(b=>Math.abs(b.x-x)*zoom<51&&Math.abs(b.y-y)*zoom<35))continue;
       const sz=Math.max(18,12/zoom);
       rect(x-sz*1.9,y-sz*.8,sz*3.8,sz*1.6,'#101d22e6');text(t,x,y,sz,'#ffdea1');
     }
     oval(hero.x,hero.y-16,13/zoom,13/zoom,'#92f2e6');text('我',hero.x,hero.y-16,14/zoom,'#173838');
   }else{
     text('▼',hero.x,hero.y-54,13,'#85eee1');
   }
   g.restore();
   if(atlas&&h-H*zoom>78){
     text('月 见 座   ·   平 面 图',w/2,oy/2,16,'#eec176','serif');
     text('点击地点前往　·　金色标记为目标',w/2,h-oy/2,13,'#ffe8b9')
   }
   if(touch?.drag){oval(touch.x,touch.y,37,37,'#d9ece434');oval(touch.x+touch.dx*26,touch.y+touch.dy*26,15,15,'#ffe6aec7')}
 }
 function frameTick(now){
   frame=0;
   if(paused)return;
   let dt=Math.min(.045,(now-last)/1000);last=now;
   const axis=(a,b)=>Number(keys.has(a)||keys.has(b));
   let vx=axis('d','arrowright')-axis('a','arrowleft'),vy=axis('s','arrowdown')-axis('w','arrowup');
   if(touch?.drag){vx=touch.dx;vy=touch.dy}
   let before={...hero};
   if(!atlas&&(vx||vy)){
     path=[];pending=null;const d=Math.max(1,Math.hypot(vx,vy)),dx=dt*196*vx/d,dy=dt*196*vy/d;
     if(allowed(hero.x+dx,hero.y))hero.x+=dx;if(allowed(hero.x,hero.y+dy))hero.y+=dy;
   }else if(!atlas){
     let left=dt*(pending?450:258);
     while(path.length&&left>0){
       const [x,y]=path[0],d=dist(x,y);
       if(d<=left){hero.x=x;hero.y=y;left-=d;path.shift()}
       else{hero.x+=(x-hero.x)*left/d;hero.y+=(y-hero.y)*left/d;left=0}
     }
   }
   const moved=dist(before.x,before.y);walk=moved>.01;
   if(walk){
     if(Math.floor(stride/51)!==Math.floor((stride+moved)/51))hooks.onStep?.();
     stride+=moved;hooks.onMove?.({...hero});updatePlace()
   }
   render();
   if(pending&&!path.length&&!atlas){let id=pending;pending=null;hooks.onUse?.(id)}
   if(!paused&&(path.length||keys.size||touch?.drag||walk))schedule()
 }
 function schedule(){if(!frame&&!paused)frame=requestAnimationFrame(frameTick)}
 function stop(){path=[];pending=null;touch=null;keys.clear();walk=false}
 function toggleMap(force=!atlas){atlas=force;stop();hooks.onMap?.(atlas);render()}
 function resize(){
   w=canvas.clientWidth;h=canvas.clientHeight;dpr=Math.min(2,devicePixelRatio||1);
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);render();
 }
 const observer=new ResizeObserver(resize);observer.observe(canvas);
 function point(e){let b=canvas.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]}
 function down(e){
   if(paused||touch)return;let [x,y]=point(e);touch={x,y,id:e.pointerId};canvas.setPointerCapture(e.pointerId);
 }
 function move(e){
   if(atlas||paused||touch?.id!==e.pointerId)return;
   let [x,y]=point(e);x-=touch.x;y-=touch.y;let d=Math.hypot(x,y);
   if(d>9||touch.drag){touch.drag=true;touch.dx=x/Math.max(d,25);touch.dy=y/Math.max(d,25);schedule()}
 }
 function up(e){
   if(touch?.id!==e.pointerId)return;const drag=touch.drag;touch=null;
   if(drag||paused||e.type==='pointercancel'){schedule();return}
   let [a,b]=point(e),x=(a-ox)/zoom,y=(b-oy)/zoom;
   const pick=hot.find(({box:[l,t,u,v]})=>x>l-4&&x<l+u+4&&y>t-4&&y<t+v+4)||
     hot.find(s=>Math.abs(s.x-x)<31&&y>=s.y-42&&y<=s.y+19);
   if(pick)return go(pick.id);
   if(atlas&&(x<0||x>=W||y<0||y>=H))return;
   if(atlas)toggleMap(false);
   walkTo(x,y);schedule();
 }
 function use(){if(!paused&&close&&!atlas){stop();hooks.onUse?.(close)}}
 function keydown(e){
   if(paused||atlas||e.metaKey||e.altKey||e.ctrlKey)return;
   const k=e.key.toLowerCase();
   if(k==='e'&&!e.repeat)use();
   if(['w','a','s','d','arrowup','arrowright','arrowdown','arrowleft'].includes(k)){e.preventDefault();keys.add(k);schedule()}
 }
 function keyup(e){keys.delete(e.key.toLowerCase())}
 const events=[[canvas,'pointerdown',down],[canvas,'pointermove',move],[canvas,'pointerup',up],[canvas,'pointercancel',up],[window,'keydown',keydown],[window,'keyup',keyup],[window,'blur',stop]];
 events.forEach(([el,t,f])=>el.addEventListener(t,f));
 resize();updatePlace();
 return {pause(value){paused=value;if(value)stop();else schedule()},
   setState(next){Object.assign(cfg,next);if(next.position&&allowed(next.position.x,next.position.y))Object.assign(hero,next.position);updatePlace();render()},
   go(id,interact=true){go(id,interact);schedule()},use,toggleMap,
   destroy(){cancelAnimationFrame(frame);observer.disconnect();events.forEach(([el,t,f])=>el.removeEventListener(t,f))}
 };
}
