/* tools.js: pointer input and every canvas tool, including selection and transforms. */
'use strict';
let act=null,hov=null,lvC=null,sbC=null;
const drawing=()=>!!act&&!!act.paint;
const PAINT_ONLY=b=>b.type!=='stamp';
const size=()=>S.tool==='eraser'?S.sizes.erase:S.sizes.draw;
const now=()=>performance.now();

/* ---------- live canvas: what the layer looks like mid-stroke ---------- */
function live(l){if(!lvC||lvC.width!==doc.w||lvC.height!==doc.h)lvC=mk(doc.w,doc.h);const c=cx2(lvC);c.globalAlpha=1;c.globalCompositeOperation='copy';c.drawImage(full(l),0,0);c.globalCompositeOperation='source-over';ov.set(l,lvC);return lvC}
function buf(){if(!sbC||sbC.width!==doc.w||sbC.height!==doc.h)sbC=mk(doc.w,doc.h);return sbC}
function mix(l,d,o){/* layer + stroke buffer for one dirty rectangle */
  d=rClip(d);if(!rOk(d))return;const c=cx2(lvC),w=d.x1-d.x0,h=d.y1-d.y0;c.clearRect(d.x0,d.y0,w,h);c.drawImage(full(l),d.x0,d.y0,w,h,d.x0,d.y0,w,h);layBuf(c,sbC,d,o);
}

/* ---------- brush and eraser strokes ---------- */
function strokeDown(p,erase){
  let l=L();if(!erase&&PAINT_ONLY(brush)&&l.type!=='paint')l=needLayer('paint',brush.name+' works on paint layers.');
  if(!can(l))return;if(erase&&l.type==='vector')return vecErase(p,l);
  const b=erase?{...BUILT[0],hard:S.eraseHard}:brush,lv=live(l);
  const st=new Stroke({b,color:erase?'#000000':S.color,size:size(),buf:buf(),live:lv,seed:1+Math.random()*1e9|0,sym:symT(),wrap:doc.guides.wrap});
  const o={op:b.type==='smudge'?1:S.op*(erase?1:b.op),erase,alock:l.alock,grain:b.grain,grainType:b.grainType};
  const A=act={paint:true,l,st,o,b,pts:[],raw:[p.x,p.y],pr:p.mouse?(b.pSize||b.pFlow?.55:1):p.pr,t:now(),g:guideStart(p.x,p.y),s1:null,hold:[p.x,p.y],len:0,shape:null};
  const emit=(x,y)=>{const n=A.pts.length,q=A.pts[n-1];if(q&&Math.hypot(q[0]-x,q[1]-y)<.7)return;if(q){A.len+=Math.hypot(q[0]-x,q[1]-y);const k=S.smooth*.6;x=lerp(x,q[0],k);y=lerp(y,q[1],k)}const e=[x,y,A.pr];A.pts.push(e);st.point(...e)};
  A.adv=dt=>{/* two-stage follow: the line trails the hand, so shakes cancel out */
    const[x,y]=guidePt(A.g,...A.raw);if(!A.s1){A.s1=[x,y];A.s2=[x,y];return emit(x,y)}
    const k=S.stab<.01?1:1-Math.exp(-Math.max(dt,.5)/(S.stab*95));A.s1=[lerp(A.s1[0],x,k),lerp(A.s1[1],y,k)];A.s2=[lerp(A.s2[0],A.s1[0],k),lerp(A.s2[1],A.s1[1],k)];emit(...A.s2)};
  A.flush=()=>{if(b.type!=='smudge')mix(l,st.take(),o);else st.take();inval()};
  A.add=(x,y,pr,t,mouse)=>{
    const dt=Math.max(.5,t-A.t);if(mouse&&(b.pSize||b.pFlow)){const v=Math.hypot(x-A.raw[0],y-A.raw[1])*V.z/dt;A.pr=lerp(A.pr,clamp(1.05-v*.28,.25,1),.18)}else A.pr=mouse?1:lerp(A.pr,pr,.6);
    A.t=t;A.raw=[x,y];if(Math.hypot(x-A.hold[0],y-A.hold[1])>5/V.z){A.hold=[x,y];clearTimeout(A.ht);A.ht=setTimeout(A.still,520)}A.adv(dt)};
  A.still=()=>{if(act===A&&!A.shape&&S.assist&&!erase&&!A.g&&!PAINT_ONLY(b)&&A.pts.length>5)A.snap()};
  A.loop=()=>{if(act!==A)return;const n=now();
    if(!A.shape){if(n-A.t>14){A.adv(n-A.t);A.t=n}st.tick();A.flush();}
    requestAnimationFrame(A.loop)};
  A.snap=()=>{while(Math.hypot(A.s2[0]-A.raw[0],A.s2[1]-A.raw[1])>.8&&A.k!==60){A.adv(16);A.k=(A.k||0)+1}const r=recognise(A.pts);if(!r)return;
    const c=r.corners.reduce((a,q)=>[a[0]+q[0]/r.corners.length,a[1]+q[1]/r.corners.length],[0,0]);A.shape={r,c,d:Math.max(4,Math.hypot(A.raw[0]-c[0],A.raw[1]-c[1]))};A.redo(cleanPts(r));toast('Snapped to '+r.kind+'. Keep holding to adjust it.')};
  A.redo=pts=>{const d=st.total;st.reset();st.run(pts);A.pts=pts;st.dirty=rUni(st.dirty,d);A.flush()};
  A.add(p.x,p.y,p.pr,now(),p.mouse);A.flush();requestAnimationFrame(A.loop);
  A.move=(q,e)=>{
    if(A.shape){const r=A.shape.r,k=Math.hypot(q.x-A.shape.c[0],q.y-A.shape.c[1])/A.shape.d;
      const cs=r.kind==='line'?[r.corners[0],[q.x,q.y]]:r.corners.map(c=>[A.shape.c[0]+(c[0]-A.shape.c[0])*k,A.shape.c[1]+(c[1]-A.shape.c[1])*k]);A.redo(cleanPts({...r,corners:cs}));return}
    const ev=e.getCoalescedEvents?e.getCoalescedEvents():[];
    if(ev.length>1){const r=cv.getBoundingClientRect();for(const c of ev){const[x,y]=toPage(c.clientX-r.left,c.clientY-r.top);A.add(x,y,c.pressure,c.timeStamp,q.mouse)}}else A.add(q.x,q.y,q.pr,now(),q.mouse)};
  A.up=()=>{
    if(!A.shape){for(let i=0;i<90&&Math.hypot(A.s2[0]-A.raw[0],A.s2[1]-A.raw[1])>.7&&S.stab>.01;i++)A.adv(16);
      if(b.taper&&A.pts.length>4)A.redo(taper(A.pts,b.taper));else st.finish()}
    A.flush();act=null;
    if(l.type==='vector'){
      const base=A.pts.map(q=>[+q[0].toFixed(1),+q[1].toFixed(1),+q[2].toFixed(2)]);
      setShapes(l,[...l.shapes,...st.sym.map(T=>({t:'stroke',pts:T===ID?base:base.map(q=>[...app(T,q[0],q[1]),q[2]]),b,s:S.color,w:st.size,op:o.op,seed:st.seed,wr:st.wrap||undefined}))]);
    }else patch(l,st.total,x=>{const r=rClip(st.total);x.clearRect(r.x0,r.y0,r.x1-r.x0,r.y1-r.y0);x.drawImage(lv,0,0)});
    ov.delete(l);st.reset();if(!erase)recent(S.color);inval()};
  A.cancel=()=>{act=null;ov.delete(l);st.reset();inval()};
}
/* Vector layers: erase an object, a stretch between crossings, or exactly what you touch */
function vecErase(p,l){
  const prev=l.shapes,A=act={paint:true,move(q){
      const a=A.last||q,n=Math.max(1,Math.ceil(Math.hypot(q.x-a.x,q.y-a.y)*V.z/4));for(let i=1;i<=n;i++)A.at(lerp(a.x,q.x,i/n),lerp(a.y,q.y,i/n));A.last=q},
    at(x,y){const r=Math.max(S.sizes.erase/2,5/V.z);
      if(S.eraseMode==='exact'){let any=false;const next=l.shapes.flatMap(s=>{const b=bbox(s);if(x<b.x0-r||x>b.x1+r||y<b.y0-r||y>b.y1+r)return[s];const c=cutRadius(s,x,y,r);if(c[0]!==s)any=true;return c});if(any)putShapes(l,next);return}
      const s=pickIn(l,x,y,S.eraseMode==='object'?r*.6:Math.min(r,9/V.z));if(!s)return;if(S.eraseMode==='cross'&&A.done&&A.done.has(s))return;
      const parts=S.eraseMode==='object'?[]:cutSegment(s,x,y,l.shapes);A.done=A.done||new Set();parts.forEach(q=>A.done.add(q));putShapes(l,l.shapes.flatMap(q=>q===s?parts:[q]))},
    up(){act=null;if(l.shapes!==prev){const next=l.shapes;push({undo:()=>putShapes(l,prev),redo:()=>putShapes(l,next)})}},cancel(){act=null;putShapes(l,prev)}};
  A.move(p);
}

