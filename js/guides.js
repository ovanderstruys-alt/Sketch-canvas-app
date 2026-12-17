/* guides.js: drawing assistants, symmetry, snapping and shape recognition. */
'use strict';
const GTYPES=[['none','None'],['p1','1-point perspective'],['p2','2-point perspective'],['p3','3-point perspective'],['vp','Vanishing point'],['parallel','Parallel lines'],['ellipse','Ellipse'],['fish','Fisheye']];
const guideEdit=()=>S.right&&S.rview==='guides';
const gVPs=g=>g.type==='p1'||g.type==='vp'?[g.one]:g.type==='p2'?g.vp.slice(0,2):g.type==='p3'?g.vp:[];

/* ---------- symmetry: one matrix per copy ---------- */
function symT(){
  const g=doc.guides,{x,y}=g.sc,mx=[-1,0,0,1,2*x,0],my=[1,0,0,-1,0,2*y],rot=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,s,-s,c,x-c*x+s*y,y-s*x-c*y]};
  if(g.sym==='v')return[ID,mx];if(g.sym==='h')return[ID,my];if(g.sym==='quad')return[ID,mx,my,mul(mx,my)];
  if(g.sym==='radial'||g.sym==='kaleido'){const o=[];for(let i=0;i<g.symN;i++){const r=rot(i/g.symN*TAU);o.push(r);if(g.sym==='kaleido')o.push(mul(r,mx))}return o}
  return[ID];
}

/* ---------- strokes that follow a guide ---------- */
function circle3(a,b,c){const d=2*(a[0]*(b[1]-c[1])+b[0]*(c[1]-a[1])+c[0]*(a[1]-b[1]));if(Math.abs(d)<1e-3)return null;const q=p=>p[0]*p[0]+p[1]*p[1],x=(q(a)*(b[1]-c[1])+q(b)*(c[1]-a[1])+q(c)*(a[1]-b[1]))/d,y=(q(a)*(c[0]-b[0])+q(b)*(a[0]-c[0])+q(c)*(b[0]-a[0]))/d;return{x,y,r:Math.hypot(a[0]-x,a[1]-y)}}
function guideStart(sx,sy){
  const g=doc.guides;if(!g.on||!g.snap||g.type==='none')return null;const C=[];
  const ln=(dx,dy)=>{const l=Math.hypot(dx,dy);if(l<1e-6)return;dx/=l;dy/=l;C.push({t:[dx,dy],f:(x,y)=>{const k=(x-sx)*dx+(y-sy)*dy;return[sx+dx*k,sy+dy*k]}})};
  const arc=c=>{const vx=sx-c.x,vy=sy-c.y,l=Math.hypot(vx,vy)||1;C.push({t:[-vy/l,vx/l],f:(x,y)=>{const d=Math.hypot(x-c.x,y-c.y)||1;return[c.x+(x-c.x)/d*c.r,c.y+(y-c.y)/d*c.r]}})};
  for(const v of gVPs(g))ln(v.x-sx,v.y-sy);
  if(g.type==='p1'){ln(1,0);ln(0,1)}if(g.type==='p2')ln(0,1);
  if(g.type==='parallel'){const a=g.ang*Math.PI/180;ln(Math.cos(a),Math.sin(a));if(g.cross)ln(-Math.sin(a),Math.cos(a))}
  if(g.type==='ellipse'){
    const e=g.ell,co=Math.cos(e.rot),si=Math.sin(e.rot),to=(x,y)=>[((x-e.x)*co+(y-e.y)*si)/e.rx,(-(x-e.x)*si+(y-e.y)*co)/e.ry],bk=(u,v)=>[e.x+(u*e.rx)*co-(v*e.ry)*si,e.y+(u*e.rx)*si+(v*e.ry)*co];
    let k=Math.hypot(...to(sx,sy));if(Math.abs(k-1)<.18)k=1;const f=(x,y)=>{const[u,v]=to(x,y),d=Math.hypot(u,v)||1;return bk(u/d*k,v/d*k)};return{f};
  }
  if(g.type==='fish'){
    const c=g.fish,r=c.r;ln(sx-c.x,sy-c.y);
    for(const[a,b]of[[[c.x-r,c.y],[c.x+r,c.y]],[[c.x,c.y-r],[c.x,c.y+r]]]){const q=circle3(a,b,[sx,sy]);q&&q.r<1e5?arc(q):ln(b[0]-a[0],b[1]-a[1])}
  }
  return{C,sx,sy,f:null};
}
function guidePt(q,x,y){
  if(!q)return[x,y];if(q.f)return q.f(x,y);
  const dx=x-q.sx,dy=y-q.sy,d=Math.hypot(dx,dy);if(d<7/V.z)return[q.sx,q.sy];
  let b=null,m=-1;for(const c of q.C){const k=Math.abs(c.t[0]*dx+c.t[1]*dy)/d;if(k>m){m=k;b=c}}q.f=b.f;return q.f(x,y);
}

