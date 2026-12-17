/* scene3d.js: optional 3D. Loads only when used. Part one is references under the drawing, part two is painting on models. */
'use strict';
const T3CDN='https://cdn.jsdelivr.net/npm/three@0.147.0/';
let t3P=null;
const loadJs=u=>new Promise((r,j)=>{const s=document.createElement('script');s.src=u;s.onload=r;s.onerror=()=>j(Error('load'));document.head.append(s)});
function load3(){return t3P=t3P||(async()=>{await loadJs(T3CDN+'build/three.min.js');await Promise.all(['loaders/GLTFLoader.js','loaders/OBJLoader.js','loaders/STLLoader.js'].map(f=>loadJs(T3CDN+'examples/js/'+f)))})().catch(e=>{t3P=null;toast('The 3D tools could not load. Check your connection and try again.');throw e})}

const R3={canvas:null,show:false,op:.55,front:false,mode:'orbit',items:[],sel:null,cam:{az:.6,el:.28,d:5.2,y:.95,fov:38},light:.8,joint:null};
{
let rd,scene,cam,sun,tw=0;
const mat=c=>new THREE.MeshLambertMaterial({color:c}),LIMB=0xc9c9c9,JOINT=0x8b8b8b;
const JN={pelvis:'Hips',spine:'Waist',chest:'Chest',neck:'Neck',head:'Head',shL:'Left shoulder',elL:'Left elbow',haL:'Left hand',shR:'Right shoulder',elR:'Right elbow',haR:'Right hand',hiL:'Left hip',knL:'Left knee',foL:'Left foot',hiR:'Right hip',knR:'Right knee',foR:'Right foot'};
/* x bends forward and back, y twists, z swings sideways */
const POSES={Stand:{shL:[0,0,.1],shR:[0,0,-.1],elL:[-.12,0,0],elR:[-.12,0,0]},'T-pose':{shL:[0,0,1.57],shR:[0,0,-1.57]},Walk:{shL:[.5,0,.08],shR:[-.5,0,-.08],elL:[-.35,0,0],elR:[-.5,0,0],hiL:[-.45,0,0],knL:[.15,0,0],hiR:[.4,0,0],knR:[.45,0,0],foR:[.3,0,0]},Run:{spine:[.2,0,0],shL:[.9,0,.1],shR:[-.8,0,-.1],elL:[-1.5,0,0],elR:[-1.6,0,0],hiL:[-1.15,0,0],knL:[1.25,0,0],hiR:[.55,0,0],knR:[1,0,0],foR:[.5,0,0]},
  Sit:{hiL:[-1.5,0,.08],hiR:[-1.5,0,-.08],knL:[1.5,0,0],knR:[1.5,0,0],shL:[-.5,0,.1],shR:[-.5,0,-.1],elL:[-.7,0,0],elR:[-.7,0,0],y:-.42},Jump:{spine:[-.12,0,0],shL:[0,0,2.5],shR:[0,0,-2.5],hiL:[-.9,0,.2],knL:[1.5,0,0],hiR:[.3,0,-.15],knR:[.7,0,0],foL:[.5,0,0],foR:[.6,0,0],y:.35},Reach:{spine:[.1,.3,0],chest:[0,.3,0],shR:[-1.7,0,-.2],elR:[-.1,0,0],shL:[.4,0,.2],elL:[-.4,0,0],hiL:[-.35,0,0],knL:[.5,0,0],hiR:[.3,0,0]},Think:{shR:[-.8,0,.1],elR:[-2.2,0,0],shL:[-.5,0,-.15],elL:[-1.5,0,0],head:[.25,0,.1],hiL:[0,0,.08],hiR:[0,0,-.08]}};
function figure(){
  const j={},g=new THREE.Group,cap=(r,l,c=LIMB)=>new THREE.Mesh(new THREE.CapsuleGeometry(r,l,6,14),mat(c)),ball=r=>new THREE.Mesh(new THREE.SphereGeometry(r,16,12),mat(JOINT));
  const J=(n,p,x,y,z,r)=>{const q=new THREE.Group;q.name=n;q.position.set(x,y,z);p.add(q);j[n]=q;if(r){const b=ball(r);b.userData.j=n;q.add(b)}return q},M=(n,m,x,y,z,sx=1,sz=1)=>{m.position.set(x,y,z);m.scale.set(sx,1,sz);m.userData.j=n;j[n].add(m)};
  const pe=J('pelvis',g,0,.94,0);M('pelvis',cap(.095,.08),0,.01,0,1.45,1);const sp=J('spine',pe,0,.12,0,.07);M('spine',cap(.09,.08),0,.08,0,1.25,.95);const ch=J('chest',sp,0,.18,0);M('chest',cap(.125,.12),0,.11,0,1.35,.9);const ne=J('neck',ch,0,.3,0);M('neck',cap(.042,.06),0,.03,0);const hd=J('head',ne,0,.1,0,.045);const sk=new THREE.Mesh(new THREE.SphereGeometry(.105,22,18),mat(LIMB));M('head',sk,0,.1,.012);sk.scale.set(.86,1.18,1);const nose=new THREE.Mesh(new THREE.ConeGeometry(.016,.05,8),mat(JOINT));nose.rotation.x=-1.9;nose.position.set(0,.085,.115);nose.userData.j='head';hd.add(nose);
  for(const[s,k]of[['L',1],['R',-1]]){const sh=J('sh'+s,ch,.2*k,.22,0,.058);M('sh'+s,cap(.043,.19),0,-.14,0);const el=J('el'+s,sh,0,-.28,0,.044);M('el'+s,cap(.036,.18),0,-.125,0);const ha=J('ha'+s,el,0,-.25,0,.034);M('ha'+s,cap(.034,.07),0,-.075,0,.6,1.1);
    const hi=J('hi'+s,pe,.1*k,-.05,0,.075);M('hi'+s,cap(.067,.28),0,-.2,0);const kn=J('kn'+s,hi,0,-.42,0,.058);M('kn'+s,cap(.049,.28),0,-.2,0);const fo=J('fo'+s,kn,0,-.4,0,.044);const ft=cap(.04,.13);M('fo'+s,ft,0,-.035,.06);ft.rotation.x=Math.PI/2}
  g.userData.joints=j;return g;
}
function pose(it,name){const p=POSES[name],j=it.obj.userData.joints;for(const n in j)j[n].rotation.set(...(p[n]||[0,0,0]));j.pelvis.position.y=.94+(p.y||0);it.pose=name}
const gridMat=(w,h1,n=8)=>{const c=mk(512,512),x=cx2(c);x.fillStyle='#ededed';x.fillRect(0,0,512,512);x.strokeStyle='#8d8d8d';x.lineWidth=3;for(let i=0;i<=n;i++){const p=i/n*512;x.beginPath();x.moveTo(p,0);x.lineTo(p,512);x.moveTo(0,p);x.lineTo(512,p);x.stroke()}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(w/h1,1);t.anisotropy=8;return t};
const MAKE={
  figure,cube:()=>solid(new THREE.BoxGeometry(1,1,1),.5),ball:()=>solid(new THREE.SphereGeometry(.5,40,28),.5),cylinder:()=>solid(new THREE.CylinderGeometry(.4,.4,1,40),.5),cone:()=>solid(new THREE.ConeGeometry(.5,1,40),.5),
  room:()=>{const g=new THREE.Group,W=6,H=3,P1=(w,h1,f)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h1),new THREE.MeshLambertMaterial({map:gridMat(w,h1,h1*2)}));f(m);g.add(m)};P1(W,W,m=>{m.rotation.x=-Math.PI/2});P1(W,H,m=>{m.position.set(0,H/2,-W/2)});P1(W,H,m=>{m.rotation.y=Math.PI/2;m.position.set(-W/2,H/2,0)});const d=new THREE.Mesh(new THREE.BoxGeometry(1,2.1,.08),mat(0xa5a5a5));d.position.set(1.2,1.05,-W/2+.04);g.add(d);const w=new THREE.Mesh(new THREE.BoxGeometry(.06,1.1,1.6),mat(0xffffff));w.position.set(-W/2+.04,1.6,0);g.add(w);return g},
  street:()=>{const g=new THREE.Group,r=rng(21),fl=new THREE.Mesh(new THREE.PlaneGeometry(9,30),new THREE.MeshLambertMaterial({map:(()=>{const t=gridMat(1,1,6);t.repeat.set(3,10);return t})()}));fl.rotation.x=-Math.PI/2;g.add(fl);for(const s of[-1,1])for(let i=0;i<7;i++){const h1=2.5+r()*4.5,w=1.6+r()*.8,b=new THREE.Mesh(new THREE.BoxGeometry(w,h1,3.4),mat(i%2?0xbdbdbd:0xd8d8d8));b.position.set(s*(2.6+w/2),h1/2,-12+i*4);g.add(b);for(let k=0;k<Math.floor(h1/1.1);k++)for(const q of[-.9,0,.9]){const v=new THREE.Mesh(new THREE.BoxGeometry(.05,.55,.45),mat(0x7d7d7d));v.position.set(s*2.6,.75+k*1.1,-12+i*4+q);g.add(v)}}return g},
  stairs:()=>{const g=new THREE.Group;for(let i=0;i<8;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(1.6,.18*(i+1),.3),mat(i%2?0xbdbdbd:0xd9d9d9));b.position.set(0,.09*(i+1),-i*.3);g.add(b)}return g}
};
const solid=(geo,y)=>{const g=new THREE.Group,m=new THREE.Mesh(geo,mat(0xcccccc));m.position.y=y;g.add(m);return g};
const NAMES={figure:'Figure',cube:'Cube',ball:'Ball',cylinder:'Cylinder',cone:'Cone',room:'Room',street:'Street',stairs:'Stairs'};