/* ---------- shapes ---------- */
const symShapes=s=>symT().map(T=>T===ID?s:affine(s,T)).map(q=>doc.guides.wrap?{...q,wr:true}:q);
function preview(l,shapes){/* draw unsaved shapes on the live canvas */
  const c=cx2(lvC);c.globalCompositeOperation='copy';c.drawImage(full(l),0,0);c.globalCompositeOperation='source-over';for(const s of shapes)paintShape(c,s);inval();
}
function putNew(l,shapes){if(l.type==='vector')setShapes(l,[...l.shapes,...shapes]);else{const r=shapes.some(s=>s.wr)?rAll():shapes.reduce((a,s)=>rUni(a,bbox(s)),R0());patch(l,r,x=>{if(l.alock)x.globalCompositeOperation='source-atop';for(const s of shapes){if(l.alock){const t=mk(doc.w,doc.h);paintShape(cx2(t),s);x.drawImage(t,0,0)}else paintShape(x,s)}})}}
function shapeDown(p,l,make,done){
  if(!can(l))return;live(l);const[x0,y0]=snapPt(p.x,p.y),line=['line','arrow'].includes(S.tool),g=line?guideStart(x0,y0):null;let cur=null;
  act={paint:true,move(q,e){
      let[x,y]=g?guidePt(g,q.x,q.y):snapPt(q.x,q.y),dx=x-x0,dy=y-y0;
      if(e.shiftKey){if(line){const a=Math.round(Math.atan2(dy,dx)/(Math.PI/4))*Math.PI/4,r=Math.hypot(dx,dy);dx=Math.cos(a)*r;dy=Math.sin(a)*r}else{const d=Math.max(Math.abs(dx),Math.abs(dy));dx=Math.sign(dx||1)*d;dy=Math.sign(dy||1)*d}}
      cur=e.altKey&&!line?make(x0-dx,y0-dy,x0+dx,y0+dy):make(x0,y0,x0+dx,y0+dy);preview(l,symShapes(cur))},
    up(){act=null;ov.delete(l);snapMark=null;if(cur&&Math.hypot(cur.x2-cur.x1,cur.y2-cur.y1)>4/V.z){if(done)done(cur,l);else putNew(l,symShapes(cur));recent(S.color)}inval()},cancel(){act=null;ov.delete(l);snapMark=null;inval()}};
}
const SHAPES=['rect','ellipse','tri'];
const basic=t=>(x1,y1,x2,y2)=>({t,x1,y1,x2,y2,s:S.color,f:SHAPES.includes(t)?S.fill:null,w:S.sizes.draw,op:S.op});

