'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const scenic=[
 {name:'Rangeet Valley',area:'Darjeeling',len:3600,span:960,amp:.77,period:1,bridges:[[1400,1670]],filter:'none',
  places:[[0,'Singamari'],[580,'Darjeeling Ropeway'],[1600,'Rangeet Valley'],[2720,'Tukvar Tea Estate']]},
 {name:'Tiger Hill',area:'Darjeeling',len:4800,span:740,amp:.96,period:1.26,bridges:[[2080,2370]],filter:'sepia(.27) saturate(1.35) hue-rotate(-14deg)',
  places:[[0,'Ghoom'],[540,'Ghoom Monastery'],[1520,'Senchal'],[3280,'Tiger Hill'],[4350,'Kanchenjunga View']]},
 {name:'Dow Hill',area:'Kurseong',len:6100,span:640,amp:1.1,period:1.63,bridges:[],filter:'brightness(.83) saturate(.68) hue-rotate(12deg)',
  places:[[0,'Kurseong'],[1050,'Dow Hill Road'],[2540,'Forest Museum'],[3600,'Dow Hill School'],[4930,'Dow Hill Forest']]}
];
const mapped=scenic.map((r,id)=>({
 ...r,id,len:stages[id].len,bridges:[],geo:stages[id],places:[
 [[0,'Singamari'],[502,'Darjeeling Ropeway'],[960,'Lebong Cart Road'],[4000,'Lebong']],
 [[0,'Ghoom Station'],[245,'Hill Cart Road'],[690,'Senchal'],[3920,'Tiger Hill Road'],[4810,'Tiger Hill']],
 [[0,'Kurseong Station'],[77,'Kurseong'],[690,'Dow Hill Road'],[3150,'Dow Hill School']]
 ][id]
}));
let tracks=mapped;
const drivers=['P1','P2','JUNO','NOVA','VOLT','ECHO','ONYX'];
const palette=['#ffcb05','#54e4ff','#f16463','#fff','#d589ff','#84ef88','#ff895d'];
function clock(t){
 if(!Number.isFinite(t))return '--:--.---';
 const ms=Math.round(t*1000);
 return String(Math.floor(ms/60000)).padStart(2,0)+':'+String(Math.floor(ms/1000)%60).padStart(2,0)+'.'+String(ms%1000).padStart(3,0);
}
function sampleGeo(r,d,n){
 const pts=r.geo.points,i=clamp(d*.25,0,pts.length-1.001),j=i|0;
 return pts[j][n]+(pts[j+1][n]-pts[j][n])*(i-j)
}
function heading(r,d){
 if(r.origin)return heading(r.origin,r.len-d)-heading(r.origin,r.len);
 if(r.geo)return sampleGeo(r,d,3)-r.geo.points[0][3];
 const f=(d-130)*6.283/r.span;
 return r.amp*clamp(f*.8,0,1)*(.74*Math.sin(f)+.35*Math.sin(f*1.72+1)+.28*Math.sin(f*.48));
}
function bend(r,d){return (heading(r,d+6)-heading(r,d-6))/12}
function altitude(r,d){if(r.origin)return altitude(r.origin,r.len-d)-altitude(r.origin,r.len);if(r.geo)return (sampleGeo(r,d,2)-r.geo.points[0][2])*.55;return (Math.sin(d/135)*4.4+Math.sin(d/79)*1.3+Math.sin(d/252)*6)*r.period}
function race(route,count,start=0){
 const cars=[];
 for(let i=0;i<6;i++){
  const id=i<count?i:i+2-count;
  cars.push({id,model:[0,2,1,2,0,1,2][id],human:i<count,x:i<count?(i?2:-2):[-2,2,-2,2,0][i-count],
   d:start+(i<count?0:14+Math.floor((i-count)/2)*13+(i-count)%2*3),
   v:0,vx:0,steer:0,bank:0,spin:0,angle:0,wheel:0,impulse:0,damage:0,impactSide:1,impactId:0,recovery:0,charge:.36,boost:0,flash:0,tail:null,time:Infinity,hit:0,passes:0,combo:0,streak:0,braking:false,top:0});
 }
 return {route,count,start,cars,t:-3,done:false,finished:[],beep:0};
}
function place(s,c){return 1+s.cars.filter(a=>a!==c&&(Number.isFinite(c.time)?a.time<c.time:a.d>c.d||a.d===c.d&&a.id<c.id)).length}
function collision(c,side,force,wall=false){
 if(c.hit>0||force<1.45)return;
 const strength=clamp(force/19,.19,1);
 c.impactSide=side;c.impulse=strength;c.impactId++;
 c.damage=Math.min(1,c.damage+strength*.29);
 c.hit=.8+strength*.42;c.boost=0;c.tail=null;c.charge*=1-strength*.38;
 c.spin=side*(strength>.72&&c.v>24?Math.PI*2:.47*strength);
 c.recovery=strength*.42;
 c.vx=-side*(1.6+4.8*strength);
 if(wall)c.v*=1-.54*strength
}
function step(s,dt,inputs){
 const r=s.route;
 s.t+=dt;
 if(s.t<0||s.done)return;
 for(const c of s.cars){
  if(c.traffic)continue;
  const curve=bend(r,c.d),old=c.d;
  const ahead=r.geo?Math.max(Math.abs(curve),Math.abs(bend(r,c.d+19)),Math.abs(bend(r,c.d+42))*.86):0;
  const safe=r.geo?clamp(6.15/Math.sqrt(ahead+.003),23,74):74;
  c.hit=Math.max(0,c.hit-dt);
  c.recovery=Math.max(0,c.recovery-dt);
  const blend=1-c.hit/(.8+c.impulse*.42);
  c.angle=!c.hit?0:Math.abs(c.spin)>5?c.spin*(.5-.5*Math.cos(Math.PI*blend)):c.spin*Math.sin(Math.PI*blend*2)*Math.pow(1-blend,2);
  c.flash=Math.max(0,c.flash-dt);c.combo=Math.max(0,c.combo-dt);
  if(c.human&&!Number.isFinite(c.time)){
   const k=inputs[c.id];
   if(s.tour&&(k.turn||k.gas||k.brake))s.tour=false;
   c.braking=k.brake;c.steer+=((c.recovery?0:k.turn)-c.steer)*Math.min(1,dt*10);
   c.bank+=(c.steer-c.bank)*dt*6;
   const target=s.tour?clamp((-3.15-c.x)*2,-3.8,3.8):c.steer*Math.min(c.v*.59,4+c.v*.111)-curve*c.v*c.v*(r.geo?.072:.093);
   c.vx+=(target-c.vx)*dt*(c.recovery?2.35:7);
   c.x+=c.vx*dt;
   let gap=45;c.tail=null;
   for(const a of s.cars){
    if(s.cruise)break;
    const lead=a.d-c.d;
    if(lead>3&&lead<gap&&Math.abs(a.x-c.x)<1.92&&c.v>9){gap=lead;c.tail=a}
   }
   if(!s.cruise&&k.burst&&c.charge>=.995&&c.boost<=0){c.charge=0;c.boost=2.55;c.streak++}
   if(!s.cruise&&c.boost<=0)c.charge=Math.min(1,c.charge+dt*(c.tail?.42:c.v>35?.009:0));
   c.boost=Math.max(0,c.boost-dt);
   const max=s.cruise?Math.min(safe,k.gas?44:20):c.boost?safe*1.34:k.gas?safe:Math.min(53,safe*.94);
   const throttle=k.gas||c.boost>0;
   let cruiseSpeed=13.6;
   if(s.tour)for(const a of s.cars){
    if(!a.traffic||a.inbound||a.d<c.d||Math.abs(a.x-c.x)>2.12)continue;
    cruiseSpeed=Math.min(cruiseSpeed,Math.max(0,a.v+(a.d-c.d-17)*.51))
   }
   const acc=s.tour?clamp((cruiseSpeed-c.v)*1.85,-18,4.6):s.cruise?(throttle?8-c.v*.073:-2.15-.002*c.v*c.v):c.boost?32:throttle?14-c.v*.125:-2.6-.0016*c.v*c.v;
   c.v=clamp(c.v+dt*(c.recovery?-12:k.brake?-33:c.v>max&&throttle?-19:acc+(c.tail&&throttle?2:0)),0,99);
   if(Math.abs(c.x)>5.73){
    const side=Math.sign(c.x),impact=Math.abs(c.vx)+.206*c.v;
    if(!c.hit)collision(c,side,impact,true);
    c.x=side*5.69;
    if(c.vx*side>0)c.vx=-side*.83;
    c.v=Math.max(0,c.v-dt*27);
   }
  }else{
   const n=c.id-2;
   const aim=Number.isFinite(c.time)?0:clamp((n%2?2.35:-2.35)+1.27*Math.sin(c.d/97+c.id*2)+curve*80,-4.65,4.65);
   c.vx=clamp((aim-c.x)*2,-6,6);c.x+=dt*c.vx;c.bank=c.vx/9;
   const top=Number.isFinite(c.time)?0:Math.min(safe*(.81+n*.032),60+n*2.25+2.3*Math.cos(s.t*.5+c.id)-Math.abs(curve)*195);
   c.v+=clamp(top-c.v,-20*dt,(10.8+n*.4)*dt);
   c.boost=0;c.tail=null;
  }
  c.wheel=(c.wheel+dt*c.v/wheelRadius(c))%(Math.PI*2);c.d+=dt*c.v;c.top=Math.max(c.v,c.top);
  if(!s.cruise&&old<r.len&&c.d>=r.len){c.finishX=c.x;c.time=s.t-(c.d-r.len)/c.v;s.finished.push(c)}
 }
 if(s.cruise){driveTraffic(s,dt);return}
 for(const c of s.cars)for(const a of s.cars){
  if(a===c||a.d<c.d||Number.isFinite(c.time)||Number.isFinite(a.time))continue;
  const gap=a.d-c.d,side=Math.abs(c.x-a.x);
  if(gap<4.25&&side<1.96){
   const sign=c.x<a.x?-1:1;
   if(gap<3.1){
    const closing=(a.vx-c.vx)*sign;
    if(closing>2.15){
     collision(c,-sign,closing*.91);collision(a,sign,closing*.85);
     c.v*=.966;a.v*=.966
    }
    c.x=clamp(c.x+sign*(1.97-side)*.52,-5.72,5.72);a.x=clamp(a.x-sign*(1.97-side)*.52,-5.72,5.72)}
   else if(c.v>a.v){
    const impact=c.v-a.v;c.d=a.d-4.26;
    if(impact>1.5){collision(c,-sign,impact);collision(a,sign,impact*.66)}
    c.v=Math.max(0,a.v-impact*.24);a.v=Math.min(99,a.v+impact*.16);
   }
  }
  if(a.human&&gap<(a.v-c.v)*dt&&side<3.55&&side>=1.96&&a.v>c.v+1){
   a.passes++;a.combo=1.2;a.charge=Math.min(1,a.charge+.32);
  }
 }
 s.done=s.cars.slice(0,s.count).every(c=>Number.isFinite(c.time));
}

