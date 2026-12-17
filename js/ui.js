/* ui.js: toolbar, floating bar, side panels, menus, dialogs and shortcuts. */
'use strict';
const IC={
  select:'<path d="M5 3l14 8-6.5 1.5L9 19z"/>',
  lasso:'<path d="M12 4c5 0 8.5 2.4 8.5 5.6S17 15.5 12 15.5 3.5 13 3.5 9.6 7 4 12 4z" stroke-dasharray="3.2 3"/><path d="M8 15c-1.8 1-2 3.2.2 3.6s2.8 1.8 1.2 3"/>',
  pen:'<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="m14 7 3 3"/>',line:'<path d="M5 19 19 5"/>',arrow:'<path d="M5 19 19 5"/><path d="M10 5h9v9"/>',
  rect:'<rect x="4" y="6" width="16" height="12" rx="1.5"/>',ellipse:'<circle cx="12" cy="12" r="8"/>',tri:'<path d="M12 4.5 20 19H4z"/>',
  bucket:'<path d="m11 3 8.5 8.5-7.5 7.5a1.5 1.5 0 0 1-2 0L4 13a1.5 1.5 0 0 1 0-2z"/><path d="M4 12h15"/><path d="M20.5 15.5c1 1.6 1.5 2.5 1.5 3.2a1.5 1.5 0 0 1-3 0c0-.7.5-1.6 1.5-3.2z"/>',
  text:'<path d="M5 7V5h14v2"/><path d="M12 5v14"/><path d="M9 19h6"/>',
  comic:'<path d="M4 5h16v11h-8l-4.5 4V16H4z"/><path d="M8 9h8M8 12h5"/>',
  eraser:'<path d="M9 20h11"/><path d="m4.6 14.6 9-9a2 2 0 0 1 2.8 0l2 2a2 2 0 0 1 0 2.8L11 18H8z"/><path d="m9 10 5 5"/>',
  brushes:'<path d="M14 4 20 10 12.5 16 8 11.5z"/><path d="M8 11.5C5 12 5.5 15 3 18c3.5 1.5 8 .5 9.5-2"/>',
  assist:'<path d="M3.5 14c1-6 5-9.5 8-7.5"/><circle cx="15" cy="14" r="5.5"/><path d="M4 18.5c.6-.4 1.2-.4 2 .1"/>',
  guide:'<path d="M3 9h18"/><path d="M12 9 4 20M12 9l8 11M12 9v11"/><circle cx="12" cy="9" r="1.6"/>',
  cube:'<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',
  film:'<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M8 5v14M16 5v14M3.5 9.7H8M3.5 14.3H8M16 9.7h4.5M16 14.3h4.5"/>',
  undo:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',redo:'<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',
  del:'<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="m6 7 1 13h10l1-13"/>',clear:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="m10 12 4 4m0-4-4 4"/>',save:'<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>',
  layers:'<path d="m12 4 9 5-9 5-9-5z"/><path d="m3 14 9 5 9-5"/>',sliders:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  x:'<path d="m6 6 12 12M18 6 6 18"/>',plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',fit:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',eyeoff:'<path d="M4 4l16 16"/><path d="M9.5 5.9A9 9 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-3 3.7M6 7.8A17 17 0 0 0 2.5 12S6 18.5 12 18.5a9 9 0 0 0 3.5-.7"/>',
  lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',unlock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/>',
  grip:'<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" stroke-width="2.6"/>',up:'<path d="m6 15 6-6 6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',dup:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  vec:'<path d="M5 18C6 8 18 16 19 6"/><rect x="3" y="17" width="4" height="4"/><rect x="17" y="3" width="4" height="4"/>',paint:'<path d="M4 17c3-8 6 4 9-4s5-5 7-6"/>',merge:'<path d="M12 4v10"/><path d="m8 10 4 4 4-4"/><path d="M5 20h14"/>',
  play:'<path d="M7 4.5 19 12 7 19.5z"/>',pause:'<path d="M8 5v14M16 5v14"/>',prev:'<path d="M18 5 9 12l9 7zM6 5v14"/>',next:'<path d="m6 5 9 7-9 7zM18 5v14"/>',sound:'<path d="M4 9.5v5h4l5 4v-13l-5 4z"/><path d="M16.5 9a4.5 4.5 0 0 1 0 6"/>',
  pick:'<path d="m13 7 4 4"/><path d="M14.5 5.5a2.5 2.5 0 0 1 4 4L16 12l-4-4z"/><path d="m12.5 8.5-8 8V20H8l8-8"/>',clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',file:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>',open:'<path d="M3.5 18V6h6l2 2.5h9V18z"/>',image:'<rect x="3.5" y="5" width="17" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 5-4 3.5 2.5L16 12l4.5 4"/>',key:'<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h.01M11 10h.01M15 10h.01M8 14h8"/>',flipx:'<path d="M12 4v16M9 7 3.5 17H9zM15 7l5.5 10H15z"/>',flipy:'<path d="M4 12h16M7 9 17 3.5V9zM7 15l10 5.5V15z"/>',warp:'<path d="M4 6c5-3 11 3 16 0v12c-5 3-11-3-16 0z"/><path d="M12 6v12M4 12c5-3 11 3 16 0"/>'
};
const svg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
function h(tag,props,...kids){
  const e=document.createElement(tag);for(const k in props||{}){const v=props[k];if(v==null||v===false)continue;if(k==='class')e.className=v;else if(k==='html')e.innerHTML=v;else if(k.startsWith('on')||['value','checked','disabled','title','type','hidden','tabIndex','min','max','step','htmlFor','width','height','textContent','draggable'].includes(k))e[k]=v;else e.setAttribute(k,v)}
  e.append(...kids.flat(3).filter(x=>x!=null&&x!==false));return e;
}
let cid=0;
const pct=v=>Math.round(v*100)+'%',px=v=>(v<10?+(+v).toFixed(1):Math.round(v))+' px',num=v=>''+(+(+v).toFixed(2));
const fillR=r=>r.style.setProperty('--p',(r.value-r.min)/(r.max-r.min)*100+'%');
/* Slider. Sizes use a curved scale so small values are easy to hit. */
function sl(label,get,set,o={}){
  const{min=0,max=1,step=.01,fmt=pct,curve=1,end,cls='ctl'}=o,id='c'+(++cid),to=v=>Math.pow((v-min)/(max-min),1/curve),from=t=>{const v=min+Math.pow(t,curve)*(max-min);return clamp(Math.round(v/step)*step,min,max)};
  const b=h('b',null,fmt(get())),r=h('input',{type:'range',id,min:0,max:1,step:.001,value:to(get()),'aria-label':label});
  r.sync=()=>{if(document.activeElement===r&&r.matches(':active'))return;r.value=to(get());b.textContent=fmt(get());fillR(r)};
  r.oninput=()=>{set(from(+r.value));b.textContent=fmt(get());fillR(r);r.setAttribute('aria-valuetext',fmt(get()))};r.onchange=()=>{if(end)end();r.blur()};fillR(r);
  const w=h('div',{class:cls},h('span',null,h('label',{htmlFor:id},label),b),r);w.sync=r.sync;return w;
}
const tg=(label,get,set,title)=>{const b=h('button',{class:'tg',type:'button',role:'switch','aria-checked':''+!!get(),title,onclick:()=>{set(!get());b.setAttribute('aria-checked',''+!!get())}},h('span',null,label),h('i'));return b};
const seg=(opts,get,set,label)=>{const w=h('div',{class:'seg',role:'group','aria-label':label},opts.map(([k,n,ic])=>h('button',{type:'button','aria-pressed':''+(get()===k),title:n,'aria-label':n,html:ic?svg(ic):null,onclick:e=>{set(k);for(const b of w.children)b.setAttribute('aria-pressed',''+(b===e.currentTarget))}},ic?null:n)));return label?h('div',{class:'ctl',style:'gap:5px'},h('span',null,label),w):w};
const sel=(label,opts,get,set)=>{const id='c'+(++cid),s=h('select',{class:'field',id,onchange:()=>set(s.value)},opts.map(([k,n])=>h('option',{value:k},n)));s.value=get();return h('div',{class:'ctl',style:'gap:5px'},h('span',null,h('label',{htmlFor:id},label)),s)};
const bt=(label,fn,o={})=>{const b=h('button',{class:'b'+(o.pri?' pri':''),type:'button',title:o.title,disabled:o.dis,onclick:fn,html:o.icon?svg(o.icon):null});b.append(label);return b};
const ib=(ic,title,fn,o={})=>h('button',{class:'btn'+(o.cls?' '+o.cls:''),type:'button',title,'aria-label':o.label||title.replace(/ \(.*\)$/,''),'aria-pressed':o.on==null?null:''+!!o.on,disabled:o.dis,onclick:fn,html:svg(ic),id:o.id});
const more=(t,...k)=>h('details',null,h('summary',null,t),h('div',null,k));