/* ---------- bucket ---------- */
function bucket(p){
  const x=Math.floor(p.x),y=Math.floor(p.y),W=doc.w,H=doc.h;if(x<0||y<0||x>=W||y>=H)return;
  const l=needLayer('paint','Fill works on paint layers.');if(!can(l))return;
  const im=cx2(S.bucketAll?flat():flat({layers:[l]})).getImageData(0,0,W,H).data,m=new Uint8Array(W*H),st=new Int32Array(W*H+8),i0=y*W+x,o=i0*4,r=im[o],g=im[o+1],b=im[o+2],T=S.tol*S.tol*3,wr=doc.guides.wrap;let n=0,bx=R0();
  const ok=i=>{if(m[i])return false;const k=i*4,a=im[k]-r,c=im[k+1]-g,d=im[k+2]-b;return a*a+c*c+d*d<=T};
  st[n++]=i0;m[i0]=1;
  while(n){const i=st[--n],X=i%W,Y=(i-X)/W;if(X<bx.x0)bx.x0=X;if(X>bx.x1)bx.x1=X;if(Y<bx.y0)bx.y0=Y;if(Y>bx.y1)bx.y1=Y;
    const t=j=>{if(ok(j)){m[j]=1;st[n++]=j}};
    if(X>0)t(i-1);else if(wr)t(i+W-1);if(X<W-1)t(i+1);else if(wr)t(i-W+1);if(Y>0)t(i-W);else if(wr)t(i+(H-1)*W);if(Y<H-1)t(i+W);else if(wr)t(i-(H-1)*W)}
  for(let k=0;k<S.grow;k++){const add=[];bx={x0:Math.max(0,bx.x0-1),y0:Math.max(0,bx.y0-1),x1:Math.min(W-1,bx.x1+1),y1:Math.min(H-1,bx.y1+1)};for(let Y=bx.y0;Y<=bx.y1;Y++)for(let X=bx.x0;X<=bx.x1;X++){const i=Y*W+X;if(!m[i]&&(X>0&&m[i-1]||X<W-1&&m[i+1]||Y>0&&m[i-W]||Y<H-1&&m[i+W]))add.push(i)}for(const i of add)m[i]=1}
  const w=bx.x1-bx.x0+1,h=bx.y1-bx.y0+1,t=mk(w,h),tx=cx2(t),id=tx.createImageData(w,h),q=parseInt(S.color.slice(1),16),d=id.data;
  for(let Y=0;Y<h;Y++)for(let X=0;X<w;X++)if(m[(Y+bx.y0)*W+X+bx.x0]){const k=(Y*w+X)*4;d[k]=q>>16;d[k+1]=q>>8&255;d[k+2]=q&255;d[k+3]=255}
  tx.putImageData(id,0,0);patch(l,{x0:bx.x0,y0:bx.y0,x1:bx.x1+1,y1:bx.y1+1},c=>{c.globalAlpha=S.op;if(l.alock)c.globalCompositeOperation='source-atop';c.drawImage(t,bx.x0,bx.y0)});recent(S.color);
}
function eyedrop(p){const x=Math.floor(p.x),y=Math.floor(p.y);if(x<0||y<0||x>=doc.w||y>=doc.h)return;const d=cx2(flat()).getImageData(x,y,1,1).data;setColor('#'+[d[0],d[1],d[2]].map(v=>v.toString(16).padStart(2,'0')).join(''))}

/* ---------- text ---------- */
const txt=$('#txt');let textAt=null;
function openText(o){/* o: new spot, or an existing text or bubble to edit */
  finishText();textAt=o;txt.value=o.edit?o.edit.text:'';txt.style.display='block';txt.style.textAlign=o.edit&&o.edit.t==='bubble'?'center':'left';placeText();requestAnimationFrame(()=>{txt.focus();txt.select()});
}
function placeText(){
  if(!textAt)return;const o=textAt,s=o.edit;let x=o.x,y=o.y,w=null;
  if(s&&s.t==='bubble'){const b=box(s),k=s.style==='caption'?.9:.74,c=s.m?app(s.m,b.x+b.w/2,b.y+b.h/2):[b.x+b.w/2,b.y+b.h/2];w=b.w*k*(s.m?mScale(s.m):1);x=c[0]-w/2;y=c[1]-s.size*.6}
  const[a,b]=toScr(x,y);Object.assign(txt.style,{left:a+'px',top:b+'px',font:font(o.size*V.z,o.font),lineHeight:1.2,color:o.s==='#ffffff'?'#999':o.s,width:(w?w*V.z:Math.max(140,SW-a-16))+'px'});sizeText();
}
const sizeText=()=>{txt.style.height='auto';txt.style.height=txt.scrollHeight+'px'};
function finishText(cancel){
  if(!textAt)return;const v=txt.value.replace(/\s+$/,''),o=textAt;textAt=null;txt.style.display='none';if(cancel)return;
  if(o.edit){const l=o.l;if(!l.shapes.includes(o.edit)||v===o.edit.text)return;if(!v&&o.edit.t==='text')setShapes(l,l.shapes.filter(s=>s!==o.edit));else setShapes(l,l.shapes.map(s=>s===o.edit?{...s,text:v}:s));return}
  if(v)putNew(o.l,[{t:'text',x:o.x,y:o.y,text:v,s:o.s,size:o.size,font:o.font,w:0,op:S.op}]);
}
txt.addEventListener('input',sizeText);txt.addEventListener('blur',()=>finishText());
txt.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&!e.shiftKey&&!(textAt.edit&&textAt.edit.t==='bubble')){e.preventDefault();finishText()}else if(e.key==='Escape')finishText(true)});
const editable=s=>s&&(s.t==='text'||s.t==='bubble');
function editText(s,l){dropSel();openText({edit:s,l,x:s.m?app(s.m,s.x,s.y)[0]:s.x,y:s.m?app(s.m,s.x,s.y)[1]:s.y,size:s.size*(s.m?mScale(s.m):1),font:s.font,s:s.s})}

