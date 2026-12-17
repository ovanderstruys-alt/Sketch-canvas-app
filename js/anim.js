/* anim.js: frame timeline, playback, sound, video export and time-lapse. */
'use strict';
let playF=0,playC=null,playT=0,ac=null,acSrc=null,acGain=null;
const playing=()=>!!playC;
const AU={blob:null,buf:null,name:''};

/* ---------- timeline ---------- */
function setAnim(on){dropSel();stopPlay();doc.anim.on=on;$('#time').hidden=!on;onionKey='';refreshAll();saveSoon();if(on&&P().frames.length<2)toast('Animation on. Draw this frame, then add the next one below.')}
function addFrame(dup){
  stopPlay();dropSel();const f=F(),p=P();struct(()=>{const ls=LS().map(l=>{if(l.shared)return l;if(dup)return copyLayer(l);const n=newLayer(l.type,l.name);LP.forEach(k=>n[k]=l[k]);return n});p.frames.splice(p.frame+1,0,newFrame(ls));p.frame++});packFrame(f);
  if(p.frames.length===91)toast('Long animations use a lot of memory. Save a project file now and then.');
}
function delFrame(){const p=P();if(p.frames.length<2)return;struct(()=>{p.frames.splice(p.frame,1);p.frame=clamp(p.frame,0,p.frames.length-1)})}
function moveFrame(d){const p=P(),b=p.frame+d;if(b<0||b>=p.frames.length)return;struct(()=>{const[f]=p.frames.splice(p.frame,1);p.frames.splice(b,0,f);p.frame=b})}
function refreshTime(){
  if(!doc.anim.on||playing())return;const a=doc.anim,p=P(),n=p.frames.length,el=$('#time'),old=$('.frs',el),sx=old?old.scrollLeft:0,up=()=>{onionKey='';inval();saveSoon()};
  const wave=h('canvas',{class:'wave',width:1200,height:68,hidden:!AU.buf,'aria-label':'Sound wave'});
  el.replaceChildren(h('div',{class:'tbar'},h('div',{class:'row',style:'gap:1px;flex-wrap:nowrap'},ib('prev','Previous frame (,)',()=>goFrame(p.frame-1)),ib('play','Play (Enter)',togglePlay,{id:'tPlay'}),ib('next','Next frame (.)',()=>goFrame(p.frame+1))),
      sl('Speed',()=>a.fps,v=>{a.fps=v;saveSoon()},{min:1,max:30,step:1,fmt:v=>v+' fps'}),tg('Loop',()=>a.loop,v=>{a.loop=v;saveSoon()}),h('span',{class:'sep'}),
      tg('Onion skin',()=>a.onion,v=>{a.onion=v;up();refreshTime()},'See nearby frames through the paper'),a.onion?[sl('Before',()=>a.before,v=>{a.before=v;up()},{min:0,max:5,step:1,fmt:num}),sl('After',()=>a.after,v=>{a.after=v;up()},{min:0,max:5,step:1,fmt:num}),sl('Strength',()=>a.oop,v=>{a.oop=v;up()},{min:.05,max:.8}),tg('Tint',()=>a.tint,v=>{a.tint=v;up()},'Earlier frames in red, later frames in blue')]:null,h('span',{class:'sep'}),
      AU.blob?[h('span',{class:'note',style:'max-width:130px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap',title:AU.name},AU.name),sl('Volume',()=>a.vol,v=>{a.vol=v;if(acGain)acGain.gain.value=v;saveSoon()}),sl('Start at',()=>a.offset,v=>{a.offset=v;drawWave();saveSoon()},{min:0,max:Math.max(1,Math.floor(AU.buf?AU.buf.duration:1)),step:.1,fmt:v=>(+v).toFixed(1)+' s'}),ib('x','Remove sound',()=>{setAudio(null);if(db)dbDel('a:'+doc.id).catch(()=>{});refreshTime()})]:bt('Add sound',()=>$('#fAud').click(),{icon:'sound'}),
      h('span',{style:'flex:1'}),h('span',{class:'note'},`${n} frame${n>1?'s':''}, ${(n/a.fps).toFixed(1)} s`),bt('Export video',()=>exportDlg('video'),{icon:'film'})),
    h('div',{class:'frs',role:'list'},p.frames.map((f,i)=>h('button',{class:'fr'+(i===p.frame?' on':''),'data-f':i,'aria-label':'Frame '+(i+1),onclick:()=>goFrame(i)},h('canvas',{width:176,height:Math.round(176*Math.min(1,doc.h/doc.w)),'data-fr':i}),h('span',null,i+1))),
      h('div',{style:'display:grid;gap:4px;align-content:center;flex:none'},h('div',{class:'row',style:'flex-wrap:nowrap'},bt('Add frame',()=>addFrame(),{icon:'plus',pri:n<2,title:'Add a blank frame after this one'}),bt('Duplicate',()=>addFrame(true),{icon:'dup'})),h('div',{class:'row',style:'flex-wrap:nowrap;gap:1px'},h('button',{class:'btn',style:'height:30px;transform:rotate(-90deg)',title:'Move frame earlier','aria-label':'Move frame earlier',disabled:p.frame<1,html:svg('up'),onclick:()=>moveFrame(-1)}),h('button',{class:'btn',style:'height:30px;transform:rotate(90deg)',title:'Move frame later','aria-label':'Move frame later',disabled:p.frame>=n-1,html:svg('up'),onclick:()=>moveFrame(1)}),h('button',{class:'btn',style:'height:30px',title:'Delete frame','aria-label':'Delete frame',disabled:n<2,html:svg('del'),onclick:delFrame})))),wave);
  const fr=$('.frs',el);fr.scrollLeft=sx;const on=$('.fr.on',fr);if(on){const l=on.offsetLeft-fr.offsetLeft;if(l<sx||l+on.offsetWidth>sx+fr.clientWidth)fr.scrollLeft=l-60}drawThumbs();drawWave();
}
function drawWave(){const c=$('.wave');if(!c||!AU.buf)return;const x=cx2(c),d=AU.buf.getChannelData(0),sr=AU.buf.sampleRate,T=Math.max(P().frames.length/doc.anim.fps,.5),o=doc.anim.offset;x.clearRect(0,0,1200,68);x.fillStyle='#bdbdbd';for(let i=0;i<600;i++){const a=(o+i/600*T)*sr|0,b=(o+(i+1)/600*T)*sr|0;let m=0;for(let k=a;k<b&&k<d.length;k+=8)m=Math.max(m,Math.abs(d[k]));x.fillRect(i*2,34-m*32,1.4,Math.max(1,m*64))}}