/* ---------- toolbar ---------- */
const TOOLS=[['select','Select and move','1, V'],['lasso','Lasso select','Q'],0,['pen','Draw with the current brush','2, P'],['line','Line','3, L'],['arrow','Arrow','4'],['rect','Rectangle','5, R'],['ellipse','Circle','6, O'],['tri','Triangle','7'],['bucket','Fill an enclosed area','G'],['text','Text','8, T'],['comic','Comic: panels, bubbles, action lines','C'],['eraser','Eraser','9, E']];
const TOOLN={pen:'Brush',select:'Select',lasso:'Lasso',line:'Line',arrow:'Arrow',rect:'Rectangle',ellipse:'Circle',tri:'Triangle',bucket:'Fill',text:'Text',comic:'Comic',eraser:'Eraser',pick:'Pick a colour'};
function buildBars(){
  const t=$('#tools');TOOLS.forEach(q=>{if(!q)return t.append(h('span',{class:'sep'}));t.append(h('button',{class:'btn','data-tool':q[0],title:`${q[1]} (${q[2]})`,'aria-label':q[1],'aria-pressed':'false',html:svg(q[0]),onclick:()=>{const again=S.tool===q[0];setTool(q[0]);if(again||q[0]==='comic'&&!S.right)openRight('tool',again)}}))});
  t.append(h('span',{class:'sep'}),
    ib('brushes','Brush library (B)',()=>openRight('brushes',true),{id:'tBr',cls:'tog',on:false}),
    ib('assist','Shape assist: draw, then hold still to snap to a clean shape (H)',()=>{S.assist=!S.assist;toast(S.assist?'Shape assist on. Draw a shape and hold still at the end to clean it up.':'Shape assist off. Lines stay exactly as drawn.');uiState();refreshCtx()},{id:'tAs',cls:'tog',on:true,label:'Shape assist'}),
    ib('guide','Drawing guides (\')',toggleGuides,{id:'tGu',cls:'tog',on:false,label:'Drawing guides'}),
    ib('cube','3D references and model painting (3D)',()=>openRight('3d',true),{id:'t3d',cls:'tog',on:false,label:'3D and references'}),
    ib('film','Animation timeline (A)',()=>setAnim(!doc.anim.on),{id:'tAn',cls:'tog',on:false,label:'Animation'}));
  const a=$('#acts');a.append(ib('undo','Undo (Ctrl+Z)',undo,{id:'undo'}),ib('redo','Redo (Ctrl+Shift+Z)',redo,{id:'redo'}),h('span',{class:'sep'}),ib('del','Delete selection (Delete)',delSel,{id:'del'}),ib('clear','Clear this layer or page',clearMenu,{id:'clear'}),ib('save','Export and save',()=>exportDlg(),{id:'save'}),h('claude-people'),h('claude-comment'),h('claude-share'));
  $('#cTL').append(h('div',{class:'pill'},ib('layers','Layers and pages (Tab hides panels)',()=>toggleLeft(),{id:'bL',on:false,label:'Layers and pages'})),
    h('div',{class:'pill'},ib('minus','Zoom out (-)',()=>zoomTo(V.z/1.25)),h('button',{class:'btn num',id:'zpct',title:'Zoom to 100%',onclick:()=>zoomTo(1)},'100%'),ib('plus','Zoom in (+)',()=>zoomTo(V.z*1.25)),ib('fit','Fit to screen (0)',fit)));
  $('#cTR').append(h('div',{class:'pill'},ib('clock','Time-lapse of this drawing',tlDlg,{id:'bT'}),ib('sliders','Settings for the current tool',()=>S.right&&S.rview==='tool'?closeRight():openRight('tool'),{id:'bR',on:false,label:'Tool settings'})));
  buildProps();$('#menuBtn').onclick=e=>{e.stopPropagation();projectMenu()};
}
function toggleGuides(){const g=doc.guides;g.on=!g.on;if(g.on&&g.type==='none')g.type='p2';if(g.on)openRight('guides');else if(S.rview==='guides')openRight('tool');uiState();refreshCtx();saveSoon()}

/* ---------- floating bar ---------- */
const GREYS=[['#111111','Black'],['#555555','Dark grey'],['#999999','Grey'],['#d6d6d6','Light grey'],['#ffffff','White']];
let barS=[];
function buildProps(){
  const p=$('#props');barS=[];const keep=x=>(barS.push(x),x);
  p.append(h('button',{class:'chip',id:'chip',title:'Colour settings',onclick:()=>openRight('color',true)},h('i')),
    h('div',{class:'grp'},h('span',{class:'lbl'},'Stroke'),GREYS.map(([c,n])=>h('button',{class:'sw','data-stroke':c,title:n,'aria-label':'Stroke '+n,onclick:()=>setColor(c)},h('i',{style:'background:'+c})))),h('span',{class:'sep'}),
    h('div',{class:'grp'},h('span',{class:'lbl'},'Fill'),h('button',{class:'sw','data-fill':'none',title:'No fill','aria-label':'No fill',onclick:()=>setFill(null)},h('i',{class:'none'})),GREYS.map(([c,n])=>h('button',{class:'sw','data-fill':c,title:n,'aria-label':'Fill '+n,onclick:()=>setFill(c)},h('i',{style:'background:'+c})))),h('span',{class:'sep'}),
    h('div',{class:'grp szs'},h('div',{class:'grp'},[['Thin',6],['Medium',10],['Thick',15]].map(([n,d],i)=>h('button',{class:'sw','data-sz':i,title:n,'aria-label':'Size '+n,onclick:()=>setSize(sizeSet()[i])},h('i',{class:'dot',style:`width:${d}px;height:${d}px`})))),
    keep(sl('Size',size,setSize,{min:1,max:300,step:.5,fmt:px,curve:2.4,cls:'mini'})),
    keep(sl('Opacity',()=>S.op,v=>S.op=v,{min:.02,cls:'mini',end:()=>restyle(()=>({op:S.op}))})),
    keep(sl('Steady',()=>S.stab,v=>S.stab=v,{cls:'mini'})),
    ib('sliders','More settings for this tool',()=>S.right&&S.rview==='tool'?closeRight():openRight('tool'))));
  p.querySelectorAll('.mini')[2].title='Stabiliser: higher values smooth out shaky lines';
}
const sizeSet=()=>S.tool==='eraser'?[12,24,60]:[brush.size/2,brush.size,brush.size*2];
let szT=0;
function setSize(v){v=clamp(v,1,300);if(S.tool==='eraser')S.sizes.erase=v;else S.sizes.draw=v;const o=selObjs();if(o.length){clearTimeout(szT);szT=setTimeout(()=>restyle(s=>s.t==='text'?{}:{w:v}),180)}uiState();inval()}
function setColor(c){S.color=c;if(selObjs().length)restyle(s=>s.t==='bubble'?{s:c}:{s:c});uiState();colSync()}
function setFill(c){S.fill=c;if(selObjs().length)restyle(s=>canFill(s)?{f:c}:{});uiState()}
let colSync=()=>{};
function recent(c){if(S.recent[0]===c)return;S.recent=[c,...S.recent.filter(x=>x!==c)].slice(0,18)}
function pickBrush(b){brush=b;S.sizes.draw=b.size;S.stab=b.stab;setTool('pen',true);refreshCtx();uiState()}

