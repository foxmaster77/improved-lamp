'use strict';
// Record car state, not screen pixels. The race clock is frozen during playback.
const historyFrames=[];
let highlight=null,playback=null;
function recordFrame(s){
 if(s.t<0||historyFrames.length&&s.t-historyFrames.at(-1).t<.031&&!s.done)return;
 const snap={t:s.t,cars:s.cars.map(c=>({...c,tail:null}))};
 historyFrames.push(snap);
 while(s.t-historyFrames[0].t>8)historyFrames.shift();
 const driver=s.cars.slice(0,s.count).findIndex((c,i)=>c.hit>0&&c.impactId!==historyFrames.at(-2)?.cars[i].impactId);
 if(driver>=0&&(!highlight||s.t-highlight.impact>2||snap.cars[driver].impulse>highlight.strength)){
  highlight={impact:s.t,driver,strength:snap.cars[driver].impulse,frames:historyFrames.filter(f=>f.t>=s.t-2.35)}
 }else if(highlight&&s.t-highlight.impact<2.15)highlight.frames.push(snap)
}
function interpolate(frames,t){
 let lo=0,hi=frames.length-1;
 while(hi-lo>1){
  const k=(lo+hi)>>1;
  if(frames[k].t<t)lo=k;else hi=k
 }
 const a=frames[lo],b=frames[hi],q=clamp((t-a.t)/Math.max(.001,b.t-a.t),0,1);
 return a.cars.map((u,i)=>{
  const v=b.cars[i];if(Math.abs(u.d-v.d)>100)return {...v};
  const c={...(q<.5?u:v)};
  for(const k of ['d','x','v','vx','bank','steer','charge'])c[k]=u[k]+(v[k]-u[k])*q;
  if(u.impactId===v.impactId){
   c.hit=u.hit+(v.hit-u.hit)*q;
   const da=v.angle-u.angle;
   c.angle=u.angle+q*Math.atan2(Math.sin(da),Math.cos(da))
  }
  c.wheel=u.wheel+(c.d-u.d)*(c.inbound?-1:1)/wheelRadius(c);
  return c
 })
}
function replayOptions(){
 if(historyFrames.length<3)return;
 const div=document.createElement('div');div.className='clips';
 function add(txt,fn){
  const b=document.createElement('button');b.textContent=txt;b.onclick=fn;div.append(b)
 }
 add('Replay last '+Math.max(1,Math.round(historyFrames.at(-1).t-historyFrames[0].t))+'s',()=>showReplay(false));
 if(highlight?.frames.length>2)add('Crash replay',()=>showReplay(true));
 $('detail').append(div)
}
function showReplay(crash){
 if(historyFrames.length<3)return;
 const clip=crash&&highlight?.frames.length>2?highlight:null,frames=clip?.frames||historyFrames;
 playback={frames,side:clip?-(frames.find(q=>q.t>=clip.impact).cars[clip.driver].impactSide):-1,driver:clip?.driver||0,impact:clip?.impact,t:frames[0].t,lens,previous:state,playing:true,auto:true};
 dlg.close();keys.clear();state='replay';motor();last=performance.now();
 $('play').classList.add('replaying');$('reel').hidden=false;
 $('playClip').textContent='Pause';$('focusClip').hidden=session.count===1;
 $('focusClip').textContent=drivers[playback.driver];$('scrub').value=0;
 $('speedClip').textContent='Auto';lens=0;
}
function closeReplay(){
 if(!playback)return;
 lens=playback.lens;const prev=playback.previous;playback=null;
 $('play').classList.remove('replaying');$('reel').hidden=true;
 if(prev==='race'){state='race';last=performance.now();keys.clear();return}
 state=prev;dlg.showModal();$('actions').firstChild.focus()
}
function replayFrame(dt){
 if(!playback.playing&&playback.cached===playback.t&&playback.view===lens&&playback.light===lightMode&&playback.focus===playback.driver&&playback.size===road.width+road.height*10000&&playback.hide===playback.hidden)return;
 const p=playback,{frames,impact}=p,start=frames[0].t,stop=frames.at(-1).t;
 const slow=impact!=null&&p.t>impact-.16&&p.t<impact+1.16;
 if(p.playing){
  p.t=Math.min(stop,p.t+dt*(p.speed||(slow?.33:1)));
  if(p.t>=stop){p.playing=false;$('playClip').textContent='Play'}
 }
 const time=(p.t-start)/(stop-start);
 if(p.auto)lens=impact!=null?(p.t<impact-.44?0:p.t<impact+1.2?3:1):time<.36?0:time<.7?3:2;
 $('scrub').value=Math.round(time*1000);
 Object.assign(playback,{cached:p.t,view:lens,light:lightMode,focus:p.driver,size:road.width+road.height*10000,hide:p.hidden});
 const cars=interpolate(frames,p.t);
 const w=road.width,h=road.height;
 ctx.save();scene(ctx,w,h,{...session,cars,t:p.t},cars[p.driver],0,p.t);ctx.restore();
 if(!p.hidden){
  label(ctx,impact==null?'REPLAY':'IMPACT REPLAY',w*.04,h*.061,clamp(w*.023,14,29),'#ffce20','left',true);
  label(ctx,clock(p.t),w*.04,h*.061+clamp(w*.024,18,30),clamp(w*.018,13,24),'#fff')
 }
}
$('playClip').onclick=()=>{
 const p=playback;if(p.t>=p.frames.at(-1).t)p.t=p.frames[0].t;
 p.playing=!p.playing;$('playClip').textContent=p.playing?'Pause':'Play'
};
$('focusClip').onclick=()=>{$('focusClip').textContent=drivers[playback.driver=1-playback.driver]};
$('scrub').oninput=()=>{
 const p=playback;
 p.t=p.frames[0].t+(p.frames.at(-1).t-p.frames[0].t)*Number($('scrub').value)/1000;
 p.playing=false;$('playClip').textContent='Play'
};
$('angleClip').onclick=()=>{playback.auto=false;camera()};
$('speedClip').onclick=()=>{
 const p=playback;
 p.speed=p.speed===.25?.5:p.speed===.5?1:p.speed===1?0:.25;
 $('speedClip').textContent=p.speed?p.speed+'×':'Auto'
};
$('backClip').onclick=closeReplay;
