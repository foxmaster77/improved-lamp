'use strict';
const $=id=>document.getElementById(id);
const road=$('road'),ctx=road.getContext('2d',{alpha:false,willReadFrequently:true}),keys=new Set(),touch=matchMedia('(pointer:coarse)').matches;
let route=0,mode=1,state='menu',session,last=performance.now(),audio,enabled=true,master,engines=[];
const icon=id=>'<svg><use href="#'+id+'"/></svg>';
function unlock(){
 if(!enabled||!window.AudioContext)return;
 if(!audio){
  audio=new AudioContext();master=audio.createGain();master.gain.value=.42;master.connect(audio.destination);
  for(let i=0;i<2;i++){
   const wave=audio.createOscillator(),gain=audio.createGain(),filter=audio.createBiquadFilter();
   wave.setPeriodicWave(audio.createPeriodicWave(new Float32Array(12),new Float32Array([0,.24,.38,.19,.78,.17,.07,.21,.38,.12,.15,.06])));filter.type='lowpass';filter.frequency.value=310;gain.gain.value=0;
   wave.connect(filter).connect(gain).connect(master);wave.start();
   const track=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);
   const noise=track.getChannelData(0);
   for(let j=0;j<noise.length;j++)noise[j]=Math.random()*2-1;
   const tyres=audio.createBufferSource(),wheelNoise=audio.createGain(),band=audio.createBiquadFilter();
   tyres.buffer=track;tyres.loop=true;band.type='bandpass';band.Q.value=.86;
   wheelNoise.gain.value=0;tyres.connect(band).connect(wheelNoise).connect(master);tyres.start();
   engines.push({wave,gain,filter,wheelNoise,band})
  }
 }
 if(audio.state==='suspended')audio.resume().catch(()=>{});
}
function tone(freq=650,seconds=.07,end=0,power=.16){
 if(!enabled||!audio)return;
 const osc=audio.createOscillator(),gain=audio.createGain(),time=audio.currentTime;
 osc.type='triangle';osc.frequency.setValueAtTime(freq,time);osc.frequency.exponentialRampToValueAtTime(end||freq*.7,time+seconds);
 gain.gain.setValueAtTime(power,time);gain.gain.exponentialRampToValueAtTime(.0001,time+seconds);
 osc.connect(gain).connect(master);osc.start(time);osc.stop(time+seconds);
}
function impactAudio(force){
 if(!audio||!enabled)return;
 const len=audio.sampleRate*(.21+.49*force)|0;
 const b=audio.createBuffer(1,len,audio.sampleRate),channel=b.getChannelData(0);
 let low=0;
 for(let i=0;i<len;i++){
  const t=i/len,z=Math.random()*2-1;low+=.069*(z-low);
  channel[i]=(z*(t<.14?.54:.16)+low*2.8+Math.sin(i*.014)*(t<.18?.28:0))*((1-t)**2)*(.49+force);
 }
 const src=audio.createBufferSource();src.buffer=b;src.connect(master);src.start();
 tone(134,.44,32,.68);tone(742,.26,103,.134)
}
function motor(){
 if(!audio)return;
 engines.forEach(({wave,gain,filter,wheelNoise,band},i)=>{
  const c=state==='race'&&i<mode?session.cars[i]:null,time=audio.currentTime;
  const slip=c?clamp((Math.abs(c.vx)-3)/6+Number(c.braking)*.45+c.hit*.68,0,1)*clamp(c.v/22,0,1):0;
  band.Q.setTargetAtTime(.7+slip*6,time,.05);
  band.frequency.setTargetAtTime(175+(c?.v||0)*4+slip*965,time,.06);
  wheelNoise.gain.setTargetAtTime(c?c.v*.0016+slip*.19:0,time,.065);
  gain.gain.setTargetAtTime(c?.076+Math.min(.035,c.v*.001):0,time,.045);
  if(c){wave.frequency.setTargetAtTime(25+Math.min(c.v*2.1,34)+c.v*.5+(c.v%13)*2.5+i*2,time,.063);
   filter.frequency.setTargetAtTime(185+c.v*4+(c.boost?350:0),time,.06);
   if(i===0&&route===1&&c.d>246&&!c.whistle){tone(560,1.5,480,.29);tone(820,1.4,740,.17);c.whistle=true}
   if(c.impactId!==c.lastSound&&c.impactId)impactAudio(c.impulse);c.lastSound=c.impactId;
   if(c.boost&&!c.hiss)tone(230,.68,1500,.24);c.hiss=c.boost;
  }
 });
}
const coats=[{name:'Obsidian',col:0x161b23},{name:'Marigold',col:0xf69b0c},{name:'Glacier',col:0xe5eef7},{name:'Cobalt',col:0x064dcc},{name:'Vermilion',col:0xe32c17}];
let finishIndex=1;
try{finishIndex=clamp(Number(localStorage.getItem('apexGaragePaint')??1)||0,0,coats.length-1)}catch{}
function changePaint(step=1){
 finishIndex=(finishIndex+step)%coats.length;
 const {name,col}=coats[finishIndex];
 $('finishPaint').querySelector('span').style.backgroundColor='#'+col.toString(16).padStart(6,'0');
 $('finishPaint').querySelector('b').textContent=name;
 $('finishPaint').setAttribute('aria-label','Change paint, current '+name);
 lastShow=-1;try{localStorage.setItem('apexGaragePaint',finishIndex)}catch{}
}
$('finishPaint').onclick=()=>changePaint();
let startAt=0,clean=false,menuScene,loaded=false,lastShow=-1;
changePaint(0);
function scoreKey(){return 'apexHills'+(tracks===mapped?'map':'sprint')+route+'_'+startAt}
function best(){try{return Number(localStorage.getItem(scoreKey()))||Infinity}catch{return Infinity}}
function choose(delta=0){
 route=(route+delta+3)%3;
 const r=tracks[route];
 if(delta)startAt=0;
 menuScene=race(r,1,startAt);menuScene.cars.length=1;menuScene.preview=true;
 menuScene.cars[0].x=1.85;menuScene.cars[0].model=garage;
 lastShow=-1;
 $('art').style.filter=r.filter;$('routeName').textContent=r.name;$('distance').textContent=(r.geo?['Lebong Cart Rd','Ghoom','Kurseong'][route]:'Scenic remix')+' • '+((r.len-startAt)/1000).toFixed(1)+' KM';
 updateMode();
 const a=[0];for(let i=30;i<=r.len;i+=30)a.push(a.at(-1)+Math.sin(heading(r,i)));
 let low=Math.min(...a),high=Math.max(...a);
 const points=r.geo?r.geo.points.filter((q,i)=>i%4===0).map(q=>[4+112*q[0],3+48*q[1]]):a.map((n,i)=>[6+108*i/(a.length-1),47-40*(n-low)/(high-low)]);
 $('map').innerHTML='<polyline stroke-width="3" points="'+points.join(' ')+'"/><circle cx="'+points[0][0]+'" cy="'+points[0][1]+'" r="4" fill="black"/><circle cx="'+points.at(-1)[0]+'" cy="'+points.at(-1)[1]+'" r="4" fill="currentColor"/>';
 if(delta){unlock();tone(445);$('map').animate([{opacity:0,transform:'translateX(5px)'},{opacity:1}],270)}
}
function updateMode(){
 $('tour').setAttribute('aria-pressed',exploring);
 $('one').setAttribute('aria-pressed',!exploring&&mode===1);
 $('two').setAttribute('aria-pressed',mode===2);
 $('start').querySelector('i').textContent=exploring?'Start Drive':'Start Race';
 document.querySelector('.best').hidden=exploring;
 $('record').textContent=clock(best());
}
function select(n){
 exploring=n===0;mode=n||1;updateMode();unlock();tone()
}
$('vehicle').onclick=carSelect;
$('tour').onclick=()=>select(0);
$('uturn').onclick=turnAround;$('stopsBtn').onclick=stops;
$('left').onclick=()=>choose(-1);$('right').onclick=()=>choose(1);
$('one').onclick=()=>select(1);$('two').onclick=()=>select(2);
$('audio').onclick=()=>{enabled=!enabled;unlock();if(master)master.gain.value=enabled?.42:0;$('audio').innerHTML=icon(enabled?'sound':'mute');tone()};
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('full').hidden=true}};
if(!document.fullscreenEnabled)$('full').hidden=true;
const dlg=$('dialog');
function modal(title,kicker,content,actions){
 $('title').textContent=title;$('eyebrow').textContent=kicker;$('detail').innerHTML=content;
 $('actions').replaceChildren();
 actions.forEach(([name,fn],i)=>{let b=document.createElement('button');if(!i)b.className='hot';b.textContent=name;b.onclick=fn;$('actions').append(b)});
 if(state==='pause'||state==='results')replayOptions();
 dlg.showModal();$('actions').firstChild.focus();
}
function home(){
 dlg.close();state='menu';$('home').hidden=false;$('play').hidden=true;choose();motor();keys.clear()
}
$('help').onclick=()=>{
 state='help';modal('Controls','Apex Rush  /  North Bengal',
 '<div class="row"><span>Action</span><b>Player 1</b><b>Player 2</b></div>'+
 [['Steer','A / D','← / →'],['Accelerate','W','↑'],['Brake','S','↓'],['Boost','Space','/'],['Camera','C','C'],['Lighting','L','L'],['Foggy Night','F','F'],['High beams','B','B'],['Replay','R','R'],['Hide HUD','H','H'],['Pause','Esc','Esc']].map(row=>'<div class="row">'+row.map(x=>'<span>'+x+'</span>').join('')+'</div>').join('')+
 '<p>Explore all three roads with traffic and no finish line. M opens the stops map, U turns around and T toggles auto tour. Steer, brake or accelerate to take over. G changes cars on the menu. Race solo or play split screen on one device. Hold accelerate to launch. Lift off to coast. On touchscreens hold GAS in Explore. Races use automatic throttle on touchscreens.</p><p>In races, <b>slipstream</b> behind a car until the meter fills. Pull alongside and boost. Close passes add 32% charge.</p><p>C switches between cockpit, chase, side and wide views. L cycles Daylight, Twilight and Foggy Night. F jumps to fog. B toggles high beams in fog. V changes paint. R replays your last eight seconds. Pause for crash replay. H hides replay controls. Press M on the menu to pick a starting point. Mapped stages use smoothed bends and softened slopes. Scenery and the optional scenic remixes are fictional.</p>',[['Got it',home]])
};
function pause(){
 if(state!=='race')return;
 state='pause';keys.clear();motor();modal('Paused',tracks[route].name,session.cruise?'<p>M opens the landmark map. U turns around. T toggles auto tour. This drive continues across all three routes.</p>':'<p>Follow a rival to charge your boost. Pull out of their wake before you fire it.</p>',[['Resume',resume],['Restart',start],['Menu',home]])
}
function resume(){dlg.close();keys.clear();last=performance.now();state='race';unlock()}
function finish(){
 state='results';motor();tone(520,.8,1250,.5);

 const racers=session.cars.slice(0,mode).sort((a,b)=>a.time-b.time),win=racers[0],record=win.time<best();
 if(record)try{localStorage.setItem(scoreKey(),win.time)}catch{}
 const rows=racers.map(c=>'<div class="row"><b>'+drivers[c.id]+' · #'+place(session,c)+'</b><span>'+clock(c.time)+'</span><span>'+Math.round(c.top*3.6)+' km/h</span></div>').join('');
 modal(mode===2?Math.abs(win.time-racers[1].time)<.0005?'Dead heat':drivers[win.id]+' wins':place(session,win)===1?'Victory':'Finished #'+place(session,win),tracks[route].name+'  /  '+(record?'Personal best':'Race complete'),rows+'<p>'+win.passes+' close passes  ·  '+win.streak+' boosts  ·  Best '+clock(best())+'</p>',[['Race again',start],['Menu',home]])
}
function dismiss(){if(state==='pause'||state==='tourmap')resume();else home()}
$('stop').onclick=pause;$('exit').onclick=dismiss;dlg.oncancel=e=>{e.preventDefault();dismiss()};
function controls(){
 $('touch').replaceChildren();
 for(let j=0;j<mode;j++){
  const row=document.createElement('div');row.className='pad';if(j===0&&mode===2)row.style.bottom='52%';
  for(const [action,sym] of [['left','prev'],['right','next'],['brake','BRAKE'],['boost','bolt']]){
   if(session.cruise&&action==='boost'){continue}const el=document.createElement('button');el.setAttribute('aria-label','P'+(j+1)+' '+action);el.innerHTML=sym==='BRAKE'?sym:icon(sym);
   const code=action+j;
   el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);keys.add(code);el.classList.add('on')};
   el.onlostpointercapture=()=>{keys.delete(code);el.classList.remove('on')};row.append(el)
  }
  if(session.cruise){
   const gas=document.createElement('button');gas.textContent='GAS';gas.setAttribute('aria-label','Accelerate');
   gas.onpointerdown=e=>{gas.setPointerCapture(e.pointerId);keys.add('gas0');gas.classList.add('on')};
   gas.onlostpointercapture=()=>{keys.delete('gas0');gas.classList.remove('on')};row.append(gas)
  }
  $('touch').append(row)
 }
}
function start(){
 if(!loaded||$('start').disabled)return;
 const cruise=exploring;
 unlock();tone();dlg.close();
 updateMode();keys.clear();
 session=cruise?exploreRoad(tracks,route,startAt,false,garage):race(tracks[route],mode,startAt);
 session.cars[0].model=garage;
 lens=cruise?0:2;
 $('tripTools').hidden=!cruise;resetTape();
 clean=false;$('play').classList.remove('clean');
 $('home').hidden=true;$('play').hidden=false;controls();resize();last=performance.now();state='race'
}
$('start').onclick=start;
function camera(){lens=({2:0,0:3,3:1,1:2})[lens];tone(390)}
const lightLabels=['Daylight','Twilight','Foggy Night'];
const lightIcons=[$('light').querySelector('svg').outerHTML,
 '<svg viewBox="0 0 24 24"><path d="M1 16h22M5 20h14M6 16a6 6 0 0 1 12 0M12 3v3M3 7l2 2M19 9l2-2"/></svg>',
 '<svg viewBox="0 0 24 24"><path d="M16 12a8 8 0 0 1-7-10 8 8 0 0 0-5 10M2 15h13m3 0h4M6 19h15M3 22h8"/></svg>'];