async function init(){
  await load3();if(rd)return;rd=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});R3.canvas=rd.domElement;scene=new THREE.Scene;cam=new THREE.PerspectiveCamera(38,1,.05,200);sun=new THREE.DirectionalLight(0xffffff,.85);scene.add(new THREE.AmbientLight(0xffffff,.42),sun);
}
function place(it){it.obj.position.set(it.x,it.y||0,it.z);it.obj.rotation.y=it.ry;it.obj.scale.setScalar(it.s)}
function draw3(){
  if(!rd)return;const k=Math.min(1,1600/Math.max(doc.w,doc.h)),w=Math.round(doc.w*k),hh=Math.round(doc.h*k);if(R3.canvas.width!==w||R3.canvas.height!==hh)rd.setSize(w,hh,false);
  const c=R3.cam;cam.aspect=doc.w/doc.h;cam.fov=c.fov;cam.position.set(Math.sin(c.az)*Math.cos(c.el)*c.d,c.y+Math.sin(c.el)*c.d,Math.cos(c.az)*Math.cos(c.el)*c.d);cam.lookAt(0,c.y,0);cam.updateProjectionMatrix();sun.position.set(Math.sin(R3.light*TAU)*4,5,Math.cos(R3.light*TAU)*4);
  for(const it of R3.items)it.obj.traverse(o=>{if(o.isMesh&&o.material.emissive)o.material.emissive.setHex(R3.mode==='pose'&&S.right&&S.rview==='3d'&&it===R3.sel&&o.userData.j&&o.userData.j===R3.joint?0x3a3a3a:0)});
  rd.render(scene,cam);inval();
}
const later=()=>{if(!tw)tw=requestAnimationFrame(()=>{tw=0;draw3()});clearTimeout(R3.sv);R3.sv=setTimeout(()=>{changed3()},600)};
const changed3=()=>saveSoon();
R3.add=async(kind,o={})=>{await init();const obj=o.obj||MAKE[kind]();const back=['room','street'].includes(kind),n=R3.items.filter(i=>!['room','street'].includes(i.kind)).length,it={kind,name:o.name||NAMES[kind],obj,x:back||!n?0:(n%2?1:-1)*Math.ceil(n/2)*.9,y:0,z:0,ry:0,s:1,...o.at};if(back&&!o.at&&R3.cam.az===.6)Object.assign(R3.cam,{az:.2,el:.14});scene.add(obj);R3.items.push(it);place(it);if(kind==='figure')pose(it,o.pose||'Stand');R3.sel=it;R3.show=true;later();refreshCtx();uiState();return it};
R3.remove=it=>{scene.remove(it.obj);R3.items=R3.items.filter(x=>x!==it);if(R3.sel===it)R3.sel=R3.items[R3.items.length-1]||null;later();refreshCtx();uiState()};
R3.save=()=>R3.items.length?{show:R3.show,op:R3.op,front:R3.front,cam:R3.cam,light:R3.light,items:R3.items.filter(i=>i.kind!=='model').map(i=>({kind:i.kind,at:{x:i.x,y:i.y,z:i.z,ry:i.ry,s:i.s},joints:i.kind==='figure'?Object.fromEntries(Object.entries(i.obj.userData.joints).map(([n,q])=>[n,q.quaternion.toArray()])):null,py:i.kind==='figure'?i.obj.userData.joints.pelvis.position.y:0}))}:null;
R3.clear=()=>{for(const i of R3.items)scene&&scene.remove(i.obj);R3.items=[];R3.sel=null;R3.show=false};
R3.restore=async r=>{const d=doc;R3.clear();if(!r||!Array.isArray(r.items)||!r.items.length)return;try{await init()}catch(e){return}if(doc!==d)return;Object.assign(R3,{op:r.op,front:r.front,light:r.light});Object.assign(R3.cam,r.cam);for(const i of r.items){if(!MAKE[i.kind])continue;const it=await R3.add(i.kind,{at:i.at});if(i.joints){const j=it.obj.userData.joints;for(const n in i.joints)if(j[n])j[n].quaternion.fromArray(i.joints[n]);j.pelvis.position.y=i.py||.94}}R3.show=r.show;draw3()};