/* ---------- sound ---------- */
function actx(){ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();return ac}
function setAudio(b,buf1,name){AU.blob=b||null;AU.buf=buf1||null;AU.name=name||''}
async function loadAudio(blob,name,quiet){
  const d=doc;try{const b=await actx().decodeAudioData(await blob.arrayBuffer());if(doc!==d)return;setAudio(blob,b,name);if(db&&!quiet)dbPut('a:'+d.id,{blob,name}).catch(()=>{});refreshTime();if(!quiet)toast('Added '+name)}catch(e){if(!quiet)toast('That sound file could not be read')}
}
function soundOn(dest){soundOff();if(!AU.buf||!doc.anim.vol)return;const a=actx();acSrc=a.createBufferSource();acSrc.buffer=AU.buf;acGain=a.createGain();acGain.gain.value=doc.anim.vol;acSrc.connect(acGain);acGain.connect(dest||a.destination);acSrc.start(0,Math.min(doc.anim.offset,AU.buf.duration-.01))}
function soundOff(){if(acSrc){try{acSrc.stop()}catch(e){}acSrc.disconnect();acSrc=null}}

/* ---------- playback ---------- */
function frameCache(k){const cur=F();return P().frames.map(f=>{const c=flat(f,{k});if(f!==cur)packFrame(f);return c})}
function togglePlay(){playing()?stopPlay():startPlay()}
function startPlay(){
  const p=P();if(p.frames.length<2){toast('Add a second frame to play the animation');return}dropSel();finishText();playC=frameCache(Math.min(1,1100/doc.w));playF=p.frames.length>1&&p.frame<p.frames.length-1&&!doc.anim.loop?p.frame:0;playT=now();soundOn();
  const b=$('#tPlay');b.innerHTML=svg('pause');b.title='Stop (Enter)';let last=-1;const first=playF;
  const step=()=>{if(!playC)return;const n=p.frames.length,i=first+Math.floor((now()-playT)/1000*doc.anim.fps);if(i>=n){if(!doc.anim.loop)return stopPlay();playT=now();soundOn();playF=0;if(first)return stopPlay()}else playF=i;if(playF!==last){last=playF;$$('.fr').forEach((f,k)=>f.classList.toggle('play',k===playF));inval()}requestAnimationFrame(step)};step();
}
function stopPlay(){if(!playC)return;playC=null;soundOff();refreshTime();inval()}

