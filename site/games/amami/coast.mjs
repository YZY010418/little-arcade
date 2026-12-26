// Outdoor x is measured in hundredths of a station platform. Saved positions
// stay local to each painting, including those from the first release.
export const waterfront=[
 {id:0,left:0,width:100},
 {id:8,left:100,width:180},
 {id:3,left:280,width:100},
 {id:9,left:380,width:180}
];
export const coastLength=560;
export const strip=id=>waterfront.find(p=>p.id===id);
export function roadX(place,x){
 const area=strip(place);
 return area?area.left+x*area.width/100:x
}
export function onRoad(x){
 const area=waterfront.find(p=>x<p.left+p.width)||waterfront.at(-1);
 return {place:area.id,x:(x-area.left)*100/area.width}
}
export const entrances=[
 {room:4,x:9,y:56},{room:1,x:155,y:50},{room:5,x:248,y:52},
 {room:6,x:439,y:48},{room:7,x:532,y:47}
];
export const landmarks=[
 {place:4,x:9},{place:0,x:54},{place:1,x:155},{place:5,x:248},
 {place:3,x:330},{place:6,x:439},{place:7,x:532}
];
export const entrance=room=>entrances.find(d=>d.room===(room===2?1:room));
export const outsideX=s=>entrance(s.place)?.x??roadX(s.place,s.x);
export const landmarkX=id=>landmarks.find(l=>l.place===(id===2?1:id))?.x??roadX(id,50);
export function direction(x,sign,area){
 const order=sign>0?landmarks:[...landmarks].reverse();
 return order.find(p=>p.place!==area&&(p.x-x)*sign>5)
}
// Every navigation command consists of physical walks to doors. No direct
// changes of room from the atlas. Upstairs shares the inn's front door.
export function itinerary(from,to,x=landmarkX(to)){
 const legs=[];
 let room=from;
 const exit=()=>{
   const dest=room===2?1:onRoad(entrance(room).x).place;
   legs.push({x:5,y:90,door:dest});
   room=dest
 };
 if(room===to&&!strip(room))return legs;
 if(room===2){exit();if(to===1)return legs}
 if(room===1&&to===2)return [...legs,{x:95,y:86,door:2}];
 if(!strip(room))exit();
 if(to===null||strip(to))legs.push({x,y:88});
 else{
  legs.push({x,y:76,door:to===2?1:to});
  if(to===2)legs.push({x:95,y:86,door:2})
 }
 return legs
}
export function doorstep(from,to){
 if(from===2)return {place:1,x:84,y:89};
 if(strip(to))return {...onRoad(entrance(from).x),y:87};
 return {place:to,x:17,y:89}
}

// Knots on the illustrated bay, in its native 1536 x 1024 coordinates.
// The path follows the station forecourt, quay, and lighthouse staircase.
export const bayRoad=[
 [0,404,431],[9,384,436],[54,254,457],[87,151,479],[95,135,496],
 [100,131,531],[106,148,562],[115,205,599],[119,220,630],
 [128,231,719],[134,253,755],[139,288,782],[146,345,808],
 [155,447,823],[190,563,829],[219,675,841],[248,760,836],
 [270,864,829],[280,917,818],[287,966,792],[294,1004,752],
 [310,996,678],[325,928,603],[330,888,560],[346,953,613],
 [358,1009,665],[368,1017,729],[374,1060,740],[380,1145,717],
 [388,1193,695],[395,1231,655],[402,1253,601],[408,1269,548],
 [415,1348,504],[420,1352,478],[432,1306,414],[439,1278,377],
 [450,1322,417],[461,1360,469],[467,1383,472],[473,1400,431],
 [486,1399,368],[494,1388,319],[501,1399,290],[516,1455,255],
 [524,1466,234],[532,1456,206],[560,1454,174]
];
export function bayPoint(x){
 x=Math.max(0,Math.min(x,coastLength));
 const i=Math.max(1,bayRoad.findIndex(p=>p[0]>=x));
 const [a,u,v]=bayRoad[i-1],[b,w,h]=bayRoad[i],t=(x-a)/(b-a);
 return [u+(w-u)*t,v+(h-v)*t]
}
export function nearestRoad(u,v){
 let distance=Infinity,x;
 for(let i=1;i<bayRoad.length;i++){
  const [a,left,top]=bayRoad[i-1],[b,right,bottom]=bayRoad[i];
  const dx=right-left,dy=bottom-top;
  const t=Math.min(1,Math.max(0,((u-left)*dx+(v-top)*dy)/(dx*dx+dy*dy)));
  const d=Math.hypot(u-left-t*dx,v-top-t*dy);
  if(d<distance){distance=d;x=a+(b-a)*t}
 }
 return {distance,x}
}
export function pathBetween(a,b){
 if(a>b)[a,b]=[b,a];
 return [bayPoint(a),...bayRoad.filter(p=>p[0]>a&&p[0]<b).map(p=>p.slice(1)),bayPoint(b)]
  .map(p=>p.join(',')).join(' ')
}