/* ---------- comic tools ---------- */
function comicDown(p){
  const l=L().type==='vector'?L():needLayer('vector','Comic parts stay editable on a line art layer.'),ink='#111111',m=S.comic;
  if(m==='cut')return cutPanel(p,l);
  if(m==='panel')return shapeDown(p,l,(x1,y1,x2,y2)=>({t:'rect',panel:true,x1,y1,x2,y2,s:ink,f:null,w:6,op:1}));
  if(m==='lines')return shapeDown(p,l,(x1,y1,x2,y2)=>({t:'fx',kind:S.fx,x1,y1,x2,y2,s:S.color,n:S.fxN,seed:act&&act.seed||(act?act.seed=1+Math.random()*1e6|0:9),w:S.fx==='burst'?4:3,op:1}));
  return shapeDown(p,l,(x1,y1,x2,y2)=>{const w=Math.abs(x2-x1),h=Math.abs(y2-y1),cx=(x1+x2)/2,by=Math.max(y1,y2);return{t:'bubble',style:S.bubble,x1,y1,x2,y2,tail:S.bubble==='caption'?null:[cx-w*.22,by+Math.max(24,h*.45)],text:'',size:clamp(S.textSize,12,90),font:S.font==='Inter'?'Patrick Hand':S.font,s:ink,f:'#ffffff',w:3,op:1,seed:5}},
    (s,l)=>{setShapes(l,[...l.shapes,s]);openText({edit:s,l,size:s.size,font:s.font,s:s.s})});
}
function cutPanel(p,l){
  const A=act={paint:true,a:[p.x,p.y],b:[p.x,p.y],move(q){A.b=[q.x,q.y];inval()},cancel(){act=null;inval()},up(){
    act=null;inval();const[a,b]=[A.a,A.b],h=Math.abs(b[0]-a[0])>Math.abs(b[1]-a[1]),g=9,mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;if(Math.hypot(b[0]-a[0],b[1]-a[1])<8/V.z)return;
    const s=l.shapes.slice().reverse().find(s=>{if(!s.panel||s.m)return false;const q=box(s);return mx>q.x&&mx<q.x+q.w&&my>q.y&&my<q.y+q.h});if(!s){toast('Drag across a panel border to split it');return}
    const q=box(s),n=h?[{...s,x1:q.x,x2:q.x+q.w,y1:q.y,y2:my-g},{...s,x1:q.x,x2:q.x+q.w,y1:my+g,y2:q.y+q.h}]:[{...s,y1:q.y,y2:q.y+q.h,x1:q.x,x2:mx-g},{...s,y1:q.y,y2:q.y+q.h,x1:mx+g,x2:q.x+q.w}];setShapes(l,l.shapes.flatMap(x=>x===s?n:[x]))}};
}
const LAYOUTS=[['1 + 2',[[1],[1,1]]],['2 × 2',[[1,1],[1,1]]],['3 rows',[[1],[1],[1]]],['2 + 1 + 2',[[2,1],[1],[1,2]]],['3 × 3',[[1,1,1],[1,1,1],[1,1,1]]],['4 strip',[[1,1,1,1]]]];
function comicLayout(rows,tgt){
  const m=Math.min(doc.w,doc.h)*.045,g=18,out=[],rh=(doc.h-2*m-g*(rows.length-1))/rows.length;
  rows.forEach((r,i)=>{const t=r.reduce((a,b)=>a+b),w=doc.w-2*m-g*(r.length-1);let x=m;for(const c of r){const k=w*c/t;out.push({t:'rect',panel:true,x1:x,y1:m+i*(rh+g),x2:x+k,y2:m+i*(rh+g)+rh,s:'#111111',f:null,w:6,op:1});x+=k+g}});
  if(tgt)tgt.shapes.push(...out);else{const l=L().type==='vector'?L():needLayer('vector','Panels stay editable on a line art layer.');if(can(l))setShapes(l,[...l.shapes,...out])}
}