/* ---------- video ---------- */
const MIMES=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4;codecs=avc1.42E01E','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm','video/mp4'];
const vidMime=()=>window.MediaRecorder?MIMES.find(m=>MediaRecorder.isTypeSupported(m)):null;
let vid=null;const vidStop=()=>{if(vid)vid.stop=true};
/* Plays the frames once into a recorder, in real time */
async function recordVideo(o,again){
  const{n,fps,w,h:hh,draw,sound,tail=0,progress}=o,ok=window.MediaRecorder?MIMES.filter(m=>MediaRecorder.isTypeSupported(m)):[],mime=again?ok.find(m=>m.includes('webm'))||ok[0]:ok[0];if(!mime)throw Error('novideo');const me=vid={stop:false},c=mk(w&~1,hh&~1),x=cx2(c,{alpha:false});x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);await draw(0,x,c);
  const s=c.captureStream(Math.max(fps,10));let dest=null;if(sound&&AU.buf&&doc.anim.vol){dest=actx().createMediaStreamDestination();s.addTrack(dest.stream.getAudioTracks()[0])}
  const r=new MediaRecorder(s,{mimeType:mime,videoBitsPerSecond:clamp(c.width*c.height*8,2.5e6,16e6)}),parts=[];r.ondataavailable=e=>e.data.size&&parts.push(e.data);const done=new Promise((a,b)=>{r.onstop=a;r.onerror=b});
  const up=new Promise(a=>{r.onstart=a;setTimeout(a,600)});r.start(250);await up;if(dest)soundOn(dest);const t0=now(),total=n+Math.ceil(tail*fps);
  for(let i=0;i<total&&!me.stop;i++){const due=t0+i*1000/fps;await draw(Math.min(i,n-1),x,c);x.fillStyle=i%2?'rgba(255,255,255,.004)':'rgba(0,0,0,.004)';x.fillRect(0,0,1,1);progress&&progress(i/total);const wait=due+1000/fps-now();if(wait>0)await new Promise(q=>setTimeout(q,wait))}
  soundOff();/* encoders need a moment to warm up, so very short clips hold their last frame */
  for(let i=0;now()-t0<1100&&!me.stop;i++){await draw(n-1,x,c);x.fillStyle=i%2?'rgba(255,255,255,.004)':'rgba(0,0,0,.004)';x.fillRect(0,0,1,1);await new Promise(q=>setTimeout(q,40))}
  r.stop();await done;s.getTracks().forEach(t=>t.stop());vid=null;if(me.stop)return null;if(parts.reduce((a,p)=>a+p.size,0)<200){if(again)throw Error('empty');return recordVideo(o,true)}progress&&progress(1);const type=mime.split(';')[0];return{blob:new Blob(parts,{type}),ext:type==='video/mp4'?'mp4':'webm'};
}
/* Progress row that turns into a save button */
function recorder(label,run,name){
  const box=h('div',{style:'display:grid;gap:10px'}),i=h('i'),bar=h('div',{class:'bar',hidden:true},i),go=bt(label,async()=>{
    go.disabled=true;bar.hidden=false;stop.hidden=false;out.replaceChildren();$('#dlg').dataset.busy='1';let r=null;try{r=await run(p=>i.style.width=p*100+'%')}catch(e){toast(e.message==='novideo'?'This browser cannot record video':'The video could not be made')}
    delete $('#dlg').dataset.busy;go.disabled=false;bar.hidden=true;stop.hidden=true;i.style.width=0;if(!r)return;
    const u=URL.createObjectURL(r.blob);out.replaceChildren(h('video',{class:'shot',src:u,controls:'',playsinline:''}),h('div',{class:'row',style:'justify-content:space-between'},h('span',{class:'note'},`${r.ext.toUpperCase()}, ${(r.blob.size/1e6).toFixed(1)} MB`),bt('Save video',()=>saveFile(name+'.'+r.ext,r.blob),{pri:true,icon:'save'})))},{icon:'film'}),
    stop=bt('Stop',vidStop),out=h('div',{style:'display:grid;gap:10px'});stop.hidden=true;box.append(h('div',{class:'row'},go,stop),bar,out);return box;
}
const VS=[[720,'720'],[1080,'1080'],[0,'Page size']];let vSize=1080,vLoops=1,vSound=true;
const vScale=()=>vSize?Math.min(1,vSize/Math.min(doc.w,doc.h)):1;
function videoView(base,mkB){
  const n=P().frames.length;if(n<2)return[h('p',{class:'note'},'This page has one frame. Turn on the animation timeline and add frames to make a video.'),h('div',{class:'row'},bt('Open the timeline',()=>{closeDlg();setAnim(true)},{icon:'film',pri:true}))];
  return[h('div',{class:'row eq'},seg(VS,()=>vSize,v=>vSize=v,'Video height'),seg([[1,'Once'],[3,'3 times'],[6,'6 times']],()=>vLoops,v=>vLoops=v,'Play it')),AU.buf?tg('Include the sound',()=>vSound,v=>vSound=v):null,h('p',{class:'note'},`${n} frames at ${doc.anim.fps} fps. Recording takes as long as the video plays, so keep this tab open.`),
    recorder('Make video',async pr=>{const k=vScale(),cs=frameCache(k);return recordVideo({n:n*vLoops,fps:doc.anim.fps,w:cs[0].width,h:cs[0].height,sound:vSound,draw:(i,x)=>x.drawImage(cs[i%n],0,0),progress:pr})},base),
    h('h3',null,'Frames as pictures'),h('div',{class:'row'},mkB('Save all frames',async()=>{const fs=[];for(const[i,f]of P().frames.entries()){fs.push([`frame-${String(i+1).padStart(3,'0')}.png`,await toBlob(flat(f))]);if(f!==F())packFrame(f)}await saveFile(base+'-frames.zip',await zip(fs))},{icon:'save'}))];
}