function uiState(){
  if(!doc)return;$('#undo').disabled=!HI.u.length&&!(xf&&xf.touched);$('#redo').disabled=!HI.r.length;$('#del').disabled=!xf;
  $$('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tool===S.tool));$$('[data-stroke]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.stroke===S.color));$$('[data-fill]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.fill===(S.fill||'none')));
  const z=sizeSet();$$('[data-sz]').forEach(b=>b.setAttribute('aria-pressed',Math.abs(z[b.dataset.sz]-size())<.26));barS.forEach(s=>s.sync());$('#chip i').style.background=S.color;
  const on=(id,v)=>$(id).setAttribute('aria-pressed',!!v);on('#tAs',S.assist);on('#tGu',doc.guides.on);on('#tBr',S.right&&S.rview==='brushes');on('#t3d',S.right&&S.rview==='3d'||R3.show&&R3.canvas);on('#tAn',doc.anim.on);on('#bL',S.left);on('#bR',S.right&&S.rview==='tool');cursor();
}
function setTool(t,keep){
  finishText();if(t!==S.tool){if(!(t==='select'&&S.tool==='lasso'||t==='lasso'&&S.tool==='select'))dropSel();if(t!=='pick')S.prev=t;else S.prev=S.tool;S.tool=t}
  if(!keep&&S.rview!=='tool'){S.rview='tool'}S.selMode=t==='lasso'?'lasso':'rect';uiState();refreshCtx();inval();
}

/* ---------- panels ---------- */
const narrow=()=>innerWidth<=780;
function toggleLeft(v=!S.left){S.left=v;if(v&&narrow())S.right=false;showPanels()}
function openRight(v,toggle){if(toggle&&S.right&&S.rview===v)return closeRight();S.right=true;S.rview=v;if(narrow())S.left=false;showPanels()}
function closeRight(){S.right=false;if(S.rview!=='tool')S.rview='tool';showPanels()}
function showPanels(){$('#left').hidden=!S.left;$('#right').hidden=!S.right;if(S.left)refreshLeft();refreshCtx();uiState();inval()}
const head=(title,close)=>h('div',{class:'ph'},h('h2',null,title),ib('x','Close panel',close));
function refreshAll(){onionKey='';refreshLeft();refreshCtx();refreshTime();uiState();inval()}
function refreshLayers(){refreshLeft();uiState()}

function refreshLeft(){
  if(!S.left)return;const el=$('#left'),top=el.scrollTop,tab=(k,n)=>h('button',{role:'tab','aria-selected':''+(S.ltab===k),onclick:()=>{S.ltab=k;refreshLeft()}},n);
  el.replaceChildren(h('div',{class:'ph',style:'padding-left:8px'},h('div',{class:'tabs',role:'tablist'},tab('layers','Layers'),tab('pages',`Pages (${doc.pages.length})`)),ib('x','Close panel',()=>toggleLeft(false))),...(S.ltab==='layers'?layersView():pagesView()));el.scrollTop=top;drawThumbs();
}
function layersView(){
  const ls=LS(),a=P().act,rows=ls.map((l,i)=>{
    const nm=h('input',{class:'nm',value:l.name,'aria-label':'Layer name',readOnly:true,title:'Double-click to rename',ondblclick:()=>{nm.readOnly=false;nm.focus();nm.select()},onblur:()=>{nm.readOnly=true;const v=nm.value.trim();if(v&&v!==l.name)struct(()=>l.name=v)},onkeydown:e=>{e.stopPropagation();if(e.key==='Enter')nm.blur();if(e.key==='Escape'){nm.value=l.name;nm.blur()}}});nm.readOnly=true;
    const bl=BLENDS.find(b=>b[0]===l.blend)[1],row=h('div',{class:'ly'+(i===a?' on':''),'data-i':i,onclick:e=>{if(e.target.closest('.btn'))return;if(P().act!==i){dropSel();P().act=i;refreshLayers();saveSoon()}}},
      h('div',{class:'grip',html:svg('grip'),title:'Drag to reorder',onpointerdown:e=>dragLayer(e,i)}),h('canvas',{width:96,height:Math.round(96*Math.min(1.1,doc.h/doc.w)),'data-lid':l.id}),
      h('div',null,nm,h('small',null,(l.type==='vector'?'Vector':'Paint')+(l.blend!=='source-over'?', '+bl:'')+(l.op<1?', '+pct(l.op):''))),
      ib(l.lock?'lock':'unlock',l.lock?'Unlock layer':'Lock layer',()=>{struct(()=>l.lock=!l.lock)},{cls:l.lock?'':'off'}),ib(l.vis?'eye':'eyeoff',l.vis?'Hide layer':'Show layer',()=>{struct(()=>l.vis=!l.vis)},{cls:l.vis?'':'off'}));
    return row}).reverse();
  const l=L(),i=LS().indexOf(l);
  return[h('div',{class:'pb',style:'padding-bottom:4px'},h('div',{class:'row eq'},bt('Paint',()=>addLayer('paint'),{icon:'plus',title:'Add a paint layer for brushes, fills and textures'}),bt('Vector',()=>addLayer('vector'),{icon:'plus',title:'Add a vector layer for lines and shapes you can reshape later'}))),
    h('div',{class:'lay'},rows),
    h('div',{class:'lx'},sl('Layer opacity',()=>l.op,v=>{structBegin();l.op=v;inval()},{end:()=>{structEnd();refreshLeft()}}),sel('Blend mode',BLENDS,()=>l.blend,v=>struct(()=>l.blend=v)),
      h('div',{class:'row'},ib('up','Move layer up',()=>moveLayer(i,i+1),{dis:i>=ls.length-1}),ib('down','Move layer down',()=>moveLayer(i,i-1),{dis:i<1}),ib('dup','Duplicate layer',()=>dupLayer()),ib('merge','Merge with the layer below',()=>mergeDown(),{dis:i<1}),ib('del','Delete layer',()=>delLayer(),{dis:ls.length<2})),
      l.type==='paint'?tg('Lock transparent areas',()=>l.alock,v=>struct(()=>l.alock=v),'Paint only where this layer already has paint'):bt('Turn into paint layer',()=>rasterize(),{title:'Needed for smudging. Lines stop being editable.'}),
      doc.anim.on&&P().frames.length>1?tg('Same on every frame',()=>l.shared,v=>setShared(l,v),'Use for backgrounds'):null)];
}
function dragLayer(e,i){
  e.preventDefault();e.stopPropagation();const g=e.currentTarget,rows=$$('#left .ly');let to=i;g.setPointerCapture(e.pointerId);
  const clear=()=>rows.forEach(r=>r.classList.remove('drop','dropb'));
  g.onpointermove=q=>{clear();to=i;for(const r of rows){const b=r.getBoundingClientRect(),k=+r.dataset.i;if(q.clientY>b.top&&q.clientY<b.bottom&&k!==i){to=k;r.classList.add(k>i?'drop':'dropb')}}};
  g.onpointerup=g.onpointercancel=()=>{clear();g.onpointermove=g.onpointerup=g.onpointercancel=null;if(to!==i)moveLayer(i,to)};
}
function pagesView(){
  const p=P();
  return[h('div',{class:'pgs'},doc.pages.map((q,i)=>h('button',{class:'pg'+(i===doc.page?' on':''),onclick:()=>goPage(i),title:q.name},h('canvas',{width:220,height:Math.round(220*doc.h/doc.w),'data-pg':q.id}),h('span',null,q.name)))),
    h('div',{class:'lx'},h('div',{class:'row eq'},bt('Add page',()=>addPage(),{icon:'plus'}),bt('Duplicate',()=>dupPage(),{icon:'dup'})),
      h('div',{class:'ctl',style:'gap:5px'},h('span',null,h('label',{htmlFor:'pgName'},'Page name')),h('input',{class:'field',id:'pgName',value:p.name,onchange:e=>{const v=e.target.value.trim();if(v)struct(()=>p.name=v)},onkeydown:e=>{e.stopPropagation();if(e.key==='Enter')e.target.blur()}})),
      h('div',{class:'row'},ib('up','Move page earlier',()=>movePage(-1),{dis:!doc.page}),ib('down','Move page later',()=>movePage(1),{dis:doc.page>=doc.pages.length-1}),ib('del','Delete page',()=>delPage(),{dis:doc.pages.length<2})),
      h('h3',null,'New comic page'),h('div',{class:'row'},LAYOUTS.map(([n,r])=>h('button',{class:'b',title:'Add a page with this panel layout','aria-label':'Comic page '+n,style:'padding:5px',onclick:()=>addPage(r)},layoutIcon(r)))))];
}
function layoutIcon(rows){const s=['<svg viewBox="0 0 24 24" style="width:30px;height:30px">'],H=20/rows.length;rows.forEach((r,j)=>{const t=r.reduce((a,b)=>a+b);let x=2;for(const c of r){const w=20*c/t;s.push(`<rect x="${x+.6}" y="${2+j*H+.6}" width="${w-1.2}" height="${H-1.2}" rx=".5"/>`);x+=w}});return h('span',{html:s.join('')+'</svg>',style:'display:grid'})}
function addPage(layout){stopPlay();dropSel();const f=F();struct(()=>{const p=newPage((layout?'Comic page ':'Page ')+(doc.pages.length+1));if(layout)comicLayout(layout,p.frames[0].layers[1]);doc.pages.splice(doc.page+1,0,p);doc.page++});packFrame(f);refreshAll()}
function dupPage(){dropSel();const f=F();struct(()=>{const s=P(),map=new Map(),p={id:uid(),name:s.name+' copy',frame:s.frame,act:s.act,frames:s.frames.map(q=>({id:uid(),layers:q.layers.map(l=>{if(!map.has(l))map.set(l,copyLayer(l));return map.get(l)})}))};doc.pages.splice(doc.page+1,0,p);doc.page++});packFrame(f);refreshAll()}
function delPage(){if(doc.pages.length<2)return;struct(()=>{doc.pages.splice(doc.page,1);doc.page=clamp(doc.page,0,doc.pages.length-1)});toast('Page deleted','Undo',undo)}
function movePage(d){struct(()=>{const[p]=doc.pages.splice(doc.page,1);doc.page+=d;doc.pages.splice(doc.page,0,p)})}