/* ---------- handles and drawing ---------- */
function gHandles(){
  const g=doc.guides,o=[],pt=(p,n)=>o.push({n,x:p.x,y:p.y,set:(x,y)=>{p.x=x;p.y=y}});
  if(g.on){
    if(g.type==='p2'||g.type==='p3'){g.vp.slice(0,2).forEach((v,i)=>o.push({n:'vanishing point',x:v.x,y:v.y,set:(x,y,e)=>{v.x=x;v.y=y;if(!e.shiftKey)g.vp[1-i].y=y}}));if(g.type==='p3')pt(g.vp[2],'third point')}
    else gVPs(g).forEach(v=>pt(v,'vanishing point'));
    if(g.type==='ellipse'){const e=g.ell,c=Math.cos(e.rot),s=Math.sin(e.rot);pt(e,'centre');o.push({n:'width and angle',x:e.x+c*e.rx,y:e.y+s*e.rx,set:(x,y)=>{e.rx=Math.max(8,Math.hypot(x-e.x,y-e.y));e.rot=Math.atan2(y-e.y,x-e.x)}});o.push({n:'height',x:e.x-s*e.ry,y:e.y+c*e.ry,set:(x,y)=>{e.ry=Math.max(8,Math.abs(-(x-e.x)*s+(y-e.y)*c))}})}
    if(g.type==='fish'){const f=g.fish;pt(f,'centre');o.push({n:'radius',x:f.x+f.r,y:f.y,set:(x,y)=>{f.r=Math.max(20,Math.hypot(x-f.x,y-f.y))}})}
    if(g.type==='parallel'){const a=g.ang*Math.PI/180,r=110/V.z,cx=doc.w/2,cy=doc.h/2;o.push({n:'angle',x:cx+Math.cos(a)*r,y:cy+Math.sin(a)*r,set:(x,y,e)=>{let d=Math.atan2(y-cy,x-cx)*180/Math.PI;if(e.shiftKey)d=Math.round(d/15)*15;g.ang=Math.round(d)}})}
  }
  if(g.sym!=='none')pt(g.sc,'symmetry centre');
  return o;
}
function drawGuides(c){
  const g=doc.guides,s=(x,y)=>toScr(x,y),line=(a,b)=>{c.moveTo(...s(...a));c.lineTo(...s(...b))},W=doc.w,H=doc.h,far=(W+H)*2;
  c.save();c.beginPath();const[x0,y0]=s(0,0),[x1,y1]=s(W,H);if(!g.wrap)c.rect(x0,y0,x1-x0,y1-y0);else c.rect(0,0,SW,SH);c.clip();c.lineWidth=1;
  if(g.on&&g.type!=='none'){
    c.strokeStyle='rgba(20,20,20,.17)';c.beginPath();
    for(const v of gVPs(g))for(let i=0;i<36;i++){const a=i/36*TAU;line([v.x+Math.cos(a)*18/V.z,v.y+Math.sin(a)*18/V.z],[v.x+Math.cos(a)*far,v.y+Math.sin(a)*far])}
    if(g.type==='parallel'){const a=g.ang*Math.PI/180;for(const q of g.cross?[a,a+Math.PI/2]:[a]){const dx=Math.cos(q),dy=Math.sin(q),n=Math.ceil(Math.hypot(W,H)/96);for(let i=-n;i<=n;i++)line([W/2-dy*i*48-dx*far,H/2+dx*i*48-dy*far],[W/2-dy*i*48+dx*far,H/2+dx*i*48+dy*far])}}
    c.stroke();c.beginPath();c.strokeStyle='rgba(20,20,20,.42)';
    if(g.type==='p1')line([-far,g.one.y],[far,g.one.y]);
    if(g.type==='p2'||g.type==='p3'){const[a,b]=g.vp,dx=b.x-a.x,dy=b.y-a.y;line([a.x-dx*4,a.y-dy*4],[b.x+dx*4,b.y+dy*4])}
    c.stroke();
    if(g.type==='ellipse'){const e=g.ell,[a,b]=s(e.x,e.y);for(const k of[.5,1,1.5,2]){c.strokeStyle=k===1?'rgba(20,20,20,.5)':'rgba(20,20,20,.16)';c.beginPath();c.ellipse(a,b,e.rx*k*V.z,e.ry*k*V.z,e.rot,0,TAU);c.stroke()}}
    if(g.type==='fish'){
      const f=g.fish,[a,b]=s(f.x,f.y),R=f.r*V.z;c.strokeStyle='rgba(20,20,20,.5)';c.beginPath();c.arc(a,b,R,0,TAU);c.stroke();c.save();c.beginPath();c.arc(a,b,R,0,TAU);c.clip();c.strokeStyle='rgba(20,20,20,.2)';c.beginPath();
      for(let i=0;i<24;i++){const q=i/24*TAU;c.moveTo(a,b);c.lineTo(a+Math.cos(q)*R,b+Math.sin(q)*R)}c.stroke();
      for(let i=-5;i<=5;i++){const k=i/6*R;for(const v of[0,1]){c.beginPath();const q=k?circle3(v?[a,b-R]:[a-R,b],v?[a,b+R]:[a+R,b],v?[a+k,b]:[a,b+k]):null;if(q&&q.r<1e5)c.arc(q.x,q.y,q.r,0,TAU);else if(v){c.moveTo(a,b-R);c.lineTo(a,b+R)}else{c.moveTo(a-R,b);c.lineTo(a+R,b)}c.stroke()}}
      c.restore();
    }
  }
  if(g.sym!=='none'){
    const{x,y}=g.sc;c.strokeStyle='rgba(20,20,20,.5)';c.setLineDash([7,6]);c.beginPath();
    if(g.sym==='v'||g.sym==='quad')line([x,-far],[x,far]);if(g.sym==='h'||g.sym==='quad')line([-far,y],[far,y]);
    if(g.sym==='radial'||g.sym==='kaleido')for(let i=0;i<g.symN;i++){const a=i/g.symN*TAU-Math.PI/2;line([x,y],[x+Math.cos(a)*far,y+Math.sin(a)*far])}
    c.stroke();c.setLineDash([]);
  }
  c.restore();
  if(guideEdit())for(const h of gHandles())knob(c,...s(h.x,h.y),7);
}
function knob(c,x,y,r,sq){c.beginPath();if(sq)c.rect(x-r,y-r,r*2,r*2);else c.arc(x,y,r,0,TAU);c.fillStyle='#fff';c.fill();c.lineWidth=1.75;c.strokeStyle='#111';c.stroke()}