function lighting(next){
 lightMode=next;daylight=next===0;foggy=next===2;lastShow=-1;
 for(const id of ['light','sun']){
  const b=$(id);
  b.innerHTML=lightIcons[next]+(id==='light'?'<span>'+lightLabels[next]+'</span>':'');
  b.removeAttribute('aria-pressed');b.dataset.mode=next;
  b.title=lightLabels[next]+' · Switch to '+lightLabels[(next+1)%3]+' (L)';
  b.setAttribute('aria-label',b.title)
 }
 $('beams').hidden=!foggy;
 setSkyReflection();carBuffers.length=0;
 try{localStorage.setItem('apexSky',String(next))}catch{}
}
function cycleLighting(){lighting((lightMode+1)%3);tone([701,480,335][lightMode])}
function beams(){
 highBeam=!highBeam;
 $('beams').setAttribute('aria-pressed',highBeam);
 if(playback)playback.cached=null;
 tone(highBeam?780:515,.08)
}
let firstLight=2;
try{const v=localStorage.getItem('apexSky');if(['0','1','2'].includes(v))firstLight=Number(v)}catch{}
lighting(firstLight);
$('light').onclick=$('sun').onclick=cycleLighting;
$('beams').onclick=beams;
$('camera').onclick=camera
function input(i){
 const a=i===0,b=i===1||mode===1;
 const has=(key,x,y)=>keys.has(key+i)||(a&&keys.has(x))||(b&&keys.has(y));
 return {turn:Number(has('right','KeyD','ArrowRight'))-Number(has('left','KeyA','ArrowLeft')),gas:touch&&!session.cruise||has('gas','KeyW','ArrowUp'),brake:has('brake','KeyS','ArrowDown'),burst:has('boost','Space','Slash')||b&&keys.has('ShiftRight')}
}
addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return;
 if(!e.repeat&&['menu','race','replay'].includes(state)){
  if(e.code==='KeyF'){lighting(2);return}
  if(e.code==='KeyB'&&foggy&&state!=='menu'){beams();return}
 }
 if(state==='replay'){
  if(e.repeat)return;
  if(e.code==='Escape'||e.code==='KeyR')closeReplay();
  else if(e.code==='KeyC')$('angleClip').click();
  else if(e.code==='KeyL')cycleLighting();
  else if(e.code==='KeyH'){playback.hidden=!playback.hidden;$('reel').hidden=playback.hidden}
  else if(e.code==='Space')$('playClip').click();
  else return;
  e.preventDefault();return
 }
 if(state==='race'&&e.code==='KeyR'&&!e.repeat){showReplay(false);return}
 if((state==='race'||state==='menu')&&e.code==='KeyL'&&!e.repeat){cycleLighting();return}
 if(state==='race'){
  if(session.cruise&&!e.repeat){
   if(e.code==='KeyT'){session.tour=!session.tour;return}
   if(e.code==='KeyU'){turnAround();return}
   if(e.code==='KeyM'){stops();return}
  }
  if(e.code==='KeyV'&&!e.repeat){changePaint();return}
  if(e.code==='KeyH'&&!e.repeat){clean=!clean;$('play').classList.toggle('clean',clean);return}
  if(e.code==='KeyC'&&!e.repeat){camera();return}
  if(e.code==='Escape'||e.code==='KeyP'){pause();e.preventDefault();return}
  if(e.code!=='F11'&&!e.ctrlKey&&!e.metaKey)e.preventDefault();
  keys.add(e.code);return
 }
 if(state==='menu'&&!e.repeat){
  if(e.code==='KeyM')openMap();
  if(e.code==='KeyG')carSelect();
  if(e.code==='Digit0')select(0);
  if(e.code==='KeyV')changePaint();
  if(e.code==='ArrowLeft'||e.code==='ArrowRight')choose(e.code==='ArrowLeft'?-1:1);
  if(e.code==='Digit1'||e.code==='Digit2')select(Number(e.key));
  if(e.code==='Enter'&&(document.activeElement.tagName!=='BUTTON'||document.activeElement.matches('.modes button,.selector button,.garage button'))){e.preventDefault();start()}
 }
});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',()=>{keys.clear();pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
const weather=$('weather'),rain=weather.getContext('2d',{alpha:false,willReadFrequently:true});
function resize(){
 const scale=Math.min(devicePixelRatio,1.5,1440/innerWidth,900/innerHeight);
 road.width=Math.round(innerWidth*scale);road.height=Math.round(innerHeight*scale/2)*2;

 weather.width=road.width;weather.height=road.height;lastShow=-1;
}

