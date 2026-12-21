'use strict';
let daylight=false,renderer;
const miniFleet=new Map();
const steeringWheel=new Image(),carBuffers=[],buildings=[],sunny=[];
steeringWheel.src='wheel.webp';
async function readBinary(file){
 const r=await fetch(file);if(!r.ok)throw Error(file);return r.arrayBuffer()
}
async function loadBinary(file){
 let timer;
 try{
  const request=readBinary(file);
  const data=file==='drive.wasm'
   ?await Promise.race([request,new Promise(resolve=>{timer=setTimeout(()=>resolve(null),5000)})])
   :await request;
  if(!data)return null;
  if(!data.byteLength)throw Error(file);
  return data;
 }catch(error){
  if(file==='drive.wasm')return null;
  startup.fail('Could not load '+file+'.');
  throw error;
 }finally{clearTimeout(timer);startup.progress()}
}
const engine=Promise.all(['drive.wasm','cab.mesh','hill.mesh','hatch.mesh'].map(loadBinary)).then(async ([bin,...models])=>{
 let api;
 if(bin)try{api=(await WebAssembly.instantiate(bin)).instance.exports}catch{}
 if(!api)api=fallbackEngine();
 models.forEach((m,i)=>new Uint8Array(api.memory.buffer,api.mesh(i),m.byteLength).set(new Uint8Array(m)));
 renderer=api
});
engine.catch(error=>startup.fail('Could not prepare the cars.'));
function initMaterials(){
 const env=surface(256,128),g=env.getContext('2d');
 g.drawImage(sky,0,0,1254,411,0,0,256,91);
 g.fillStyle='#222a36';g.fillRect(0,79,256,49);
 for(let i=0;i<15;i++)g.drawImage(tree,i*21-13,23+22*Math.sin(i*743),40,60);
 g.fillStyle='#fbfaf1';g.fillRect(0,88,256,2);
 if(renderer)new Uint8Array(renderer.memory.buffer,renderer.panorama(),256*128*4).set(g.getImageData(0,0,256,128).data);
 for(let i=0;i<3;i++){
  const c=surface(1254,410),q=c.getContext('2d',{willReadFrequently:true});
  q.drawImage(sky,0,[2,420,839][i],1254,410,0,0,1254,410);
  const img=q.getImageData(0,0,1254,410),a=img.data;
  for(let j=0;j<a.length;j+=4){
   const y=(j/5016|0)/410,r=a[j],gr=a[j+1],b=a[j+2],v=r*.29+gr*.58+b*.13;
   const air=clamp((.61-y)*3.6,0,1),cloud=clamp((v-119)/93,0,1);
   const sunlit=i===1&&r>gr*1.37&&y>.17?clamp((v-115)*.014,0,1):0;
   const bright=i===2?1.42:1.15;
   const lum=Math.max(65,Math.min(255,115+v*.46));
   a[j]=(r*bright+5)*(1-air)+air*(38+cloud*126+y*110+sunlit*65);
   a[j+1]=(gr*bright+11)*(1-air)+air*(117+cloud*100+y*94+sunlit*32);
   a[j+2]=(b*bright+14)*(1-air)+air*(lum+33+y*66+sunlit*35);
  }
  q.putImageData(img,0,0);sunny.push(c)
 }
 for(let i=0;i<10;i++)buildings.push(facade(i))
}
function renderCar(c,angle,W,player,theme,now){
 const type=c.model;
 if(!renderer)return;
 const small=!player&&W<142;
 const cacheKey=small?type+'-'+Math.round(angle*5)+'-'+(c.colour||c.id)+'-'+lightMode:null;
 if(small&&miniFleet.has(cacheKey))return miniFleet.get(cacheKey);
 const wide=Math.abs(Math.sin(angle)),factor=1+.12*wide,box=player?Math.min(840,W*1.15):Math.min(420,Math.max(150,W));
 const w=clamp(Math.ceil(box/32)*32,160,880),h=Math.round(w*2/3);
 const speed=c.v,sw=c.wheel;
 const cam=player?(lens===1?.30:lens===3?.098:.191):.105;
 const yaw=angle,steering=c.steer*.47;
 const lean=-c.bank*clamp(speed*.00097,0,.05)+Math.sin(c.hit*16)*c.hit*c.impulse*.055;
 const sun=.54*Math.sin(c.d*.015+.96);
 const lighting=(foggy?.48+.22*Math.pow(.5+.5*Math.cos(c.d*Math.PI/16),5):daylight?1.08:theme===2?.64:.86)*(.945+.055*Math.cos(c.d/8));
 const tick=player?now:Math.floor(now*15);
 const slot=small?31:c.id;
 const buf=carBuffers[slot]??=(function(){
  const canvas=surface(w,h);return {canvas,g:canvas.getContext('2d',{willReadFrequently:true})}
 })();
 if(!small&&state!=="replay"&&buf.tick===tick&&buf.canvas.width===w&&Math.abs(buf.yaw-yaw)<.04)return buf.canvas;
 buf.tick=tick;buf.yaw=yaw;
 if(buf.canvas.width!==w){buf.canvas.width=w;buf.canvas.height=h}
 const {sin,cos}=Math;
 renderer.draw(type,w,h,w*(type===1?.98:1.215)/factor,6.65,cos(cam),sin(cam),cos(yaw),sin(yaw),cos(sw),sin(sw),cos(steering),sin(steering),cos(lean),sin(lean),c.colour||[coats[finishIndex].col,0x1784f4,0xd61421,0xe2e8eb,0x495261,0x6aaf35,0xd6470f][c.id],lighting,sun,-Math.sqrt(.36-sun*sun),c.braking?1:0,c.braking?.027:Math.sin(c.hit*22)*c.hit*.018,c.impactSide,c.damage);
 const rgba=new Uint8ClampedArray(renderer.memory.buffer,renderer.buffer(),w*h*4);
 buf.g.putImageData(new ImageData(rgba,w,h),0,0);
 if(small){
  if(miniFleet.size>132)miniFleet.clear();
  const copy=surface(w,h);copy.getContext('2d').drawImage(buf.canvas,0,0);miniFleet.set(cacheKey,copy);return copy
 }
 return buf.canvas
}
function paintCrash(g,c,x,y,W,now){
 const strength=c.impulse,side=c.impactSide;
 if(!c.hit)return;
 const t=.8+strength*.42-c.hit;
 g.save();
 for(let i=0;i<24;i++){
  const f=(i*.451245)%1,tau=(t-i%6*.024);
  if(tau<0||tau>1)continue;
  const u=(.23*side+Math.sin(i*772)*tau*.4)*W;
  const v=(.05-.17*i%3*.02+(.2+f*.22)*tau)*W;
  g.globalAlpha=(1-tau)*strength*.35;
  light(g,x+u,y+v-.17*W-tau*W*.38,W*(.065+.164*tau),W*(.03+.095*tau),'#dbe3e6db');
  g.globalAlpha=1;
 }
 g.globalCompositeOperation='lighter';
 for(let i=0;i<73;i++){
  const u=Math.sin(i*977),v=Math.cos(i*634),age=t-(i%14)*.015;
  if(age<0||age>.58)continue;
  const xx=x+W*(side*.236+age*u*.64),yy=y+W*(-.09-age*(.36+v*.53)+1.56*age*age);
  g.globalAlpha=clamp((1-age*1.65)*strength*1.68,0,1);
  line(g,i%3?'#ff8424':'#fff0a9',Math.max(.8,W*.0033),xx,yy,xx-W*u*.028,yy+W*(.36+v*.53-3*age)*.038);
 }
 g.restore()
}
function crashScreen(g,w,h,c,cockpit){
 if(c.hit<=0)return;
 const t=.8+c.impulse*.42-c.hit;
 if(t<.13&&!reduced){g.fillStyle='rgba(255,180,96,'+(.25*c.impulse*(1-t/.13))+')';g.fillRect(0,0,w,h)}
 if(cockpit){
  paintCrash(g,c,w*(.5+.22*c.impactSide),h*.66,w*.78,0);
  if(c.impulse>.42){
   const x=w*(.5+.27*c.impactSide),y=h*.36;
   g.save();g.globalAlpha=Math.min(.82,c.hit*2)*c.impulse;
   for(let i=0;i<17;i++){
    const a=i*2.398,L=(.056+(i*531%113)/460)*h;
    let px=x,py=y;
    for(let j=1;j<6;j++){
     let b=a+Math.sin(i*376+j*64)*.19,nx=px+L*.2*Math.cos(b),ny=py+L*.2*Math.sin(b);
     line(g,'#edfaffab',1.15,px,py,nx,ny);line(g,'#1825379a',.8,px+1,py+1,nx+1,ny+1);
     if(j===3)line(g,'#d1e5eebb',.85,nx,ny,nx+Math.cos(a+1)*L*.12,ny+Math.sin(a+1)*L*.12);
     px=nx;py=ny;
    }
   }
   g.restore()
  }
 }
}
const shopNames=['HIMALAYAN TEA','পাহাড়ি চা','SUMMIT LODGE','MOMO  HOUSE','পাহাড়ি হোটেল','HILL CART BOOKS','DARJEELING TEA','RIDGE BAKERY','KANCHEN VIEW','TAXI STAND'];
function facade(i){
 const tex=surface(512,600),q=tex.getContext('2d');
 const shop=[0,1,2,3,1,2,3,0,1,3][i];
 const image=(i!==1&&i!==4);
 const wall=['#bfccad','#dccdbc','#d5b08b','#bacfd1','#b9b5b2','#ead399','#e6dac9','#dfac99','#a8becd','#cac1a3'][i];
 const trim=['#195a59','#852f23','#294649','#204b6a','#693733'][i%5];
 const rect=(c,x,y,w,h)=>{q.fillStyle=c;q.fillRect(x,y,w,h)};
 rect(wall,0,0,512,600);
 for(let j=0;j<512;j+=42)rect('#6962521b',j,0,1,600);
 for(let j=0;j<170;j++)rect('#1a150914',Math.sin(j*391)*240+256,(j*379)%580,j%8+1,j%43);
 for(let floor=0;floor<2;floor++){
  const y=floor*183;
  rect('#16162252',0,y,512,20);rect('#17182726',0,y+20,512,16);
  for(let win=0;win<4;win++){
   const x=win*126+21;rect('#3c343451',x+7,y+44,91,117);
   rect(trim,x,y+37,90,116);rect('#dfd9c9',x+5,y+42,80,106);
   const grad=q.createLinearGradient(0,y+51,0,y+148);grad.addColorStop(0,'#101c24');grad.addColorStop(.68,'#4c6065');grad.addColorStop(1,'#233338');
   rect(grad,x+9,y+46,72,96);
   rect('#e8dcc6',x+42,y+44,4,100);rect('#dbcdb2',x+9,y+76,72,4);
   rect('#f7e6c43f',x+11,y+81,12,61);rect('#fff7e349',x+69,y+81,11,61);
   rect('#f3e7db',x-6,y+148,102,8);
   if((i+win+floor)%3===1){
    rect('#a0512f',x+15,y+137,57,12);
    for(let j=0;j<29;j++)rect(j%4?'#365322':'#d15947',x+10+j*2.2,y+124+Math.cos(j*452)*9,6,12);
   }
  }
  if(i%3!==1){
   for(let x=0;x<512;x+=14)rect('#253136',x,y+118,3,59);
   rect('#242b2f',0,y+116,512,6);rect('#343537',0,y+165,512,4)
  }
  rect('#efe1c6',0,y+174,512,9);rect(trim,0,y+180,512,5)
 }
 rect('#252b2f',0,365,512,235);rect(trim,7,372,498,64);rect('#f7dda6',13,379,486,2);
 q.font='700 35px '+(i===1||i===4?'bangla':'barlow');q.fillStyle='#fff8e0';q.textAlign='center';q.fillText(shopNames[i],256,418);
 for(let k=0;k<4;k++){
  const x=k*124+10;rect('#9c8f79',x,440,116,160);rect('#253539',x+5,451,106,149);
  for(let j=0;j<4;j++){
   for(let n=0;n<7;n++)rect(['#be7938','#9d825a','#5f726a','#d6b863'][(n*5+j*k+i)%4],x+9+n*14,485+j*28+n%4*2,10,17);
   rect('#adb2a8',x+7,501+j*28,102,3)
  }
  rect('#759ba133',x+6,451,103,148);rect('#78614b',x+55,440,5,160)
 }
 if(i%3===1){
  const steel=q.createLinearGradient(28,0,460,0);
  steel.addColorStop(0,'#434c4d');steel.addColorStop(.37,'#96a39d');steel.addColorStop(1,'#464e51');
  rect(steel,10,441,370,151);
  for(let y=444;y<591;y+=7){rect('#13161892',10,y,370,3);rect('#ebe6df6b',10,y+3,370,1)}
  rect(trim,195,442,8,154);
 }else if(i%3===2||i===9){
  for(let j=0;j<4;j++){
   const x=j*124+14;
   rect('#17282c',x,447,109,145);
   rect('#354b52',x+7,460,95,98);
   rect('#acb9b92b',x+10,461,22,98);rect('#c4c5ae7d',x+80,461,17,98);
   rect('#d5c5ab',x+6,495,97,2);rect(trim,x+7,563,95,20);
  }
 }
 rect('#19141371',0,440,512,38);rect('#3c3a3c',0,589,512,11);
 if(i===3||i===7){
  q.drawImage(props,566,143,675,468,0,0,512,367);
 }
 const fx=(shop%2)*627+5,fy=(shop>>1)*627+6;
 if(i===5||i===8)q.filter=i===5?'hue-rotate(160deg) saturate(.58)':'saturate(.37)';
 if(image) q.drawImage(bazaar,fx,fy,617,615,0,0,512,600);
 else q.drawImage(bazaar,fx,fy,617,361,0,0,512,365);
 q.filter='none';
 const shade=q.createLinearGradient(0,0,512,500);shade.addColorStop(0,'#11171944');shade.addColorStop(.5,'#00000000');shade.addColorStop(1,'#18192956');rect(shade,0,0,512,600);
 return tex
}
// Perspective-map a facade in narrow strips. Projected edges follow the terrain.
function frontage(g,tex,a,b,height,shade){
 if(a.z<.5||b.z<.5||Math.max(a.x,b.x)<0||Math.min(a.x,b.x)>g.canvas.width)return;
 const L=a.x<b.x?a:b,R=a.x<b.x?b:a,len=R.x-L.x;
 if(len<.5)return;
 const steps=Math.min(1800,Math.max(1,Math.ceil(Math.max(len/6,Math.abs(R.k-L.k)*height/2.8))));
 const toUV=t=>t*L.z/(R.z*(1-t)+t*L.z);
 const slant=(R.y-L.y-height*(R.k-L.k)*.28)/len;
 g.save();
 for(let i=Math.max(0,Math.floor(-L.x/len*steps));i<steps;i++){
  const l=i/steps,r=(i+1)/steps,x=L.x+l*len,w=len/steps;
  if(x>g.canvas.width)break;
  const u=toUV(l),v=toUV(r);
  const k=L.k+(R.k-L.k)*(l+r)*.5,y=L.y+(R.y-L.y)*(l+r)*.5;
  g.save();g.translate(x,y-height*k-slant*w*.5);g.transform(1,slant,0,1,0,0);
  g.drawImage(tex,u*512,0,512*(v-u),600,0,0,w+.8,height*k+1);g.restore()
 }
 if(shade)poly(g,shade,L.x,L.y,R.x,R.y,R.x,R.y-height*R.k,L.x,L.y-height*L.k);
 g.restore()
}
function houses(g,proj,d,side,extra,theme){
 const id=Math.abs(Math.round(d/16)*17+side*4+theme*7)%10;
 const width=10+(id%3)*1.4,dx=side*(8.7+extra+id%2*.52);
 const height=7.84+1.23*(id%4),roof=foggy?'#121b29':['#52545b','#943a2a','#19645f','#59504c'][id%4];
 const a=proj(d,dx),b=proj(d+width,dx),c=proj(d,dx+side*7.3);
 if(a.z<.6||b.z<.6)return;
 if(Math.max(a.x,b.x,c.x)<-16||Math.min(a.x,b.x,c.x)>g.canvas.width+16)return;
 const faces=foggy?nightWalls:buildings;
 const sh=foggy?'#08112830':daylight?'#13233655':'#0c162699';
 frontage(g,faces[(id+2)%10],a,c,height,side>0?sh:'#1d263326');
 frontage(g,faces[id],a,b,height,side<0?sh:foggy?'#130e120a':daylight?'#11192014':'#19162257');
 const tip=proj(d,dx+side*3.65,height+1.89),peak=proj(d+width,dx+side*3.65,height+1.89);
 const A=proj(d,dx,height),B=proj(d+width,dx,height),C=proj(d,dx+side*7.3,height);
 poly(g,foggy?'#172634':'#d2c7aa',A.x,A.y,C.x,C.y,tip.x,tip.y);
 poly(g,roof,A.x,A.y,B.x,B.y,peak.x,peak.y,tip.x,tip.y);
 for(let j=0;j<10;j++){
  const t=j/10;
  line(g,'#f9f2e327',Math.max(.5,a.k*.04),A.x+(B.x-A.x)*t,A.y+(B.y-A.y)*t,tip.x+(peak.x-tip.x)*t,tip.y+(peak.y-tip.y)*t)
 }
 line(g,'#211e1c',a.k*.125,A.x,A.y,B.x,B.y);line(g,roof,a.k*.21,A.x,A.y,tip.x,tip.y);line(g,roof,a.k*.21,C.x,C.y,tip.x,tip.y);
 const u=proj(d,dx-side*1.18,height*.235),v=proj(d+width,dx-side*1.18,height*.235);
 if(u.z>1&&v.z>1&&id%3===1)poly(g,roof,u.x,u.y,v.x,v.y,b.x,b.y-height*.277*b.k,a.x,a.y-height*.277*a.k);
 if(u.z>1&&v.z>1&&id%3===1)poly(g,'#85785f',u.x,u.y,v.x,v.y,v.x,v.y+.077*v.k,u.x,u.y+.077*u.k);
 if(id%2===1){
  const post=proj(d,dx-side*.8,7.8),base=proj(d,dx-side*.8,0);
  line(g,'#2c2926',.109*a.k,base.x,base.y,post.x,post.y);
  for(let i=0;i<3;i++){
   const l=proj(d+16,dx-side*.8,7.8-.26*i);
   if(l.z<1)continue;
   g.strokeStyle='#26232a';g.lineWidth=Math.max(.7,a.k*.026);g.beginPath();g.moveTo(post.x,post.y+.26*i*a.k);g.quadraticCurveTo((post.x+l.x)/2,(post.y+l.y)/2+.9*a.k,l.x,l.y);g.stroke()
  }
 }
}
function Ripple(p,now){
 return .005*Math.cos(p.d*.51)+.003*Math.sin(now*29)+.022*p.braking-.017*(p.boost>0)+.068*p.hit*p.impulse*Math.sin(27*now)
}
function cockpit(g,w,h,p,r,now,cars){
 const {sin,cos,PI}=Math;
 const bank=p.steer,cin=clamp(bend(r,p.d+6)*13,-.35,.35);
 const rot=bank*.98+cin+sin(p.hit*11)*p.hit*p.impulse*.32;
 const bob=reduced?0:Ripple(p,now);
 const R=Math.min(h*.276,w*.345),cx=.5*w-bank*R*.064,cy=h*.936+R*bob;
 const top=cy-R*1.18;
 const metal=g.createLinearGradient(0,top,0,h);
 metal.addColorStop(0,daylight?'#596268':'#323a41');metal.addColorStop(.175,'#171a1d');metal.addColorStop(.36,'#303539');metal.addColorStop(.45,'#0c0f12');metal.addColorStop(.8,'#222629');metal.addColorStop(1,'#080c10');
 poly(g,'#14181b',0,0,w*.055,0,w*.162,h*.636,0,h*.767);
 poly(g,'#242d33',0,h*.164,w*.14,h*.652,0,h*.74);
 poly(g,'#111518',w,0,w*.945,0,w*.844,h*.636,w,h*.75);
 poly(g,'#242c31',w,h*.17,w*.87,h*.662,w,h*.74);
 for(const s of [-1,1]){
  const x=w*(.5+s*.424);
  g.save();g.translate(x,h*.615);g.scale(-s,1);
  g.fillStyle='#171d23';g.beginPath();g.roundRect(-w*.072,-R*.201,w*.129,R*.416,R*.089);g.fill();
  g.fillStyle='#bdbbac';g.fillRect(-w*.057,-R*.16,w*.104,R*.28);
  g.drawImage(foggy?nightSky[route]:daylight?sunny[route]:tree,0,0,405,334,-w*.057,-R*.16,w*.104,R*.28);
  g.beginPath();g.rect(-w*.057,-R*.16,w*.104,R*.28);g.clip();
  g.scale(w*.001,R*.0028);
  const bendBack=clamp(bend(r,p.d-16)*450,-15,15);
  poly(g,foggy?'#0d1722':'#383d41',-69,46,-17+bendBack,-10,3+bendBack,-10,85,46);
  line(g,'#cbc7b4',1.6,-59,45,-16+bendBack,-10);
  for(let j=0;j<5;j++){
   const t=((p.d/8+j)%5)/5;
   const x=bendBack-6+t*t*(12+s*p.x*10);
   line(g,'#e1dccc',t*2,x,-10+t*t*53,x+t*(1+s*p.x),-10+t*t*53+t*7)
  }
  for(const car of cars){
   const gap=p.d-car.d;
   if(gap<1||gap>85||(car.x-p.x)*s<-.8)continue;
   const z=64/(gap+4),x=-s*(car.x-p.x)*z+8+bendBack;
   const y=-8+z*3;
   poly(g,'#181e23',x-z*1.8,y,x-z*1.65,y-z,x-z,y-2*z,x+z,y-2*z,x+z*1.65,y-z,x+z*1.8,y);
   g.fillStyle=(car.colour?'#'+car.colour.toString(16).padStart(6,'0'):palette[car.id]);g.fillRect(x-z*1.7,y-z,3.4*z,.8*z);
   for(let a of [-1,1]){g.fillStyle='#fffbe0';g.fillRect(x+a*z*1.2-.3*z,y-.86*z,z*.6,z*.36)}
  }
  g.restore()
 }
 g.beginPath();g.moveTo(0,top+R*.26);g.quadraticCurveTo(w*.48,top-R*.041,w,top+R*.225);g.lineTo(w,h);g.lineTo(0,h);g.fillStyle=metal;g.fill();
 g.fillStyle='#151818';g.beginPath();g.moveTo(0,0);g.lineTo(w,0);g.lineTo(w,h*.064);g.quadraticCurveTo(w*.44,h*.015,0,h*.062);g.fill();
 const panelW=Math.min(w*1.16,R*3.8),panelH=1.412*R;
 const left=cx-panelW/2,dy=cy-1.088*R;
 g.save();
 g.beginPath();g.moveTo(0,dy+.17*R);g.lineTo(cx-panelW*.32,dy+.06*R);
 g.quadraticCurveTo(cx,dy-.06*R,cx+panelW*.32,dy+.06*R);
 g.lineTo(w,dy+.17*R);g.lineTo(w,h);g.lineTo(0,h);g.clip();
 if(left>0)g.drawImage(dash,0,0,44,dash.height,0,dy,left+1,panelH);
 if(left+panelW<w)g.drawImage(dash,dash.width-44,0,44,dash.height,left+panelW-1,dy,w-left-panelW+1,panelH);
 g.drawImage(dash,left,dy,panelW,panelH);
 const lightLevel=(foggy?.48:daylight?.053:.34)+.084*(1+cos(p.d*.29));
 g.fillStyle='rgba(8,17,26,'+lightLevel+')';g.fillRect(0,dy,w,panelH);
 g.restore();
 const speed=p.v*3.6,rev=.28+Math.min(.35,p.v/100)+(p.v%13)*.031;
 for(let j=0;j<32;j++){
  const a=(j-15.5)*.047;
  line(g,j>rev*32?'#364348':j<24?'#ffce36':'#ff3516',.019*R,cx+sin(a)*.636*R,cy-cos(a)*.636*R,cx+sin(a)*.706*R,cy-cos(a)*.706*R)
 }
 label(g,Math.round(speed),cx,cy-R*.467,R*.289,'#f6faff','center',true);
 label(g,'KM/H',cx,cy-R*.281,.071*R,'#bacbd6','center');
 label(g,'G'+Math.min(7,1+Math.floor(p.v/13)),cx+R*.36,cy-R*.406,R*.116,'#ffc235','center');
 if(w>R*3.36){
  label(g,p.braking?'ABS':p.boost?'RUSH':'TC',cx-R*.375,cy-R*.414,.081*R,p.braking?'#ff6237':p.boost?'#73e5ff':'#9db1b6','center');
 }
 for(let side of [-1,1]){
  const x=cx+side*R*1.05,y=cy+.584*R;
  const X=cx+R*(side*1.079*cos(rot)-.394*sin(rot)),Y=cy+R*(side*1.079*sin(rot)+.394*cos(rot));
  line(g,'#171c21',R*.35,X,Y,x,y);line(g,'#292d34',R*.252,X,Y,x,y)
 }
 g.save();g.translate(cx,cy);g.rotate(rot);g.drawImage(steeringWheel,-R*1.38,-R*1.183,R*2.76,R*2.366);g.restore()
}
// Project tyre contact patches through the same camera as the vehicle mesh.
function carProjection(c,a,W,H,player){
 const jeep=c.model===1, pitch=player?(lens===1?.30:lens===3?.098:.191):.105;
 const cs=Math.cos(a),sn=Math.sin(a),f=(jeep?.98:1.215)/(1+.12*Math.abs(sn));
 const cp=Math.cos(pitch),sp=Math.sin(pitch);
 return function projectPart(l,z,alt=0){
  const d=z*cs-l*sn,y=alt-(jeep?.89:.765),k=f/(6.65+d*cp-y*sp);
  return [W*(l*cs+z*sn)*k,H*(-.3-1.5*(y*cp+d*sp)*k)]
 }
}
function groundContact(g,W,foot){
 const base=[foot(-1,-1.8),foot(1,-1.8),foot(1,1.8),foot(-1,1.8)];
 poly(g,'#06070991',...base.flat());
 for(let z of [-1.34,1.34])for(let l of [-.96,.96]){
  const [x,y]=foot(l,z);
  light(g,x,y,W*.108,W*.034,'#010308fa');
  light(g,x,y,W*.057,W*.011,'#000000ff');
 }
}
function wetGlass(g,w,h,p,now){
 if(reduced)return;
 const T=now%2.4,arc=2.54*Math.sin(Math.min(1,T/1.52)*Math.PI);
 const theta=-2.91+arc;
 const x=w*.50,y=h*.68,L=Math.min(w*.55,h*.72);
 g.save();
 for(let i=0;i<300;i++){
  const age=(now*(.4+(i%5)*.04)+i*.569)%1;
  const u=w*((.13773*i)%1),v=h*((.33977*i+.054*age*age)%1)*.69;
  const d=Math.hypot(u-x,v-y),angle=Math.atan2(v-y,u-x);
  if(d<L&&d>L*.21&&angle<-.36&&angle>-2.91){
   const passed=Math.asin((angle+2.91)/2.54)*1.52/Math.PI;
   if(T>passed&&T-passed<age*1.7||T>1.52-passed&&T-1.52+passed<age*1.7)continue
  }
  const r=.6+w/950*(.36+i%3*.47);
  g.globalAlpha=Math.min(.75,age*4,(1-age)*4);
  g.fillStyle='#07142087';g.beginPath();g.ellipse(u,v,r,r*(1.2+age*.66),.23,0,6.29);g.fill();
  line(g,'#eff8ffde',.66*r,u-.44*r,v-.56*r,u+.26*r,v-.83*r);
  line(g,'#fcffffac',.4*r,u-.11*r,v+.86*r,u+.49*r,v+.47*r)
 }
 g.globalAlpha=1;g.translate(x,y);g.rotate(theta);
 line(g,'#202326',L*.012,0,0,L*.58,-L*.027);
 line(g,'#0e1216',L*.019,L*.26,0,L,0);
 line(g,'#606362',L*.0035,L*.28,0,L*.98,0);
 g.restore()
}
