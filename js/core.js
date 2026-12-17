/* core.js: document model, history, view and rendering. Scripts share one global scope, loaded in order. */
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,mod=(a,n)=>((a%n)+n)%n,TAU=Math.PI*2;
const uid=()=>Math.random().toString(36).slice(2,10);
const rng=s=>{s=(s|0)||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296}};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const cx2=(c,o)=>c.getContext('2d',o);

/* Settings that belong to the person, not the drawing */
const S={tool:'pen',prev:'pen',color:'#111111',fill:null,op:1,sizes:{draw:6,erase:24},smooth:.3,stab:.25,
  assist:true,snapGrid:false,snapObj:true,eraseMode:'object',eraseHard:1,selMode:'rect',
  textSize:26,font:'Inter',comic:'panel',bubble:'speech',fx:'focus',fxN:60,tol:32,grow:2,bucketAll:true,keepRatio:true,
  recent:[],left:false,right:false,rview:'tool',ltab:'layers',bar:true};

/* ---------- rectangles ---------- */
const R0=()=>({x0:1e9,y0:1e9,x1:-1e9,y1:-1e9});
const rAdd=(r,x,y,p=0)=>{if(x-p<r.x0)r.x0=x-p;if(y-p<r.y0)r.y0=y-p;if(x+p>r.x1)r.x1=x+p;if(y+p>r.y1)r.y1=y+p;return r};
const rOk=r=>r&&r.x1>r.x0&&r.y1>r.y0;
const rUni=(a,b)=>!rOk(a)?b:!rOk(b)?a:{x0:Math.min(a.x0,b.x0),y0:Math.min(a.y0,b.y0),x1:Math.max(a.x1,b.x1),y1:Math.max(a.y1,b.y1)};
const rHit=(a,b)=>a.x0<b.x1&&a.x1>b.x0&&a.y0<b.y1&&a.y1>b.y0;
const rClip=r=>({x0:Math.max(0,Math.floor(r.x0)),y0:Math.max(0,Math.floor(r.y0)),x1:Math.min(doc.w,Math.ceil(r.x1)),y1:Math.min(doc.h,Math.ceil(r.y1))});
const rAll=()=>({x0:0,y0:0,x1:doc.w,y1:doc.h});
const crop=(src,r)=>{const c=mk(r.x1-r.x0,r.y1-r.y0);cx2(c).drawImage(src,-r.x0,-r.y0);return c};

/* ---------- document ---------- */
let doc=null,REV=1;
const P=()=>doc.pages[doc.page],F=()=>P().frames[P().frame],LS=()=>F().layers,L=()=>LS()[clamp(P().act,0,LS().length-1)];
const BLENDS=[['source-over','Normal'],['multiply','Multiply'],['screen','Screen'],['overlay','Overlay'],['darken','Darken'],['lighten','Lighten'],['color-dodge','Colour dodge'],['color-burn','Colour burn'],['hard-light','Hard light'],['soft-light','Soft light'],['difference','Difference'],['exclusion','Exclusion'],['hue','Hue'],['saturation','Saturation'],['color','Colour'],['luminosity','Luminosity']];
const newLayer=(type,name)=>({id:uid(),name,type,vis:true,lock:false,alock:false,op:1,blend:'source-over',shared:false,c:null,ox:0,oy:0,shapes:[],rev:++REV,saved:0});
const newFrame=ls=>({id:uid(),layers:ls||[newLayer('paint','Paint'),newLayer('vector','Line art')]});
const newPage=name=>({id:uid(),name,frames:[newFrame()],frame:0,act:1});
const defGuides=(w,h)=>({on:false,type:'p2',snap:true,ang:30,cross:true,one:{x:w*.5,y:h*.42},ell:{x:w/2,y:h/2,rx:w*.22,ry:h*.22,rot:0},vp:[{x:w*.06,y:h*.42},{x:w*.94,y:h*.42},{x:w*.5,y:h*.96}],fish:{x:w/2,y:h/2,r:Math.min(w,h)*.46},sym:'none',symN:6,sc:{x:w/2,y:h/2},wrap:false});
const defAnim=()=>({on:false,fps:12,loop:true,onion:true,before:2,after:1,oop:.28,tint:true,vol:.8,mute:false,offset:0});
function newDoc(o){return{id:uid(),name:o.name||'Untitled sketch',w:Math.round(o.w),h:Math.round(o.h),pages:[newPage('Page 1')],page:0,guides:defGuides(o.w,o.h),anim:defAnim(),made:Date.now()}}
const touch=l=>{l.rev=++REV};