/* ---------- snapping for shapes and moves ---------- */
let snapMark=null;
function snapPt(x,y,skip){
  snapMark=null;const t=10/V.z;let best=t,o=[x,y],on=false;
  if(S.snapObj){
    const tryP=(a,b)=>{const d=Math.hypot(a-x,b-y);if(d<best){best=d;o=[a,b];on=true}};
    for(const l of LS())if(l.type==='vector'&&l.vis)for(const s of l.shapes){if(skip&&skip.has(s)||s.t==='stroke'||s.t==='text'||s.t==='fx')continue;
      for(const q of flatten(s).slice(0,1)){const n=q.pts.length;if(n<=12)q.pts.forEach((p,i)=>{tryP(p[0],p[1]);const m=q.pts[(i+1)%n];if(q.closed||i<n-1)tryP((p[0]+m[0])/2,(p[1]+m[1])/2)});else if(s.t==='ellipse')for(const i of[0,18,36,54])tryP(...q.pts[i]);
        if(q.closed){const b=q.pts.reduce((r,p)=>rAdd(r,p[0],p[1]),R0());tryP((b.x0+b.x1)/2,(b.y0+b.y1)/2)}}}
    tryP(doc.w/2,doc.h/2);
  }
  if(!on&&S.snapGrid){o=[Math.round((x-12)/24)*24+12,Math.round((y-12)/24)*24+12];return o}
  if(on)snapMark={x:o[0],y:o[1]};return o;
}
/* Line up a moving box with other shapes and the page */
function snapBox(b,skip){
  const t=8/V.z,xs=[0,doc.w/2,doc.w],ys=[0,doc.h/2,doc.h];snapMark=null;
  if(S.snapObj)for(const l of LS())if(l.type==='vector'&&l.vis)for(const s of l.shapes){if(skip&&skip.has(s))continue;const r=bbox(s);xs.push(r.x0,(r.x0+r.x1)/2,r.x1);ys.push(r.y0,(r.y0+r.y1)/2,r.y1)}
  const one=(vals,cands)=>{let bst=t,d=0,at=null;for(const v of vals)for(const c of cands)if(Math.abs(c-v)<bst){bst=Math.abs(c-v);d=c-v;at=c}return[d,at]};
  if(S.snapGrid){return[Math.round((b.x0-12)/24)*24+12-b.x0,Math.round((b.y0-12)/24)*24+12-b.y0]}
  if(!S.snapObj)return[0,0];
  const[dx,ax]=one([b.x0,(b.x0+b.x1)/2,b.x1],xs),[dy,ay]=one([b.y0,(b.y0+b.y1)/2,b.y1],ys);if(ax!=null||ay!=null)snapMark={vx:ax,hy:ay};return[dx,dy];
}

