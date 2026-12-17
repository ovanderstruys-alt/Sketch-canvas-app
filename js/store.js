/* store.js: autosave in this browser, project files, image import and every export. */
'use strict';
let db=null,saving=false,savT=0,savedAt=0,saveErr='';
const openDB=()=>new Promise(r=>{try{const q=indexedDB.open('sketch-canvas',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>r(q.result);q.onerror=q.onblocked=()=>r(null)}catch(e){r(null)}});
const kv=(mode,fn)=>new Promise((r,j)=>{const t=db.transaction('kv',mode),q=fn(t.objectStore('kv'));t.oncomplete=()=>r(q&&q.result);t.onerror=t.onabort=()=>j(t.error)});
const dbGet=k=>kv('readonly',s=>s.get(k)),dbPut=(k,v)=>kv('readwrite',s=>s.put(v,k)),dbDel=k=>kv('readwrite',s=>s.delete(k)),dbKeys=()=>kv('readonly',s=>s.getAllKeys());
const toBlob=(c,t='image/png',q)=>new Promise(r=>c.toBlob(r,t,q));
const allLayers=d=>{const s=new Set();for(const p of d.pages)for(const f of p.frames)for(const l of f.layers)s.add(l);return s};
function meta(d){
  const layers={};for(const l of allLayers(d))layers[l.id]=Object.fromEntries(['id','type',...LP].map(k=>[k,l[k]]));
  return{id:d.id,name:d.name,w:d.w,h:d.h,made:d.made,page:d.page,guides:d.guides,anim:d.anim,layers,pages:d.pages.map(p=>({id:p.id,name:p.name,frame:p.frame,act:p.act,frames:p.frames.map(f=>({id:f.id,layers:f.layers.map(l=>l.id)}))})),r3:R3.save?R3.save():null};
}
function saveSoon(){clearTimeout(savT);savT=setTimeout(doSave,1100)}
async function doSave(){
  if(!db||!doc)return;if(saving||drawing()||xf&&xf.touched)return saveSoon();saving=true;const d=doc;
  try{
    for(const l of allLayers(d)){
      if(l.saved===l.rev)continue;const rev=l.rev;let rec;
      if(l.type==='vector')rec={shapes:l.shapes};else if(l.c){const{ox,oy}=l;rec={ox,oy,blob:await toBlob(l.c)}}else rec={};
      await dbPut('l:'+d.id+':'+l.id,rec);l.saved=rev;
    }
    if(d!==doc){saving=false;return}
    await dbPut('d:'+d.id,JSON.parse(JSON.stringify(meta(d))));await dbPut('p:'+d.id,{id:d.id,name:d.name,at:Date.now(),pages:d.pages.length,thumb:await toBlob(thumbOf(F()),'image/jpeg',.8)});await dbPut('last',d.id);
    savedAt=Date.now();saveErr='';
  }catch(e){saveErr=e&&e.name==='QuotaExceededError'?'This browser is out of storage space. Save a project file to keep your work.':'Autosave is not working here. Save a project file to keep your work.';if(!doSave.told){doSave.told=1;toast(saveErr)}}
  saving=false;
}
const saveNote=()=>!db?'Autosave is off in this browser. Use Export and save to keep your work.':saveErr||(savedAt?`"${doc.name}" saved in this browser at ${new Date(savedAt).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}`:`"${doc.name}" saves in this browser as you draw`);

/* ---------- opening ---------- */
function setDoc(d){stopPlay();ov.clear();xf=nodeEd=null;act=null;textAt=null;txt.style.display='none';doc=d;HI.u=[];HI.r=[];HI.bytes=0;onionKey='';TL.frames=[];setAudio(null);R3.clear();document.title='Sketch Canvas';$('#time').hidden=!d.anim.on;fit();refreshAll()}
async function build(m,getRec){
  const L1={};for(const id in m.layers){const l=L1[id]=Object.assign(newLayer(m.layers[id].type,''),m.layers[id]),r=await getRec(id)||{};l.shapes=Array.isArray(r.shapes)?r.shapes:[];
    if(r.blob){const im=await createImageBitmap(r.blob);l.c=mk(im.width,im.height);cx2(l.c).drawImage(im,0,0);l.ox=r.ox||0;l.oy=r.oy||0;im.close&&im.close()}l.packed=l.saved=l.rev}
  const d={id:m.id,name:m.name,w:m.w,h:m.h,made:m.made,page:clamp(m.page|0,0,m.pages.length-1),guides:{...defGuides(m.w,m.h),...m.guides},anim:{...defAnim(),...m.anim},pages:m.pages.map(p=>({...p,frames:p.frames.map(f=>({id:f.id,layers:f.layers.map(i=>L1[i]).filter(Boolean)})).filter(f=>f.layers.length)}))};
  if(!d.pages.every(p=>p.frames.length))throw Error('empty page');return d;
}
async function loadDoc(id){
  const m=await dbGet('d:'+id);if(!m)return null;const d=await build(m,i=>dbGet('l:'+id+':'+i)),pre='l:'+id+':';
  for(const k of await dbKeys())if(String(k).startsWith(pre)&&!m.layers[String(k).slice(pre.length)])dbDel(k).catch(()=>{});
  setDoc(d);const a=await dbGet('a:'+id).catch(()=>0);if(a)loadAudio(a.blob,a.name,true);const t=await dbGet('t:'+id).catch(()=>0);if(t&&doc===d)TL.frames=t;if(m.r3&&R3.restore)R3.restore(m.r3);dbPut('last',id).catch(()=>{});return d;
}
function firstDoc(){/* same paper shape as the screen; old drawings come along */
  const k=Math.max(1,Math.min(2.2,1680/Math.max(SW,SH))),d=newDoc({name:'My sketch',w:SW*k,h:SH*k});let old=null;try{old=JSON.parse(localStorage.getItem('sketch-shapes'))}catch(e){}
  const l=d.pages[0].frames[0].layers[1],m=[k,0,0,k,0,0];
  const conv=s=>{if(!s||typeof s!=='object')return null;if(s.t==='pen')return Array.isArray(s.pts)?{t:'stroke',pts:s.pts.map(p=>[p[0]*k,p[1]*k,1]),b:BUILT[0],s:s.s,w:s.w*k,op:1,seed:1}:null;return affine({...s,op:1,w:s.w||0,f:s.f||null,font:'Inter'},m)};
  if(Array.isArray(old)){l.shapes=old.map(conv).filter(Boolean);return d}
  const cx=d.w/2,cy=(d.h-70*k)/2,q=k*Math.max(.55,Math.min(1,(SW-40)/440,(SH-200)/330)),P2=(x,y)=>[cx+x*q,cy+y*q],B=(t,a,b,s,f,w)=>{const[x1,y1]=P2(...a),[x2,y2]=P2(...b);return{t,x1,y1,x2,y2,s,f,w:w*k,op:1}},[tx,ty]=P2(-210,-150);
  l.shapes=[{t:'text',x:tx,y:ty,text:'Example sketch. Clear it to start fresh.',s:'#555555',size:Math.round(18*q),font:'Inter',w:0,op:1},B('rect',[-210,-100],[-50,20],'#111111','#d6d6d6',4),B('arrow',[-30,-40],[30,-40],'#111111',null,4),B('ellipse',[50,-110],[190,30],'#111111',null,4),B('tri',[60,60],[190,160],'#111111','#999999',2),
    {t:'stroke',b:BUILT[0],s:'#555555',w:4*k,op:1,seed:1,pts:Array.from({length:33},(_,i)=>[...P2(-210+i*5,95+Math.sin(i/2.6)*14),1])}];
  return d;
}
const KINDS=[['sketch','Sketch'],['comic','Comic'],['anim','Animation'],['pattern','Pattern']];
function newDlg(){
  let kind='sketch',key='screen';const k=Math.max(1,Math.min(2.2,1680/Math.max(SW,SH))),SZ={screen:['Fits this screen',Math.round(SW*k),Math.round(SH*k)],hd:['HD landscape',1920,1080],sq:['Square',1600,1600],a4:['A4 portrait',1654,2339],comic:['Comic page',1650,2550],tile:['Tile',1024,1024],custom:['Custom size',1600,1200]};
  const name=h('input',{class:'field',id:'nName',value:'Untitled sketch',maxLength:60}),w=h('input',{class:'field',id:'nW',type:'number',min:64,max:4096,value:1600}),hh=h('input',{class:'field',id:'nH',type:'number',min:64,max:4096,value:1200}),cs=h('div',{class:'row eq',hidden:true},h('label',{class:'ctl'},h('span',null,'Width'),w),h('label',{class:'ctl'},h('span',null,'Height'),hh));
  const s=sel('Page size',Object.entries(SZ).map(([a,b])=>[a,b[0]+(a==='custom'?'':` (${b[1]} × ${b[2]})`)]),()=>key,v=>{key=v;cs.hidden=v!=='custom'}),pick=v=>{key=v;s.querySelector('select').value=v;cs.hidden=true};
  modal('New project',[h('div',{class:'ctl',style:'gap:5px'},h('span',null,h('label',{htmlFor:'nName'},'Name')),name),seg(KINDS,()=>kind,v=>{kind=v;pick({sketch:'screen',comic:'comic',anim:'hd',pattern:'tile'}[v])},'Set up for'),s,cs,h('p',{class:'note'},db?'Your current project stays saved under Your projects.':'Autosave is off in this browser, so save your current project as a file first.'),
    h('div',{class:'row',style:'justify-content:flex-end'},bt('Cancel',closeDlg),bt('Create',async()=>{
      const z=key==='custom'?[0,clamp(+w.value||1600,64,4096),clamp(+hh.value||1200,64,4096)]:SZ[key];dropSel();finishText();if(db){clearTimeout(savT);while(saving)await new Promise(r=>setTimeout(r,60));await doSave()}
      const d=newDoc({name:name.value.trim()||'Untitled sketch',w:z[1],h:z[2]});if(kind==='anim')d.anim.on=true;if(kind==='pattern')d.guides.wrap=true;setDoc(d);if(kind==='comic'){d.pages[0].name='Comic page 1';comicLayout(LAYOUTS[0][1],d.pages[0].frames[0].layers[1]);setTool('comic');refreshAll()}if(kind==='pattern')zoomTo(V.z*.5);closeDlg();saveSoon()},{pri:true}))]);
}
async function recentDlg(){
  if(!db){modal('Your projects',h('p',{class:'note'},'This browser is not storing projects. Save project files instead and open them from the menu.'));return}
  await doSave();const ps=(await Promise.all((await dbKeys()).filter(k=>String(k).startsWith('p:')).map(dbGet))).sort((a,b)=>b.at-a.at),urls=[];
  modal('Your projects',[h('div',{class:'recent'},ps.map(p=>{const u=p.thumb?URL.createObjectURL(p.thumb):'';urls.push(u);const im=h('img',{src:u,alt:'',style:'width:100%;border-radius:5px;background:#fff;display:block'});return h('div',{class:'pg'+(p.id===doc.id?' on':''),style:'cursor:default'},h('button',{style:'border:0;background:none;padding:0;cursor:pointer;text-align:left;display:grid;gap:5px',onclick:async()=>{closeDlg();if(p.id!==doc.id&&!await loadDoc(p.id).catch(()=>0))toast('That project could not be opened')}},im,h('span',null,p.name)),h('div',{class:'row',style:'justify-content:space-between'},h('small',{class:'note'},new Date(p.at).toLocaleDateString()),p.id===doc.id?h('small',{class:'note'},'Open'):ib('del','Delete '+p.name,e=>{const b=e.currentTarget;if(b.dataset.sure){const pre=[`l:${p.id}:`];dbKeys().then(ks=>ks.filter(k=>pre.some(x=>String(k).startsWith(x))||['d:','p:','a:','t:'].some(x=>k===x+p.id)).forEach(dbDel));b.closest('.pg').remove()}else{b.dataset.sure=1;b.title='Press again to delete for good';b.setAttribute('aria-pressed','true');toast('Press again to delete "'+p.name+'" for good')}})))})),
    h('div',{class:'row',style:'justify-content:flex-end'},bt('New project',newDlg,{icon:'plus',pri:true}))],{wide:true,shut:()=>urls.forEach(u=>u&&URL.revokeObjectURL(u))});
}
/* ---------- files in ---------- */
async function importImage(f){
  try{const im=await createImageBitmap(f),k=Math.min(1,doc.w*.8/im.width,doc.h*.8/im.height),w=im.width*k,hh=im.height*k;dropSel();if(L().type!=='paint'||L().c)addLayer('paint',(f.name||'Picture').replace(/\.\w+$/,'').slice(0,28)||'Picture');placeImage(im,(doc.w-w)/2,(doc.h-hh)/2,w,hh);toast('Move or resize the picture, then press Enter')}catch(e){toast('That picture could not be read')}
}
const readURL=b=>new Promise((r,j)=>{const f=new FileReader;f.onload=()=>r(f.result);f.onerror=j;f.readAsDataURL(b)});
const urlBlob=u=>{const[a,b]=u.split(','),s=atob(b),n=new Uint8Array(s.length);for(let i=0;i<s.length;i++)n[i]=s.charCodeAt(i);return new Blob([n],{type:a.slice(5).split(';')[0]})};
async function projectFile(){
  dropSel();finishText();const o={app:'sketch-canvas',v:1,meta:meta(doc),layers:{}};for(const l of allLayers(doc))o.layers[l.id]=l.type==='vector'?{shapes:l.shapes}:l.c?{ox:l.ox,oy:l.oy,png:await readURL(await toBlob(l.c))}:{};
  if(AU.blob)o.audio={name:AU.name,data:await readURL(AU.blob)};return new Blob([JSON.stringify(o)],{type:'application/json'});
}
async function openProject(f){
  try{const o=JSON.parse(await f.text());if(o.app!=='sketch-canvas'||!o.meta)throw 0;const m=o.meta,id=uid();await doSave();const d=await build({...m,id},i=>{const r=o.layers[i]||{};return r.png?{...r,blob:urlBlob(r.png)}:r});for(const l of allLayers(d))l.saved=0;setDoc(d);if(o.audio)loadAudio(urlBlob(o.audio.data),o.audio.name);if(m.r3&&R3.restore)R3.restore(m.r3);saveSoon();toast('Opened "'+d.name+'"')}catch(e){toast('That is not a Sketch project file')}
}
$('#fImg').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)importImage(f)};$('#fPrj').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)openProject(f)};
$('#fAud').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)loadAudio(f,f.name)};$('#f3d').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)R3.importFile(f)};
addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(!f||!doc)return;if(f.type.startsWith('image/'))importImage(f);else if(/\.json$/i.test(f.name))openProject(f);else if(f.type.startsWith('audio/')){setAnim(true);loadAudio(f,f.name)}else if(/\.(glb|gltf|obj|stl)$/i.test(f.name))R3.importFile(f);else toast('Drop a picture, sound, 3D model or project file')});