/* dragging on the canvas while the 3D panel is open */
const ray=(p,list)=>{const r=new THREE.Raycaster;r.setFromCamera(new THREE.Vector2(p.x/doc.w*2-1,1-p.y/doc.h*2),cam);return{r,h:r.intersectObjects(list,true)}};
R3.grab=p=>{
  if(!(S.right&&S.rview==='3d'&&R3.show&&R3.items.length&&R3.mode!=='draw'))return false;const c={...R3.cam};let q0=p;
  const orbit=()=>{act={move(q){R3.cam.az=c.az-(q.sx-p.sx)*.008;R3.cam.el=clamp(c.el+(q.sy-p.sy)*.006,-.35,1.5);later()},up(){act=null},cancel(){act=null}};return true};
  if(R3.mode==='orbit')return orbit();
  if(R3.mode==='move'){
    const back=i=>['room','street'].includes(i.kind),{h:hs,r}=ray(p,R3.items.filter(i=>!back(i)).map(i=>i.obj));if(hs[0]){R3.sel=R3.items.find(i=>{let o=hs[0].object;while(o&&o!==i.obj)o=o.parent;return!!o});refreshCtx()}else return orbit();
    const pl=new THREE.Plane(new THREE.Vector3(0,1,0),0),v=new THREE.Vector3,a=r.ray.intersectPlane(pl,v)&&v.clone(),it=R3.sel,x=it.x,z=it.z;if(!a)return orbit();act={move(q){const k=ray(q,[]).r.ray.intersectPlane(pl,v);if(k&&k.length()<40){it.x=x+k.x-a.x;it.z=z+k.z-a.z;place(it);later()}},up(){act=null;refreshCtx()},cancel(){act=null}};return true;
  }
  const{h:hs}=ray(p,R3.items.filter(i=>i.kind==='figure').map(i=>i.obj)),hit1=hs.find(q=>q.object.userData.j);if(!hit1)return orbit();
  let o=hit1.object;R3.joint=o.userData.j;while(!o.userData.joints)o=o.parent;R3.sel=R3.items.find(i=>i.obj===o);const jt=o.userData.joints[R3.joint],w=new THREE.Vector3,ax=new THREE.Vector3,pq=new THREE.Quaternion;refreshCtx();later();
  act={move(q){jt.getWorldPosition(w);const s=w.clone().project(cam),jx=(s.x+1)/2*doc.w,jy=(1-s.y)/2*doc.h,a=Math.atan2(q.y-jy,q.x-jx)-Math.atan2(q0.y-jy,q0.x-jx),b=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,Math.hypot(q.x-jx,q.y-jy)/(doc.h*.08));q0=q;cam.getWorldDirection(ax);jt.parent.getWorldQuaternion(pq);ax.applyQuaternion(pq.invert());jt.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(ax,b));later()},up(){act=null;refreshCtx()},cancel(){act=null}};return true;
};