/* ---------- rough stroke → clean shape ---------- */
function recognise(raw){
  const pts=raw.map(p=>[p[0],p[1]]);let len=0;for(let i=1;i<pts.length;i++)len+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
  const b=pts.reduce((r,p)=>rAdd(r,p[0],p[1]),R0()),diag=Math.hypot(b.x1-b.x0,b.y1-b.y0),A=pts[0],Z=pts[pts.length-1],gap=Math.hypot(A[0]-Z[0],A[1]-Z[1]);if(diag<12/V.z||pts.length<4)return null;
  const mk2=(kind,c,closed)=>({kind,corners:c,closed});
  if(gap>len*.22&&gap>diag*.3){
    const dev=Math.max(...pts.map(p=>segD(p[0],p[1],A[0],A[1],Z[0],Z[1])[0]));
    if(dev<gap*.09){let a=Math.atan2(Z[1]-A[1],Z[0]-A[0]);const q=Math.round(a/(Math.PI/4))*Math.PI/4;if(Math.abs(a-q)<.06)a=q;return mk2('line',[A,[A[0]+Math.cos(a)*gap,A[1]+Math.sin(a)*gap]])}
    const co=rdp(pts,diag*.07);/* an arc bends evenly, a corner does not */
    const M=pts[pts.length>>1],cp=[2*M[0]-(A[0]+Z[0])/2,2*M[1]-(A[1]+Z[1])/2],arc=Array.from({length:33},(_,i)=>{const t=i/32,u=1-t;return[u*u*A[0]+2*u*t*cp[0]+t*t*Z[0],u*u*A[1]+2*u*t*cp[1]+t*t*Z[1]]});
    const err=Math.max(...pts.map(p=>Math.min(...arc.map(q=>Math.hypot(p[0]-q[0],p[1]-q[1])))));if(err<diag*.08)return mk2('arc',arc);
    return co.length<=7?mk2('polyline',co.map(i=>pts[i])):null;
  }
  if(gap>len*.25)return null;
  const step=Math.max(1,Math.ceil(pts.length/56)),s=pts.filter((_,i)=>i%step===0),area=p=>Math.abs(p.reduce((a,q,i)=>{const n=p[(i+1)%p.length];return a+q[0]*n[1]-n[0]*q[1]},0))/2,ar=area(pts);
  let obb=null;for(let d=0;d<90;d+=2){const a=d*Math.PI/180,c=Math.cos(a),q=Math.sin(a),r=R0();for(const p of s)rAdd(r,p[0]*c+p[1]*q,-p[0]*q+p[1]*c);const m=(r.x1-r.x0)*(r.y1-r.y0);if(!obb||m<obb.m*.985)obb={m,a,r}}
  const w=obb.r.x1-obb.r.x0,h=obb.r.y1-obb.r.y0,fill=ar/obb.m,cu=(obb.r.x0+obb.r.x1)/2,cv2=(obb.r.y0+obb.r.y1)/2;
  let tri=null,ta=0;for(let i=0;i<s.length;i++)for(let j=i+1;j<s.length;j++)for(let k=j+1;k<s.length;k++){const t=area([s[i],s[j],s[k]]);if(t>ta){ta=t;tri=[s[i],s[j],s[k]]}}
  if(ta/ar>.83&&fill<.72)return mk2('triangle',tri,true);
  let ang=obb.a;if(ang<.2)ang=0;if(ang>Math.PI/2-.2)ang=Math.PI/2;
  const back=(x,y)=>[x*Math.cos(ang)-y*Math.sin(ang),x*Math.sin(ang)+y*Math.cos(ang)],ctr=[cu*Math.cos(obb.a)-cv2*Math.sin(obb.a),cu*Math.sin(obb.a)+cv2*Math.cos(obb.a)],pt=(x,y)=>{const q=back(x,y);return[ctr[0]+q[0],ctr[1]+q[1]]};
  let W=w,H=h;if(Math.min(w,h)/Math.max(w,h)>.86)W=H=(w+h)/2;
  if(fill>.865)return mk2(W===H?'square':'rectangle',[pt(-W/2,-H/2),pt(W/2,-H/2),pt(W/2,H/2),pt(-W/2,H/2)],true);
  return mk2(W===H?'circle':'ellipse',Array.from({length:73},(_,i)=>pt(Math.cos(i/72*TAU)*W/2,Math.sin(i/72*TAU)*H/2)),false);
}
/* Corner list → stroke points that keep their corners sharp */
function cleanPts(r){
  const c=r.closed?[...r.corners,r.corners[0]]:r.corners;if(r.kind==='arc'||r.kind==='circle'||r.kind==='ellipse')return c.map(p=>[...p,1]);
  const o=[];c.forEach((p,i)=>{o.push([...p,1],[...p,1],[...p,1]);const n=c[i+1];if(n){const k=Math.min(24,Math.max(2,Math.hypot(n[0]-p[0],n[1]-p[1])/14|0));for(let j=1;j<k;j++)o.push([lerp(p[0],n[0],j/k),lerp(p[1],n[1],j/k),1])}});return o;
}
