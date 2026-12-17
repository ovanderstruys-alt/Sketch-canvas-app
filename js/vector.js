/* vector.js: shapes that stay editable. A shape is never changed in place: edits make a new one. */
'use strict';
const FONTS=[['Inter','Plain'],['Patrick Hand','Handwritten'],['Bangers','Comic'],['Lora','Serif']];
const font=(s,f='Inter')=>`${f==='Bangers'||f==='Patrick Hand'?400:500} ${s}px "${f}", system-ui, sans-serif`;
const ID=[1,0,0,1,0,0];
const mul=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
const app=(m,x,y)=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];
const inv=m=>{const d=m[0]*m[3]-m[1]*m[2]||1e-9;return[m[3]/d,-m[1]/d,-m[2]/d,m[0]/d,(m[2]*m[5]-m[3]*m[4])/d,(m[1]*m[4]-m[0]*m[5])/d]};
const mScale=m=>Math.sqrt(Math.abs(m[0]*m[3]-m[1]*m[2]));
const box=s=>({x:Math.min(s.x1,s.x2),y:Math.min(s.y1,s.y2),w:Math.abs(s.x2-s.x1),h:Math.abs(s.y2-s.y1)});
const mctx=cx2(mk(4,4));
function textBox(s){mctx.font=font(s.size,s.font);const ls=s.text.split('\n');return{w:Math.max(8,...ls.map(t=>mctx.measureText(t).width)),h:ls.length*s.size*1.2,ls}}
function wrapText(t,w){const out=[];for(const para of t.split('\n')){let l='';for(const word of para.split(' ')){const n=l?l+' '+word:word;if(l&&mctx.measureText(n).width>w){out.push(l);l=word}else l=n}out.push(l)}return out}