/* ---------- selection and transforms ---------- */
let xf=null,nodeEd=null;
const xfM=x=>{const c=Math.cos(x.rot),s=Math.sin(x.rot),a=c*x.kx,b=s*x.kx,d=-s*x.ky,e=c*x.ky;return[a,b,d,e,x.cx-a*x.w/2-d*x.h/2,x.cy-b*x.w/2-e*x.h/2]};
function setXf(o){xf={cx:o.x+o.w/2,cy:o.y+o.h/2,kx:1,ky:1,rot:0,mesh:null,touched:false,src:null,base:null,...o};refreshCtx();inval()}
function selectObjs(l,objs){nodeEd=null;if(!objs.length){xf=null;refreshCtx();inval();return}const r=objs.reduce((a,s)=>rUni(a,bbox(s)),R0());setXf({l,kind:'objects',objs,x:r.x0,y:r.y0,w:r.x1-r.x0,h:r.y1-r.y0})}
function polyPath(c,pts){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath()}
function selectPixels(l,poly){
  const r=rClip(poly.reduce((a,p)=>rAdd(a,p[0],p[1]),R0()));if(!rOk(r)||!l.c&&l.type==='paint'){toast('Nothing on this layer there. Check which layer is selected.');return}
  const s=mk(r.x1-r.x0,r.y1-r.y0),c=cx2(s);c.translate(-r.x0,-r.y0);polyPath(c,poly);c.clip();c.drawImage(full(l),0,0);const b=contentBox(s);if(!b){toast('Nothing on this layer there. Check which layer is selected.');return}
  setXf({l,kind:'pixels',poly,src:crop(s,b),x:r.x0+b.x0,y:r.y0+b.y0,w:b.x1-b.x0,h:b.y1-b.y0});
}
function lift(){/* first change: split the layer into what stays and what moves */
  if(xf.base)return;const l=xf.l,b=mk(doc.w,doc.h),c=cx2(b);
  if(xf.kind==='objects'){const set=new Set(xf.objs);for(const s of l.shapes)if(!set.has(s))paintShape(c,s);xf.src=mk(xf.w,xf.h);const q=cx2(xf.src);q.translate(-xf.x,-xf.y);for(const s of xf.objs)paintShape(q,{...s,wr:undefined})}
  else{c.drawImage(full(l),0,0);if(!xf.keep){c.globalCompositeOperation='destination-out';polyPath(c,xf.poly);c.fill()}}
  xf.base=b;xf.live=mk(doc.w,doc.h);ov.set(l,xf.live);
}
function drawXf(){
  const c=cx2(xf.live);c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='copy';c.drawImage(xf.base,0,0);c.globalCompositeOperation='source-over';c.imageSmoothingQuality='high';
  if(xf.mesh)drawMesh(c,xf.src,xf.mesh);else{c.setTransform(...xfM(xf));c.drawImage(xf.src,0,0,xf.w,xf.h);c.setTransform(1,0,0,1,0,0)}inval();
}
const bern=t=>{const u=1-t;return[u*u*u,3*u*u*t,3*u*t*t,t*t*t]};
function meshAt(m,u,v){const a=bern(u),b=bern(v);let x=0,y=0;for(let j=0;j<4;j++)for(let i=0;i<4;i++){const k=a[i]*b[j],p=m[j*4+i];x+=p[0]*k;y+=p[1]*k}return[x,y]}
const evenMesh=x=>{const M=xfM(x);return Array.from({length:16},(_,i)=>app(M,(i%4)/3*x.w,(i>>2)/3*x.h))};
function drawMesh(c,src,m){
  const N=12,w=src.width,h=src.height,g=[];for(let j=0;j<=N;j++)for(let i=0;i<=N;i++)g.push(meshAt(m,i/N,j/N));
  const tri=(p,q,r,a,b,d)=>{/* source a,b,d → page p,q,r */
    const mx=(p[0]+q[0]+r[0])/3,my=(p[1]+q[1]+r[1])/3,e=v=>{const dx=v[0]-mx,dy=v[1]-my,l=Math.hypot(dx,dy)||1;return[v[0]+dx/l*.8,v[1]+dy/l*.8]};
    const D=(b[0]-a[0])*(d[1]-a[1])-(d[0]-a[0])*(b[1]-a[1]);if(!D)return;const f=k=>{const A=((q[k]-p[k])*(d[1]-a[1])-(r[k]-p[k])*(b[1]-a[1]))/D,B=((r[k]-p[k])*(b[0]-a[0])-(q[k]-p[k])*(d[0]-a[0]))/D;return[A,B,p[k]-A*a[0]-B*a[1]]},X=f(0),Y=f(1);
    c.save();polyPath(c,[e(p),e(q),e(r)]);c.clip();c.transform(X[0],Y[0],X[1],Y[1],X[2],Y[2]);c.drawImage(src,0,0);c.restore()};
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*(N+1)+i,u0=i/N*w,u1=(i+1)/N*w,v0=j/N*h,v1=(j+1)/N*h;tri(g[k],g[k+1],g[k+N+1],[u0,v0],[u1,v0],[u0,v1]);tri(g[k+1],g[k+N+2],g[k+N+1],[u1,v0],[u1,v1],[u0,v1])}
}
function xfBounds(){const r=R0(),M=xfM(xf);for(const p of xf.mesh||[[0,0],[xf.w,0],[xf.w,xf.h],[0,xf.h]].map(q=>app(M,...q)))rAdd(r,p[0],p[1],2);return r}
function commitXf(){
  if(!xf)return[];const x=xf,l=x.l;if(!x.touched){const o=x.objs||[];xf=null;ov.delete(l);return o}
  if(x.kind==='pixels'){const r=rUni(x.keep?R0():x.poly.reduce((a,p)=>rAdd(a,p[0],p[1],1),R0()),xfBounds());xf=null;ov.delete(l);patch(l,r,c=>{c.clearRect(0,0,doc.w,doc.h);c.drawImage(x.live,0,0)});return[]}
  let map;if(x.mesh)map=s=>bend(s,(a,b)=>meshAt(x.mesh,(a-x.x)/x.w,(b-x.y)/x.h));else{const D=mul(xfM(x),[1,0,0,1,-x.x,-x.y]);map=s=>[affine(s,D)]}
  const set=new Map(x.objs.map(s=>[s,map(s)])),out=x.objs.flatMap(s=>set.get(s));xf=null;ov.delete(l);setShapes(l,l.shapes.flatMap(s=>set.get(s)||[s]));return out;
}
function cancelXf(){if(!xf)return;ov.delete(xf.l);xf=null;nodeEd=null;refreshCtx();inval()}
function dropSel(){if(!xf&&!nodeEd)return;commitXf();nodeEd=null;xf=null;refreshCtx();inval()}
/* After an object edit, keep the same objects selected */
function settle(){if(xf&&xf.kind==='objects'&&!xf.mesh&&xf.touched){const l=xf.l,o=commitXf();selectObjs(l,o)}}
const selObjs=()=>xf&&xf.kind==='objects'?xf.objs:[];
function restyle(fn){
  if(!xf||xf.kind!=='objects')return;settle();const l=xf.l,m=new Map(xf.objs.map(s=>[s,{...s,...fn(s)}]));xf=null;setShapes(l,l.shapes.map(s=>m.get(s)||s));selectObjs(l,[...m.values()]);
}
function delSel(){if(!xf)return;const l=xf.l;if(xf.kind==='objects'){const s=new Set(xf.objs);xf.touched=false;commitXf();setShapes(l,l.shapes.filter(q=>!s.has(q)))}else{const p=xf.poly,keep=xf.keep;cancelXf();if(!keep)patch(l,p.reduce((a,q)=>rAdd(a,q[0],q[1],1),R0()),c=>{c.globalCompositeOperation='destination-out';polyPath(c,p);c.fill()})}nodeEd=null;xf=null;refreshCtx();inval()}
let clip=null;
function copySel(){if(!xf)return false;if(xf.kind==='objects'){settle();clip={objs:xf.objs}}else{const r=xfBounds(),c=mk(r.x1-r.x0,r.y1-r.y0),x=cx2(c);x.translate(-r.x0,-r.y0);if(xf.mesh)drawMesh(x,xf.src,xf.mesh);else{x.transform(...xfM(xf));x.drawImage(xf.src,0,0)}clip={img:c,x:r.x0,y:r.y0}}toast('Copied');return true}
function pasteSel(off=24){
  if(!clip)return;dropSel();
  if(clip.objs){const l=L().type==='vector'?L():needLayer('vector','These shapes need a line art layer.');if(!can(l))return;const n=clip.objs.map(s=>affine(s,[1,0,0,1,off,off]));setShapes(l,[...l.shapes,...n]);clip={objs:n};setTool('select');selectObjs(l,n)}
  else placeImage(clip.img,clip.x+off,clip.y+off,clip.img.width,clip.img.height);
}
function placeImage(img,x,y,w,h){/* floating picture on the current paint layer, ready to move */
  const l=L().type==='paint'?L():needLayer('paint','Pictures go on paint layers.');if(!can(l))return;setTool('select');const c=mk(w,h);cx2(c).drawImage(img,0,0,c.width,c.height);
  setXf({l,kind:'pixels',keep:true,poly:[],src:c,x,y,w:c.width,h:c.height});lift();xf.touched=true;drawXf();refreshCtx();
}
function dupSel(){if(!xf)return;const c=clip;if(copySel())pasteSel();clip=c}
function flipSel(k){if(!xf)return;lift();if(xf.mesh)xf.mesh=xf.mesh.map((_,i)=>{const a=i%4,b=i>>2;return xf.mesh[k==='x'?b*4+3-a:(3-b)*4+a]});else xf['k'+k]*=-1;xf.touched=true;drawXf();settle();refreshCtx()}
function toggleWarp(){if(!xf)return;if(xf.kind==='objects'&&xf.objs.every(s=>['text','bubble','fx'].includes(s.t))){toast('Text and bubbles can be scaled and rotated but not warped');return}lift();xf.mesh=xf.mesh?null:evenMesh(xf);if(!xf.mesh&&!(xf.kx-1||xf.ky-1||xf.rot))xf.touched=xf.keep||false;drawXf();refreshCtx()}
function orderSel(d){const o=new Set(selObjs());if(!o.size)return;const l=xf.l,r=l.shapes.filter(s=>!o.has(s)),m=l.shapes.filter(s=>o.has(s));xf=null;setShapes(l,d>0?[...r,...m]:[...m,...r]);selectObjs(l,m)}
function startNodes(){const o=selObjs();if(o.length!==1||!nodesOf(o[0]).length){toast('Pick a single line or shape to edit its points');return}const l=xf.l;settle();nodeEd={l,s:xf.objs[0]};refreshCtx();inval()}

