'use strict';
const vehicles=['Bengal Taxi','Hill Utility','City Hatch'];
let exploring=true,garage=0;
const visits=new Set();
try{
 const old=JSON.parse(localStorage.getItem('apexVisit')||'[]');
 if(Array.isArray(old))for(const name of old)visits.add(name)
}catch{}
function carSelect(){
 garage=(garage+1)%3;
 $('vehicle').querySelector('b').textContent=vehicles[garage];
 menuScene.cars[0].model=garage;lastShow=-1;
 finishIndex=[1,2,4][garage];changePaint(0);tone(322)
}
function physical(s){return s.back?s.route.len-s.cars[0].d:s.cars[0].d}
function currentStop(s){
 return s.route.places.filter(a=>a[0]<=s.cars[0].d+1).at(-1)?.[1]||s.route.area
}
function nextIndex(s){return (s.index+(s.back?2:1))%3}
function resetTape(){historyFrames.length=0;highlight=null;carBuffers.length=0}
function travel(idx,d,back,keep=false){
 const old=session;
 session=switchRoad(old,idx,d,back,keep);
 route=idx;startAt=0;resetTape();
 if(!keep)keys.clear();
 tone(490,.22,740,.16);
}
function turnAround(){
 if(state!=='race'||!session.cruise)return;
 travel(session.index,session.route.len-session.cars[0].d,!session.back);
}
function logTrip(s){
 const d=physical(s);
 for(const [mark,name] of s.roads[s.index].places)if(Math.abs(d-mark)<26&&!visits.has(name)){
  visits.add(name);s.found=name;s.foundAt=s.t;
  try{localStorage.setItem('apexVisit',JSON.stringify([...visits]))}catch{}
 }
 if(s.cars[0].d>=s.route.len)travel(nextIndex(s),0,s.back,true)
}
function tripHUD(g,w,h,s,u,pad,touch){
 const p=s.cars[0],marks=s.roads[s.index].places;
 const dest=s.route.places.find(a=>a[0]>p.d+5);
 const next=dest?dest[1]:s.roads[nextIndex(s)].name;
 const meters=Math.max(0,Math.round((dest?.[0]||s.route.len)-p.d));
 const found=s.t-s.foundAt<3.4;
 const desc=found?'DISCOVERED   /   '+s.found.toUpperCase():(dest?'NEXT   /   ':'NEXT MAP   /   ')+next.toUpperCase();
 const cy=w<590?h*.186:pad+9*u;
 label(g,desc,w/2,cy,Math.min(17*u,(w*.43)/desc.length*1.95),'#ffdb66','center');
 label(g,found?marks.filter(a=>visits.has(a[1])).length+' / '+marks.length+' PLACES':meters>999?(meters/1000).toFixed(2)+' KM':meters+' M',w/2,cy+25*u,20*u,'#ffffff','center');
 if(!touch){
  label(g,(s.distance/1000).toFixed(2)+' KM  •  '+(s.back?'RETURN':'OUTBOUND'),pad,h-pad-23*u,18*u,'#ffce30');
  label(g,s.tour?'AUTO TOUR   •   T  /  TAKE OVER':'M   MAP      U   TURN AROUND      T   AUTO TOUR',pad,h-pad,15*u,'white')
 }
 if(touch&&s.tour)label(g,'AUTO TOUR',pad,h-Math.min(90,h*.24),18*u,'#ffdc59');
 if(!s.tour&&!touch&&p.v<.5&&s.t<10)label(g,'W  /  ↑   DRIVE',w*.5,h*.32,23*u,'#ffdc59','center',true);
}
function stops(){
 if(state!=='race'||!session.cruise)return;
 state='tourmap';keys.clear();motor();
 let stage=route;
 modal('Explore',session.roads===mapped?'North Bengal  /  Road trip':'North Bengal  /  Scenic remix',
 '<div id="stageList">'+tracks.map((r,i)=>'<button data-route="'+i+'">'+r.name+'</button>').join('')+'</div><canvas id="topo" width="800" height="298" aria-label="Stops and current position"></canvas><div id="stops"></div><button id="autoTour">'+(session.tour?'Stop auto tour':'Start auto tour')+'  ·  T</button><p class="hint">Choose a stop or tap the road to jump there. Auto tour follows traffic until you steer, brake or accelerate. Visits are saved on this device.</p>',[['Resume',resume],['Turn around',()=>{resume();turnAround()}],['Menu',home]]);
 $('autoTour').onclick=()=>{session.tour=!session.tour;resume()};
 function draw(){
  const r=tracks[stage],map=$('topo'),g=map.getContext('2d');
  $('stageList').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',i===stage));
  const pts=Array.from({length:301},(_,i)=>{
   const d=r.len*i/300;
   return r.geo?[sampleGeo(r,d,0),sampleGeo(r,d,1)]:[i/300,altitude(r,d)]
  });
  const x=pts.map(a=>a[0]),y=pts.map(a=>a[1]);
  function norm(v){const l=Math.min(...v),scale=Math.max(...v)-l;return a=>(a-l)/(scale||1)}
  const X=norm(x),Y=norm(y);
  const xy=d=>{let [a,b]=pts[clamp(Math.round(d*300/r.len),0,300)];return [60+680*X(a),42+207*Y(b)]};
  g.fillStyle='#0c1921';g.fillRect(0,0,800,298);
  for(let i=0;i<800;i+=40){line(g,'#213139',1,i,0,i,298);if(i<298)line(g,'#213139',1,0,i,800,i)}
  g.beginPath();for(let i=0;i<=300;i++)g.lineTo(...xy(r.len*i/300));
  g.lineWidth=6;g.strokeStyle='#adc8cd';g.stroke();
  $('stops').replaceChildren();
  for(const [i,[d,name]] of r.places.entries()){
   const [x,y]=xy(d),seen=visits.has(name);
   g.fillStyle=seen?'#ffcd12':'#e5eef3';g.beginPath();g.arc(x,y,17,0,Math.PI*2);g.fill();
   label(g,i+1,x,y,23,'#10212a','center');
   const b=document.createElement('button');b.textContent=(seen?'✓  ':i+1+'  ')+name;
   b.onclick=()=>{resume();travel(stage,Math.max(0,d-18),false)};
   $('stops').append(b)
  }
  map.onclick=e=>{
   const box=map.getBoundingClientRect();
   const x=(e.clientX-box.left)*800/box.width,y=(e.clientY-box.top)*298/box.height;
   let best=Infinity,at=0;
   for(let i=0;i<=300;i++){
    const d=i*r.len/300,[px,py]=xy(d),err=(x-px)**2+(y-py)**2;
    if(err<best){best=err;at=d}
   }
   if(best<2500){resume();travel(stage,Math.min(at,r.len-12),false)}
  };
  if(stage===route){const [x,y]=xy(physical(session));g.strokeStyle='#47e5ff';g.lineWidth=5;g.beginPath();g.arc(x,y,23,0,Math.PI*2);g.stroke()}
 }
 $('stageList').onclick=e=>{if(e.target.dataset.route!==undefined){stage=+e.target.dataset.route;draw()}};
 draw()
}
