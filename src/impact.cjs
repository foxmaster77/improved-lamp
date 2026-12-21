// cat dist/routes.js dist/sim.js src/impact.cjs | node
const assert=require('node:assert/strict');
const inputs=[{gas:true,turn:0}];
const wall=race(mapped[0],1);
wall.t=1; wall.cars.length=1;
const car=wall.cars[0];
Object.assign(car,{d:90,v:49,x:5.7,vx:7.2});
step(wall,.01,inputs);
assert(car.damage>0&&car.hit>0&&car.spin>6&&car.wheel>0&&car.v<45);
for(let i=0;i<55;i++)step(wall,.01,inputs);
assert(car.angle>1);
for(let i=0;i<100;i++)step(wall,.01,inputs);
assert.equal(car.angle,0);assert.equal(car.recovery,0);
const duel=race(mapped[0],1);duel.t=1;duel.cars.length=2;
const [rear,lead]=duel.cars;
rear.v=42;lead.v=24;lead.d=4.26;
step(duel,.01,inputs);
assert(rear.hit&&lead.hit&&rear.v<lead.v);
const fs=require('fs'),api=new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync('dist/drive.wasm'))).exports;
for(const [id,model] of ['cab','hill','hatch'].entries()){
 const bin=fs.readFileSync('dist/'+model+'.mesh');
 assert(bin.length<750000 && bin.readUInt32LE(0)<32000);
 new Uint8Array(api.memory.buffer,api.mesh(id),bin.length).set(bin);
 function frame(roll,turn){
  const {cos,sin}=Math;
  api.draw(id,640,400,660,6.65,cos(.16),sin(.16),cos(-.72),sin(-.72),cos(roll),sin(roll),cos(turn),sin(turn),1,0,0xf69b0c,1,-.46,-.38,0,0,1,0);
  return new Uint32Array(api.memory.buffer,api.buffer(),640*400).slice()
 }
 const first=frame(0,0),second=frame(.23,0),third=frame(0,.36);
 const diff=f=>first.reduce((n,v,i)=>n+(v!==f[i]),0);
 assert(first.filter(Boolean).length>1000);
 console.log(model,'changed pixels with wheel rotation and steering',diff(second),diff(third));
 assert(diff(second)>20&&diff(third)>20)
}
console.log('Impact, recovery and mesh checks passed')
const launch=race(mapped[0],1);launch.t=0;launch.cars.length=1;
for(let i=0;i<120;i++)step(launch,.01,[{turn:0}]);
assert.equal(launch.cars[0].d,0);
for(let i=0;i<160;i++)step(launch,.01,inputs);
const top=launch.cars[0].v;
assert(top>12);
for(let i=0;i<60;i++)step(launch,.01,[{turn:0}]);
assert(launch.cars[0].v<top&&launch.cars[0].v>0);
console.log('Launch and coast passed')