function frame(ms){
 const now=ms*.001,dt=Math.max(0,Math.min(.19,(ms-last)/1000));last=ms;
 if(state==='race'){
  const n=Math.ceil(dt*100),keysNow=[input(0),input(1)];
  for(let j=0;j<n;j++){step(session,dt/n,keysNow);recordFrame(session);if(session.done)break}
  if(session.cruise)logTrip(session);
  let beat=Math.ceil(-session.t);
  if(!session.cruise&&beat>=0&&beat!==session.beep){tone(beat?450:910,.42,beat?420:1340,.4);session.beep=beat}
  motor();
  const w=road.width,h=road.height/mode;
  for(let i=0;i<mode;i++){
   ctx.save();ctx.translate(0,i*h);ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
   const c=session.cars[i];scene(ctx,w,h,session,c,i,now);if(!clean)hud(ctx,w,h,session,c,i,touch);
   if(session.cruise&&session.transition>0){ctx.fillStyle='rgba(7,15,21,'+Math.min(1,session.transition*1.65)+')';ctx.fillRect(0,0,w,h)}
   if(i)line(ctx,'#05090c',6,0,0,w,0);
   ctx.restore()
  }
  if(session.done)finish()
 }else if(state==='replay'){replayFrame(dt)}else if(state==='menu'&&loaded&&(lastShow<0||!reduced&&now-lastShow>.073)){
  lastShow=now;
  menuScene.t=now;
  scene(rain,weather.width,weather.height,menuScene,menuScene.cars[0],0,now);
  weather.style.opacity=1
 }
}
// Do not enable Start until scripts have run and a complete frame can be drawn.
document.addEventListener('DOMContentLoaded',async()=>{
 try{
  await assets;
  if(typeof recordFrame!=='function')throw Error('Replay module missing');
  resize();choose();
  loaded=true;
  frame(performance.now());
  startup.ready();
  requestAnimationFrame(renderLoop);
 }catch(error){
  loaded=false;
  console.error('Apex Rush startup',error);
  startup.fail('Could not prepare the game. Please retry.');
 }
},{once:true});
function renderLoop(){
 const now=performance.now();
 if(now-last>7)frame(now);
 requestAnimationFrame(renderLoop)
}
setInterval(()=>{if(state==='race'&&performance.now()-last>29)frame(performance.now())},16);

