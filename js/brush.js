/* brush.js: brush library, tips, paper grain and the stroke engine used by both paint and vector layers. */
'use strict';
const B0={name:'Brush',cat:'My brushes',type:'stamp',size:12,op:1,flow:1,hard:1,space:.08,tip:'round',round:1,angle:0,follow:false,scatter:0,count:1,jSize:0,jAngle:0,jFlow:0,jTone:0,pSize:0,pFlow:0,taper:0,grain:0,grainType:'paper',stab:.25,strength:.7,speed:1,grav:0,life:20,custom:null};
const br=o=>({...B0,...o});
const BUILT=[
  br({id:'pen',name:'Pen',cat:'Ink',size:6}),
  br({id:'ink',name:'Brush ink',cat:'Ink',size:14,pSize:.85,taper:.6,stab:.35}),
  br({id:'tech',name:'Calligraphy',cat:'Ink',size:18,round:.22,angle:-40,space:.03,stab:.35}),
  br({id:'marker',name:'Marker',cat:'Ink',size:26,op:.55,tip:'square',round:.5,angle:20,space:.05}),
  br({id:'pencil',name:'Pencil',cat:'Pencil',size:5,hard:.6,flow:.7,space:.12,grain:.55,pSize:.35,pFlow:.6,jFlow:.2,stab:.12}),
  br({id:'soft',name:'Soft pencil',cat:'Pencil',size:16,tip:'chalk',flow:.5,space:.1,grain:.65,jAngle:1,pSize:.3,pFlow:.6,stab:.12}),
  br({id:'charcoal',name:'Charcoal',cat:'Pencil',size:38,tip:'chalk',flow:.55,space:.09,grain:.8,jAngle:1,jSize:.15,pSize:.25,pFlow:.5,stab:.1}),
  br({id:'round',name:'Round paint',cat:'Paint',size:38,hard:.55,flow:.45,space:.06,pSize:.35,pFlow:.4}),
  br({id:'bristle',name:'Dry bristle',cat:'Paint',size:46,tip:'bristle',flow:.8,space:.03,follow:true,pSize:.2,jTone:.15}),
  br({id:'gouache',name:'Gouache',cat:'Paint',size:44,hard:.85,flow:.9,space:.05,grain:.22,grainType:'canvas',pSize:.3}),
  br({id:'air',name:'Airbrush',cat:'Paint',size:110,hard:0,flow:.1,space:.08,pFlow:.6}),
  br({id:'sponge',name:'Sponge',cat:'Texture',size:70,tip:'splat',flow:.5,space:.3,jAngle:1,jSize:.35,scatter:.25,jTone:.25}),
  br({id:'weave',name:'Canvas rub',cat:'Texture',size:80,hard:.5,flow:.5,space:.08,grain:.95,grainType:'canvas'}),
  br({id:'stipple',name:'Stipple',cat:'Texture',size:5,space:1.6,scatter:6,count:3,jSize:.6}),
  br({id:'hatch',name:'Halftone',cat:'Texture',size:70,hard:.9,space:.06,grain:1,grainType:'halftone'}),
  br({id:'smudge',name:'Smudge',cat:'Blend',type:'smudge',size:44,hard:.4,space:.06,strength:.85,stab:.05}),
  br({id:'blend',name:'Soft blend',cat:'Blend',type:'smudge',size:80,hard:0,space:.08,strength:.5,stab:.05}),
  br({id:'spatter',name:'Spatter',cat:'Particle',type:'particle',size:9,count:3,speed:5,life:10,jSize:.9,space:.8,jTone:.2}),
  br({id:'sparks',name:'Sparks',cat:'Particle',type:'particle',size:3,count:2,speed:6,grav:.35,life:34,jSize:.5,space:1.6}),
  br({id:'smoke',name:'Smoke',cat:'Particle',type:'particle',size:38,hard:0,flow:.05,count:1,speed:.7,grav:-.035,life:30,jSize:.5,space:.3})
];
let MINE=[];try{MINE=JSON.parse(localStorage.getItem('sketch-brushes')||'[]').map(br)}catch(e){}
const saveMine=()=>{try{localStorage.setItem('sketch-brushes',JSON.stringify(MINE))}catch(e){toast('This browser would not store the brush')}};
const EDITS={};/* tweaks to built-in brushes, kept until the page closes */
const brushes=()=>[...BUILT.map(b=>EDITS[b.id]||b),...MINE];
let brush=BUILT[0];