/* ---------- time-lapse ---------- */
const TL={on:true,frames:[],busy:false,t:0,save:0};
async function tlCapture(){
  if(!TL.on||TL.busy||!doc||playing()||now()-TL.t<450)return;TL.busy=true;TL.t=now();const d=doc,k=Math.min(1,960/Math.max(doc.w,doc.h));
  try{const b=await toBlob(flat(F(),{k}),'image/jpeg',.82);if(doc===d&&b){TL.frames.push(b);if(TL.frames.length>900)TL.frames=TL.frames.filter((_,i)=>i%2||i>898);clearTimeout(TL.save);TL.save=setTimeout(tlSave,9000)}}catch(e){}TL.busy=false;
}
const tlSave=()=>{if(db&&doc)dbPut('t:'+doc.id,TL.frames.slice()).catch(()=>{})};
let tlSec=15;
function tlDlg(){
  dropSel();const fr=TL.frames.slice(),rec=tg('Record in the background',()=>TL.on,v=>{TL.on=v;uiState()});
  if(fr.length<2){modal('Time-lapse',[h('p',{class:'note'},TL.on?'Nothing recorded yet. Every change you make is added here automatically, so draw for a bit and come back.':'Recording is off. Turn it on and every change you make is added here.'),rec]);return}
  const k=Math.min(1,960/Math.max(doc.w,doc.h)),c=h('canvas',{class:'shot',width:Math.round(doc.w*k),height:Math.round(doc.h*k),'aria-label':'Time-lapse preview'}),x=cx2(c),info=h('span',{class:'note'});let i=0,run=true,t0=now(),shown=-1,alive=true;
  const paint=async(j,y=x,can=c)=>{const b=await createImageBitmap(fr[j]),q=Math.min(can.width/b.width,can.height/b.height);y.fillStyle='#fff';y.fillRect(0,0,can.width,can.height);y.drawImage(b,(can.width-b.width*q)/2,(can.height-b.height*q)/2,b.width*q,b.height*q);b.close&&b.close()};
  const rate=()=>clamp(fr.length/tlSec,1,30),scr=sl('Progress',()=>i/(fr.length-1),v=>{run=false;pb.innerHTML=svg('play');i=Math.round(v*(fr.length-1))},{fmt:pct,cls:'ctl'}),pb=ib('pause','Play or pause',()=>{run=!run;pb.innerHTML=svg(run?'pause':'play');t0=now()-i/rate()*1000});scr.style.flex='1';
  const loop=async()=>{if(!alive)return;if(run){const T=fr.length/rate()*1000+1200;i=Math.min(fr.length-1,Math.floor(((now()-t0)%T)/1000*rate()));scr.sync()}if(i!==shown){shown=i;await paint(i).catch(()=>{})}requestAnimationFrame(loop)};
  const note=()=>info.textContent=`${fr.length} steps recorded, plays in ${(fr.length/rate()).toFixed(1)} seconds`;note();
  modal('Time-lapse',[c,h('div',{class:'row',style:'flex-wrap:nowrap'},pb,scr),info,seg([[5,'5 s'],[15,'15 s'],[30,'30 s'],[60,'60 s']],()=>tlSec,v=>{tlSec=v;t0=now();note()},'Length, at most'),recorder('Make time-lapse video',pr=>{run=false;return recordVideo({n:fr.length,fps:rate(),w:c.width,h:c.height,draw:(j,y,can)=>paint(j,y,can),tail:1.5,progress:pr})},slug(doc.name)+'-time-lapse'),rec,h('div',{class:'row'},bt('Clear recording',e=>{const b=e.currentTarget;if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Press again to clear';return}TL.frames=[];tlSave();closeDlg();toast('Time-lapse cleared')},{icon:'del'}))],{shut:()=>{alive=false;vidStop()}});loop();
}