addEventListener('resize',resize);
function openMap(){
 state='map';let stage=route,metres=tracks===mapped?startAt:0;
 const relief=[];
 function commit(set){
  tracks=set;route=stage;startAt=set===mapped?metres:0;
  home();tone(490);
 }
 modal('Pick your start','North Bengal  /  West Bengal',
  '<div id="stageList">'+mapped.map((r,i)=>'<button data-route="'+i+'">'+r.name+'</button>').join('')+'</div>'+
  '<canvas id="topo" width="800" height="496" aria-label="Stage relief map"></canvas>'+
  '<div class="legend"><b id="from"></b><span id="remaining"></span></div><input aria-label="Start distance" id="seek" min="0" type="range" step="4">'+
  '<p class="hint">Tap the route or move the slider to set your start. Bends and slopes are smoothed for racing. Explore continues to the next map automatically. Scenic remix uses fictional roads.</p>'+
  '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a> · <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noopener">Mapzen terrain</a> · <a href="routes.js" download>Road data (ODbL)</a>',
  [['Use route',()=>commit(mapped)],['Explore',()=>{commit(mapped);select(0);start()}],['Scenic remix',()=>commit(scenic)]]);
 const map=$('topo'),g=map.getContext('2d'),seek=$('seek');
 function draw(){
  const r=mapped[stage],{map:heights,points}=r.geo;
  document.querySelectorAll('#stageList button').forEach((b,i)=>b.setAttribute('aria-pressed',stage===i));
  seek.max=r.len-400;metres=clamp(Math.round(metres/4)*4,0,+seek.max);seek.value=metres;
  if(!relief[stage]){
   const src=surface(200,124),q=src.getContext('2d'),data=q.createImageData(200,124);
   const min=Math.min(...heights),max=Math.max(...heights);
   heights.forEach((v,i)=>{
    const x=heights[i-1]||v,y=heights[i-200]||v;
    const shade=clamp((2*v-x-y)*.024,-.64,.65)+1;
    const t=(v-min)/(max-min);
    const contour=Math.floor(v/100)!==Math.floor(x/100)||Math.floor(v/100)!==Math.floor(y/100)?12:0;
    data.data.set([(14+t*47)*shade+contour,(35+t*50)*shade+contour,(41+t*42)*shade+contour,255],i*4)
   });
   q.putImageData(data,0,0);relief[stage]=src;
  }
  g.drawImage(relief[stage],0,0,800,496);
  for(let i=0;i<800;i+=80){line(g,'#ffffff16',1,i,0,i,496);line(g,'#ffffff16',1,0,i,800,i)}
  for(const [first,col,width] of [[0,'#10161d',15],[0,'#d9d9d9',6],[metres/4,'#ffce16',7]]){
   g.beginPath();g.lineJoin='round';for(let j=first;j<points.length;j++)g.lineTo(points[j][0]*800,points[j][1]*496);
   g.strokeStyle=col;g.lineWidth=width;g.stroke()
  }
  for(const [pt,col,txt] of [[points.at(-1),'#fff',['LEBONG','TIGER HILL','DOW HILL'][stage]],[points[metres/4],'#ffcd0d','START']]){
   const x=pt[0]*800,y=pt[1]*496;
   g.fillStyle=col;g.strokeStyle='#091116';g.lineWidth=5;g.beginPath();g.arc(x,y,13,0,Math.PI*2);g.fill();g.stroke();
   label(g,txt,clamp(x,67,733),y<60?y+38:y-36,28,col,'center',true)
  }
  $('from').textContent=r.places.filter(q=>q[0]<=metres).at(-1)[1];
  $('remaining').textContent=Math.round(points[metres/4][2])+' m  ·  '+((r.len-metres)/1000).toFixed(2)+' km left'
 }
 $('stageList').onclick=e=>{if(e.target.dataset.route!=null){stage=Number(e.target.dataset.route);metres=0;draw()}};
 seek.oninput=()=>{metres=+seek.value;draw()};
 map.onpointerdown=e=>{
  const rect=map.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;
  let dist=Infinity;
  mapped[stage].geo.points.forEach(([u,v],i)=>{const d=(u-x)**2+.384*(v-y)**2;if(d<dist){dist=d;metres=i*4}});
  draw()
 };draw()
}
$('explore').onclick=$('pick').onclick=openMap;
