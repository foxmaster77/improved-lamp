// Run from project root with cat dist/routes.js dist/sim.js src/races.cjs | node
const assert=require('assert');
for(const r of tracks)for(let players=1;players<=2;players++){
 const s=race(r,players);let tail=0;
 for(let frame=0;frame<30000&&!s.done;frame++){
  const commands=s.cars.slice(0,players).map(c=>{
   if(c.tail)tail++;
   const desired=c.id===1?1.4:-.5;
   return {gas:true,turn:clamp((desired-c.x)*1.3-c.vx*.23+bend(r,c.d+10)*40,-1,1),brake:false,burst:Math.abs(c.x-desired)<1.5};
  })
  step(s,.01,commands);
  for(let a of s.cars)assert(isFinite(a.d)&&isFinite(a.x)&&isFinite(a.v))
 }
 assert(s.done);console.log(r.name,players,s.t.toFixed(1),tail,s.cars.slice(0,players).map(c=>[clock(c.time),place(s,c),c.streak,c.passes]));
}