/* ---------- files out ---------- */
let dlP=null;const inClaude=()=>!!(window.claude&&window.claude.use);
const slug=s=>(s||'sketch').replace(/[^\p{L}\p{N} _-]+/gu,'').trim().replace(/\s+/g,'-').slice(0,60)||'sketch';
async function saveFile(filename,data){
  if(inClaude()){
    const d=await Promise.race([dlP=dlP||window.claude.use('downloads'),new Promise(r=>setTimeout(()=>r(null),8000))]);if(!d){toast('This view cannot save files. Open the page on claude.ai, or copy the picture instead.');return false}
    try{await d.save({filename,data});toast('Saved '+filename);return true}catch(e){const m={declined:'Not saved',rate_limited:'Another save is still open. Try again in a moment.',too_large:'That file is too big to save here. Try a smaller size.',host_unavailable:'This app cannot save files. Open the page in a browser.',extension_not_enabled:'That file type is not available here'}[e&&e.code];toast(m||'The file could not be saved here');return false}
  }
  const a=h('a',{href:URL.createObjectURL(data instanceof Blob?data:new Blob([data])),download:filename});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),20000);toast('Saved '+filename);return true;
}
const CRC=Uint32Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?3988292384^n>>>1:n>>>1;return n>>>0});
async function zip(files){/* plain stored zip; the pictures are already compressed */
  const te=new TextEncoder,out=[],dir=[];let off=0;
  for(const[n,b]of files){const d=new Uint8Array(await b.arrayBuffer()),nm=te.encode(n);let c=-1;for(let i=0;i<d.length;i++)c=CRC[(c^d[i])&255]^c>>>8;c=(c^-1)>>>0;
    const hd=(sig,ex)=>{const v=new DataView(new ArrayBuffer(sig===0x02014b50?46:30));let p=0;const u2=x=>{v.setUint16(p,x,true);p+=2},u4=x=>{v.setUint32(p,x,true);p+=4};u4(sig);if(ex)u2(20);u2(20);u2(2048);u2(0);u2(0);u2(33);u4(c);u4(d.length);u4(d.length);u2(nm.length);u2(0);if(ex){u2(0);u2(0);u2(0);u4(0);u4(off)}return new Uint8Array(v.buffer)};
    out.push(hd(0x04034b50),nm,d);dir.push(hd(0x02014b50,true),nm);off+=30+nm.length+d.length}
  const ds=dir.reduce((a,x)=>a+x.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,ds,true);e.setUint32(16,off,true);return new Blob([...out,...dir,new Uint8Array(e.buffer)],{type:'application/zip'});
}
let exTab='image',exO={fmt:'png',k:1,clear:false,tile:false};
function exportDlg(tab){
  dropSel();finishText();stopPlay();if(tab)exTab=tab;const body=h('div',{class:'pb',style:'padding:0'}),base=slug(doc.name);let cur=null;
  const busy=(b,fn)=>async()=>{const t=b.textContent;b.disabled=true;b.textContent='Working…';try{await fn()}catch(e){toast('Something went wrong making that file')}b.disabled=false;b.textContent=t};
  const mkB=(label,fn,o)=>{const b=bt(label,()=>b.run(),o);b.run=busy(b,fn);return b};
  const image=()=>{
    const im=h('img',{class:'shot',alt:'Preview of this page'}),make=()=>{let c=flat(F(),{k:exO.k,clear:exO.clear&&exO.fmt==='png'});if(exO.tile){const t=mk(c.width*2,c.height*2),x=cx2(t);for(const i of[0,1])for(const j of[0,1])x.drawImage(c,i*c.width,j*c.height);c=t}return c};
    const ref=()=>{const c=make(),s=mk(Math.min(900,c.width),Math.min(900,c.width)*c.height/c.width),x=cx2(s);x.imageSmoothingQuality='high';x.drawImage(c,0,0,s.width,s.height);im.src=s.toDataURL();im.classList.toggle('clear',exO.clear&&exO.fmt==='png');info.textContent=`${c.width} × ${c.height} pixels`},info=h('span',{class:'note'});cur=make;ref();
    return[im,h('div',{class:'row',style:'justify-content:space-between'},info),h('div',{class:'row eq'},seg([['png','PNG'],['jpeg','JPEG']],()=>exO.fmt,v=>{exO.fmt=v;fill()},'Format'),seg([[.5,'Half'],[1,'Full'],[2,'Double']],()=>exO.k,v=>{exO.k=v;ref()},'Size')),
      exO.fmt==='png'?tg('Transparent background',()=>exO.clear,v=>{exO.clear=v;ref()}):null,doc.guides.wrap?tg('Repeat the tile 2 × 2',()=>exO.tile,v=>{exO.tile=v;ref()}):null,
      h('div',{class:'row',style:'justify-content:flex-end'},bt('Copy image',()=>{const c=make();try{navigator.clipboard.write([new ClipboardItem({'image/png':toBlob(c)})]).then(()=>toast('Image copied'),()=>toast('Copying was blocked here. Use Save image instead.'))}catch(e){toast('Copying is not available here. Use Save image instead.')}}),mkB('Save image',async()=>{const c=make();await saveFile(`${base}${doc.pages.length>1?'-'+slug(P().name):''}.${exO.fmt==='png'?'png':'jpg'}`,await toBlob(c,'image/'+exO.fmt,.93))},{pri:true,icon:'save'}))]};
  const project=()=>[h('p',{class:'note'},'A project file keeps every page, layer, frame and editable line. Open it again from the Sketch menu, on any computer.'),h('div',{class:'row'},mkB('Save project file',async()=>saveFile(base+'.json',await projectFile()),{pri:true,icon:'save'})),
    h('h3',null,'Every page as a picture'),h('p',{class:'note'},`${doc.pages.length} page${doc.pages.length>1?'s':''}, saved together as PNG files in a zip.`),h('div',{class:'row'},mkB('Save all pages',async()=>{const fs=[];for(const[i,p]of doc.pages.entries()){const f=p.frames[p.frame];fs.push([`${String(i+1).padStart(2,'0')}-${slug(p.name)}.png`,await toBlob(flat(f))]);if(f!==F())packFrame(f)}await saveFile(base+'-pages.zip',await zip(fs))},{icon:'save'}))];
  const video=()=>videoView(base,mkB);
  const fill=()=>body.replaceChildren(...h('div',null,({image,project,video})[exTab]()).childNodes);fill();
  modal('Export and save',[seg([['image','Picture'],['video','Animation'],['project','Whole project']],()=>exTab,v=>{exTab=v;fill()}),body],{shut:()=>vidStop()});
}