/* Outline in the shape's own space as polylines */
function local(s){
  if(s.t==='stroke'||s.t==='poly')return[{pts:s.pts,closed:!!s.closed}];
  if(s.t==='line')return[{pts:[[s.x1,s.y1],[s.x2,s.y2]]}];
  if(s.t==='arrow'){const a=Math.atan2(s.y2-s.y1,s.x2-s.x1),L=10+s.w*2.5,p=k=>[s.x2-L*Math.cos(a+k),s.y2-L*Math.sin(a+k)];return[{pts:[[s.x1,s.y1],[s.x2,s.y2]]},{pts:[p(-.45),[s.x2,s.y2],p(.45)]}]}
  if(s.t==='tri')return[{pts:[[(s.x1+s.x2)/2,s.y1],[s.x2,s.y2],[s.x1,s.y2]],closed:true}];
  const b=s.t==='text'?{x:s.x,y:s.y,...textBox(s)}:box(s);
  if(s.t==='ellipse')return[{pts:Array.from({length:72},(_,i)=>[b.x+b.w/2+Math.cos(i/72*TAU)*b.w/2,b.y+b.h/2+Math.sin(i/72*TAU)*b.h/2]),closed:true}];
  return[{pts:[[b.x,b.y],[b.x+b.w,b.y],[b.x+b.w,b.y+b.h],[b.x,b.y+b.h]],closed:true}];
}
const fCache=new WeakMap(),bCache=new WeakMap();
function flatten(s){let f=fCache.get(s);if(!f){f=local(s);if(s.m)f=f.map(q=>({closed:q.closed,pts:q.pts.map(p=>app(s.m,p[0],p[1]))}));fCache.set(s,f)}return f}
function bbox(s){
  let r=bCache.get(s);if(r)return r;r=R0();for(const q of flatten(s))for(const p of q.pts)rAdd(r,p[0],p[1]);
  if(s.t==='bubble'&&s.tail){const t=s.m?app(s.m,...s.tail):s.tail;rAdd(r,t[0],t[1])}
  const bub=s.t==='bubble'?Math.max(r.x1-r.x0,r.y1-r.y0)*.12+6:0;
  const p=s.t==='stroke'?s.w*(.75+s.b.scatter)+2:(s.w||0)*(s.t==='tri'?1.2:.75)+2+(s.t==='text'?s.size*.2:0)+bub;
  r={x0:r.x0-p,y0:r.y0-p,x1:r.x1+p,y1:r.y1+p};bCache.set(s,r);return r;
}
/* ---------- painting ---------- */
let vBuf=null;
function paintStroke(c,s){
  if(!vBuf||vBuf.width!==doc.w||vBuf.height!==doc.h)vBuf=mk(doc.w,doc.h);
  const st=new Stroke({b:s.b,color:s.s,size:s.w,seed:s.seed,buf:vBuf,wrap:!!s.wr}).run(s.pts);
  layBuf(c,vBuf,rClip(st.total),{op:s.op,grain:s.b.grain,grainType:s.b.grainType});st.reset();
}
function bubblePath(s){
  const p=new Path2D,b=box(s),cx=b.x+b.w/2,cy=b.y+b.h/2,rx=b.w/2||1,ry=b.h/2||1,t=s.tail;
  if(s.style==='caption'){p.rect(b.x,b.y,b.w,b.h);return p}
  const ta=t?Math.atan2((t[1]-cy)/ry,(t[0]-cx)/rx):0,out=t&&Math.hypot((t[0]-cx)/rx,(t[1]-cy)/ry)>1.05;
  if(s.style==='shout'){
    const n=26,R=rng(s.seed||3);
    for(let i=0;i<n*2;i++){const a=i/(n*2)*TAU,k=i%2?.82:1+R()*.16;let x=cx+Math.cos(a)*rx*k,y=cy+Math.sin(a)*ry*k;if(out&&!(i%2)&&Math.abs(Math.atan2(Math.sin(a-ta),Math.cos(a-ta)))<=TAU/n/2){x=t[0];y=t[1]}i?p.lineTo(x,y):p.moveTo(x,y)}
    p.closePath();return p;
  }
  if(s.style==='thought'){
    const n=Math.max(9,Math.round((rx+ry)/22));
    for(let i=0;i<n;i++){const a=i/n*TAU,a2=(i+1)/n*TAU,am=(a+a2)/2;if(!i)p.moveTo(cx+rx*.9,cy);p.quadraticCurveTo(cx+Math.cos(am)*rx*1.22,cy+Math.sin(am)*ry*1.22,cx+Math.cos(a2)*rx*.9,cy+Math.sin(a2)*ry*.9)}
    p.closePath();
    if(out)for(let i=1;i<4;i++){const k=i/3.4,x=lerp(cx+Math.cos(ta)*rx,t[0],k),y=lerp(cy+Math.sin(ta)*ry,t[1],k),q=Math.min(rx,ry)*(.2-.045*i);p.moveTo(x+q,y);p.ellipse(x,y,q,q*.8,0,0,TAU)}
    return p;
  }
  if(out){
    const w=.2,ex=cx+Math.cos(ta)*rx,ey=cy+Math.sin(ta)*ry;p.ellipse(cx,cy,rx,ry,0,ta+w,ta-w+TAU);
    p.quadraticCurveTo(lerp(ex,t[0],.4),lerp(ey,t[1],.4),t[0],t[1]);p.quadraticCurveTo(lerp(ex,t[0],.4),lerp(ey,t[1],.4),cx+Math.cos(ta+w)*rx,cy+Math.sin(ta+w)*ry);p.closePath();
  }else p.ellipse(cx,cy,rx,ry,0,0,TAU);
  return p;
}
function drawFx(c,s){
  const b=box(s),R=rng(s.seed),cx=b.x+b.w/2,cy=b.y+b.h/2;c.save();c.beginPath();c.rect(b.x,b.y,b.w,b.h);c.clip();c.fillStyle=s.s;c.beginPath();
  if(s.kind==='speed')for(let i=0;i<s.n;i++){const y=b.y+R()*b.h,h=s.w*(.3+R()*1.1),x=b.x+(R()<.5?0:R()*b.w*.5),l=b.w*(.3+R()*.7);c.moveTo(x,y-h/2);c.lineTo(x+l,y);c.lineTo(x,y+h/2)}
  else{
    const far=Math.hypot(b.w,b.h)/2+10,burst=s.kind==='burst';
    for(let i=0;i<s.n;i++){const a=(i+R()*.8)/s.n*TAU,k=burst?.18+R()*.12:.5+R()*.32,w=(s.w*(.5+R()*1.4)+1)/far*(burst?2.2:1);c.moveTo(cx+Math.cos(a)*b.w/2*k,cy+Math.sin(a)*b.h/2*k);c.lineTo(cx+Math.cos(a-w)*far,cy+Math.sin(a-w)*far);c.lineTo(cx+Math.cos(a+w)*far,cy+Math.sin(a+w)*far)}
  }
  c.fill();c.restore();
}
function shapePath(s){
  const p=new Path2D,curvy=s.t==='bubble'||s.t==='ellipse';
  if(curvy){let q;if(s.t==='bubble')q=bubblePath(s);else{const b=box(s);q=new Path2D;q.ellipse(b.x+b.w/2,b.y+b.h/2,b.w/2,b.h/2,0,0,TAU)}if(!s.m)return q;p.addPath(q,new DOMMatrix(s.m));return p}
  for(const q of flatten(s)){q.pts.forEach((a,i)=>i?p.lineTo(a[0],a[1]):p.moveTo(a[0],a[1]));if(q.closed)p.closePath()}return p;
}
const canFill=s=>s.t==='poly'?s.closed:!['line','arrow','stroke','text','fx'].includes(s.t);
function paintOne(c,s){
  c.save();c.globalAlpha=s.op??1;c.lineWidth=s.w;c.strokeStyle=s.s;c.lineCap=c.lineJoin='round';
  if(s.t==='text'){if(s.m)c.transform(...s.m);c.font=font(s.size,s.font);c.fillStyle=s.s;c.textBaseline='top';s.text.split('\n').forEach((t,i)=>c.fillText(t,s.x,s.y+s.size*(.1+1.2*i)))}
  else if(s.t==='fx'){if(s.m)c.transform(...s.m);drawFx(c,s)}
  else{
    if(s.t==='rect')c.lineJoin='miter';const p=shapePath(s);if(s.style==='whisper')c.setLineDash([s.w*3,s.w*2.5]);
    if(s.f&&canFill(s)){c.fillStyle=s.f;c.fill(p)}if(s.w)c.stroke(p);
    if(s.text){if(s.m)c.transform(...s.m);const b=box(s);c.setLineDash([]);mctx.font=c.font=font(s.size,s.font);c.fillStyle=s.s===s.f?'#111111':s.s;c.textAlign='center';c.textBaseline='middle';const ls=wrapText(s.text,b.w*(s.style==='caption'?.9:.74));ls.forEach((t,i)=>c.fillText(t,b.x+b.w/2,b.y+b.h/2+(i-(ls.length-1)/2)*s.size*1.15))}
  }
  c.restore();
}
function paintShape(c,s){
  if(s.t==='stroke')return paintStroke(c,s);if(!s.wr)return paintOne(c,s);
  const b=bbox(s),W=doc.w,H=doc.h;for(let i=-Math.floor(b.x1/W);i<=Math.floor((W-b.x0)/W);i++)for(let j=-Math.floor(b.y1/H);j<=Math.floor((H-b.y0)/H);j++){c.save();c.translate(i*W,j*H);paintOne(c,s);c.restore()}
}
function renderVec(l,r){
  const c=cx2(full(l));r=r?rClip(r):rAll();if(!rOk(r))return;
  c.save();c.beginPath();c.rect(r.x0,r.y0,r.x1-r.x0,r.y1-r.y0);c.clip();c.clearRect(r.x0,r.y0,r.x1-r.x0,r.y1-r.y0);
  for(const s of l.shapes)if(s.wr||rHit(bbox(s),r))paintShape(c,s);c.restore();
}
/* ---------- geometry edits ---------- */
function affine(s,m){
  const k=mScale(m),n={...s,w:s.w*k};
  if(s.pts)n.pts=s.pts.map(p=>[...app(m,p[0],p[1]),...p.slice(2)]);
  else if(s.t==='line'||s.t==='arrow'){[n.x1,n.y1]=app(m,s.x1,s.y1);[n.x2,n.y2]=app(m,s.x2,s.y2)}
  else if(!s.m&&Math.abs(m[1])<1e-9&&Math.abs(m[2])<1e-9&&m[0]>0&&m[3]>0&&(s.t!=='text'||Math.abs(m[0]-m[3])<1e-6)){
    if(s.t==='text'){[n.x,n.y]=app(m,s.x,s.y);n.size=s.size*k}
    else{[n.x1,n.y1]=app(m,s.x1,s.y1);[n.x2,n.y2]=app(m,s.x2,s.y2);if(s.tail)n.tail=app(m,...s.tail);if(s.size)n.size=s.size*k}
  }else n.m=mul(m,s.m||ID);
  return n;
}
function dense(pts,closed,step){const o=[],n=pts.length;for(let i=0;i<n;i++){const a=pts[i],b=pts[i+1]||(closed?pts[0]:null);o.push(a);if(!b)break;const k=Math.floor(Math.hypot(b[0]-a[0],b[1]-a[1])/step);for(let j=1;j<=k;j++){const t=j/(k+1);o.push(a.map((v,q)=>lerp(v,b[q],t)))}}return o}
/* Bend a shape with any point function. Shapes become free outlines. */
function bend(s,fn){
  if(s.t==='stroke'||s.t==='poly')return[{...s,pts:dense(s.pts,s.closed,12).map(p=>[...fn(p[0],p[1]),...p.slice(2)])}];
  if(s.t==='text'||s.t==='bubble'||s.t==='fx'){const b=bbox(s),x=(b.x0+b.x1)/2,y=(b.y0+b.y1)/2,q=fn(x,y);return[affine(s,[1,0,0,1,q[0]-x,q[1]-y])]}
  return flatten(s).map(q=>({t:'poly',s:s.s,f:q.closed?s.f:null,w:s.w,op:s.op,closed:!!q.closed,pts:dense(q.pts,q.closed,12).map(p=>fn(p[0],p[1]))}));
}
function segD(px,py,x1,y1,x2,y2){const dx=x2-x1,dy=y2-y1,l=dx*dx+dy*dy,t=clamp(l?((px-x1)*dx+(py-y1)*dy)/l:0,0,1);return[Math.hypot(px-x1-t*dx,py-y1-t*dy),t]}
function inPoly(pts,x,y){let k=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const[a,b]=pts[i],[c,d]=pts[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)k=!k}return k}
function nearest(s,x,y){
  let best={d:1e9,k:0,u:0};
  flatten(s).forEach((q,k)=>{const n=q.pts.length,m=q.closed?n:n-1;if(n===1)best={d:Math.hypot(x-q.pts[0][0],y-q.pts[0][1]),k,u:0};for(let i=0;i<m;i++){const a=q.pts[i],b=q.pts[(i+1)%n],[d,t]=segD(x,y,a[0],a[1],b[0],b[1]);if(d<best.d)best={d,k,u:i+t}}});return best;
}
function hit(s,x,y,tol){
  const b=bbox(s);if(x<b.x0-tol||x>b.x1+tol||y<b.y0-tol||y>b.y1+tol)return false;
  if(s.t==='text'||s.t==='bubble'||s.t==='fx'||s.f)if(flatten(s).some(q=>q.closed&&inPoly(q.pts,x,y)))return true;
  return nearest(s,x,y).d<tol+s.w/2;
}
function pickIn(l,x,y,tol){for(let i=l.shapes.length-1;i>=0;i--)if(hit(l.shapes[i],x,y,tol))return l.shapes[i];return null}
function rdp(pts,e){const keep=new Set([0,pts.length-1]),st=[[0,pts.length-1]];while(st.length){const[a,b]=st.pop();let m=0,k=-1;for(let i=a+1;i<b;i++){const d=segD(pts[i][0],pts[i][1],pts[a][0],pts[a][1],pts[b][0],pts[b][1])[0];if(d>m){m=d;k=i}}if(m>e){keep.add(k);st.push([a,k],[k,b])}}return[...keep].sort((a,b)=>a-b)}
/* Points a person can drag: ends and the few that describe the curve */
function nodesOf(s){
  if(s.t==='bubble')return s.tail&&s.style!=='caption'?[{p:s.m?app(s.m,...s.tail):s.tail,tail:true}]:[];
  if(s.t==='text'||s.t==='fx')return[];
  if(s.t==='line'||s.t==='arrow')return[{p:[s.x1,s.y1],end:1},{p:[s.x2,s.y2],end:2}];
  const q=flatten(s)[0],n=q.pts.length;let idx;
  if(n<=12)idx=q.pts.map((_,i)=>i);else if(s.t==='ellipse')idx=Array.from({length:8},(_,i)=>i*9);
  else{const b=bbox(s);idx=rdp(q.pts,Math.max(2,Math.hypot(b.x1-b.x0,b.y1-b.y0)*.02));if(idx.length<4)idx=[0,n/3|0,2*n/3|0,n-1]}
  return idx.map(i=>({p:q.pts[i],i}));
}
function moveNode(s,nodes,k,x,y){
  const nd=nodes[k];if(nd.tail)return{...s,tail:s.m?app(inv(s.m),x,y):[x,y]};
  if(nd.end)return{...s,['x'+nd.end]:x,['y'+nd.end]:y};
  const q=flatten(s)[0],n=q.pts.length,dx=x-nd.p[0],dy=y-nd.p[1],cl=q.closed;
  const pi=k>0?nodes[k-1].i:cl?nodes[nodes.length-1].i-n:nd.i,ni=k<nodes.length-1?nodes[k+1].i:cl?nodes[0].i+n:nd.i;
  const wt=j=>j===nd.i?1:j>pi&&j<nd.i?.5+.5*Math.cos((nd.i-j)/(nd.i-pi)*Math.PI):j<ni&&j>nd.i?.5+.5*Math.cos((j-nd.i)/(ni-nd.i)*Math.PI):0;
  const pts=q.pts.map((p,i)=>{const w=wt(i)||cl&&(wt(i-n)||wt(i+n));return w?[p[0]+dx*w,p[1]+dy*w,...p.slice(2)]:p});
  return s.t==='stroke'||s.t==='poly'?{...s,pts}:{t:'poly',s:s.s,f:s.f,w:s.w,op:s.op,closed:!!cl,pts};
}

