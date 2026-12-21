// cat dist/routes.js dist/sim.js dist/explore.js src/tour.cjs | node
const assert=require('node:assert/strict');
let route=0,startAt=0,session,carBuffers=[],historyFrames=[],highlight=null,state='race';
const keys=new Set();
function tone(){}
const idle=[{turn:0,gas:false,brake:false}];
function tick(k=idle){step(session,.01,k);logTrip(session)}
for(const roads of [mapped,scenic]){
 for(let index=0;index<3;index++)for(const back of [false,true]){
  const r=roads[index];
  session=exploreRoad(roads,index,r.len-4,back,index);
  session.cars[0].v=24;
  for(let i=0;i<50;i++)tick([{turn:0,gas:true}]);
  assert.equal(session.index,(index+(back?2:1))%3);
  assert.equal(session.cars[0].model,index);
  assert(!session.done&&session.cars[0].v>18&&session.distance>9);
  session=exploreRoad(roads,index,905.3,back,index);
  const start=physical(session);
  turnAround();assert(Math.abs(physical(session)-start)<.001);
  turnAround();assert(Math.abs(physical(session)-start)<.001);
  assert.equal(session.back,back);
 }
 for(const back of [false,true]){
  visits.clear();
  session=exploreRoad(roads,0,0,back,1);
  session.tour=true;
  const length=roads.reduce((t,r)=>t+r.len,0);
  for(let i=0;i<200000&&session.distance<length+35;i++){
   tick();assert(!session.done&&session.tour&&!session.cars[0].impactId);
   for(const c of session.cars)assert(Number.isFinite(c.d+c.x+c.v));
  }
  assert(session.distance>length);
  assert.equal(session.index,0);
  assert.equal(visits.size,roads.flatMap(r=>r.places).length);
  console.log(roads===mapped?'Mapped':'Scenic',back?'return':'outbound',Math.round(session.distance),'m',visits.size,'stops');
  tick([{turn:1}]);assert(!session.tour)
 }
}
session=exploreRoad(mapped,0);
for(let i=0;i<30000;i++)tick();
assert(session.cars.every(c=>!c.traffic||c.v>3));
assert(!session.cars[0].impactId&&!session.distance);
session.cars[0].v=26;
session.cars[1].d=4.3;
tick();assert(session.cars[0].impactId);
console.log('Tour, takeover, idle traffic and impact checks passed');