/* panel */
R3.view=()=>{
  const it=R3.sel,s=(n,get,set,o)=>sl(n,get,v=>{set(v);later()},o),deg=v=>Math.round(v*180/Math.PI)+'°',add=(k,n)=>bt(n,()=>R3.add(k).catch(()=>{}));const out=[];
  if(!R3.items.length)out.push(h('p',{class:'note'},'Put a posable figure, a simple form or a whole scene under your drawing and trace over it. References never appear in exports.'));
  else out.push(tg('Show reference',()=>R3.show,v=>{R3.show=v;uiState();inval();saveSoon()}),seg([['orbit','Turn view'],['move','Move'],['pose','Pose'],['draw','Draw']],()=>R3.mode,v=>{R3.mode=v;later();refreshCtx()},'Dragging on the canvas will'),
    h('p',{class:'note'},{orbit:'Drag the canvas to look around the scene.',move:'Drag an object to slide it along the floor.',pose:'Drag a limb to swing it. Drag empty space to look around.',draw:'Draws as normal, with the reference held still.'}[R3.mode]));
  out.push(h('h3',null,'Add a reference'),h('div',{class:'row'},add('figure','Figure'),add('cube','Cube'),add('ball','Ball'),add('cylinder','Cylinder'),add('cone','Cone')),h('div',{class:'row'},add('room','Room'),add('street','Street'),add('stairs','Stairs'),bt('Import model',()=>{R3.want='ref';$('#f3d').click()},{icon:'open',title:'GLB, GLTF, OBJ or STL'})));
  if(R3.items.length){
    out.push(h('h3',null,'In the scene'),h('div',{class:'row'},R3.items.map((i,n)=>h('button',{class:'b'+(i===it?' pri':''),onclick:()=>{R3.sel=i;later();refreshCtx()}},i.name+(R3.items.filter(x=>x.name===i.name).length>1?' '+(R3.items.slice(0,n+1).filter(x=>x.name===i.name).length):'')))));
    if(it){
      if(it.kind==='figure'){const j=it.obj.userData.joints;out.push(h('h3',null,'Pose'),h('div',{class:'row'},Object.keys(POSES).map(n=>bt(n,()=>{pose(it,n);later();refreshCtx()},{pri:it.pose===n}))),sel('Fine-tune joint',Object.entries(JN),()=>R3.joint||(R3.joint='shR'),v=>{R3.joint=v;later();refreshCtx()}),...['x','y','z'].map((a,i)=>s(['Bend','Twist','Swing'][i],()=>j[R3.joint||'shR'].rotation[a],v=>{j[R3.joint||'shR'].rotation[a]=v;it.pose=null},{min:-3.14,max:3.14,fmt:deg})))}
      out.push(more('Position of '+it.name.toLowerCase(),s('Left and right',()=>it.x,v=>{it.x=v;place(it)},{min:-5,max:5,fmt:num}),s('Near and far',()=>it.z,v=>{it.z=v;place(it)},{min:-8,max:5,fmt:num}),s('Height',()=>it.y,v=>{it.y=v;place(it)},{min:-2,max:4,fmt:num}),s('Turn',()=>it.ry,v=>{it.ry=v;place(it)},{min:-3.14,max:3.14,fmt:deg}),s('Scale',()=>it.s,v=>{it.s=v;place(it)},{min:.1,max:4,curve:2})),
        h('div',{class:'row'},bt('Remove '+it.name.toLowerCase(),()=>R3.remove(it),{icon:'del'})));
    }
    out.push(more('Camera and light',s('Distance',()=>R3.cam.d,v=>R3.cam.d=v,{min:1,max:20,step:.1,fmt:num,curve:1.6}),s('Lens',()=>R3.cam.fov,v=>R3.cam.fov=v,{min:12,max:100,step:1,fmt:v=>Math.round(v)+'°'}),s('Eye height',()=>R3.cam.y,v=>R3.cam.y=v,{min:-1,max:5,fmt:num}),s('Light direction',()=>R3.light,v=>R3.light=v,{fmt:v=>Math.round(v*360)+'°'})),
      sl('Reference strength',()=>R3.op,v=>{R3.op=v;inval()},{min:.05,end:saveSoon}),tg('Show above the artwork',()=>R3.front,v=>{R3.front=v;inval();saveSoon()}),bt('Copy onto a new layer',()=>{draw3();const c=mk(doc.w,doc.h);cx2(c).drawImage(R3.canvas,0,0,doc.w,doc.h);addLayer('paint','3D render',0);patch(L(),rAll(),x=>x.drawImage(c,0,0));toast('Added as a paint layer at the bottom')},{icon:'layers'}));
  }
  out.push(h('h3',null,'Paint on a model'),h('p',{class:'note'},'A separate room where your current brush paints straight onto a 3D surface.'),bt('Open 3D painting',()=>R3.open(),{icon:'cube'}));return out;
};