/* ---------- tips ---------- */
const tipCache=new Map(),tintCache=new Map();
const tipKey=b=>b.tip+'|'+(b.tip==='round'?b.hard.toFixed(2):'')+(b.tip==='custom'?(b.custom||'').length+(b.custom||'').slice(-40):'');
function tipMask(b){
  const key=tipKey(b);let c=tipCache.get(key);if(c)return c;
  c=mk(128,128);const x=cx2(c),r=rng(77);x.fillStyle='#000';tipCache.set(key,c);if(tipCache.size>90)tipCache.delete(tipCache.keys().next().value);
  if(b.tip==='square')x.fillRect(4,4,120,120);
  else if(b.tip==='bristle'){for(let i=0;i<70;i++){const px=58+r()*12,py=4+r()*120;x.globalAlpha=.25+r()*.75;x.beginPath();x.ellipse(px,py,3+r()*5,.7+r()*2.1,0,0,TAU);x.fill()}}
  else if(b.tip==='splat'){for(let i=0;i<70;i++){const a=r()*TAU,d=Math.sqrt(r())*56,s=1.5+r()*r()*11;x.globalAlpha=.4+r()*.6;x.beginPath();x.arc(64+Math.cos(a)*d,64+Math.sin(a)*d,s,0,TAU);x.fill()}}
  else if(b.tip==='chalk'){x.beginPath();x.arc(64,64,58,0,TAU);x.fill();x.globalCompositeOperation='destination-out';for(let i=0;i<420;i++){const a=r()*TAU,d=Math.sqrt(r())*64;x.globalAlpha=r()*.8;x.beginPath();x.arc(64+Math.cos(a)*d,64+Math.sin(a)*d,1+r()*4.5*(d/64),0,TAU);x.fill()}}
  else if(b.tip==='custom'&&b.custom){
    const im=new Image;im.onload=()=>{x.clearRect(0,0,128,128);x.drawImage(im,0,0,128,128);tintCache.clear();if(doc)for(const l of LS())if(l.type==='vector'&&l.c&&l.shapes.some(s=>s.b&&s.b.tip==='custom'))renderVec(l);inval();tipReady()};im.src=b.custom;
    x.beginPath();x.arc(64,64,50,0,TAU);x.fill()}
  else{const g=x.createRadialGradient(64,64,0,64,64,63),h=clamp(b.hard,0,.98);g.addColorStop(0,'#000');if(h>0)g.addColorStop(h,'#000');for(let i=1;i<=6;i++){const t=i/6;g.addColorStop(h+(1-h)*t,`rgba(0,0,0,${(Math.cos(t*Math.PI)+1)/2})`)}x.fillStyle=g;x.fillRect(0,0,128,128)}
  return c;
}
let tipReady=()=>{};
function tone(hex,k){const n=parseInt(hex.slice(1),16),f=v=>clamp(Math.round(v+k*255),0,255);return'#'+[n>>16,n>>8&255,n&255].map(v=>f(v).toString(16).padStart(2,'0')).join('')}
function tinted(b,color){
  const key=[tipKey(b),color,b.jTone.toFixed(2)].join('~');let t=tintCache.get(key);if(t)return t;
  const m=tipMask(b);t=(b.jTone?[-1,-.5,0,.5,1]:[0]).map(k=>{const c=mk(128,128),x=cx2(c);x.drawImage(m,0,0);x.globalCompositeOperation='source-in';x.fillStyle=k?tone(color,k*b.jTone*.5):color;x.fillRect(0,0,128,128);return c});
  tintCache.set(key,t);if(tintCache.size>60)tintCache.delete(tintCache.keys().next().value);return t;
}
/* ---------- grain: alpha = how much paint the surface refuses ---------- */
const grains={};
function grain(type){
  if(grains[type])return grains[type];
  const n=256,c=mk(n,n),x=cx2(c),im=x.createImageData(n,n),r=rng(4242);
  const noise=s=>{const a=Float32Array.from({length:s*s},()=>r()),q=(i,j)=>a[(i%s)+(j%s)*s];return(px,py)=>{const u=px/n*s,v=py/n*s,i=u|0,j=v|0,f=u-i,h=v-j;return lerp(lerp(q(i,j),q(i+1,j),f),lerp(q(i,j+1),q(i+1,j+1),f),h)}};
  const n1=noise(128),n2=noise(64),n3=noise(20);
  for(let y=0;y<n;y++)for(let i=0;i<n;i++){let v;
    if(type==='canvas')v=.5+.45*Math.sin(i/n*TAU*42)*Math.sin(y/n*TAU*42)+(n1(i,y)-.5)*.5;
    else if(type==='halftone'){const u=((i+y)/8)%2-1,w=((i-y+n)/8)%2-1;v=Math.hypot(u,w)>.62?1:0}
    else if(type==='speckle')v=r()>.45?1:0;
    else v=(n1(i,y)*.55+n2(i,y)*.3+n3(i,y)*.15-.36)*3.4;
    im.data[(y*n+i)*4+3]=clamp(v,0,1)*255}
  x.putImageData(im,0,0);return grains[type]=c;
}