/* Every layer owns one canvas. Frames and pages that are not open keep only the painted area. */
function full(l){
  if(l.type==='vector'){if(!l.c){l.c=mk(doc.w,doc.h);l.ox=l.oy=0;renderVec(l)}return l.c}
  if(!l.c){l.c=mk(doc.w,doc.h);l.ox=l.oy=0}
  else if(l.ox||l.oy||l.c.width!==doc.w||l.c.height!==doc.h){const c=mk(doc.w,doc.h);cx2(c).drawImage(l.c,l.ox,l.oy);l.c=c;l.ox=l.oy=0}
  return l.c;
}
function contentBox(c){
  const w=c.width,h=c.height,d=new Uint32Array(cx2(c).getImageData(0,0,w,h).data.buffer);let x0=w,y0=h,x1=-1,y1=-1;
  for(let y=0;y<h;y++){const o=y*w;let a=0;while(a<w&&!(d[o+a]>>>24))a++;if(a===w)continue;let b=w-1;while(!(d[o+b]>>>24))b--;if(a<x0)x0=a;if(b>x1)x1=b;if(y<y0)y0=y;y1=y}
  return x1<0?null:{x0,y0,x1:x1+1,y1:y1+1};
}
function pack(l){
  if(l.type==='vector'){l.c=null;return}
  if(!l.c||l.packed===l.rev)return;
  const b=contentBox(l.c);
  if(!b){l.c=null;l.ox=l.oy=0}else{const n=crop(l.c,b);l.ox+=b.x0;l.oy+=b.y0;l.c=n}
  l.packed=l.rev;
}
const packFrame=f=>{for(const l of f.layers)if(!LS().includes(l))pack(l)};
function copyLayer(l){const n={...l,id:uid(),c:null,shapes:l.shapes.slice(),rev:++REV,saved:0,packed:0};if(l.c&&l.type==='paint'){n.c=mk(l.c.width,l.c.height);cx2(n.c).drawImage(l.c,0,0)}return n}
const surf=l=>{if(l.type==='vector'){if(!l.c&&!l.shapes.length)return null;full(l)}return l.c};

/* ---------- history ---------- */
const HI={u:[],r:[],bytes:0,max:360e6};
function push(e){
  e.at={page:doc.page,frame:P().frame,act:P().act};e.bytes=e.bytes||2000;
  for(const x of HI.r)HI.bytes-=x.bytes;HI.r=[];HI.u.push(e);HI.bytes+=e.bytes;
  while(HI.u.length>1&&(HI.u.length>150||HI.bytes>HI.max))HI.bytes-=HI.u.shift().bytes;
  changed();
}
function stepHist(from,to,k){
  if(drawing())return;
  if(xf&&xf.touched){cancelXf();toast('Transform cancelled');return}
  dropSel();finishText();const e=from.pop();if(!e)return;
  if(!e.struct&&(doc.page!==e.at.page||P().frame!==e.at.frame)){const f=F();doc.page=clamp(e.at.page,0,doc.pages.length-1);P().frame=clamp(e.at.frame,0,P().frames.length-1);packFrame(f)}
  e[k]();if(!e.struct)P().act=clamp(e.at.act,0,LS().length-1);to.push(e);changed();refreshAll();
}
const undo=()=>stepHist(HI.u,HI.r,'undo'),redo=()=>stepHist(HI.r,HI.u,'redo');

/* Replace a rectangle of a paint layer and remember both versions */
function patch(l,r,draw){
  r=rClip(r);if(!rOk(r))return false;
  const c=full(l),x=cx2(c),before=crop(c,r);x.save();x.beginPath();x.rect(r.x0,r.y0,r.x1-r.x0,r.y1-r.y0);x.clip();draw(x);x.restore();
  const after=crop(c,r),put=s=>{const y=cx2(full(l)),w=r.x1-r.x0,h=r.y1-r.y0;y.clearRect(r.x0,r.y0,w,h);y.drawImage(s,r.x0,r.y0);touch(l)};
  touch(l);push({undo:()=>put(before),redo:()=>put(after),bytes:before.width*before.height*8});inval();return true;
}
/* Shapes are never changed in place, so a before and after list is enough */
function putShapes(l,next){
  const a=new Set(l.shapes),b=new Set(next);let r=R0(),wr=false;
  for(const s of l.shapes)if(!b.has(s)){r=rUni(r,bbox(s));wr=wr||s.wr}
  for(const s of next)if(!a.has(s)){r=rUni(r,bbox(s));wr=wr||s.wr}
  const same=!rOk(r);l.shapes=next;touch(l);if(l.c){if(same||wr)renderVec(l);else renderVec(l,r)}inval();
}
function setShapes(l,next,prev=l.shapes){if(l.shapes!==next)putShapes(l,next);push({undo:()=>putShapes(l,prev),redo:()=>putShapes(l,next),bytes:4000})}

