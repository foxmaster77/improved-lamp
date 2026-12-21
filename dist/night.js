'use strict';
let foggy=true,highBeam=false,lightMode=2;
const nightWalls=[],nightTrees=[],nightTea=[],nightSky=[];
let cloudSheet,nightProps,nightTrain,normalEnv,darkEnv;
function fogRange(d,theme,t){
 return 98-13*theme+11*Math.sin(d*.0061+.15*t)+7*Math.cos(d*.017-.082*t);
}
function gradeNight(pic,style,id=0){
 const c=surface(pic.width,pic.height),q=c.getContext('2d',{willReadFrequently:true});
 q.drawImage(pic,0,0);
 const im=q.getImageData(0,0,c.width,c.height),px=im.data;
 const windows=[
  [[.19,.18,.18,.15],[.55,.18,.18,.14],[.78,.45,.18,.16],[.445,.83,.29,.24]],
  [[.14,.17,.105,.18],[.835,.16,.115,.18],[.32,.44,.12,.19],[.48,.84,.46,.21]],
  [[.14,.15,.105,.17],[.77,.15,.1,.15],[.245,.49,.12,.14],[.51,.85,.21,.23]],
  [[.3,.16,.12,.16],[.58,.45,.12,.15],[.77,.45,.1,.15],[.285,.84,.42,.23]]
 ];
 for(let j=0;j<px.length;j+=4){
  const x=(j/4%c.width)/c.width,y=(j/4/c.width|0)/c.height;
  const r=px[j],g=px[j+1],b=px[j+2],lum=(r*3+g*6+b)/10;
  if(style==='sky'){
   const haze=Math.min(1,y*1.5),v=Math.pow(lum/255,1.38);
   px[j]=4+v*27+14*haze;px[j+1]=10+v*49+26*haze;px[j+2]=21+v*62+31*haze;
   continue
  }
  if(!px[j+3])continue;
  const amount=style==='wall'?.24:style==='prop'?.44:.17;
  px[j]=r*amount*.68+lum*.035;px[j+1]=g*amount*.82+lum*.094+2;px[j+2]=b*amount+lum*.155+4;
  if(style==='wall'){
   const row=windows[[0,1,2,3,1,2,3,0,1,3][id]];
   for(let i=0;i<row.length;i++){
    const [cx,cy,sx,sy]=row[i],dx=Math.abs(x-cx)/sx,dy=Math.abs(y-cy)/sy;
    if(dx>.8||dy>.8||i===id%3||i===3&&(id===1||id===4))continue;
    const glow=Math.max(0,1-1.35*Math.max(dx,dy));
    const k=glow*.48+(dx<.46&&dy<.48?.8:0);
    const warm=k*(.08+lum*.0053);
    px[j]+=warm*254;px[j+1]+=warm*153;px[j+2]+=warm*54
   }
   if(y>.61&&y<.77&&lum>139){px[j]+=lum*.49;px[j+1]+=lum*.32;px[j+2]+=lum*.14}
  }
 }
 q.putImageData(im,0,0);return c
}
function setSkyReflection(){
 if(renderer&&darkEnv)new Uint8Array(renderer.memory.buffer,renderer.panorama(),darkEnv.length).set(foggy?darkEnv:normalEnv)
}
function initNight(){
 for(const c of sunny)nightSky.push(gradeNight(c,'sky'));
 for(const c of pines)nightTrees.push(gradeNight(c,'tree'));
 for(const c of tea)nightTea.push(gradeNight(c,'tree'));
 buildings.forEach((c,i)=>nightWalls.push(gradeNight(c,'wall',i)));
 nightProps=gradeNight(props,'prop');nightTrain=gradeNight(train,'prop');
 if(renderer){
  normalEnv=new Uint8Array(renderer.memory.buffer,renderer.panorama(),256*128*4).slice();
  const c=surface(256,128),q=c.getContext('2d');
  q.drawImage(nightSky[2],0,0,256,86);
  q.fillStyle='#101721';q.fillRect(0,80,256,48);
  for(let j=0;j<8;j++){
   const x=j*33,y=46+22*Math.sin(j*17);
   light(q,x,y,22,26,'#ffc57eef');q.fillStyle='#ffedca';q.fillRect(x-4,y-3,9,5);
   light(q,x,89,7,28,'#ffc18a76')
  }
  q.fillStyle='#7189a1';q.fillRect(0,80,256,2);
  darkEnv=q.getImageData(0,0,256,128).data;setSkyReflection()
 }
 // Tileable fractal noise. Sample different bands at two wind speeds.
 cloudSheet=surface(768,192);
 const ctx=cloudSheet.getContext('2d'),im=ctx.createImageData(768,192);
 let seed=110,random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const noise=Float32Array.from({length:65536},random);
 function field(x,y,n){
  const i=x|0,j=y|0,u=x-i,v=y-j,k=(i+1)%n;
  return (1-v)*(noise[j*256+i]*(1-u)+noise[j*256+k]*u)+v*(noise[(j+1)*256+i]*(1-u)+noise[(j+1)*256+k]*u)
 }
 for(let y=0;y<192;y++)for(let x=0;x<768;x++){
  let f=0;for(let n=4;n<=128;n*=2)f+=field(x*n/768,y*n/420,n)*2/n;
  const idx=(y*768+x)*4;
  im.data.set([156,196,219,Math.max(0,f-.23)*230*Math.sin(Math.PI*y/192)**2],idx)
 }
 ctx.putImageData(im,0,0)
}
function drift(g,w,h,horizon,p,now,range,yaw){
 const t=reduced?0:now;
 g.save();g.globalCompositeOperation='screen';
 for(let j=0;j<2;j++){
  const width=w*(1.56+j*.56),height=h*(.41-.16*j);
  const X=((t*(j?.021:-.009)+yaw*.21+p.d*(j?.0011:.00027))%1+1)%1;
  const Y=horizon-height*(.66-.2*j)+Math.sin(t*.23+j)*h*.018;
  g.globalAlpha=clamp(.39+(98-range)*.006,.28,.68);
  g.drawImage(cloudSheet,-X*width,Y,width+1,height);
  g.drawImage(cloudSheet,width*(1-X),Y,width+1,height)
 }
 g.restore()
}
function scatter(g,lamps,w,h,range){
 g.save();g.globalCompositeOperation='lighter';
 for(const [pt,foot] of lamps){
  const {x,y,k,z}=pt;
  if(z<5||x<-k*4||x>w+k*4||y< -5*k||y>h)continue;
  g.globalAlpha=clamp(1-z/(range*1.35),0,1);
  light(g,x,y,5.8*k,5.8*k,'#ff893a67');
  light(g,x,y,2.2*k,2.1*k,'#ffab4fbb');
  light(g,x,y,.91*k,.48*k,'#fff5c5ff');
  line(g,'#fff5cf',Math.max(1.5,k*.12),x-k*.33,y,x+k*.33,y);
  light(g,x,y+2.6*k,2.1*k,4.9*k,'#ffa25136');
  light(g,foot.x,foot.y,3.2*k,.37*k,'#ffa43a36');
 }
 g.restore()
}
function bendNotice(g,w,h,s,c,u){
 if((s.cruise&&w<590)||s.t<2||Number.isFinite(c.time)||c.v<6||w<490||h<295)return;
 const look=clamp(c.v*2.5,45,128);
 let change=0,at=0;
 for(let d=10;d<look&&c.d+d+24<s.route.len;d+=5){
  const delta=heading(s.route,c.d+d+24)-heading(s.route,c.d+d);
  if(Math.abs(delta)>.28){change=delta;at=d;break}
 }
 if(!change)return;
 const x=w*.5,y=87*u;
 g.save();g.translate(x,y);
 g.fillStyle='#08111ceb';g.beginPath();g.roundRect(-53*u,-14*u,106*u,29*u,7*u);g.fill();
 label(g,Math.round(at/5)*5+' m',u*10,0,u*17,'#e4f6ff','center');
 g.translate(-30*u,0);g.scale(Math.sign(change)*u,u);
 const col=at<25?'#ff934d':'#ffdc65';
 g.lineWidth=3;g.strokeStyle=col;g.beginPath();g.moveTo(-6,9);g.quadraticCurveTo(-6,-4,6,-4);g.stroke();
 poly(g,col,3,-10,11,-4,3,2);g.restore()
}
