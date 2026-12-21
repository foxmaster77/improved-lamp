'use strict';
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const surface=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a};
const pic=file=>{const i=new Image;i.src=file+'.webp';return i};
const bazaar=pic('bazaar'),dash=pic('dash');
const train=pic('train'),props=pic('hills'),sky=pic('peaks'),tree=pic('pine');
const walkers=pic('walk'),pines=[],tea=[];
// A missing webfont should use the system font, never stall the drive.
document.fonts?.load('700 24px bangla').catch(()=>{});
async function decodeScenery(i){
 try{
  if(i.decode)await i.decode();
  else if(!i.complete)await new Promise((resolve,reject)=>{i.onload=resolve;i.onerror=reject});
  if(!i.naturalWidth)throw Error('Empty image');
  startup.progress();
 }catch(error){
  const file=i.src.startsWith('data:')?'scenery':i.src.split('/').pop();
  startup.fail('Could not load '+file+'.');
  throw error;
 }
}
const assets=Promise.all([engine,...[train,bazaar,dash,props,tree,sky,steeringWheel,walkers].map(decodeScenery)]).then(()=>{
 for(let i=0;i<4;i++){
  const a=surface(540,540),g=a.getContext('2d');
  g.filter=['brightness(.92) saturate(1.36)','sepia(.26) brightness(.83)','saturate(.75) brightness(.74)','brightness(1.21) sepia(.3)'][i];
  if(i&1){g.translate(540,0);g.scale(-1,1)}
  g.drawImage(tree,0,0);pines.push(a);
  const b=surface(410,340),q=b.getContext('2d');q.filter=['brightness(.84)','brightness(.49) saturate(.78)','brightness(.36) hue-rotate(46deg)','brightness(.72)'][i];
  q.drawImage(props,0,700,561,544,0,0,410,340);q.filter='none';q.globalCompositeOperation='destination-in';
  const fade=q.createLinearGradient(0,0,410,0);
  for(const [p,a] of [[0,0],[.12,.84],[.26,1],[.7,1],[.9,.86],[1,0]])fade.addColorStop(p,'rgba(0,0,0,'+a+')');
  q.fillStyle=fade;q.fillRect(0,0,410,340);
  const grad=q.createLinearGradient(0,270,0,340);grad.addColorStop(0,'black');grad.addColorStop(1,'transparent');
  q.fillStyle=grad;q.fillRect(0,0,410,340);tea.push(b)
 }
 initMaterials();initNight();
});
// A download can reject before deferred scripts have all executed.
assets.catch(error=>startup.fail('Could not load the cars or scenery.'));
let lens=2;
// Road coordinates are metres, with the forward tangent in the XZ plane.
function survey(r){
 if(r.path)return;
 let x=0,z=0;r.path=[];
 for(let d=-48;d<=r.len+600;d++){
  const a=heading(r,d),u=Math.sin(a),v=Math.cos(a);
  r.path.push({x,z,y:altitude(r,d),u,v});x+=u;z+=v;
 }
}
function station(r,d){
 const t=clamp(d+48,0,r.path.length-1.01),i=t|0,a=r.path[i],b=r.path[i+1],q=t-i;
 return {x:a.x+q*(b.x-a.x),z:a.z+q*(b.z-a.z),y:a.y+q*(b.y-a.y),u:a.u+q*(b.u-a.u),v:a.v+q*(b.v-a.v)}
}
function poly(g,color,...pts){
 g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
 g.closePath();g.fillStyle=color;g.fill();
}
function line(g,col,width,x1,y1,x2,y2){
 g.strokeStyle=col;g.lineWidth=width;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()
}
function light(g,x,y,w,h,c){
 g.save();g.translate(x,y);g.scale(w,h);
 const a=g.createRadialGradient(0,0,0,0,0,1);a.addColorStop(0,c);a.addColorStop(1,'transparent');g.fillStyle=a;g.fillRect(-1,-1,2,2);g.restore();
}
function label(g,t,x,y,size,color='#fff',align='left',italic=false){
 g.save();g.translate(x,y);if(italic)g.transform(1,0,-.14,1,0,0);
 g.fillStyle=color;g.font='800 '+size+'px barlow-condensed,sans-serif';g.textBaseline='middle';g.textAlign=align;
 g.shadowColor='#000a';g.shadowBlur=2;g.shadowOffsetY=2;g.fillText(t,0,0);g.restore()
}
// Seeded multi-scale water film, stone granules and longitudinal tyre wear.
const grit=new Uint8Array(1024*1024),wet=new Uint8Array(grit.length);
{
 let seed=734;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const field=Float32Array.from({length:65536},rnd);
 function noise(x,y){
  const u=x|0,v=y|0,t=x-u,r=y-v,a=(v&255)*256,b=((v+1)&255)*256;
  return (field[a+(u&255)]*(1-t)+field[a+((u+1)&255)]*t)*(1-r)+(field[b+(u&255)]*(1-t)+field[b+((u+1)&255)]*t)*r
 }
 for(let x=0;x<1024;x++){
  const rut=Math.pow(Math.sin(x*.019),6),scratch=rnd()*5;
  for(let y=0;y<1024;y++){
   const i=(y<<10)+x;
   const j=.51*noise(x/64,y/128)+.26*noise(x/32,y/32)+.16*noise(x/8,y/16)+.07*rnd();
   wet[i]=clamp((j-.24)*460+rut*23,22,238);
   grit[i]=clamp(13+scratch+18*j+29*rnd()+rnd()**12*31-6*rut+8*noise(x/8,y/32),10,120)
  }
 }
}
// Sample the just-drawn mountains, lamps and forest in screen space.
// Resolve the nearest strip first where two hills share a screen row.
function pavement(g,w,h,rows,horizon,theme,yo,finish,p,range){
 const frame=g.getImageData(0,yo,w,h),px=frame.data;
 let floor=h;
 for(let j=0;j<rows.length-1;j++){
  const a=rows[j],b=rows[j+1];
  if(a.y<=b.y||b.y>floor)continue;
  const end=Math.max(0,Math.floor(b.y)),start=Math.min(floor,Math.floor(a.y));
  floor=Math.min(floor,end);
  for(let y=start-1;y>=end;y--){
   const q=(a.y-y-.5)/(a.y-b.y),k=a.k+(b.k-a.k)*q;
   const center=a.x+(b.x-a.x)*q;
   const d=a.d+(b.d-a.d)*q*b.k/k;
   const l=Math.max(0,(center-6.97*k)|0),rr=Math.min(w,(center+6.97*k)|0);
   const base=((d*47|0)&1023)*1024;
   const dashed=(d+90)%9<3.9,grid=d>finish-2&&d<finish;
   const fog=1-Math.min(.63,47/(k+52));
   const mirror=horizon-(y-horizon)*.88;
   const u=1/k,blur=Math.min(22,4+k*.033);
   const distance=d-p.d;
   const length=highBeam?range*.86:range*.53;
   const beamX=p.x+(p.steer*.091+p.vx*.006)*distance;
   const cone=1/(1.45+Math.max(0,distance)*(highBeam?.19:.29));
   const falloff=clamp((length-distance)/(length*.51),0,1)*clamp((distance-1.2)/3.8,0,1);
   const fill=clamp((distance-5)/range,0,1);
   const street=Math.pow(.5+.5*Math.cos(d*Math.PI/16),4);
   const shadow=.91+.09*Math.sin(d*.47)+.065*Math.cos(d*1.37);
   for(let x=l;x<rr;x++){
    const offset=4*(y*w+x);
    if(a.z>6&&(Math.abs(px[offset]-46)+Math.abs(px[offset+1]-50)+Math.abs(px[offset+2]-57)>9))continue;
    const wx=(x-center)*u,side=Math.abs(wx);
    const idx=base+((512+wx*72|0)&1023),n=grit[idx],water=wet[idx];
    const distort=(n-43)*.023*blur;
    const pick=4*((Math.max(0,Math.min(h-1,Math.abs(mirror+distort)))|0)*w+x);
    let metal=Math.min(.86,water*.00195+.147+(1-fog)*.48);
    let stone=(n*.73+4)*shadow;
    if(side>6.23){stone*=.6;metal*=.52}
    if((dashed&&side<.084)||(side>6.02&&side<6.17)){
     stone+=118+n*.42;metal*=.51
    }
    if(grid)stone=((wx*2+20|0)+(d*2|0))%2?183:14;
    const off=4*(y*w+x),haze=(1-fog)*54;
    const m=metal*fog*(1-.43*Math.max(0,-mirror/h));
    if(foggy){
     const delta=(Math.abs(wx-beamX)-.91)*cone;
     const intensity=falloff/(1+delta*delta*(1+delta*delta));
     const lamp=street/(1+(wx-4.9)*(wx-4.9)*.14);
     const ray=stone*(.21+intensity*(highBeam?1.68:1.35));
     const glare=lamp*(.45*stone+water*.105);
     const glow=fill*fill*43;
     px[off]=ray*.82+glow*.76+px[pick]*m+glare;
     px[off+1]=ray+glow*1.27+px[pick+1]*m+glare*.58+3;
     px[off+2]=ray*1.22+glow*1.7+px[pick+2]*m+glare*.24+7;
     continue
    }
    px[off]=stone*.89+haze+px[pick]*m;
    px[off+1]=stone*.96+haze+px[pick+1]*m;
    px[off+2]=stone*1.03+haze+px[pick+2]*m;
   }
  }
 }
 g.putImageData(frame,0,yo)
}
function scene(g,w,h,s,p,index,now){
 const r=s.route,theme=tracks.indexOf(r.origin||r),night=theme===2,v=p.v/74,boost=p.boost>0;
 if(Number.isFinite(p.time))p={...p,d:r.len+8,x:p.finishX||0,v:0,vx:0,bank:0};
 survey(r);
 const push=boost&&!reduced?Math.min(1,p.boost*3,(2.55-p.boost)*4):0;
 const preview=s.preview,portrait=w/h<.8;
 const far=!preview&&lens===1,bonnet=!preview&&lens===2;
 const sweep=preview?0:reduced?0:Math.max(0,-s.t/3)**2;
 const sideView=!preview&&lens===3;
 const focus=sideView&&state==='replay'&&playback.side===1?1:-1;
 const back=bonnet?-.48:far?9.35:sideView?4.8:6.6;
 const f=Math.min(h*(far?1.04:bonnet?.91:sideView?.89:1.18),w*1.31)*(1-.068*v-.1*push);
 const height=bonnet?1.24:far?3.54:sideView?1.42:2.02;
 const turn=bend(r,p.d),a=station(r,p.d),rear=station(r,p.d-back);
 const steer=p.bank*Math.min(1,v*4);
 const lag=preview?-3.29-1.023*Math.sin(now*.49):bonnet?.28:sideView?clamp(1.88*focus,-5.85-p.x,5.85-p.x):-.81*steer+2.8*sweep;
 const shock=reduced?0:p.impulse*p.hit*p.hit*.031;
 const camX=rear.x+rear.v*(p.x+lag),camZ=rear.z-rear.u*(p.x+lag);
 const camY=rear.y+height+(reduced?0:.009*Math.sin(p.d*1.48)*v);
 const yaw=heading(r,p.d)+(preview?(portrait?.41:.158):bonnet?turn*3+steer*.072:sideView?turn-Math.atan2(lag,back)*.94:turn*1.5-Math.atan2(lag,Math.max(6.6,back))*.81)+shock*Math.sin(now*55);
 const sn=Math.sin(yaw),cs=Math.cos(yaw);
 const slope=(altitude(r,p.d+12)-altitude(r,p.d-6))/18;
 const horizon=h*(preview?(portrait?.422:.428):bonnet?.403:far?.346:sideView?.466:.414)+slope*f+h*shock*Math.cos(now*62);
 function project(d,offset=0,rise=0,b=station(r,d)){
  const dx=b.x+b.v*offset-camX,dz=b.z-b.u*offset-camZ;
  const z=dx*sn+dz*cs,k=f/Math.max(.45,z);
  return {x:w*.5+(dx*cs-dz*sn)*k,y:horizon+(camY-b.y-rise)*k,k,d,z,b}
 }
 const width=Math.max(w*1.88,h*3.14),hh=width*.334;
 const sx=w*.5-width*(.454+.176*Math.sin(yaw*.63)),sy=Math.min(-2,horizon-hh*(night?.51:.55));
 g.fillStyle=night?'#747f83':theme?'#b29283':'#b8ae95';g.fillRect(0,0,w,h);
 const range=foggy?fogRange(p.d,theme,reduced?0:now):256,lamps=[],studs=[];
 if(foggy){
  g.fillStyle='#253c51';g.fillRect(0,0,w,h);
  g.drawImage(nightSky[theme],sx,sy,width,hh);
  light(g,w*.54,horizon,w*.8,h*.43,'#6795b68c');
 }else if(daylight)g.drawImage(sunny[theme],sx,sy,width,hh);else g.drawImage(sky,0,[2,420,839][theme],1254,410,sx,sy,width,hh);
 const sun=sx+width*(theme?.53:.49);
 const sunY=sy+hh*(theme?.265:.292);
 const rows=[];
 let d=Math.floor(p.d-back);
 for(;d<p.d+345;){
  const pt=project(d);
  if(rows.length&&pt.z<rows[rows.length-1].z+.01)break;
  if(pt.z>.54)rows.push(pt);
  d+=d>p.d+128&&d%8===0?8:d>p.d+56&&d%4===0?4:d>p.d+15&&d%2===0?2:1
 }
 // Fill the ground beyond the projected road, including gaps beneath shopfronts.
 const bottomShade=g.createLinearGradient(0,horizon,0,h);
 bottomShade.addColorStop(0,daylight?'#62705f':'#38393a');bottomShade.addColorStop(1,'#252624');
 g.fillStyle=bottomShade;g.fillRect(0,Math.max(horizon+h*.087,h*.54),w,h);
 const treeLimit=night?155:242;
 function beam(q1,q2,wid,color){
  if(q1.z<.25&&q2.z<.25)return;
  const dx=q2.x-q1.x,dy=q2.y-q1.y,len=Math.sqrt(dx*dx+dy*dy)||1;
  let x=-dy/len*wid*.5,y=dx/len*wid*.5;
  poly(g,color,q1.x+x*q1.k,q1.y+y*q1.k,q2.x+x*q2.k,q2.y+y*q2.k,q2.x-x*q2.k,q2.y-y*q2.k,q1.x-x*q1.k,q1.y-y*q1.k)
 }
 function wall(left,right,low,high,color){
  poly(g,color,left.x,left.y-low*left.k,left.x,left.y-high*left.k,right.x,right.y-high*right.k,right.x,right.y-low*right.k)
 }
 for(let j=rows.length-2;j>=0;j--){
  const a=rows[j],b=rows[j+1],d=a.d,k=a.k,x=a.x,y=a.y;
  const dist=d-p.d,brid=r.bridges.find(([l,u])=>d>=l&&d<u);
  const atRoad=r.origin?r.len-d:d;
  const rail=theme===1&&atRoad<550;
  const fog=foggy?clamp((a.z-7)/range,0,1):clamp((a.z-18)/(night?140:268),0,1);
  if(fog>=1)continue;
  const town=inTown(theme,atRoad,r.len);
  const alpha=foggy?(1-fog)*(1-fog*.45):1-fog*fog;
  g.globalAlpha=alpha;
  if(a.y>b.y){
   g.globalAlpha=1;
   poly(g,'#2e3239',a.x-7*k,y+1.24,a.x+7*k,y+1.24,b.x+7*b.k,b.y-1.24,b.x-7*b.k,b.y-1.24);
   g.globalAlpha=alpha;
  }
  for(let side of [-1,1]){
   const extra=rail&&side===1?4.9:0;
   const noise=Math.sin(d*359.61+side*544),n2=Math.sin(d*735.17-side*73);
   const edge=project(d,side*7,0,a.b),next=project(b.d,side*7,0,b.b);
   const ex=edge.x,ey=edge.y,ek=edge.k;
   if(edge.z<.7||ex<-ek*20&&side<0||ex>w+ek*20&&side>0)continue;
   const built=town&&!brid&&(side===1||d<212||d%256<136);
   const thick=night||Math.sin(d/120+1.86*side)>.12;
   if(!brid){
    const farA=project(d,side*35,thick?1.7:-4,a.b),farB=project(b.d,side*35,thick?1.7:-4,b.b);
    poly(g,foggy?'#091522':built?'#4a4944':night?'#14231e':'#353926',ex,ey+1,farA.x,farA.y+1,farB.x,farB.y-1,next.x,next.y-1);
    if(rail&&side>0){
     const bed=project(d,11.89,0,a.b),end=project(b.d,11.89,0,b.b);
     poly(g,'#594d45',ex,ey+1,bed.x,bed.y+1,end.x,end.y-1,next.x,next.y-1);
     if(d%2===0)beam(project(d,7.93),project(d,11.11),.28,'#241e1e');
     for(let value of [8.69,10.07]){
      const l=project(d,value),r=project(b.d,value);
      wall(l,r,.015,.145,'#19171b');wall(l,r,.145,.18,'#f6d2a0')
     }
    }
    if(!built&&dist<treeLimit&&d%4===0&&(thick||d%20===0)){
     const size=thick?18+7*noise+3*n2:8+3*noise;
     const pos=project(d,side*(size*.335+9+extra+n2*2.65),-.63,a.b);
     const width=(.74+.23*n2)*size*pos.k,H=size*pos.k;
     if(pos.z>1&&pos.x+width*.5>0&&pos.x-width*.5<w){
      g.globalAlpha=alpha*(1-fog*.77);
      g.drawImage((foggy?nightTrees:pines)[night?noise>.3?0:2:noise>.5?3:noise<-.6?1:0],pos.x-width*.5,pos.y-H,width,H);
      g.globalAlpha=alpha
     }
    }
    if(built&&d%16===(side<0?0:8)&&dist<206)houses(g,project,d,side,extra,theme);
    if(built&&dist<100){
     const outside=project(d,side*10.4,.19,a.b),neighbour=project(b.d,side*10.4,.19,b.b);
     const top=ey-.19*ek,other=next.y-.19*next.k;
     poly(g,foggy?'#192431':d%3?'#62605a':'#68665f',ex,top+1,outside.x,outside.y+1,neighbour.x,neighbour.y-1,next.x,other-1);
     if(d%2===0)line(g,'#29292970',.019*ek,ex,top,outside.x,outside.y);
     wall(edge,next,.01,.19,'#464542');wall(edge,next,.13,.19,'#c7c2b3')
    }
    if(theme===1&&side===-1&&[64,584].some(m=>Math.abs(atRoad-m)<.5)){
     const pos=project(d,-16.5);
     g.drawImage(foggy?nightProps:props,584,674,670,580,pos.x-8*pos.k,pos.y-13.6*pos.k,16*pos.k,14*pos.k)
    }
    if(!built&&d%2===0&&dist<123){
     if(night||theme===1&&thick){
      const size=5.7+noise*2.1,pt=project(d,side*(9.6+size*.49+extra),-1.2),u=pt.k*size;
      if(pt.z>.8&&pt.x+u*.7>0&&pt.x-u*.7<w)g.drawImage((foggy?nightTrees:pines)[noise>.33?0:2],pt.x-u*.52,pt.y-u,u*1.04,u)
     }
     const bySign=side>0&&(d>0&&d<=32||d>0&&d%320>267&&d%320<296);
     const size=(theme===0&&thick&&!town&&!bySign?5.16:night?2.76:2.91)+noise*.74;
     const show=theme!==0||thick||town||d%6===0;
     const pos=project(d,side*(7.38+size*.557+extra),-.39,a.b),W=size*pos.k;
     if(show&&pos.z>.9&&pos.x+W*.55>0&&pos.x-W*.55<w)
      g.drawImage((foggy?nightTea:tea)[night?2:theme?1:noise>0?3:0],pos.x-W*.674,pos.y-W*(.58+.095*n2),W*1.348,W*(.79+.095*n2))
    }
   }else{
    const [begin,end]=brid;
    const span=(end-begin)/2,top=D=>3.8+17.8*(1-((D-begin)%span)/span*2)**2;
    const l=project(d,side*7.62,top(d)),m=project(b.d,side*7.62,top(b.d));
    beam(l,m,.19,'#343339');
    if(d%8===0)beam(l,edge,.072,'#393736');
    if(d===Math.ceil(begin/4)*4||d===Math.ceil((begin+span)/4)*4||d===Math.floor(end/4)*4){
     const l=project(d,side*7.62,22),m=project(d,0,23.25);
     beam(edge,l,1.55,'#555456');beam(l,m,1.38,'#424241');beam(edge,l,.75,'#bbb7ac');
     light(g,l.x,l.y,l.k,l.k,'#ff4700')
    }
   }
   if(rail&&side===1){
    const at=preview?24+Math.sin(now*.54)*6:s.cruise?(r.origin?r.len:0)+475-((s.t*6.4+850)%850):Math.max(365,s.start+85)-s.t*6.4;
    if(at>=d&&at<b.d){
     const p=project(at,9.37),K=p.k;
     for(let m=0;m<9;m++){
      let t=(now*.77+m/9)%1;
      light(g,p.x+K*t*1.7,p.y-K*(3.49+4*t),K*(t+.46),K*(t+.42),'rgba(234,233,218,'+(.77*(1-t))+')')
     }
     g.drawImage(foggy?nightTrain:train,p.x-1.46*K,p.y-3.97*K,3.11*K,3.97*K)
    }
   }
   if(!built&&d%4===0&&dist<90){
    g.fillStyle='#282829';g.fillRect(ex-.071*ek,ey-.86*ek,.142*ek,.86*ek);
    g.fillStyle='#797d7b';g.fillRect(ex-.066*ek,ey-.86*ek,.037*ek,.86*ek)
   }
   if(!built){wall(edge,next,.44,.79,'#373d40');wall(edge,next,.732,.79,'#ccccbf');
   wall(edge,next,.587,.675,'#929592');wall(edge,next,.47,.52,'#616767');
   if(d%8===0&&dist<125){
    g.fillStyle='#15171b';g.fillRect(ex-ek*.097,ey-ek*.954,.194*ek,.21*ek);
    g.fillStyle=side<0?'#f0b037':'#ff6029';g.fillRect(ex-.068*ek,ey-ek*.927,.136*ek,.114*ek);
   }
   }
   if(d%32===0&&(side===1||brid)&&(town||night||brid||d<160)){
    const head=project(d,side*5.29,6.85),neck=project(d,side*7.31,6.5),foot=project(d,side*7.31);
    beam(foot,neck,.124,'#29272a');beam(neck,head,.083,'#27292c');
    beam(head,project(d,side*4.57,6.85),.14,'#fff1d9');if(foggy)lamps.push([project(d,side*4.93,6.85),project(d,side*4.93)]);else if(!daylight)light(g,head.x-side*.38*ek,head.y,1.68*ek,1.14*ek,night?'#ffe0a9ce':'#ffe7b987')
   }
   if(built&&d%16===0&&dist<107&&dist>-18&&(!rail||side===-1))walkStreet(g,project,d,side,preview?now:s.t,alpha,theme);
   if(foggy&&d%8===0&&dist>1.5&&dist<range*.84)studs.push([project(d,side*6.155,.035),side]);
   if(d%16===0&&bend(r,d)*side<-.0042){
    g.save();g.translate(ex,ey-ek*1.82);g.scale(-side*ek,ek);
    g.fillStyle='#282828';g.fillRect(-.05,.32,.1,.75);g.fillStyle='#efb432';g.fillRect(-.49,-.57,.98,1.14);
    poly(g,'#171719',-.45,-.57,-.04,-.57,.44,0,-.04,.57,-.45,.57,.022,0);g.restore()
   }
  }
  if(theme===0&&(preview?[38]:r.geo?[40,584,672,768]:[38,216,580,828,1118,1788,2400,2760,3224]).includes(atRoad)){
   for(let t=0;t<2;t++){
    const high=10.35+1.09*t;
    const cable=(x)=>project(d+x*.32+t*4,x,high+x*.106+x*x*.0018);
    for(let i=-48;i<48;i+=4)beam(cable(i),cable(i+4),.064,'#181c22');
    for(let i=-2;i<=2;i++){
     const X=i*33+((s.t*(t?-2.13:2.13)+(t?31:12)+13200)%33)-16.5;
     const pos=cable(X),K=pos.k;
     if(pos.z>.6&&pos.x>-2*K&&pos.x<w+2*K)g.drawImage(foggy?nightProps:props,60,0,400,648,pos.x-K*1.24,pos.y-.14*K,K*2.6,K*4.16)
    }
   }
  }
  if(d>0&&d%224===84&&dist<140){
   const start=project(d,-7.76,7.2),end=project(d,7.76,7.2);
   beam(start,project(d,-7.76),.124,'#352d27');beam(end,project(d,7.76),.124,'#352d27');
   const tone=['#285792','#ede1c7','#bd4527','#217754','#e5b652'];
   for(let m=0;m<32;m++){
    const x=m*.485-7.76,y=7.2-1.37*Math.sin(m*Math.PI/32);
    const q=project(d,x,y),b=project(d,x+.485,7.2-1.37*Math.sin((m+1)*Math.PI/32));
    beam(q,b,.032,'#29241f');
    const wind=.129*k*Math.sin(now*4+m);
    poly(g,tone[m%5],q.x,q.y,b.x-.025*k,b.y,b.x+wind,b.y+.59*k,q.x+wind,q.y+.56*k)
   }
  }
  if((d===32||d>0&&d%320===296)&&dist<144){
   const txt=(r.origin?['SINGAMARI','GHOOM','KURSEONG']:['LEBONG','TIGER HILL','DOW HILL'])[theme];
   const q=project(d,rail?-7.6:7.6),xx=q.x,yy=q.y,K=q.k;
   for(let sign of [-1,1])line(g,'#484842',.105*K,xx+sign*1.9*K,yy,xx+sign*1.9*K,yy-4.25*K);
   g.fillStyle='#064c3a';g.fillRect(xx-2.78*K,yy-4.74*K,5.56*K,1.62*K);
   g.strokeStyle='#dfe5db';g.lineWidth=.04*K;g.strokeRect(xx-2.7*K,yy-4.66*K,5.4*K,1.46*K);
   label(g,txt+'   ↑',xx,yy-4.26*K,Math.min(.54,9/(txt.length+2))*K,'#faf9ec','center');
   g.font='700 '+(.404*K)+'px bangla';g.textAlign='center';g.fillStyle='#fff4c9';
   g.fillText((r.origin?['সিংগামারি','ঘুম','কার্শিয়াং']:['লেবং','টাইগার হিল','ডাউ হিল'])[theme],xx,yy-3.47*K);g.textAlign='left'
  }
  if(!s.cruise&&!preview&&d<=r.len&&b.d>r.len){
   g.fillStyle='#12161b';g.fillRect(x-7.3*k,y-7*k,k*14.6,k*2);for(const n of [-7,6.6])g.fillRect(x+n*k,y-7*k,.4*k,7*k);
   label(g,'F I N I S H',x,y-6*k,k*1.52,'#ffcb05','center',true)
  }
 }
 g.globalAlpha=1;
 pavement(g,w,h,rows,horizon,theme,index*h,s.cruise?Infinity:r.len,p,range);
 if(foggy){
  for(const [q,side] of studs){
   if(q.z<2||q.x<0||q.x>w||q.y>h)continue;
   const R=clamp(q.k*.069,1.2,9);
   g.globalAlpha=clamp((range-q.z)/range,.08,1);
   light(g,q.x,q.y,R*4,R*1.74,side>0?'#ff7227db':'#94d6ffbe');
   g.fillStyle=side>0?'#ffcf72':'#d6f6ff';g.fillRect(q.x-R,q.y-R*.23,R*2,Math.max(1,R*.55))
  }
  g.globalAlpha=1;
  const beam=project(p.d+(highBeam?38:24),p.x+steer*1.9,.5);
  light(g,beam.x,beam.y,w*.37,h*.127,highBeam?'#acdcff5a':'#85b8e238');
  drift(g,w,h,horizon,p,now,range,yaw);scatter(g,lamps,w,h,range)
 }
 if(!night&&!daylight&&!foggy){
  g.globalCompositeOperation='screen';
  light(g,sun,sunY,w*.42,h*.65,theme?'#ff6b3263':'#ffc26569');
  light(g,sun,sunY,w*.122,w*.102,'#ffd98b77');
  g.globalCompositeOperation='source-over'
 }
 for(const c of [...s.cars].sort((a,b)=>b.d-a.d)){
  if(Number.isFinite(c.time)||c===p&&bonnet||c!==p&&c.d<p.d-back+2.1||c.d>p.d+205)continue;
  const pos=project(c.d,c.x,.0);
  if(c!==p&&c.d>rows.at(-1).d||pos.z<1.5||pos.x+pos.k*3<0||pos.x-pos.k*3>w)continue;
  const player=c===p;
  const angle=c.angle+(sideView&&player?.23*focus:0)+(preview?-.54-.23*Math.sin(now*.49):heading(r,c.d)-yaw+Math.atan2(c.vx,Math.max(27,c.v))*.82+c.bank*.103-Math.atan2(pos.x-w*.5,f));
  const size=preview?Math.min(w*(portrait?1.01:.645),h*.98):player?f*792/968*6.6/(sideView?5.35:back):pos.k*(3.95+Math.min(1.28,8/pos.z));
  const ground=player?horizon+(camY-a.y)*f/(sideView?5.35:back):pos.y;
  const top=preview?h*(portrait?.627:.83)-size*.54:ground-size*(player?.487:.442);
  g.globalAlpha=player?1:foggy?clamp(1-(pos.z-9)/range,0,1)**1.45:clamp(1-(pos.z-41)/171,.01,1);
  if(!g.globalAlpha){g.globalAlpha=1;continue}
  drawGT(g,c,preview?w*(portrait?.46:.653):pos.x,top,size,angle,now,player,v,theme,steer);
  g.globalAlpha=1;
  if(!player&&c.human&&pos.z<85)label(g,drivers[c.id],pos.x,top+size*.07-11,Math.max(15,h*.028),palette[c.id],'center',true)
 }
 if(Number.isFinite(p.time)&&!bonnet){drawGT(g,p,w*.5,h*.427,Math.min(w*.69,h*.84),0,now,true,0,theme,0)}
 if(!reduced){
  const n=boost?115:daylight?0:night?144:theme===0?28:0;
  for(let i=0;i<n;i++){
   const t=(i*.793+now*(boost?1.85:.72))%1;
   const xx=w*.5+Math.sin(i*641.2)*w*(.09+t*.67),yy=horizon+Math.cos(i*326.6)*h*(.16+t*.6);
   if(boost&&Math.abs(xx-w*.5)<w*.22)continue;
   line(g,boost?'#a6f5ff62':'#ecf5ff35',boost?1.8:.88,xx,yy,xx+(xx-w*.5)*(boost?.29:.04*v)-2,yy+(yy-horizon)*(boost?.29:.04*v)+6);
  }
 }
 if(foggy) {const vignette=g.createRadialGradient(w*.5,h*.44,h*.29,w*.5,h*.44,Math.max(w*.68,h*.76));vignette.addColorStop(0,"#01101e00");vignette.addColorStop(1,"#00040fb3");g.fillStyle=vignette;g.fillRect(0,0,w,h)}
 if(bonnet&&night&&!daylight)wetGlass(g,w,h,p,now);
 if(bonnet){
  cockpit(g,w,h,p,r,now,s.cars);
  if(foggy){
   const glow=clamp(.5+.5*Math.cos((p.d-1)*Math.PI/16),0,1)**6;
   const shade=g.createLinearGradient(0,h*.63,0,h);
   shade.addColorStop(0,'#08152700');shade.addColorStop(.6,'#04102415');shade.addColorStop(1,'#0309177c');
   g.fillStyle=shade;g.fillRect(0,h*.63,w,h*.37);
   g.save();g.globalCompositeOperation='screen';g.globalAlpha=glow*.34;
   light(g,w*.79,h*.64,w*.56,h*.23,'#ffaa5b98');g.restore()
  }
 }
 crashScreen(g,w,h,p,bonnet)
}
function drawGT(g,c,x,top,W,angle,now,player,v,theme,steer){
 const type=c.model;
 const realtime=renderCar(c,angle,W,player,theme,now);
 const car=realtime;if(!car)return;
 if(type===1){top-=W*.065;W*=1.11}
 const H=W*2/3,a=angle;
 g.save();
 g.translate(x,top+H*.8);g.rotate(c.bank*.021);
 const dx=-Math.sin(a)*W*(realtime?.447:.535);
 const l=-W*.5,t=-H*.8;
 const ambient=g.globalAlpha;
 light(g,realtime?0:dx*.55,-H*.063,W*.47,H*.204,'#020712ee');
 light(g,realtime?0:dx*.63,-H*.052,W*.374,H*.128,'#000000f9');
 g.save();g.scale(1,-.81);g.globalAlpha*=theme===1?.18:.36;
 if(player){
  for(let n=0;n<24;n++){
   const yy=.8-n*.027;
   g.globalAlpha=ambient*.29*(1-n/24);
   g.drawImage(car,0,yy*car.height,car.width,car.height*.028,l+Math.sin(n*28+now*7)*W*.004,t+yy*H,W,H*.028+.65)
  }
 }else g.drawImage(car,l,t,W,H);
 g.restore();
 const part=realtime&&carProjection(c,a,W,H,player);
 if(realtime)groundContact(g,W,part);
 function tail(sign){
  if(!part)return [dx+sign*W*.166*Math.cos(a),-H*.219];
  if(type===1)return part(sign*.808,-2.21,.856);
  if(type===0)return part(sign*.741,-2.22,.831);
  return part(sign*.705,-1.99,.92)
 }
 if(Math.cos(a)>.45)for(const sign of [-1,1]){
  const [xx]=tail(sign);
  light(g,xx,H*.185,W*.064,H*.353,c.braking?'#ff2301c9':'#f2270978');
  light(g,xx,H*.137,W*.019,H*.229,'#fe35088d')
 }
 g.drawImage(car,l,t,W,H);
 if(c.inbound&&Math.cos(a)<-.5){
  g.globalCompositeOperation='lighter';
  for(const side of [-1,1]){
   const [xx,yy]=part(.66*side,type===2?1.93:2.15,type===1?.89:.805);
   light(g,xx,yy,W*.145,H*.165,foggy?'#ffda95dc':'#ffeec668');
   light(g,xx,yy,W*.045,H*.052,'#fffae3ec');
   if(!daylight)light(g,xx,H*.179,W*.062,H*.34,'#ffe6a48f')
  }
 }
 g.globalCompositeOperation='source-atop';
 if(Math.cos(a)>.46)for(let side of [-1,1]){
  const [X,Y]=tail(side);
  light(g,X,Y,W*.172,H*.07,c.braking?'#ff21009a':'#ff22002b');
  if(foggy){
   g.globalCompositeOperation='lighter';
   light(g,X,Y,W*.188,H*.17,'#ff140479');
   light(g,X,Y,W*.158,H*.024,'#ff290993');
   light(g,X,H*.16,W*.043,H*.37,'#fe180653');
   g.globalCompositeOperation='source-atop'
  }
  if(c.boost){
   const x=dx+W*.142*side,y=-H*.093,len=H*(.29+.08*Math.sin(now*50));
   light(g,x,y,W*.108,W*.099,'#0aa9ff');
   const fire=g.createLinearGradient(x,y,x,y+len);
   fire.addColorStop(0,'white');fire.addColorStop(.29,'#55dfff');fire.addColorStop(1,'#183fff00');
   poly(g,fire,x-.029*W,y,x+.029*W,y,x+len*(.1-a),y+len,x-len*(.1+a),y+len)
  }
  if(v>.12&&!reduced&&W>90){
   g.globalAlpha=ambient*Math.min(.44,v*.34);
   for(let n=0;n<9;n++){
    const u=(now*2.9+n*.2163)%1;
    light(g,dx+side*W*(.22+u*.225),H*(.027+Math.sin(n*599)*u*.13),W*(.03+u*.13),H*(.025+u*.083),'#e4edf255')
   }
  }
  g.globalAlpha=ambient
 }
 if(c.hit>0)paintCrash(g,c,0,0,W,now);
 g.restore()
}
function hud(g,w,h,s,c,index,touch){
 const split=s.count>1,accent=palette[c.id];
 const u=Math.max(.62,Math.min(w/960,h/590,1.6)),pad=24*u;
 const fade=g.createLinearGradient(0,0,0,h);fade.addColorStop(0,'#040a10be');fade.addColorStop(.23,'#040a1000');fade.addColorStop(.7,'#040a1000');fade.addColorStop(1,'#03070ae0');
 g.fillStyle=fade;g.fillRect(0,0,w,h);
 label(g,s.cruise?'EXPLORE   /   '+s.route.name.toUpperCase():(split?drivers[c.id]+'   ':'')+'POS',pad,pad+7*u,18*u,accent);
 label(g,s.cruise?currentStop(s).toUpperCase():place(s,c)+' / 6',pad,pad+43*u,(s.cruise?Math.min(31*u,w*.51*1.9/currentStop(s).length):46*u),'white','left',true);
 if(!s.cruise)label(g,clock(Math.min(Math.max(0,s.t),c.time)),w-(index?pad:68)-5,pad+12*u,27*u,'white','right',true);
 if(s.cruise)tripHUD(g,w,h,s,u,pad,touch);else{
 const len=Math.min(w*.28,355*u),x=(w-len)*.5,y=pad+(w/h<.9?66:9)*u;
 line(g,'#ffffff5c',4*u,x,y,x+len,y);line(g,accent,4*u,x,y,x+len*Math.min(1,(c.d-s.start)/(s.route.len-s.start)),y);
 for(const a of [...s.cars.filter(a=>a!==c),c]){
  const xx=x+len*Math.min(1,(a.d-s.start)/(s.route.len-s.start));g.fillStyle=a===c?accent:'#fff';const z=(a===c?6:3)*u;g.fillRect(xx-z,y-z,z*2,z*2)
 }
 label(g,Math.max(0,(s.route.len-c.d)/1000).toFixed(2)+' KM',w/2,y+24*u,19*u,'white','center');
 }
 if(foggy)bendNotice(g,w,h,s,c,u);
 const bottom=h-(touch?Math.min(90,h*.24):pad);
 const bar=Math.min(208*u,w*.29);
 const ready=c.charge>=.995;
 if(!s.cruise){
 if(ready&&!c.wasReady)c.remind=s.t+1.65;
 c.wasReady=ready;
 const color=c.boost||c.tail?'#73ecff':accent;
 label(g,c.boost?'RUSH':ready?'BOOST READY':c.tail?'DRAFTING':'SLIPSTREAM',pad,bottom-33*u,21*u,color,'left',true);
 for(let i=0;i<16;i++){
  const a=pad+i*bar/16,b=a+bar/16-2;
  poly(g,i/16<(c.boost?c.boost/2.55:c.charge)?color:'#ffffff43',a,bottom,b,bottom,b+4*u,bottom-12*u,a+4*u,bottom-12*u)
 }
 }
 if(lens!==2){label(g,Math.round(c.v*3.6),w-pad-3,bottom-40*u,72*u,'white','right',true);
 label(g,'G'+Math.min(7,1+Math.floor(c.v/13))+'   KM/H',w-pad,bottom-2*u,20*u,accent,'right',true)}
 if(s.route.geo&&w>460&&h>325){
  const r=s.route,scale=clamp(Math.min(w/970,h/655),.63,1.32);
  const mapY=h*(lens===2?.405:.53);
  const mapX=w-pad-53*scale-(!index&&mapY-54*scale<(foggy?240:185)*w/innerWidth?60*w/innerWidth:0);
  const u=heading(r,c.d),dist=station(r,c.d);
  g.save();g.translate(mapX,mapY);g.scale(scale,scale);
  g.beginPath();g.arc(0,0,53,0,Math.PI*2);g.fillStyle='#0a151ab0';g.fill();g.clip();
  g.beginPath();for(let i=-90;i<410;i+=5){
   let p=station(r,Math.min(r.len,c.d+i)),x=p.x-dist.x,z=p.z-dist.z;
   g.lineTo((x*Math.cos(u)-z*Math.sin(u))*.39,22-(x*Math.sin(u)+z*Math.cos(u))*.39)
  }
  g.lineWidth=4;g.strokeStyle='#eee';g.stroke();poly(g,accent,0,9,-8,28,0,25,8,28);g.restore();
  label(g,Math.round(sampleGeo(r,c.d,2))+' M',mapX,mapY+68*scale,17*scale,'#fff','center')
 }
 const t=s.t;
 const placeName=s.route.places.filter(q=>q[0]<=Math.max(0,c.d)).at(-1)[1].toUpperCase();
 if(!s.cruise)label(g,placeName,pad,pad+83*u,Math.min(u*20,w*.53/placeName.length),'white','left',true);
 let message=Number.isFinite(c.time)?'FINISH   '+clock(c.time):t<0?Math.ceil(-t):t<.68?'GO!':c.combo?'CLOSE PASS  +32%':ready&&s.t<c.remind?touch?'TAP ⚡':c.id?'BOOST  /':'BOOST  SPACE':(!touch&&(t<5||c.v<.5))?(c.id?'↑  ACCELERATE':split?'W  ACCELERATE':'W  /  ↑   ACCELERATE'):'';
 if(message&&!s.cruise){
  const cy=h*(t<.68?.34:foggy?.278:.255);
  if(t>=.68){g.fillStyle='#050a10ac';const wid=(message.length*13+35)*u;g.fillRect((w-wid)/2,cy-19*u,wid,38*u)}
  label(g,message,w*.5,cy,u*(t<.68?108:26),t<0?'white':accent,'center',true)
 }
}
function inTown(theme,d,len){
 return theme===0?d<360||d>515&&d<1000||d>1750&&d<2100||d>3260:theme===1?d<713||d>1590&&d<1780||d>len-256:d<720||Math.abs(d-1740)<185||d>len-450
}
function walkStreet(g,proj,d,side,time,alpha,theme){
 const id=Math.abs(d/16*17+side*7+theme*29);
 if(id%6===0)return;
 const t=reduced?0:time;
 const phase=(t*(1.01+.064*(id%5))+id*11.187)%26;
 const at=d+1.55+Math.min(phase,26-phase);
 const pt=proj(at,side*(7.61+.45*(id%2)),.19);
 const z=pt.k*(1.93+id%3*.094);
 if(pt.z<1.25||pt.x+z*.3<0||pt.x-z*.3>g.canvas.width)return;
 const group=id%7===1?2:1;
 for(let i=0;i<group;i++){
  const q=i?proj(at+.81,side*8.27,.19):pt;
  const frame=Math.floor(t*(12.2+id%4)+id*7+i*6)%16,row=(id+i)%4+(phase<13?4:0);
  g.save();g.translate(q.x,q.y);g.globalAlpha=alpha;
  light(g,0,0,z*.24,z*.041,'#080b13d9');
  g.scale(-side,1);
  if(foggy)g.globalAlpha*=.8;
  g.drawImage(walkers,120*frame,240*row,120,240,-z*.25,-z*.946,z*.5,z);
  g.restore()
 }
}