const LP=['name','vis','lock','alock','op','blend','shared'];
function structSnap(){
  const lp=new Map();
  const pages=doc.pages.map(p=>({p,name:p.name,frame:p.frame,act:p.act,frames:p.frames.map(f=>{for(const l of f.layers)if(!lp.has(l))lp.set(l,LP.map(k=>l[k]));return{f,layers:f.layers.slice()}})}));
  return{page:doc.page,pages,lp};
}
function structSet(s){
  doc.pages=s.pages.map(e=>{e.p.name=e.name;e.p.frame=e.frame;e.p.act=e.act;e.p.frames=e.frames.map(x=>{x.f.layers=x.layers.slice();return x.f});return e.p});
  doc.page=s.page;for(const[l,v]of s.lp)LP.forEach((k,i)=>l[k]=v[i]);
}
let sBegin=null;
const structBegin=()=>{if(!sBegin)sBegin=structSnap()};
function structEnd(){if(!sBegin)return;const a=sBegin,b=structSnap();sBegin=null;push({struct:true,undo:()=>structSet(a),redo:()=>structSet(b),bytes:60000})}
function struct(fn){dropSel();finishText();structBegin();fn();structEnd();refreshAll()}

/* ---------- layer and page operations ---------- */
function addLayer(type,name,at){const l=newLayer(type,name||(type==='vector'?'Line art ':'Paint ')+(LS().length+1));struct(()=>{const i=at??P().act+1;LS().splice(i,0,l);P().act=i});return l}
function delLayer(i=P().act){
  if(LS().length<2){toast('A page needs at least one layer');return}
  struct(()=>{const l=LS()[i];for(const f of P().frames)f.layers=f.layers.filter(x=>x!==l);P().act=clamp(i>P().act?P().act:P().act-(i<=P().act?1:0),0,LS().length-1)});
}
function dupLayer(i=P().act){struct(()=>{const n=copyLayer(LS()[i]);n.shared=false;n.name=LS()[i].name+' copy';LS().splice(i+1,0,n);P().act=i+1})}
function moveLayer(a,b){if(a===b||b<0||b>=LS().length)return;struct(()=>{const[x]=LS().splice(a,1);LS().splice(b,0,x);P().act=b})}
function mergeDown(i=P().act){
  if(i<1){toast('There is no layer below to merge into');return}
  const a=LS()[i-1],b=LS()[i];dropSel();
  struct(()=>{
    let m;
    if(a.type==='vector'&&b.type==='vector'&&b.blend==='source-over'&&b.op===1&&a.op===1){m=copyLayer(a);m.shapes=[...a.shapes,...b.shapes]}
    else{m=newLayer('paint',a.name);m.blend=a.blend;m.c=mk(doc.w,doc.h);const x=cx2(m.c);for(const l of[a,b]){const s=surf(l);if(!s)continue;x.globalAlpha=l.op;x.globalCompositeOperation=l===b?l.blend:'source-over';x.drawImage(s,l.ox,l.oy)}}
    m.shared=false;LS().splice(i-1,2,m);P().act=i-1;
  });
}
function rasterize(i=P().act){const l=LS()[i];if(l.type!=='vector')return;struct(()=>{const n=newLayer('paint',l.name);Object.assign(n,{op:l.op,blend:l.blend,vis:l.vis});const s=surf(l);if(s){n.c=mk(doc.w,doc.h);cx2(n.c).drawImage(s,0,0)}LS()[i]=n})}
function setShared(l,on){struct(()=>{const i=LS().indexOf(l);l.shared=on;P().frames.forEach(f=>{if(f===F())return;if(on){if(!f.layers.includes(l))f.layers.splice(Math.min(i,f.layers.length),0,l)}else{const k=f.layers.indexOf(l);if(k>=0){const n=copyLayer(l);n.shared=false;f.layers[k]=n}}})})}
function clearLayer(l=L()){
  if(!can(l))return;dropSel();
  if(l.type==='vector'){if(l.shapes.length)setShapes(l,[])}else if(l.c)patch(l,rAll(),x=>x.clearRect(0,0,doc.w,doc.h));
}
function can(l){if(l.lock){toast('"'+l.name+'" is locked. Unlock it in Layers to edit.');return false}if(!l.vis){toast('"'+l.name+'" is hidden. Show it in Layers to edit.');return false}return true}
/* Some tools need pixels, some need vectors: find the nearest suitable layer or make one */
function needLayer(type,why){
  if(L().type===type)return L();
  const ls=LS(),a=P().act;let best=-1;
  ls.forEach((l,i)=>{if(l.type===type&&l.vis&&!l.lock&&(best<0||Math.abs(i-a)<Math.abs(best-a)))best=i});
  if(best>=0){P().act=best;toast(why+' Switched to "'+ls[best].name+'".');refreshAll();return ls[best]}
  const l=addLayer(type,type==='paint'?'Paint':'Line art',type==='paint'?0:ls.length);toast(why+' Added a new layer for it.');return l;
}
function goPage(i){if(i===doc.page||!doc.pages[i])return;stopPlay();dropSel();finishText();const f=F();doc.page=i;packFrame(f);onionKey='';refreshAll();saveSoon()}
function goFrame(i){const p=P();i=mod(i,p.frames.length);if(i===p.frame)return;dropSel();finishText();const f=F();p.frame=i;p.act=clamp(p.act,0,LS().length-1);packFrame(f);refreshAll();saveSoon()}