// Explore uses road distance, with a fresh local coordinate frame after each U-turn.
const wheelRadius=car=>[.364,.412,.355][car.model]||.364;
function reverseRoute(src){
 if(src.origin)return src.origin;
 const places=src.places.map(([d,n])=>[src.len-d,n]).reverse();
 if(places[0][0]>0)places.unshift([0,places[0][1]]);
 const reverse={...src,origin:src,path:null,places,bridges:src.bridges.map(([a,b])=>[src.len-b,src.len-a])};
 if(src.geo)reverse.geo={...src.geo,points:src.geo.points.slice().reverse()};
 return reverse
}
function exploreRoad(roads,index,d=0,back=false,model=0){
 const r=back?reverseRoute(roads[index]):roads[index];
 const s=race(r,1,clamp(d,0,r.len-1));
 Object.assign(s,{cruise:true,t:0,roads,index,back,distance:0,transition:0});
 const p=s.cars[0];s.cars.length=1;
 Object.assign(p,{x:-3.16,charge:0,model});
 // Staggered lanes on a moving 350 m window. Each car keeps its identity in replays.
 for(let j=0;j<10;j++){
  const inbound=j%2===1,lane=inbound?3.33:-3.23;
  const model=[1,2,0,1,2,0,1,2,2,1][j];
  const laneSpeed=inbound?12.5:10.8;
  s.cars.push({...p,id:7+j,human:false,traffic:true,inbound,model,lane,laneSpeed,
   colour:[0xebe3cd,0xc32923,0xffb312,0x889696,0x3664ac,0xf1a80a,0xb7ad95,0xdadfe8,0x175449,0xdedacf][j],
   d:p.d+Math.floor(j/2)*70+(inbound?33:20)-(j>=8?350:0),x:lane,v:laneSpeed,angle:inbound?Math.PI:0})
 }
 return s
}
function switchRoad(s,idx,d,back,keepSpeed=false){
 const last=s.cars[0],fresh=exploreRoad(s.roads,idx,d,back,last.model);
 fresh.distance=s.distance;fresh.transition=.72;
 fresh.cars[0].damage=last.damage;
 fresh.tour=!!s.tour;
 if(keepSpeed)fresh.cars[0].v=last.v;
 return fresh
}
function driveTraffic(s,dt){
 const p=s.cars[0];
 for(const c of s.cars){
  if(!c.traffic)continue;
  const dir=c.inbound?-1:1;
  let gap=(p.d-c.d)*dir,target=c.laneSpeed;
  const inPath=Math.abs(c.lane-p.x)<2.13;
  let lane=c.lane+Math.sin(c.id*52+c.d*.037)*.18;
  if(inPath&&gap>-4.4&&gap<36){
   if(c.inbound)lane=p.x<3.32?5.34:1.12;
   else if(p.v<c.laneSpeed)lane=p.x<-3.3?-1.04:-5.42;
   if(gap>0&&Math.abs(c.x-p.x)<1.97)target=Math.min(target,Math.max(0,(gap-4.8)*.75+(c.inbound?0:p.v)));
  }
  for(const a of s.cars)if(a.traffic&&a.inbound===c.inbound&&a!==c){
   const delta=(a.d-c.d)*dir;
   if(delta>0&&delta<14)target=Math.min(target,Math.max(0,a.v+(delta-8)*.75))
  }
  c.braking=target<c.v-.5;
  c.v+=clamp(target-c.v,-dt*9,dt*3.6);
  c.vx=clamp((lane-c.x)*2.6,-4.5,4.5);
  c.x+=dt*c.vx;c.bank=c.vx*dir*.057;c.steer=c.bank;
  c.d+=dt*dir*c.v;c.wheel=(c.wheel+dt*c.v/wheelRadius(c))%(2*Math.PI);
  c.hit=Math.max(0,c.hit-dt);
  if(c.d<p.d-60||c.d>p.d+290){
   c.d+=c.d<p.d-60?350:-350;c.damage=0;c.hit=0;c.x=c.lane;c.v=c.laneSpeed;
   // Avoid resetting in front of a vehicle that slowed down.
   for(let n=0;n<6&&s.cars.some(a=>a!==c&&a.lane===c.lane&&Math.abs(a.d-c.d)<12);n++)c.d+=c.d>p.d?-15:15
  }
  const dz=c.d-p.d,dx=p.x-c.x;
  if(Math.abs(dz)>=4.18||Math.abs(dx)>1.93)continue;
  const sign=dx<0?-1:1;
  if(Math.abs(dz)>3.25&&dz>0){
   const force=p.v-dir*c.v;
   if(force>1.5&&!p.hit){
    collision(p,-sign,force);c.hit=.95;c.impulse=clamp(force/23,0,1);c.damage+=.09;
    p.v=c.inbound?p.v*.22:Math.min(p.v,c.v*.77);
   }
   if(c.inbound){c.x=clamp(p.x-sign*2.02,1.02,5.6);if(Math.abs(p.x-c.x)<1.95)c.x=p.x>3.3?1.04:5.43}
   else p.d=Math.max(0,c.d-4.19);
  }else{
   const closing=(c.vx-p.vx)*sign;
   if(closing>2.1)collision(p,-sign,closing);
   p.x=clamp(c.x+sign*1.96,-5.71,5.71)
  }
 }
 s.transition=Math.max(0,s.transition-dt);
 s.distance+=p.v*dt;
}