/* ---------- vector eraser ---------- */
function crossings(q,s0,all){/* where polyline q meets every other line, as segment index + fraction */
  const out=[],n=q.pts.length,m=q.closed?n:n-1,bb=bbox(s0);
  const test=(o,self)=>{
    const on=o.pts.length,om=o.closed?on:on-1;
    for(let i=0;i<m;i++){
      const a=q.pts[i],b=q.pts[(i+1)%n],lx=Math.min(a[0],b[0]),hx=Math.max(a[0],b[0]),ly=Math.min(a[1],b[1]),hy=Math.max(a[1],b[1]),rx=b[0]-a[0],ry=b[1]-a[1];
      for(let j=0;j<om;j++){
        if(self&&(Math.abs(i-j)<2||q.closed&&Math.abs(i-j)>m-2))continue;const c=o.pts[j],d=o.pts[(j+1)%on];
        if(Math.max(c[0],d[0])<lx||Math.min(c[0],d[0])>hx||Math.max(c[1],d[1])<ly||Math.min(c[1],d[1])>hy)continue;
        const sx=d[0]-c[0],sy=d[1]-c[1],k=rx*sy-ry*sx;if(Math.abs(k)<1e-9)continue;
        const t=((c[0]-a[0])*sy-(c[1]-a[1])*sx)/k,u=((c[0]-a[0])*ry-(c[1]-a[1])*rx)/k;if(t>=0&&t<=1&&u>=0&&u<=1)out.push(i+t);
      }
    }
  };
  for(const s of all)if(s!==s0&&rHit(bb,bbox(s)))for(const o of flatten(s))test(o,false);test(q,true);return out;
}
function slice(pts,a,b){/* part of an open polyline between two positions */
  const at=u=>{const i=Math.min(Math.floor(u),pts.length-1),t=u-i,p=pts[i],n=pts[i+1];return n&&t>0?p.map((v,k)=>lerp(v,n[k]??v,t)):p.slice()},o=[at(a)];
  for(let i=Math.floor(a)+1;i<b;i++)o.push(pts[i]);o.push(at(b));return o;
}
const asPiece=(s,pts)=>s.t==='stroke'?{...s,pts}:{t:'poly',s:s.s,f:null,w:s.w,op:s.op,closed:false,pts};
const long=(pts,k=1)=>{let d=0;for(let i=1;i<pts.length;i++)d+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);return d>k};
function cutSegment(s,x,y,all){
  if(s.t==='text'||s.t==='bubble'||s.t==='fx')return[];
  const near=nearest(s,x,y),q=flatten(s)[0],n=q.pts.length,u=near.k?n-1.001:near.u,cr=crossings(q,s,all),src=s.t==='stroke'?s.pts:q.pts;if(!cr.length)return[];
  if(q.closed){
    const f=cr.map(v=>mod(v-u,n)).filter(v=>v>1e-6).sort((a,b)=>a-b);if(f.length<2)return[];
    const a=mod(u+f[0],n),ring=[...src,...src,...src];return[asPiece(s,slice(ring,a,a+f[f.length-1]-f[0]))].filter(p=>long(p.pts));
  }
  const lo=Math.max(-1,...cr.filter(v=>v<u-1e-6)),hi=Math.min(1e9,...cr.filter(v=>v>u+1e-6)),o=[];
  if(lo>=0)o.push(slice(src,0,lo));if(hi<1e9)o.push(slice(src,hi,n-1));return o.filter(p=>long(p)).map(p=>asPiece(s,p));
}
function cutRadius(s,x,y,r){
  if(s.t==='text'||s.t==='bubble'||s.t==='fx')return nearest(s,x,y).d<r?[]:[s];
  const o=[],q=flatten(s)[0],base=s.t==='stroke'?s.pts:q.pts,d=dense(q.closed?[...base,base[0]]:base,false,Math.max(1.5,r/4));let any=false,run=[];
  for(const p of d){if(Math.hypot(p[0]-x,p[1]-y)<r){any=true;if(run.length>1)o.push(run);run=[]}else run.push(p)}if(run.length>1)o.push(run);
  return any?o.filter(p=>long(p)).map(p=>asPiece(s,p)):[s];
}