/* ---------- view ---------- */
const cv=$('#cv'),ctx=cx2(cv),stage=$('#stage');
const V={z:1,x:0,y:0};let SW=0,SH=0,dpr=1,fitted=true;
const toPage=(x,y)=>[(x-V.x)/V.z,(y-V.y)/V.z],toScr=(x,y)=>[x*V.z+V.x,y*V.z+V.y];
function zoomTo(z,sx=SW/2,sy=SH/2){z=clamp(z,.05,32);const[a,b]=toPage(sx,sy);V.z=z;V.x=sx-a*z;V.y=sy-b*z;fitted=false;viewChanged()}
function fit(){/* a page shaped like the screen fills it; any other shape sits clear of the floating bar */
  const same=Math.abs(SW/SH/(doc.w/doc.h)-1)<.03,b=same?0:$('#props').offsetHeight+26,t=same?0:SH>420?62:12,m=same?0:14,z=Math.min((SW-2*m)/doc.w,(SH-b-t)/doc.h);V.z=z;V.x=(SW-doc.w*z)/2;V.y=t+(SH-b-t-doc.h*z)/2;fitted=true;viewChanged()}
function viewChanged(){const b=$('#zpct');if(b)b.textContent=Math.round(V.z*100)+'%';placeText();inval()}