/* ---------- thumbnails ---------- */
function thumbOf(f){const key=f.layers.map(l=>[l.rev,l.vis,l.op,l.blend].join(':')).join();if(f.th&&f.thk===key)return f.th;f.thk=key;const c=f.th=f.th||mk(220,Math.round(220*doc.h/doc.w));c.height=Math.round(220*doc.h/doc.w);const x=cx2(c);x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.setTransform(c.width/doc.w,0,0,c.height/doc.h,0,0);x.imageSmoothingQuality='medium';compose(x,f);if(f!==F())packFrame(f);return c}
function put(c,src){const x=cx2(c);x.clearRect(0,0,c.width,c.height);x.imageSmoothingQuality='high';x.drawImage(src,0,0,c.width,c.height)}
function drawThumbs(){
  $$('[data-lid]').forEach(c=>{const l=LS().find(q=>q.id===c.dataset.lid);if(!l)return;const x=cx2(c),s=surf(l);x.clearRect(0,0,c.width,c.height);if(s)x.drawImage(s,l.ox*c.width/doc.w,l.oy*c.height/doc.h,s.width*c.width/doc.w,s.height*c.height/doc.h)});
  $$('[data-pg]').forEach(c=>{const p=doc.pages.find(q=>q.id===c.dataset.pg);if(p)put(c,thumbOf(p.frames[p.frame]))});
  $$('[data-fr]').forEach(c=>{const f=P().frames[+c.dataset.fr];if(f)put(c,thumbOf(f))});
}
function thumbs(){if(!drawing())drawThumbs()}