/* ---------- importing ---------- */
function tidy(o){/* centre on the floor at a friendly size */const b=new THREE.Box3().setFromObject(o),s=b.getSize(new THREE.Vector3),c=b.getCenter(new THREE.Vector3),k=1.7/(Math.max(s.x,s.y,s.z)||1),g=new THREE.Group;o.position.sub(new THREE.Vector3(c.x,b.min.y,c.z));const q=new THREE.Group;q.add(o);q.scale.setScalar(k);g.add(q);return g}
async function parse(f){
  await load3();const ext=f.name.split('.').pop().toLowerCase();
  if(ext==='obj')return new THREE.OBJLoader().parse(await f.text());
  if(ext==='stl'){const g=new THREE.STLLoader().parse(await f.arrayBuffer());g.rotateX(-Math.PI/2);return new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0xd0d0d0}))}
  const d=await f.arrayBuffer();THREE.Cache.enabled=true;
  /* the page may not fetch, so hand over inline buffers directly and load pictures as plain images */
  if(ext==='gltf')for(const b of JSON.parse(new TextDecoder().decode(d)).buffers||[])if(b.uri&&b.uri.startsWith('data:'))THREE.Cache.add(b.uri,await urlBlob(b.uri).arrayBuffer());
  const cib=window.createImageBitmap;return new Promise((r,j)=>{window.createImageBitmap=undefined;try{new THREE.GLTFLoader().parse(d,'',g=>r(g.scene),j)}finally{window.createImageBitmap=cib}});
}
R3.importFile=async f=>{
  const paint=R3.want==='paint'||!$('#p3').hidden;R3.want=null;let o;try{o=await parse(f);let n=0;o.traverse(m=>{if(m.isMesh)n++});if(!n)throw 0;o=tidy(o)}catch(e){toast('That model could not be read. Use GLB, OBJ, STL, or a GLTF with everything inside one file.');return}
  if(paint){await R3.open();setModel(o,f.name)}else{await R3.add('model',{obj:o,name:f.name.replace(/\.\w+$/,'').slice(0,20)});if(!S.right)openRight('3d')}
};