function xfHandles(){
  if(!xf)return[];if(nodeEd)return nodesOf(nodeEd.s).map((n,i)=>({k:'node',i,x:n.p[0],y:n.p[1]}));
  if(xf.mesh)return xf.mesh.map((p,i)=>({k:'mesh',i,x:p[0],y:p[1]}));
  const M=xfM(xf),o=[];for(const[hx,hy]of[[-1,-1],[1,-1],[1,1],[-1,1],[0,-1],[1,0],[0,1],[-1,0]]){const p=app(M,(hx+1)/2*xf.w,(hy+1)/2*xf.h);o.push({k:'size',hx,hy,x:p[0],y:p[1]})}
  const t=app(M,xf.w/2,0),d=26/V.z*(xf.ky<0?-1:1);o.push({k:'rot',x:t[0]+Math.sin(xf.rot)*d,y:t[1]-Math.cos(xf.rot)*d});
  if(xf.kind==='objects'&&xf.objs.length===1&&xf.objs[0].t==='bubble')nodesOf(xf.objs[0]).forEach((n,i)=>o.push({k:'tail',i,x:n.p[0],y:n.p[1]}));
  return o;
}
function inXf(x,y){if(!xf)return false;if(xf.mesh){const e=[0,1,2,3,7,11,15,14,13,12,8,4].map(i=>xf.mesh[i]);return inPoly(e,x,y)}const p=app(inv(xfM(xf)),x,y);return p[0]>=0&&p[1]>=0&&p[0]<=xf.w&&p[1]<=xf.h}
function grab(p,body){/* start dragging a handle or the selection itself */
  const tol=(p.touch?22:11)/V.z;let h=null,bd=tol;if(!body)for(const q of xfHandles()){const d=Math.hypot(q.x-p.x,q.y-p.y)-(q.k==='tail'?2/V.z:0);if(d<bd){bd=d;h=q}}
  if(!h&&(nodeEd||!inXf(p.x,p.y)))return false;
  if(h&&(h.k==='node'||h.k==='tail')){const l=xf.l,s=h.k==='node'?nodeEd.s:xf.objs[0],nd=nodesOf(s),prev=l.shapes;let cur=s;
    act={move(q){const n=moveNode(s,nd,h.i,q.x,q.y);putShapes(l,l.shapes.map(v=>v===cur?n:v));cur=n;if(nodeEd)nodeEd.s=n;xf.objs=[n]},up(){act=null;if(cur!==s){const next=l.shapes;push({undo:()=>putShapes(l,prev),redo:()=>putShapes(l,next)})}const ed=!!nodeEd;selectObjs(l,[cur]);if(ed)nodeEd={l,s:cur};refreshCtx()},cancel(){act=null;putShapes(l,prev);xf=nodeEd=null}};return true}
  const s={...xf,mesh:xf.mesh&&xf.mesh.map(q=>q.slice())},skip=new Set(xf.objs||[]);let moved=false;
  act={move(q,e){
    if(!moved&&Math.hypot(q.x-p.x,q.y-p.y)<2/V.z)return;if(!moved){moved=true;lift();xf.touched=true}const dx=q.x-p.x,dy=q.y-p.y;
    if(!h){const b0=xfBoundsOf(s),[ax,ay]=e.ctrlKey?[0,0]:snapBox({x0:b0.x0+dx,y0:b0.y0+dy,x1:b0.x1+dx,y1:b0.y1+dy},skip);if(xf.mesh)xf.mesh=s.mesh.map(m=>[m[0]+dx+ax,m[1]+dy+ay]);else{xf.cx=s.cx+dx+ax;xf.cy=s.cy+dy+ay}}
    else if(h.k==='mesh'){xf.mesh=s.mesh.map((m,i)=>i===h.i?[m[0]+dx,m[1]+dy]:m);const c={0:[1,4,5],3:[2,7,6],12:[8,13,9],15:[14,11,10]}[h.i];if(c)for(const[i,k]of[[c[0],.66],[c[1],.66],[c[2],.4]])xf.mesh[i]=[s.mesh[i][0]+dx*k,s.mesh[i][1]+dy*k]}
    else if(h.k==='rot'){let a=Math.atan2(q.y-s.cy,q.x-s.cx)-Math.atan2(p.y-s.cy,p.x-s.cx)+s.rot;if(e.shiftKey)a=Math.round(a/(Math.PI/12))*Math.PI/12;xf.rot=a}
    else{const c=Math.cos(s.rot),n=Math.sin(s.rot),A=app(xfM(s),(1-h.hx)/2*s.w,(1-h.hy)/2*s.h),vx=(q.x-A[0])*c+(q.y-A[1])*n,vy=-(q.x-A[0])*n+(q.y-A[1])*c;let W=h.hx?vx*h.hx:s.w*s.kx,H=h.hy?vy*h.hy:s.h*s.ky;
      if(h.hx&&h.hy&&S.keepRatio!==e.shiftKey){const k=Math.max(Math.abs(W/(s.w*s.kx)),Math.abs(H/(s.h*s.ky)));W=s.w*s.kx*k;H=s.h*s.ky*k}
      if(Math.abs(W)<2)W=2;if(Math.abs(H)<2)H=2;xf.kx=W/s.w;xf.ky=H/s.h;const ox=h.hx*W/2,oy=h.hy*H/2;xf.cx=A[0]+ox*c-oy*n;xf.cy=A[1]+ox*n+oy*c}
    drawXf()},
    up(){act=null;snapMark=null;if(moved&&xf&&!xf.mesh)settle();refreshCtx();inval()},cancel(){act=null;snapMark=null;cancelXf()}};
  return true;
}
function xfBoundsOf(s){const r=R0(),M=xfM(s);for(const p of s.mesh||[[0,0],[s.w,0],[s.w,s.h],[0,s.h]].map(q=>app(M,...q)))rAdd(r,p[0],p[1]);return r}
let lastTap=null;
function selectDown(p,e){
  const dbl=lastTap&&now()-lastTap.t<380&&Math.hypot(p.sx-lastTap.x,p.sy-lastTap.y)<8;lastTap={t:now(),x:p.sx,y:p.sy};
  if(dbl&&xf&&xf.kind==='objects'&&xf.objs.length===1){const s=xf.objs[0];if(editable(s)){const l=xf.l;xf.touched=false;return editText(s,l)}if(!nodeEd)return startNodes()}
  if(xf&&!e.shiftKey&&grab(p))return;
  const free=S.selMode==='lasso'||S.tool==='lasso',tol=(p.touch?14:7)/V.z;
  if(!free){/* clicking any visible shape picks it, whichever layer it is on */
    const ls=LS();let l=null,s=null;for(const i of[P().act,...ls.map((_,i)=>ls.length-1-i)]){const q=ls[i];if(q.type==='vector'&&q.vis&&!q.lock&&(s=pickIn(q,p.x,p.y,tol))){l=q;break}}
    if(s){let o=[s];if(e.shiftKey&&xf&&xf.l===l&&xf.kind==='objects'){const c=xf.objs;o=c.includes(s)?c.filter(q=>q!==s):[...c,s]}else dropSel();const i=ls.indexOf(l);if(i!==P().act){P().act=i;refreshLayers()}selectObjs(l,o);if(o.length)grab(p,true);return}
  }
  dropSel();const l=L();if(!can(l))return;const a=[p.x,p.y];let pts=[a];
  act={lasso:()=>pts,move(q){if(free)pts.push([q.x,q.y]);else pts=[a,[q.x,a[1]],[q.x,q.y],[a[0],q.y]];inval()},cancel(){act=null;inval()},up(){
    act=null;inval();if(pts.length<3||!long(pts,8/V.z))return;
    if(l.type==='vector'){const r=pts.reduce((b,q)=>rAdd(b,q[0],q[1]),R0()),o=l.shapes.filter(s=>{const b=bbox(s);if(!rHit(b,r))return false;const f=flatten(s)[0].pts,n=Math.max(1,f.length/24|0),q=f.filter((_,i)=>i%n===0);return q.filter(v=>inPoly(pts,v[0],v[1])).length>=q.length*.6});if(!o.length)toast('No shapes inside that area on "'+l.name+'"');selectObjs(l,o)}
    else selectPixels(l,pts)}};
}
function selectAll(){setTool('select');const l=L();if(!can(l))return;if(l.type==='vector')selectObjs(l,l.shapes.slice());else selectPixels(l,[[0,0],[doc.w,0],[doc.w,doc.h],[0,doc.h]])}