/* ---------- right panel: only what the current choice needs ---------- */
let ctxT=0;
function refreshCtx(){if(!S.right)return;clearTimeout(ctxT);ctxT=setTimeout(drawCtx,0)}
function drawCtx(){
  if(!S.right)return;const el=$('#right'),top=el.scrollTop,open=$$('details[open]>summary',el).map(s=>s.textContent);let t,v;
  if(S.rview==='brushes'){t='Brush library';v=brushesView()}else if(S.rview==='color'){t='Colour';v=colorView()}else if(S.rview==='guides'){t='Guides and symmetry';v=guidesView()}else if(S.rview==='3d'){t='3D and references';v=R3.view()}
  else if(xf){t=xf.kind==='objects'?(xf.objs.length>1?xf.objs.length+' shapes selected':'Shape selected'):'Selection';v=selView()}else{t=TOOLN[S.tool];v=toolView()}
  const same=el.dataset.t===t;el.dataset.t=t;el.replaceChildren(head(t,closeRight),h('div',{class:'pb'},v));if(same){el.scrollTop=top;$$('details>summary',el).forEach(s=>{if(open.includes(s.textContent))s.parentNode.open=true})}else el.scrollTop=0;
}
const colorRow=()=>h('div',{class:'row'},h('button',{class:'b',onclick:()=>openRight('color')},h('i',{style:`width:18px;height:18px;border-radius:5px;border:1px solid #888;background:${S.color}`}),'Colour'),bt('Pick from canvas',()=>setTool('pick'),{icon:'pick',title:'Pick a colour from the drawing (I, or Alt-click)'}));
function toolView(){
  const t=S.tool;
  if(t==='pen')return brushEditor();
  if(t==='eraser'){const v=L().type==='vector';return[v?h('div',null,seg([['object','Whole line'],['cross','To crossing'],['exact','Exact']],()=>S.eraseMode,m=>{S.eraseMode=m;refreshCtx()},'On this vector layer, erase')):null,v?h('p',{class:'note'},{object:'Touch a line or shape to remove all of it.',cross:'Touch a piece of a line to remove it up to where it meets other lines.',exact:'Removes exactly what you rub over and leaves the rest editable.'}[S.eraseMode]):null,sl('Eraser size',()=>S.sizes.erase,setSize,{min:1,max:300,step:1,fmt:px,curve:2.2}),v?null:sl('Edge hardness',()=>S.eraseHard,x=>S.eraseHard=x),v?null:sl('Strength',()=>S.op,x=>{S.op=x;uiState()},{min:.02})]}
  if(['line','arrow','rect','ellipse','tri'].includes(t))return[colorRow(),sl('Line width',()=>S.sizes.draw,setSize,{min:1,max:120,step:.5,fmt:px,curve:2}),sl('Opacity',()=>S.op,v=>{S.op=v;uiState()},{min:.02}),h('h3',null,'Snapping'),tg('Snap to other shapes',()=>S.snapObj,v=>S.snapObj=v),tg('Snap to dots',()=>S.snapGrid,v=>S.snapGrid=v),h('p',{class:'note'},t==='line'||t==='arrow'?'Hold Shift for 45° steps.':'Hold Shift for even sides, Alt to draw from the centre.')];
  if(t==='bucket')return[colorRow(),sl('Colour tolerance',()=>S.tol,v=>S.tol=v,{min:1,max:200,step:1,fmt:num}),sl('Grow under lines',()=>S.grow,v=>S.grow=v,{min:0,max:8,step:1,fmt:px}),tg('Use lines from every layer',()=>S.bucketAll,v=>S.bucketAll=v),h('p',{class:'note'},'Fills land on the nearest paint layer, so line art above stays clean.')];
  if(t==='text')return[colorRow(),sl('Text size',()=>S.textSize,v=>{S.textSize=v},{min:8,max:300,step:1,fmt:px,curve:2}),sel('Font',FONTS,()=>S.font,v=>S.font=v),h('p',{class:'note'},'Click the canvas to type. Enter places the text, Shift+Enter starts a new line. Click text again to edit it.')];
  if(t==='comic')return comicView();
  if(t==='pick')return[h('p',{class:'note'},'Click anywhere on the drawing to use that colour.')];
  return[seg([['select','Box'],['lasso','Lasso']],()=>S.tool,k=>setTool(k)),h('p',{class:'note'},L().type==='vector'?'Click a shape to select it, or drag around several. Double-click a line to reshape it.':'Drag around artwork on "'+L().name+'" to move, resize, rotate or warp it.'),h('div',{class:'row'},bt('Select all on layer',selectAll),bt('Paste',()=>pasteSel(),{dis:!clip})),tg('Keep proportions',()=>S.keepRatio,v=>S.keepRatio=v,'Hold Shift while resizing to switch'),tg('Snap to other shapes',()=>S.snapObj,v=>S.snapObj=v),tg('Snap to dots',()=>S.snapGrid,v=>S.snapGrid=v)];
}
function selView(){
  const ob=xf.kind==='objects',one=ob&&xf.objs.length===1&&xf.objs[0],w=!!xf.mesh;
  return[h('div',{class:'row eq'},bt(w?'Free transform':'Warp',toggleWarp,{icon:'warp',title:'Bend the selection with a grid of points'}),one&&nodesOf(one).length&&!['bubble','text','fx'].includes(one.t)?bt(nodeEd?'Done reshaping':'Reshape',()=>{if(nodeEd){nodeEd=null;refreshCtx();inval()}else startNodes()},{icon:'vec',title:'Drag the points of this line'}):null),
    w?h('p',{class:'note'},'Drag the points to bend it, then apply.'):nodeEd?h('p',{class:'note'},'Drag a point to reshape the line. The rest follows smoothly.'):null,
    xf.touched?h('div',{class:'row eq'},bt('Apply',()=>{const l=xf.l,o=commitXf();nodeEd=null;selectObjs(l,o)},{pri:true,title:'Apply (Enter)'}),bt('Cancel',cancelXf,{title:'Cancel (Esc)'})):null,
    h('div',{class:'row'},ib('flipx','Flip left to right',()=>flipSel('x')),ib('flipy','Flip top to bottom',()=>flipSel('y')),ib('dup','Duplicate (Ctrl+D)',dupSel),ob?ib('up','Bring to front',()=>orderSel(1)):null,ob?ib('down','Send to back',()=>orderSel(-1)):null,ib('del','Delete (Delete)',delSel)),
    tg('Keep proportions',()=>S.keepRatio,v=>S.keepRatio=v,'Hold Shift while resizing to switch'),
    one&&editable(one)?h('div',{class:'ctl',style:'gap:5px'},h('span',null,h('label',{htmlFor:'selTxt'},'Words')),h('textarea',{class:'field',id:'selTxt',rows:3,value:one.text,onkeydown:e=>e.stopPropagation(),onchange:e=>restyle(()=>({text:e.target.value}))})):null,
    one&&editable(one)?sl('Text size',()=>(selObjs()[0]||one).size,v=>{one.size2=v},{min:8,max:300,step:1,fmt:v=>px(one.size2||v),curve:2,end:()=>{const v=one.size2;delete one.size2;if(v)restyle(()=>({size:v}))}}):null,
    one&&editable(one)?sel('Font',FONTS,()=>one.font,v=>restyle(()=>({font:v}))):null,
    one&&one.t==='bubble'?sel('Bubble style',BUBS,()=>one.style,v=>restyle(s=>({style:v,tail:v==='caption'?null:s.tail||[box(s).x+box(s).w*.3,box(s).y+box(s).h*1.5]}))):null,
    one&&one.t==='fx'?sl('Number of lines',()=>one.n,v=>one.n2=v,{min:8,max:240,step:1,fmt:v=>num(one.n2||v),end:()=>{const v=one.n2;delete one.n2;if(v)restyle(()=>({n:v}))}}):null,
    ob?h('p',{class:'note'},'Stroke, fill, size and opacity in the bottom bar now change '+(one?'this shape.':'these shapes.')):null];
}
/* comic */
const BUBS=[['speech','Speech'],['thought','Thought'],['shout','Shout'],['whisper','Whisper'],['caption','Caption box']];
function comicView(){
  const m=S.comic;return[seg([['panel','Panel'],['cut','Split'],['bubble','Bubble'],['lines','Action lines']],()=>m,k=>{S.comic=k;refreshCtx()}),
    m==='panel'?[h('p',{class:'note'},'Drag to draw a panel border, or drop in a layout:'),h('div',{class:'row'},LAYOUTS.map(([n,r])=>h('button',{class:'b',style:'padding:5px',title:'Layout '+n,'aria-label':'Panel layout '+n,onclick:()=>comicLayout(r)},layoutIcon(r))))]:null,
    m==='cut'?h('p',{class:'note'},'Drag a line across a panel to split it in two with a gutter.'):null,
    m==='bubble'?[seg(BUBS,()=>S.bubble,v=>S.bubble=v,'Style'),sl('Text size',()=>S.textSize,v=>S.textSize=v,{min:8,max:120,step:1,fmt:px}),sel('Font',FONTS,()=>S.font==='Inter'?'Patrick Hand':S.font,v=>S.font=v),h('p',{class:'note'},'Drag a bubble, then type. Select it later to move its tail or edit the words.')]:null,
    m==='lines'?[seg([['focus','Focus'],['speed','Speed'],['burst','Burst']],()=>S.fx,v=>S.fx=v,'Type'),sl('Number of lines',()=>S.fxN,v=>S.fxN=v,{min:8,max:240,step:1,fmt:num}),colorRow(),h('p',{class:'note'},'Drag the area the lines should fill.')]:null];
}
/* guides */
function guidesView(){
  const g=doc.guides,up=()=>{inval();uiState();saveSoon()};
  return[tg('Show guide',()=>g.on,v=>{g.on=v;up();refreshCtx()}),sel('Guide type',GTYPES,()=>g.type,v=>{g.type=v;g.on=v!=='none';up();refreshCtx()}),
    g.on&&g.type!=='none'?tg('Strokes follow the guide',()=>g.snap,v=>{g.snap=v;up()}):null,
    g.on&&g.type==='parallel'?[sl('Angle',()=>g.ang,v=>{g.ang=v;up()},{min:-90,max:90,step:1,fmt:v=>Math.round(v)+'°'}),tg('Include crossing lines',()=>g.cross,v=>{g.cross=v;up()})]:null,
    g.on&&g.type!=='none'?h('p',{class:'note'},({p3:'Drag the white points to set the horizon and depth.',p2:'Drag the white points to set the horizon. Hold Shift to tilt it.',ellipse:'Drag the points to size and turn the ellipse. Strokes follow it at any distance.',fish:'Drag the edge point to change the lens size.',parallel:'Drag the white point to turn the lines.'}[g.type]||'Drag the white point to move it.')+' The points show only while this panel is open.'):null,
    bt('Reset guide position',()=>{const d=defGuides(doc.w,doc.h);Object.assign(g,{vp:d.vp,one:d.one,ell:d.ell,fish:d.fish,sc:d.sc,ang:d.ang});up();refreshCtx()}),
    h('h3',null,'Symmetry'),sel('Mirror strokes',[['none','Off'],['v','Left and right'],['h','Top and bottom'],['quad','Four corners'],['radial','Around a centre'],['kaleido','Kaleidoscope']],()=>g.sym,v=>{g.sym=v;up();refreshCtx()}),
    ['radial','kaleido'].includes(g.sym)?sl('Copies',()=>g.symN,v=>{g.symN=v;up()},{min:2,max:16,step:1,fmt:num}):null,
    h('h3',null,'Repeating pattern'),tg('Wrap-around tiling',()=>g.wrap,v=>{g.wrap=v;if(v&&fitted)zoomTo(V.z*.5);else if(!v)fit();up();refreshCtx()}),g.wrap?h('p',{class:'note'},'The dashed box is one tile. Paint over any edge and it continues on the other side.'):null,
    h('h3',null,'Snapping'),tg('Snap to other shapes',()=>S.snapObj,v=>S.snapObj=v),tg('Snap to dots',()=>S.snapGrid,v=>S.snapGrid=v)];
}
/* brushes */
function brushesView(){
  const cats=[...new Set(brushes().map(b=>b.cat))];
  return[h('div',{class:'row eq'},bt('New brush',()=>studio(),{icon:'plus',pri:true}),bt('Edit brush',()=>openRight('tool'),{icon:'sliders'})),
    cats.map(c=>[h('h3',null,c),h('div',{class:'lib'},brushes().filter(b=>b.cat===c).map(b=>{const k=h('canvas',{width:232,height:68});requestAnimationFrame(()=>previewBrush(k,b));return h('button',{class:'bt','aria-pressed':''+(b.id===brush.id),title:b.name,onclick:()=>{pickBrush(b)}},k,h('span',null,b.name))}))])];
}
const TIPS=[['round','Round'],['square','Square'],['chalk','Chalk'],['bristle','Bristle'],['splat','Splatter']],GRAINS=[['paper','Paper'],['canvas','Canvas'],['speckle','Speckle'],['halftone','Halftone']];
function brushCtl(get,set){/* shared by the side panel and the studio */
  const b=get(),s=(n,k,o)=>sl(n,()=>get()[k],v=>set(k,v),o),part=b.type==='particle',sm=b.type==='smudge';
  return[sm?s('Strength','strength'):s('Flow','flow',{min:.01}),b.tip==='round'?s('Edge hardness','hard'):null,s('Spacing','space',{min:.02,max:3,curve:2.5}),
    sm?null:more('Tip',sel('Shape',b.custom?[...TIPS,['custom','My own tip']]:TIPS,()=>b.tip,v=>set('tip',v,true)),s('Roundness','round',{min:.05}),s('Angle','angle',{min:-90,max:90,step:1,fmt:v=>Math.round(v)+'°'}),tg('Turn with the stroke',()=>get().follow,v=>set('follow',v))),
    sm?null:more('Texture',s('Grain','grain'),sel('Surface',GRAINS,()=>b.grainType,v=>set('grainType',v))),
    more('Pressure',s('Pressure changes size','pSize'),s('Pressure changes flow','pFlow'),s('Taper the ends','taper'),h('p',{class:'note'},'Without a pen, drawing speed stands in for pressure.')),
    sm?null:more('Scatter and variety',s('Scatter','scatter',{max:8,curve:2}),s('Dabs at a time','count',{min:1,max:8,step:1,fmt:num}),s('Vary size','jSize'),s('Vary angle','jAngle'),s('Vary flow','jFlow'),s('Vary tone','jTone')),
    part?more('Particles',s('Speed','speed',{min:.2,max:14,step:.1,fmt:num}),s('Gravity','grav',{min:-.6,max:.8,fmt:num}),s('Life','life',{min:4,max:80,step:1,fmt:num})):null];
}
let mineT=0;
function tweak(k,v,redraw){brush={...brush,[k]:v};if(BUILT.some(b=>b.id===brush.id))EDITS[brush.id]=brush;else{MINE=MINE.map(b=>b.id===brush.id?brush:b);clearTimeout(mineT);mineT=setTimeout(saveMine,500)}const c=$('#bPrev');if(c)previewBrush(c,brush);if(redraw)refreshCtx()}
function brushEditor(){
  const c=h('canvas',{class:'prev',id:'bPrev',width:512,height:128,'aria-label':'Sample of '+brush.name});requestAnimationFrame(()=>previewBrush(c,brush));const mine=MINE.some(b=>b.id===brush.id);
  return[c,h('div',{class:'row'},h('strong',{style:'flex:1;font-size:15px'},brush.name),bt('Library',()=>openRight('brushes'),{icon:'brushes'})),colorRow(),
    sl('Size',size,v=>setSize(v),{min:1,max:300,step:.5,fmt:px,curve:2.4}),brush.type==='smudge'?null:sl('Opacity',()=>S.op,v=>{S.op=v;uiState()},{min:.02}),
    h('h3',null,'Line quality'),sl('Stabiliser',()=>S.stab,v=>{S.stab=v;uiState()}),sl('Smoothing',()=>S.smooth,v=>S.smooth=v),tg('Shape assist',()=>S.assist,v=>{S.assist=v;uiState()},'Draw a shape and hold still to clean it up'),
    h('h3',null,'Brush'),...brushCtl(()=>brush,tweak),
    h('div',{class:'row eq'},bt('Save as new',()=>studio(brush)),mine?bt('Delete',()=>{MINE=MINE.filter(b=>b.id!==brush.id);saveMine();pickBrush(BUILT[0]);openRight('brushes')},{icon:'del'}):bt('Reset',()=>{delete EDITS[brush.id];pickBrush(BUILT.find(b=>b.id===brush.id)||BUILT[0])},{dis:!EDITS[brush.id]}))];
}
function studio(from){
  let b=br({...(from||BUILT.find(x=>x.id==='round')),id:'my-'+uid(),cat:'My brushes',name:from?from.name+' 2':'My brush'});
  const ctl=h('div'),big=h('canvas',{class:'prev',width:840,height:200,style:'height:100px'}),pad=h('canvas',{class:'pad',width:840,height:420,'aria-label':'Try the brush here'}),tip=h('canvas',{class:'pad',width:128,height:128,style:'width:112px;height:112px;border-radius:10px','aria-label':'Draw your own brush tip'}),name=h('input',{class:'field',id:'bName',value:b.name,maxLength:30,oninput:()=>b.name=name.value});
  const draw=()=>previewBrush(big,b,'#f2f2f2',true),set=(k,v,re)=>{b={...b,[k]:v};draw();if(re)fillC()};
  const fillC=()=>ctl.replaceChildren(...h('div',null,h('div',{class:'ctl',style:'gap:5px'},h('span',null,h('label',{htmlFor:'bName'},'Name')),name),seg([['stamp','Paint'],['smudge','Smudge'],['particle','Particle']],()=>b.type,v=>set('type',v,true),'Kind'),sl('Size',()=>b.size,v=>set('size',v),{min:1,max:300,step:1,fmt:px,curve:2.2}),...brushCtl(()=>b,set)).childNodes);
  ctl.className='pb';ctl.style.padding='0';fillC();draw();
  const tx=cx2(tip);tx.fillStyle='#fff';tx.fillRect(0,0,128,128);let tl=null;const tp=e=>{const r=tip.getBoundingClientRect();return[(e.clientX-r.left)/r.width*128,(e.clientY-r.top)/r.height*128]};
  tip.onpointerdown=e=>{tip.setPointerCapture(e.pointerId);tl=tp(e);tip.onpointermove(e)};tip.onpointermove=e=>{if(!tl)return;const p=tp(e);tx.lineWidth=12;tx.lineCap='round';tx.beginPath();tx.moveTo(...tl);tx.lineTo(p[0]+.01,p[1]);tx.stroke();tl=p};
  tip.onpointerup=()=>{tl=null;const o=mk(128,128),x=cx2(o),im=tx.getImageData(0,0,128,128);for(let i=0;i<im.data.length;i+=4){im.data[i+3]=255-im.data[i];im.data[i]=im.data[i+1]=im.data[i+2]=0}x.putImageData(im,0,0);b={...b,custom:o.toDataURL(),tip:'custom'};draw();fillC()};
  tipReady=draw;
  const px2=cx2(pad);px2.fillStyle='#fff';px2.fillRect(0,0,840,420);let st=null,base=null;const pp=e=>{const r=pad.getBoundingClientRect();return[(e.clientX-r.left)/r.width*840,(e.clientY-r.top)/r.height*420]};
  const lay=()=>{if(b.type!=='smudge'){px2.drawImage(base,0,0);layBuf(px2,st.buf,{x0:0,y0:0,x1:840,y1:420},{op:b.op,grain:b.grain,grainType:b.grainType})}};
  pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);base=mk(840,420);cx2(base).drawImage(pad,0,0);st=new Stroke({b,color:S.color==='#ffffff'?'#111111':S.color,size:b.size,buf:mk(840,420),live:pad,w:840,h:420,seed:Math.random()*1e6|0});st.point(...pp(e),1);lay()};
  pad.onpointermove=e=>{if(!st)return;st.point(...pp(e),e.pointerType==='pen'?e.pressure:.8);st.tick();lay()};pad.onpointerup=()=>{if(!st)return;st.finish();lay();st=null};
  modal('Brush studio',h('div',{class:'two'},ctl,h('div',null,h('h3',null,'Sample stroke'),big,h('h3',null,'Try it'),pad,h('div',{class:'row'},bt('Wipe',()=>{px2.globalAlpha=1;px2.fillStyle='#fff';px2.fillRect(0,0,840,420)})),h('h3',null,'Draw your own tip'),h('div',{class:'row',style:'flex-wrap:nowrap;align-items:flex-start'},tip,h('div',{style:'display:grid;gap:8px'},h('p',{class:'note'},'Sketch a mark here and the brush repeats it along the stroke.'),bt('Clear tip',()=>{tx.fillStyle='#fff';tx.fillRect(0,0,128,128);b={...b,tip:'round',custom:null};draw();fillC()}))),
    h('div',{class:'row eq',style:'margin-top:6px'},bt('Cancel',closeDlg),bt('Save brush',()=>{b.name=name.value.trim()||'My brush';MINE=[...MINE,b];saveMine();closeDlg();pickBrush(b);if(S.right)openRight('tool');toast('Saved "'+b.name+'" to My brushes')},{pri:true})))),{wide:true});
}
/* colour */
const hsv=(h1,s,v)=>{const f=n=>{const k=(n+h1/60)%6;return v-v*s*Math.max(0,Math.min(k,4-k,1))};return'#'+[f(5),f(3),f(1)].map(x=>Math.round(x*255).toString(16).padStart(2,'0')).join('')};
const toHsv=c=>{const n=parseInt(c.slice(1),16),r=(n>>16)/255,g=(n>>8&255)/255,b=(n&255)/255,v=Math.max(r,g,b),d=v-Math.min(r,g,b);let q=0;if(d)q=v===r?(g-b)/d%6:v===g?(b-r)/d+2:(r-g)/d+4;return[mod(q*60,360),v?d/v:0,v]};
const PAL=['#111111','#3a3a3a','#555555','#7a7a7a','#999999','#b8b8b8','#d6d6d6','#efefef','#ffffff','#7b2d26','#c0392b','#e67e22','#f1c40f','#7cb342','#1e8449','#148f9c','#2d6cdf','#6c3fb5','#f3b6b0','#f8d7a8','#fbefa6','#cfe6b4','#a9dcd2','#b4d3f5','#d2c3f0','#e9b8d8','#8d6748'];
let colFor='stroke',hue=0;
function colorView(){
  const cur=()=>colFor==='stroke'?S.color:S.fill||'#ffffff',set=c=>colFor==='stroke'?setColor(c):setFill(c);let[h0,s0,v0]=toHsv(cur());if(s0>.02)hue=h0;
  const sv=h('canvas',{class:'sv',width:256,height:150,'aria-label':'Shade'}),hex=h('input',{class:'field',id:'hex',value:cur(),maxLength:7,spellcheck:'false',style:'width:110px',onkeydown:e=>{e.stopPropagation();if(e.key==='Enter')e.target.blur()},onchange:()=>{let v=hex.value.trim();if(!v.startsWith('#'))v='#'+v;if(/^#[0-9a-f]{3}$/i.test(v))v='#'+[...v.slice(1)].map(c=>c+c).join('');if(/^#[0-9a-f]{6}$/i.test(v))set(v.toLowerCase());else toast('Colours look like #3366cc');draw()}});
  const draw=()=>{const x=cx2(sv),[q,s,v]=toHsv(cur());x.fillStyle=hsv(hue,1,1);x.fillRect(0,0,256,150);let g=x.createLinearGradient(0,0,256,0);g.addColorStop(0,'#fff');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,256,150);g=x.createLinearGradient(0,0,0,150);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(0,0,256,150);x.beginPath();x.arc(clamp(s*256,7,249),clamp((1-v)*150,7,143),6,0,TAU);x.lineWidth=3.5;x.strokeStyle='#000';x.stroke();x.lineWidth=2;x.strokeStyle='#fff';x.stroke();if(document.activeElement!==hex)hex.value=cur();$$('.pal button',$('#right')).forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===cur()))};
  let dn=false;const mv=e=>{if(!dn)return;const r=sv.getBoundingClientRect(),c=hsv(hue,clamp((e.clientX-r.left)/r.width,0,1),1-clamp((e.clientY-r.top)/r.height,0,1));if(colFor==='stroke')S.color=c;else S.fill=c;uiState();draw()};
  sv.onpointerdown=e=>{dn=true;sv.setPointerCapture(e.pointerId);mv(e)};sv.onpointermove=mv;sv.onpointerup=()=>{dn=false;set(cur());recent(cur())};
  const hr=h('input',{type:'range',class:'hue',min:0,max:360,value:hue,'aria-label':'Hue',oninput:()=>{hue=+hr.value;const[,s,v]=toHsv(cur()),c=hsv(hue,s||.8,v<.06?.8:v);if(colFor==='stroke')S.color=c;else S.fill=c;uiState();draw()},onchange:()=>set(cur())});
  const pal=a=>h('div',{class:'pal'},a.map(c=>h('button',{'data-c':c,style:'background:'+c,title:c,'aria-label':'Colour '+c,onclick:()=>{set(c);const[q,s]=toHsv(c);if(s>.02){hue=q;hr.value=q}draw()}})));
  colSync=()=>{if(S.right&&S.rview==='color'&&sv.isConnected)draw()};requestAnimationFrame(draw);
  return[seg([['stroke','Stroke'],['fill','Fill']],()=>colFor,k=>{colFor=k;refreshCtx()}),sv,hr,h('div',{class:'row'},hex,bt('Pick',()=>setTool('pick'),{icon:'pick',title:'Pick from the drawing (I)'}),colFor==='fill'?bt('No fill',()=>setFill(null)):null),pal(PAL),S.recent.length?[h('h3',null,'Recently used'),pal(S.recent)]:null];
}

/* ---------- menus and dialogs ---------- */
function openMenu(btn,items,note){
  const m=$('#menu');if(!m.hidden&&m.btn===btn)return closeMenus();m.btn=btn;m.replaceChildren(...items.map(i=>i===0?h('hr'):h('button',{role:'menuitem',onclick:()=>{closeMenus();i[2]()},html:svg(i[0])},i[1],i[3]?h('kbd',null,i[3]):null)),note?h('p',null,note):'');m.hidden=false;btn.setAttribute('aria-expanded','true');
  const r=btn.getBoundingClientRect();m.style.top=r.bottom+6+'px';m.style.left=clamp(r.left,8,innerWidth-m.offsetWidth-8)+'px';m.querySelector('button').focus({preventScroll:true});
}
function closeMenus(){const m=$('#menu');if(m.hidden)return;m.hidden=true;m.btn&&m.btn.setAttribute('aria-expanded','false')}
function clearMenu(){openMenu($('#clear'),[['clear','Clear this layer',()=>{clearLayer();toast('Layer cleared','Undo',undo)}],['del','Clear the whole page',()=>{dropSel();const n=LS().some(l=>l.lock);struct(()=>{F().layers=LS().map(l=>{if(l.lock||l.shared)return l;const k=newLayer(l.type,l.name);LP.forEach(q=>k[q]=l[q]);return k})});toast(n?'Page cleared. Locked layers were kept.':'Page cleared','Undo',undo)}]])}
function projectMenu(){openMenu($('#menuBtn'),[['file','New project',newDlg],['open','Your projects',recentDlg],0,['image','Place an image',()=>$('#fImg').click()],['open','Open a project file',()=>$('#fPrj').click()],['save','Export and save',()=>exportDlg(),'Ctrl+S'],['clock','Time-lapse',tlDlg],0,['key','Keyboard shortcuts',keysDlg,'?']],saveNote())}
function modal(title,body,o={}){const c=$('#dlgCard');c.className='card'+(o.wide?' wide':'');const t=h('h2',{id:'dlgT'},title);c.replaceChildren(h('div',{class:'ph'},t,ib('x','Close',closeDlg)),h('div',{class:'pb'},body));$('#dlg').classList.add('on');$('#dlg').onshut=o.shut;c.scrollTop=0;const f=c.querySelector('.b.pri')||c.querySelector('button');if(f)f.focus({preventScroll:true})}
function closeDlg(){const d=$('#dlg');if(!d.classList.contains('on'))return;d.classList.remove('on');tipReady=()=>{};const f=d.onshut;d.onshut=null;if(f)f();$('#dlgCard').replaceChildren()}
$('#dlg').addEventListener('pointerdown',e=>{if(e.target.id==='dlg'&&!e.target.dataset.busy)closeDlg()});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#menu')&&!e.target.closest('#menuBtn')&&!e.target.closest('#clear'))closeMenus()});
const KEYS=[['Select / lasso','V / Q'],['Brush / brush library','P / B'],['Eraser','E'],['Fill','G'],['Line / rectangle / circle','L / R / O'],['Text / comic','T / C'],['Pick a colour','I or Alt-click'],['Brush size','[ and ]'],['Shape assist','H'],['Drawing guides',"'"],['Undo / redo','Ctrl+Z / Ctrl+Shift+Z'],['Copy, cut, paste','Ctrl+C, X, V'],['Duplicate / select all','Ctrl+D / Ctrl+A'],['Apply / cancel transform','Enter / Esc'],['Delete selection','Delete'],['Pan','Space and drag, or two fingers'],['Zoom','Mouse wheel, pinch, + and -'],['Fit to screen','0'],['Animation timeline','A'],['Play or pause','Enter'],['Previous / next frame',', / .'],['Hide or show panels','Tab'],['Export','Ctrl+S']];
function keysDlg(){modal('Keyboard shortcuts',h('dl',{class:'keys'},KEYS.map(([a,b])=>h('div',null,h('dt',null,a),h('dd',null,b)))),{wide:true})}

let hidP=null;
document.addEventListener('keydown',e=>{
  if(!doc)return;const k=e.key.toLowerCase(),m=e.ctrlKey||e.metaKey;
  if($('#dlg').classList.contains('on')){if(k==='escape'&&!$('#dlg').dataset.busy)closeDlg();return}
  if(!$('#menu').hidden){const b=$$('#menu button'),i=b.indexOf(document.activeElement);if(k==='escape'){closeMenus();$('#menuBtn').focus()}else if(k==='arrowdown'||k==='arrowup'){e.preventDefault();b[mod(i+(k==='arrowdown'?1:-1),b.length)].focus()}return}
  if(e.target.matches('input:not([type=range]),textarea,select'))return;
  if(!$('#p3').hidden){if(m&&k==='z'){e.preventDefault();R3.undo()}else if(k==='escape')R3.close();return}
  if(m){const f={z:()=>e.shiftKey?redo():undo(),y:redo,s:()=>exportDlg(),a:selectAll,d:dupSel,c:copySel,x:()=>{if(copySel())delSel()},'=':()=>zoomTo(V.z*1.25),'+':()=>zoomTo(V.z*1.25),'-':()=>zoomTo(V.z/1.25),'0':fit}[k];if(f){e.preventDefault();f()}return}
  if(k===' '){e.preventDefault();if(!space){space=true;cursor()}return}
  if(k==='tab'&&(e.target===document.body||e.target.closest('#stage'))){e.preventDefault();if(S.left||S.right){hidP=[S.left,S.right];S.left=S.right=false}else{[S.left,S.right]=hidP||[true,true]}showPanels();return}
  if(k==='escape'){if(act){act.cancel();act=null}else if(xf&&xf.touched)cancelXf();else dropSel();return}
  if(k==='enter'){if(e.target.closest('button'))return;if(xf){const l=xf.l,o=commitXf();nodeEd=null;if(l.type==='vector')selectObjs(l,o);refreshCtx()}else if(doc.anim.on)togglePlay();return}
  if(k==='delete'||k==='backspace'){e.preventDefault();delSel();return}
  if(k.startsWith('arrow')&&xf){e.preventDefault();const d=e.shiftKey?10:1;lift();xf.touched=true;const dx=(k==='arrowright')-(k==='arrowleft'),dy=(k==='arrowdown')-(k==='arrowup');if(xf.mesh)xf.mesh=xf.mesh.map(p=>[p[0]+dx*d,p[1]+dy*d]);else{xf.cx+=dx*d;xf.cy+=dy*d}drawXf();clearTimeout(nudgeT);nudgeT=setTimeout(settle,500);return}
  const t={1:'select',2:'pen',3:'line',4:'arrow',5:'rect',6:'ellipse',7:'tri',8:'text',9:'eraser',v:'select',q:'lasso',p:'pen',l:'line',r:'rect',o:'ellipse',g:'bucket',t:'text',c:'comic',e:'eraser',i:'pick'}[k];if(t)return setTool(t);
  const f={b:()=>openRight('brushes',true),h:()=>$('#tAs').click(),"'":toggleGuides,a:()=>setAnim(!doc.anim.on),'[':()=>setSize(size()>20?size()*.9:size()-1),']':()=>setSize(size()>20?size()*1.1:size()+1),'0':fit,'+':()=>zoomTo(V.z*1.25),'=':()=>zoomTo(V.z*1.25),'-':()=>zoomTo(V.z/1.25),',':()=>goFrame(P().frame-1),'.':()=>goFrame(P().frame+1),'?':keysDlg}[e.key==='?'?'?':k];if(f)f();
});
let nudgeT=0;
document.addEventListener('keyup',e=>{if(e.key===' '){space=false;cursor()}});addEventListener('blur',()=>{space=false});
document.addEventListener('paste',e=>{if(e.target.matches('input,textarea'))return;const f=[...(e.clipboardData?.files||[])].find(f=>f.type.startsWith('image/'));if(f)importImage(f);else pasteSel()});