/* ---------- painting room ---------- */
const Q={rd:null,model:null,az:.5,el:.2,d:3.4,y:.85,mode:'paint',undo:[],name:'Ball',tex:[]};
const SAMPLES={Ball:()=>new THREE.SphereGeometry(.75,64,48),Cube:()=>new THREE.BoxGeometry(1.2,1.2,1.2,1,1,1),Vase:()=>new THREE.LatheGeometry([[.001,0],[.34,0],[.42,.08],[.56,.4],[.58,.65],[.46,.95],[.26,1.18],[.22,1.32],[.3,1.5]].map(p=>new THREE.Vector2(...p)),64),Mug:()=>new THREE.CylinderGeometry(.5,.46,1.2,64,1)};
function canvasFor(m){
  const old=m.material&&(Array.isArray(m.material)?m.material[0]:m.material),n=1024,c=mk(n,n),x=cx2(c);x.fillStyle=old&&old.color&&m.userData.keep?'#'+old.color.getHexString():'#f4f4f4';x.fillRect(0,0,n,n);const im=old&&old.map&&old.map.image;if(im)try{x.save();if(old.map.flipY){x.translate(0,n);x.scale(1,-1)}x.drawImage(im,0,0,n,n);x.restore()}catch(e){}
  const t=new THREE.CanvasTexture(c);t.flipY=false;t.encoding=THREE.sRGBEncoding;t.anisotropy=4;m.material=new THREE.MeshStandardMaterial({map:t,roughness:.75,metalness:0,side:THREE.DoubleSide});m.userData.paint={c,t};Q.tex.push({c,t,m});
}
function uvFor(g){/* models without texture coordinates get a wrap-around set */
  if(g.attributes.uv)return;g.computeBoundingBox();const p=g.attributes.position,b=g.boundingBox,c=b.getCenter(new THREE.Vector3),u=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){u[i*2]=Math.atan2(p.getZ(i)-c.z,p.getX(i)-c.x)/TAU+.5;u[i*2+1]=(p.getY(i)-b.min.y)/((b.max.y-b.min.y)||1)}
  for(let i=0;!g.index&&i+2<p.count;i+=3){const a=[u[i*2],u[i*2+2],u[i*2+4]];if(Math.max(...a)-Math.min(...a)>.5)for(let k=0;k<3;k++)if(u[(i+k)*2]<.5)u[(i+k)*2]+=1}
  g.setAttribute('uv',new THREE.BufferAttribute(u,2));
}
function setModel(o,name){
  if(Q.model)Q.scene.remove(Q.model);Q.tex=[];Q.undo=[];Q.model=o;Q.name=name;o.traverse(m=>{if(m.isMesh){if(!m.geometry.attributes.normal)m.geometry.computeVertexNormals();uvFor(m.geometry);m.userData.keep=!SAMPLES[name];canvasFor(m)}});Q.scene.add(o);show();bar();
}
const sample=n=>{const g=new THREE.Group,m=new THREE.Mesh(SAMPLES[n]());const b=new THREE.Box3().setFromObject(m);m.position.y=-b.min.y+.1;g.add(m);setModel(g,n)};
function show(){if(!Q.rd||$('#p3').hidden)return;const v=$('#p3 .view'),w=v.clientWidth,hh=v.clientHeight;if(!w)return;Q.rd.setPixelRatio(Math.min(2,devicePixelRatio||1));const s=Q.rd.getSize(new THREE.Vector2);if(s.x!==w||s.y!==hh)Q.rd.setSize(w,hh,false);Q.cam.aspect=w/hh;Q.cam.position.set(Math.sin(Q.az)*Math.cos(Q.el)*Q.d,Q.y+Math.sin(Q.el)*Q.d,Math.cos(Q.az)*Math.cos(Q.el)*Q.d);Q.cam.lookAt(0,Q.y,0);Q.cam.updateProjectionMatrix();Q.rd.render(Q.scene,Q.cam)}
let pq2=0;const soon=()=>{if(!pq2)pq2=requestAnimationFrame(()=>{pq2=0;show()})};
let size3=28;
function bar(){
  const el=$('#p3 .tbar');if(!el)return;el.replaceChildren(h('strong',null,'3D painting'),seg([['paint','Paint'],['turn','Turn']],()=>Q.mode,v=>{Q.mode=v;$('#p3 canvas').style.cursor=v==='turn'?'grab':'crosshair'}),h('div',{class:'row',style:'gap:0'},GREYS.map(([c,n])=>h('button',{class:'sw','aria-pressed':''+(S.color===c),title:n,'aria-label':n,onclick:()=>{S.color=c;bar()}},h('i',{style:'background:'+c}))),h('label',{class:'sw',title:'Any colour'},h('input',{type:'color',value:S.color,'aria-label':'Any colour',style:'width:26px;height:26px;border:0;padding:0;background:none;cursor:pointer',oninput:e=>S.color=e.target.value,onchange:bar}))),
    sl('Size',()=>size3,v=>size3=v,{min:2,max:160,step:1,fmt:px,curve:2}),sel('',brushes().filter(b=>b.type==='stamp').map(b=>[b.id,b.name]),()=>brush.type==='stamp'?brush.id:'pen',v=>{brush=brushes().find(b=>b.id===v)}),
    bt('Fill all',()=>{keep();for(const t of Q.tex){const x=cx2(t.c);x.fillStyle=S.color;x.fillRect(0,0,t.c.width,t.c.height);t.t.needsUpdate=true}soon()},{icon:'bucket'}),ib('undo','Undo (Ctrl+Z)',R3.undo,{dis:!Q.undo.length}),h('span',{class:'sep'}),
    sel('',[...Object.keys(SAMPLES).map(n=>[n,n]),...(SAMPLES[Q.name]?[]:[[Q.name,Q.name.slice(0,18)]])],()=>Q.name,v=>{if(SAMPLES[v])sample(v)}),bt('Import model',()=>{R3.want='paint';$('#f3d').click()},{icon:'open',title:'GLB, GLTF, OBJ or STL'}),h('span',{style:'flex:1'}),
    bt('Save texture',async()=>{const many=Q.tex.length>1;if(many)await saveFile(slug(Q.name)+'-textures.zip',await zip(await Promise.all(Q.tex.map(async(t,i)=>[`texture-${i+1}.png`,await toBlob(t.c)]))));else await saveFile(slug(Q.name)+'-texture.png',await toBlob(Q.tex[0].c))},{icon:'save'}),
    bt('Use as reference',async()=>{const o=Q.model.clone(true);R3.close();await R3.add('model',{obj:o,name:Q.name.replace(/\.\w+$/,'').slice(0,20)});openRight('3d')}),bt('Done',()=>R3.close(),{pri:true}));
  for(const s of $$('select',el)){s.style.width='auto';s.setAttribute('aria-label',s.value===Q.name?'Model':'Brush')}
}
const keep=()=>{Q.undo.push(Q.tex.map(t=>{const c=mk(t.c.width,t.c.height);cx2(c).drawImage(t.c,0,0);return c}));if(Q.undo.length>12)Q.undo.shift();const b=$('#p3 [aria-label=Undo]');if(b)b.disabled=false};
R3.undo=()=>{const u=Q.undo.pop();if(!u)return;Q.tex.forEach((t,i)=>{cx2(t.c).drawImage(u[i],0,0);t.t.needsUpdate=true});soon();bar()};
R3.close=()=>{$('#p3').hidden=true;uiState();inval()};
R3.open=async()=>{
  try{await load3()}catch(e){return}dropSel();finishText();stopPlay();const el=$('#p3');el.hidden=false;if(narrow()){S.left=S.right=false;showPanels()}if(Q.rd){bar();show();return}
  const c=h('canvas',{'aria-label':'3D model to paint'}),v=h('div',{class:'view'},c,h('p',{class:'hint'},'Paint on the model. Drag the background, or use the right mouse button, to turn it. Scroll or pinch to zoom.'));el.append(h('div',{class:'tbar'}),v);
  Q.rd=new THREE.WebGLRenderer({canvas:c,antialias:true,preserveDrawingBuffer:true});Q.rd.outputEncoding=THREE.sRGBEncoding;Q.rd.setClearColor(0x2a2a2a);Q.scene=new THREE.Scene;Q.cam=new THREE.PerspectiveCamera(40,1,.05,100);const s=new THREE.DirectionalLight(0xffffff,.75),s2=new THREE.DirectionalLight(0xffffff,.3);s.position.set(2,4,3);s2.position.set(-3,1,-2);Q.scene.add(new THREE.HemisphereLight(0xffffff,0x9a9a9a,.75),s,s2);new ResizeObserver(soon).observe(v);sample('Ball');
  const rc=new THREE.Raycaster,cast=(x,y)=>{const r=c.getBoundingClientRect();rc.setFromCamera(new THREE.Vector2((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2),Q.cam);return rc.intersectObject(Q.model,true).find(q=>q.uv)};
  const va=new THREE.Vector3,vb=new THREE.Vector3,vc=new THREE.Vector3,ar=new THREE.Vector3;
  const scaleOf=q=>{/* texture pixels per screen pixel at this spot */const g=q.object.geometry,p=g.attributes.position,u=g.attributes.uv,{a,b,c:d}=q.face;va.fromBufferAttribute(p,a).applyMatrix4(q.object.matrixWorld);vb.fromBufferAttribute(p,b).applyMatrix4(q.object.matrixWorld);vc.fromBufferAttribute(p,d).applyMatrix4(q.object.matrixWorld);const w=ar.copy(vb).sub(va).cross(vc.sub(va)).length(),t=Math.abs((u.getX(b)-u.getX(a))*(u.getY(d)-u.getY(a))-(u.getX(d)-u.getX(a))*(u.getY(b)-u.getY(a))),sc=2*q.distance*Math.tan(Q.cam.fov*Math.PI/360)/c.clientHeight;return Math.sqrt(t/Math.max(w,1e-9))*q.object.userData.paint.c.width*sc};
  const dab=(q,p)=>{const{c:k,t}=q.object.userData.paint,x=cx2(k),n=k.width,b=brush.type==='stamp'?brush:BUILT[0],u=mod(q.uv.x,1)*n,vv=mod(q.uv.y,1)*n,s1=clamp(size3*scaleOf(q)*(1-b.pSize*.6+b.pSize*.6*p),1,n/2),tip=tinted(b,S.color)[0];x.globalAlpha=clamp(S.op*b.flow,.02,1);for(const i of[-n,0,n])if(u+i+s1>0&&u+i-s1<n)x.drawImage(tip,u+i-s1/2,vv-s1/2,s1,s1);x.globalAlpha=1;t.needsUpdate=true};
  const ps=new Map;let m=null,last=null,pin=null;
  c.onpointerdown=e=>{e.preventDefault();c.setPointerCapture(e.pointerId);ps.set(e.pointerId,[e.clientX,e.clientY]);if(ps.size===2){const[a,b]=[...ps.values()];pin={d:Math.hypot(a[0]-b[0],a[1]-b[1]),z:Q.d,x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,az:Q.az,el:Q.el};m=null;return}
    const q=Q.mode==='paint'&&e.button===0&&!e.altKey?cast(e.clientX,e.clientY):null;if(q){keep();m='paint';last=[e.clientX,e.clientY];dab(q,e.pointerType==='pen'?e.pressure:1);recent(S.color);soon()}else m={x:e.clientX,y:e.clientY,az:Q.az,el:Q.el}};
  c.onpointermove=e=>{if(ps.has(e.pointerId))ps.set(e.pointerId,[e.clientX,e.clientY]);if(pin&&ps.size===2){const[a,b]=[...ps.values()];Q.d=clamp(pin.z*pin.d/Math.hypot(a[0]-b[0],a[1]-b[1]),.6,12);Q.az=pin.az-((a[0]+b[0])/2-pin.x)*.008;Q.el=clamp(pin.el+((a[1]+b[1])/2-pin.y)*.008,-1.4,1.5);return soon()}
    if(m==='paint'){const d=Math.hypot(e.clientX-last[0],e.clientY-last[1]),st=Math.max(1.5,size3*.12),n=Math.floor(d/st);for(let i=1;i<=n;i++){const x=lerp(last[0],e.clientX,i/n),y=lerp(last[1],e.clientY,i/n),q=cast(x,y);if(q)dab(q,e.pointerType==='pen'?e.pressure:1)}if(n){last=[e.clientX,e.clientY];soon()}}else if(m){Q.az=m.az-(e.clientX-m.x)*.008;Q.el=clamp(m.el+(e.clientY-m.y)*.008,-1.4,1.5);soon()}};
  c.onpointerup=c.onpointercancel=e=>{ps.delete(e.pointerId);if(ps.size<2)pin=null;m=null};c.oncontextmenu=e=>e.preventDefault();c.addEventListener('wheel',e=>{e.preventDefault();Q.d=clamp(Q.d*Math.exp(clamp(e.deltaY,-200,200)*.0015),.6,12);soon()},{passive:false});
};
}