/* ---------- stroke engine ---------- */
const isFast=b=>b.type==='stamp'&&b.tip==='round'&&b.hard>=.95&&b.flow>=.99&&b.round>=.99&&!b.scatter&&!b.jSize&&!b.jFlow&&!b.jTone&&!b.pFlow&&b.count===1&&b.space<.5;
class Stroke{
  constructor(o){
    Object.assign(this,{op:1,seed:7,sym:[[1,0,0,1,0,0]],wrap:false,w:doc?doc.w:100,h:doc?doc.h:100},o);
    this.c=cx2(this.buf);this.fast=isFast(this.b);this.tips=this.fast?null:tinted(this.b,this.color);this.total=R0();this.reset();
  }
  reset(){
    const t=this.total;if(rOk(t)){this.c.setTransform(1,0,0,1,0,0);this.c.clearRect(t.x0-2,t.y0-2,t.x1-t.x0+4,t.y1-t.y0+4)}
    this.dirty=rOk(t)?{...t}:R0();this.total=R0();this.q1=this.q2=null;this.left=0;this.rnd=rng(this.seed);this.parts=[];this.px=null;
  }
  mark(x,y,p){rAdd(this.dirty,x,y,p);rAdd(this.total,x,y,p)}
  sizeAt(p){const b=this.b;return Math.max(.4,this.size*(1-b.pSize+b.pSize*p))}
  place(x,y,r,fn){/* run fn once per symmetry copy and per wrapped copy */
    for(const T of this.sym){
      let X=T[0]*x+T[2]*y+T[4],Y=T[1]*x+T[3]*y+T[5];
      if(!this.wrap){fn(X,Y,T);this.mark(X,Y,r+1);continue}
      X=mod(X,this.w);Y=mod(Y,this.h);
      for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const a=X+i*this.w,b=Y+j*this.h;if(a+r>0&&a-r<this.w&&b+r>0&&b-r<this.h){fn(a,b,T);this.mark(a,b,r+1)}}
    }
  }
  dab(x,y,p,ang){
    const b=this.b,c=this.c,R=this.rnd;
    for(let k=0;k<b.count;k++){
      const s=this.sizeAt(p)*(1-b.jSize*R()),a=clamp(b.flow*(1-b.pFlow+b.pFlow*p)*(1-b.jFlow*R()),0,1),ro=b.angle*Math.PI/180+(b.follow?ang:0)+b.jAngle*(R()-.5)*TAU;
      let X=x,Y=y;if(b.scatter){const t=R()*TAU,d=Math.sqrt(R())*b.scatter*this.size;X+=Math.cos(t)*d;Y+=Math.sin(t)*d}
      const tip=this.tips[this.tips.length>1?(R()*5)|0:0];c.globalAlpha=a;
      this.place(X,Y,s*.72,(u,v,T)=>{const flip=T[0]*T[3]-T[1]*T[2]<0,q=Math.atan2(T[1],T[0])+(flip?-ro:ro),co=Math.cos(q)*s,si=Math.sin(q)*s;c.setTransform(co,si,-si*b.round,co*b.round,u,v);c.drawImage(tip,-.5,-.5,1,1)});
    }
    c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;
  }
  smear(x,y,p){/* pick up what is under the last dab and lay it down here */
    const b=this.b,s=Math.max(2,Math.ceil(this.sizeAt(p)));
    if(this.px!=null&&this.live){
      const t=this.sm&&this.sm.width===s?this.sm:(this.sm=mk(s,s)),c=cx2(t),l=cx2(this.live);
      c.globalCompositeOperation='source-over';c.clearRect(0,0,s,s);c.drawImage(this.live,this.px-s/2,this.py-s/2,s,s,0,0,s,s);c.globalCompositeOperation='destination-in';c.drawImage(tipMask(b),0,0,s,s);
      l.globalAlpha=b.strength;l.drawImage(t,x-s/2,y-s/2);l.globalAlpha=1;this.mark(x,y,s/2+1);
    }
    this.px=x;this.py=y;
  }
  spawn(x,y,p){const b=this.b,R=this.rnd;for(let k=0;k<b.count;k++){const a=R()*TAU,v=b.speed*(.3+R()*.9)*Math.max(1,this.size/14);this.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:b.life*(.4+R()*.6),m:b.life,s:this.sizeAt(p)*(1-b.jSize*R())})}}
  tick(){
    const b=this.b,c=this.c,R=this.rnd;if(!this.parts.length)return false;
    for(const q of this.parts){q.x+=q.vx;q.y+=q.vy;q.vy+=b.grav;q.vx*=.95;q.vy*=.95;q.l--;const s=q.s*(b.hard<.3?1.5-q.l/q.m:Math.max(.15,q.l/q.m)),tip=this.tips?this.tips[this.tips.length>1?(R()*5)|0:0]:null;c.globalAlpha=clamp(b.flow,0,1);if(tip)this.place(q.x,q.y,s/2,(u,v)=>c.drawImage(tip,u-s/2,v-s/2,s,s))}
    c.globalAlpha=1;this.parts=this.parts.filter(q=>q.l>0);return true;
  }
  seg(a,b){
    const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),c=this.c;if(!d)return;
    if(this.fast){const w=this.sizeAt((a.p+b.p)/2);c.lineWidth=w;c.lineCap='round';c.strokeStyle=this.color;this.place(a.x,a.y,w/2+d,(u,v,T)=>{c.beginPath();c.moveTo(u,v);c.lineTo(u+T[0]*dx+T[2]*dy,v+T[1]*dx+T[3]*dy);c.stroke()});return}
    const ang=Math.atan2(dy,dx);let t=this.left;
    while(t<=d){
      const k=t/d,x=a.x+dx*k,y=a.y+dy*k,p=lerp(a.p,b.p,k);
      if(this.b.type==='smudge')this.smear(x,y,p);else if(this.b.type==='particle')this.spawn(x,y,p);else this.dab(x,y,p,ang);
      t+=Math.max(.5,this.b.space*this.sizeAt(p));
    }
    this.left=t-d;
  }
  curve(a,b,c){/* quadratic from a to c, pulled by b */
    const n=clamp(Math.ceil((Math.hypot(b.x-a.x,b.y-a.y)+Math.hypot(c.x-b.x,c.y-b.y))/3),1,60);let q=a;
    for(let i=1;i<=n;i++){const t=i/n,u=1-t,f=k=>u*u*a[k]+2*u*t*b[k]+t*t*c[k],e={x:f('x'),y:f('y'),p:f('p')};this.seg(q,e);q=e}
  }
  point(x,y,p){
    const q={x,y,p},a=this.q1,b=this.q2,m=(u,v)=>({x:(u.x+v.x)/2,y:(u.y+v.y)/2,p:(u.p+v.p)/2});
    if(b){if(a)this.curve(m(a,b),b,m(b,q));else this.seg(b,m(b,q))}
    else if(this.fast){const c=this.c,w=this.sizeAt(p);c.fillStyle=this.color;this.place(x,y,w/2,(u,v)=>{c.beginPath();c.arc(u,v,w/2,0,TAU);c.fill()})}
    else if(this.b.type==='stamp'){this.dab(x,y,p,0);this.left=Math.max(.5,this.b.space*this.sizeAt(p))}
    else if(this.b.type==='particle')this.spawn(x,y,p);else this.smear(x,y,p);
    this.q1=b;this.q2=q;
  }
  finish(){if(this.q1&&this.q2){const a=this.q1,b=this.q2;this.seg({x:(a.x+b.x)/2,y:(a.y+b.y)/2,p:(a.p+b.p)/2},b)}for(let i=0;i<120&&this.tick();i++);this.q1=this.q2=null}
  run(pts){for(const p of pts)this.point(p[0],p[1],p[2]??1);this.finish();return this}
  take(){const d=this.dirty;this.dirty=R0();return d}
}
/* Put a stroke buffer on a canvas with opacity, paper grain, eraser or alpha lock */
let gTmp=null;
function layBuf(c,buf,r,o){
  const w=r.x1-r.x0,h=r.y1-r.y0;if(w<=0||h<=0)return;let src=buf,sx=r.x0,sy=r.y0;
  if(o.grain){
    if(!gTmp||gTmp.width<w||gTmp.height<h)gTmp=mk(Math.max(w,gTmp?gTmp.width:0),Math.max(h,gTmp?gTmp.height:0));
    const g=cx2(gTmp);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,w,h);g.drawImage(buf,r.x0,r.y0,w,h,0,0,w,h);
    g.globalCompositeOperation='destination-out';g.globalAlpha=o.grain;g.setTransform(1,0,0,1,-r.x0,-r.y0);g.fillStyle=g.createPattern(grain(o.grainType),'repeat');g.fillRect(r.x0,r.y0,w,h);g.setTransform(1,0,0,1,0,0);
    src=gTmp;sx=sy=0;
  }
  c.globalAlpha=o.op;c.globalCompositeOperation=o.erase?'destination-out':o.alock?'source-atop':'source-over';c.drawImage(src,sx,sy,w,h,r.x0,r.y0,w,h);c.globalAlpha=1;c.globalCompositeOperation='source-over';
}
/* Thin the two ends of a finished stroke */
function taper(pts,k){const n=pts.length;if(!k||n<5)return pts;const m=Math.max(2,n*.28*k);return pts.map((p,i)=>{const e=Math.min(i,n-1-i);return e<m?[p[0],p[1],(p[2]??1)*(.12+.88*Math.sin(e/m*Math.PI/2))]:p})}
/* Sample stroke for library tiles and the studio */
function previewBrush(can,b,color='#f2f2f2',full=false){
  const w=can.width,h=can.height,x=cx2(can),buf=mk(w,h),pts=[],sz=full?Math.min(b.size*(w/420),h*.5):clamp(b.size*.5,2.5,h*.42);x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);
  for(let i=0;i<=40;i++){const t=i/40;pts.push([w*.08+w*.84*t,h/2+Math.sin(t*TAU)*h*.2,.25+.75*Math.sin(t*Math.PI)])}
  const bb=b.type==='smudge'?{...b,type:'stamp',flow:.12,op:.9}:b.type==='particle'?{...b,speed:Math.min(b.speed,3)}:b;
  new Stroke({b:bb,color,size:sz,buf,w,h,seed:5}).run(taper(pts,b.taper));layBuf(x,buf,{x0:0,y0:0,x1:w,y1:h},{op:b.op,grain:b.grain,grainType:b.grainType});
}