/* ---------- overlay ---------- */
function drawOverlay(c){
  const s=(x,y)=>toScr(x,y);c.lineWidth=1.25;
  if(act&&act.lasso){const p=act.lasso();c.beginPath();p.forEach((q,i)=>i?c.lineTo(...s(...q)):c.moveTo(...s(...q)));if(p.length>2)c.closePath();c.fillStyle='rgba(0,0,0,.05)';c.fill();c.strokeStyle='#fff';c.stroke();c.setLineDash([5,4]);c.strokeStyle='#111';c.stroke();c.setLineDash([])}
  if(act&&act.a&&act.b){c.strokeStyle='#111';c.setLineDash([6,5]);c.beginPath();c.moveTo(...s(...act.a));c.lineTo(...s(...act.b));c.stroke();c.setLineDash([])}
  if(xf){
    const hs=xfHandles();c.strokeStyle='#111';
    if(nodeEd){for(const h of hs)knob(c,...s(h.x,h.y),5.5)}
    else if(xf.mesh){c.strokeStyle='rgba(20,20,20,.55)';c.beginPath();for(let k=0;k<4;k++)for(let i=0;i<=20;i++){const a=s(...meshAt(xf.mesh,i/20,k/3));i?c.lineTo(...a):c.moveTo(...a)}for(let k=0;k<4;k++)for(let i=0;i<=20;i++){const a=s(...meshAt(xf.mesh,k/3,i/20));i?c.lineTo(...a):c.moveTo(...a)}c.stroke();for(const h of hs)knob(c,...s(h.x,h.y),[0,3,12,15].includes(h.i)?6.5:4.5,[0,3,12,15].includes(h.i))}
    else{const r=hs.find(h=>h.k==='rot'),t=hs.find(h=>h.k==='size'&&h.hx===0&&h.hy===-1);c.setLineDash([5,4]);polyPath(c,hs.slice(0,4).map(h=>s(h.x,h.y)));c.stroke();c.setLineDash([]);c.beginPath();c.moveTo(...s(t.x,t.y));c.lineTo(...s(r.x,r.y));c.stroke();for(const h of hs)knob(c,...s(h.x,h.y),h.k==='size'?4.5:6,h.k==='size')}
  }
  if(snapMark){c.strokeStyle='#111';c.setLineDash([3,3]);c.beginPath();if(snapMark.vx!=null){const[x]=s(snapMark.vx,0);c.moveTo(x,0);c.lineTo(x,SH)}if(snapMark.hy!=null){const[,y]=s(0,snapMark.hy);c.moveTo(0,y);c.lineTo(SW,y)}c.stroke();c.setLineDash([]);if(snapMark.x!=null){const[x,y]=s(snapMark.x,snapMark.y);c.beginPath();c.moveTo(x-6,y-6);c.lineTo(x+6,y+6);c.moveTo(x+6,y-6);c.lineTo(x-6,y+6);c.stroke()}}
  if(hov&&!hov.touch&&(S.tool==='pen'||S.tool==='eraser')&&!space&&!guideHot){const r=Math.max(1.5,size()/2*V.z);c.beginPath();c.arc(hov.sx,hov.sy,r,0,TAU);c.lineWidth=2.5;c.strokeStyle='rgba(255,255,255,.75)';c.stroke();c.lineWidth=1;c.strokeStyle='rgba(0,0,0,.75)';c.stroke()}
}