/* ---------- rendering ---------- */
let rq=0;const inval=()=>{if(!rq)rq=requestAnimationFrame(()=>{rq=0;render()})};
const ov=new Map();/* layer → live canvas shown in its place during a stroke or transform */
function compose(c,f){
  for(const l of f.layers){if(!l.vis||!l.op)continue;const o=ov.get(l),s=o||surf(l);if(!s)continue;
    c.globalAlpha=l.op;c.globalCompositeOperation=l.blend;if(o)c.drawImage(o,0,0);else c.drawImage(s,l.ox,l.oy)}
  c.globalAlpha=1;c.globalCompositeOperation='source-over';
}
function flat(f=F(),o={}){/* finished picture at any size */
  const k=o.k||1,c=mk(doc.w*k,doc.h*k),x=cx2(c);if(!o.clear){x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height)}x.setTransform(c.width/doc.w,0,0,c.height/doc.h,0,0);x.imageSmoothingQuality='high';compose(x,f);return c;
}
let onionKey='',onionC=null;
function onion(){
  const a=doc.anim,p=P(),key=[p.id,p.frame,a.before,a.after,a.oop,a.tint,p.frames.length,HI.u.length,HI.r.length].join();
  if(key===onionKey)return onionC;onionKey=key;onionC=onionC&&onionC.width===doc.w&&onionC.height===doc.h?onionC:mk(doc.w,doc.h);
  const o=cx2(onionC);o.clearRect(0,0,doc.w,doc.h);const t=mk(doc.w,doc.h),x=cx2(t),cur=F();
  const one=(i,d,n,col)=>{const f=p.frames[i];if(!f||f===cur)return;x.globalCompositeOperation='source-over';x.clearRect(0,0,doc.w,doc.h);compose(x,{layers:f.layers.filter(l=>!l.shared)});if(a.tint){x.globalCompositeOperation='source-atop';x.globalAlpha=.6;x.fillStyle=col;x.fillRect(0,0,doc.w,doc.h);x.globalAlpha=1}o.globalAlpha=a.oop*(1-(d-1)/(n+1));o.drawImage(t,0,0)};
  for(let d=a.before;d>0;d--)one(p.frame-d,d,a.before,'#c8372d');for(let d=a.after;d>0;d--)one(p.frame+d,d,a.after,'#2d62c8');
  o.globalAlpha=1;return onionC;
}
let tileC=null;
function dots(c,x0,y0,x1,y1){
  let st=24;while(st*V.z<15)st*=2;while(st*V.z>34)st/=2;const r=1/V.z,o=st/2;
  c.fillStyle='#d3d3d3';c.beginPath();
  for(let x=Math.ceil((x0-o)/st)*st+o;x<x1;x+=st)for(let y=Math.ceil((y0-o)/st)*st+o;y<y1;y+=st)c.rect(x-r,y-r,2*r,2*r);
  c.fill();
}
function render(){
  if(!doc||!SW)return;const c=ctx,play=playing(),f=F();
  c.setTransform(dpr,0,0,dpr,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.fillStyle='#dadada';c.fillRect(0,0,SW,SH);
  const wrap=doc.guides.wrap,[vx0,vy0]=toPage(0,0),[vx1,vy1]=toPage(SW,SH);
  c.setTransform(dpr*V.z,0,0,dpr*V.z,dpr*V.x,dpr*V.y);c.imageSmoothingEnabled=V.z<4;c.imageSmoothingQuality=drawing()?'low':'high';
  if(play){c.fillStyle='#fff';c.fillRect(0,0,doc.w,doc.h);const q=playC[playF];if(q)c.drawImage(q,0,0,doc.w,doc.h)}
  else if(wrap){
    c.fillStyle='#fff';c.fillRect(vx0,vy0,vx1-vx0,vy1-vy0);dots(c,vx0,vy0,vx1,vy1);
    if(!tileC||tileC.width!==doc.w||tileC.height!==doc.h)tileC=mk(doc.w,doc.h);
    const t=cx2(tileC);t.clearRect(0,0,doc.w,doc.h);compose(t,f);
    const i0=Math.floor(vx0/doc.w),i1=Math.floor(vx1/doc.w),j0=Math.floor(vy0/doc.h),j1=Math.floor(vy1/doc.h);
    for(let i=Math.max(i0,-6);i<=Math.min(i1,6);i++)for(let j=Math.max(j0,-6);j<=Math.min(j1,6);j++)c.drawImage(tileC,i*doc.w,j*doc.h);
    c.strokeStyle='rgba(0,0,0,.28)';c.lineWidth=1/V.z;c.setLineDash([6/V.z,5/V.z]);c.strokeRect(0,0,doc.w,doc.h);c.setLineDash([]);
  }else{
    if(!fitted){c.fillStyle='rgba(0,0,0,.10)';c.fillRect(2/V.z,4/V.z,doc.w+1/V.z,doc.h+1/V.z)}
    c.fillStyle='#fff';c.fillRect(0,0,doc.w,doc.h);dots(c,Math.max(0,vx0),Math.max(0,vy0),Math.min(doc.w,vx1),Math.min(doc.h,vy1));
    if(R3.canvas&&R3.show&&!R3.front){c.globalAlpha=R3.op;c.drawImage(R3.canvas,0,0,doc.w,doc.h);c.globalAlpha=1}
    if(doc.anim.on&&doc.anim.onion&&P().frames.length>1)c.drawImage(onion(),0,0);
    c.save();c.beginPath();c.rect(0,0,doc.w,doc.h);c.clip();compose(c,f);c.restore();
    if(R3.canvas&&R3.show&&R3.front){c.globalAlpha=R3.op;c.drawImage(R3.canvas,0,0,doc.w,doc.h);c.globalAlpha=1}
  }
  c.setTransform(dpr,0,0,dpr,0,0);if(play)return;
  drawGuides(c);drawOverlay(c);
}

/* ---------- messages ---------- */
let toastT=0;
function toast(m,act,fn){const t=$('#toast');t.textContent=m;if(act){const b=document.createElement('button');b.textContent=act;b.onclick=()=>{t.classList.remove('on');fn()};t.append(b)}t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),act?6000:2800)}

let chT=0;
function changed(){inval();uiState();saveSoon();clearTimeout(chT);chT=setTimeout(()=>{thumbs();tlCapture()},260)}