/* ---------- pointer input ---------- */
const ptr=new Map();let space=false,pinch=null,penT=-1e9,guideHot=null;
const at=e=>{const r=cv.getBoundingClientRect(),sx=e.clientX-r.left,sy=e.clientY-r.top,[x,y]=toPage(sx,sy),pen=e.pointerType==='pen';return{x,y,sx,sy,pr:pen?e.pressure:1,mouse:!pen,touch:e.pointerType==='touch'}};
function panDown(p){const v={...V};act={pan:true,move(q){V.x=v.x+q.sx-p.sx;V.y=v.y+q.sy-p.sy;fitted=false;viewChanged()},up(){act=null;cursor()},cancel(){act=null}};cv.style.cursor='grabbing'}
function cursor(e){
  let c='crosshair';if(space)c='grab';else if(guideHot)c='move';
  else if(S.tool==='select'||S.tool==='lasso'){c=S.tool==='lasso'?'crosshair':'default';if(hov&&xf){const h=xfHandles().find(q=>Math.hypot(q.x-hov.x,q.y-hov.y)*V.z<11);c=h?(h.k==='rot'?'grab':h.k==='size'?(h.hx*h.hy?(h.hx*h.hy>0?'nwse-resize':'nesw-resize'):h.hx?'ew-resize':'ns-resize'):'pointer'):inXf(hov.x,hov.y)?'move':c}else if(hov&&S.tool==='select'&&LS().some(l=>l.type==='vector'&&l.vis&&!l.lock&&pickIn(l,hov.x,hov.y,7/V.z)))c='move'}
  else if(S.tool==='text')c='text';else if(S.tool==='pen'||S.tool==='eraser')c=size()*V.z>10?'none':'crosshair';else if(S.tool==='pick')c='copy';
  cv.style.cursor=c;
}
cv.addEventListener('pointerdown',e=>{
  if(e.button===2)return;e.preventDefault();if(document.activeElement&&document.activeElement!==document.body&&document.activeElement!==txt)document.activeElement.blur();
  if(playing())stopPlay();closeMenus();const p=at(e);try{cv.setPointerCapture(e.pointerId)}catch(_){}ptr.set(e.pointerId,p);if(e.pointerType==='pen')penT=now();
  if(e.pointerType==='touch'&&ptr.size===2){if(act){act.cancel();act=null}const[a,b]=[...ptr.values()];pinch={d:Math.hypot(a.sx-b.sx,a.sy-b.sy)||1,mx:(a.sx+b.sx)/2,my:(a.sy+b.sy)/2,v:{...V}};return}
  if(ptr.size>1||act)return;hov=p;
  if(textAt){finishText();return}
  if(e.button===1||space||e.pointerType==='touch'&&now()-penT<8000)return panDown(p);
  if(R3.grab&&R3.grab(p))return;
  if(guideEdit()){const h=gHandles().find(h=>Math.hypot(h.x-p.x,h.y-p.y)*V.z<(p.touch?24:13));if(h){act={move(q,e){h.set(q.x,q.y,e);inval()},up(){act=null;refreshCtx();saveSoon()},cancel(){act=null}};return}}
  if(e.altKey&&['pen','bucket','line','arrow'].includes(S.tool))return eyedrop(p);
  const t=S.tool;
  if(t==='select'||t==='lasso')selectDown(p,e);else if(t==='pen')strokeDown(p,false);else if(t==='eraser')strokeDown(p,true);else if(t==='bucket')bucket(p);else if(t==='pick'){eyedrop(p);setTool(S.prev)}
  else if(t==='comic')comicDown(p);
  else if(t==='text'){const l=L().type==='vector'?L():needLayer('vector','Text stays editable on a line art layer.');if(!can(l))return;const s=pickIn(l,p.x,p.y,4/V.z);if(editable(s))editText(s,l);else openText({x:p.x,y:p.y-S.textSize*.6,size:S.textSize,font:S.font,s:S.color,l})}
  else shapeDown(p,L(),basic(t));
});
cv.addEventListener('pointermove',e=>{
  const p=at(e);if(ptr.has(e.pointerId))ptr.set(e.pointerId,p);hov=p;
  if(pinch){if(ptr.size<2)return;const[a,b]=[...ptr.values()],d=Math.hypot(a.sx-b.sx,a.sy-b.sy),mx=(a.sx+b.sx)/2,my=(a.sy+b.sy)/2,z=clamp(pinch.v.z*d/pinch.d,.05,32),px=(pinch.mx-pinch.v.x)/pinch.v.z,py=(pinch.my-pinch.v.y)/pinch.v.z;V.z=z;V.x=mx-px*z;V.y=my-py*z;fitted=false;viewChanged();return}
  if(act){if(act.move)act.move(p,e);return}
  guideHot=guideEdit()?gHandles().find(h=>Math.hypot(h.x-p.x,h.y-p.y)*V.z<13):null;cursor(e);if(S.tool==='pen'||S.tool==='eraser')inval();
});
const lift2=e=>{ptr.delete(e.pointerId);if(pinch){if(!ptr.size)pinch=null;return}if(act){const a=act;if(e.type==='pointercancel')a.cancel();else a.up(at(e),e);if(act===a)act=null}cursor()};
cv.addEventListener('pointerup',lift2);cv.addEventListener('pointercancel',lift2);
cv.addEventListener('pointerleave',()=>{hov=null;inval()});cv.addEventListener('contextmenu',e=>e.preventDefault());
stage.addEventListener('wheel',e=>{
  if(e.target!==cv)return;e.preventDefault();const p=at(e),wheel=e.deltaMode||Math.abs(e.deltaY)>=90&&!e.deltaX;
  if(e.ctrlKey||e.metaKey||wheel&&!e.shiftKey)zoomTo(V.z*Math.exp(-clamp(e.deltaMode?e.deltaY*30:e.deltaY,-240,240)*(wheel?.0016:.01)),p.sx,p.sy);else{V.x-=e.shiftKey&&!e.deltaX?e.deltaY:e.deltaX;V.y-=e.shiftKey?0:e.deltaY;fitted=false;viewChanged()}
},{passive:false});
