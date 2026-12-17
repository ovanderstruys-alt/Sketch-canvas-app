/* main.js: start up. */
'use strict';
buildBars();
const stageRO=new ResizeObserver(()=>{
  const w=stage.clientWidth,hh=stage.clientHeight;if(!w||!hh)return;const dx=(w-SW)/2,dy=(hh-SH)/2;SW=w;SH=hh;dpr=Math.min(3,window.devicePixelRatio||1);cv.width=Math.round(w*dpr);cv.height=Math.round(hh*dpr);
  if(!doc)return;if(fitted)fit();else{V.x+=dx;V.y+=dy;viewChanged()}render();
});
async function start(){
  SW=stage.clientWidth||900;SH=stage.clientHeight||600;db=await openDB();let ok=null;
  if(db)try{const id=await dbGet('last');if(id)ok=await loadDoc(id)}catch(e){ok=null;toast('Your last project could not be opened, so here is a fresh one')}
  if(!ok){const d=firstDoc();setDoc(d)}
  stageRO.observe(stage);refreshAll();
  if(document.fonts){for(const[f]of FONTS)document.fonts.load(font(20,f)).catch(()=>{});document.fonts.addEventListener('loadingdone',()=>{if(!doc||drawing())return;for(const l of LS())if(l.type==='vector'&&l.c&&l.shapes.some(s=>s.text))renderVec(l);inval();thumbs()})}
  if(inClaude())dlP=window.claude.use('downloads').catch(()=>null);
}
addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(savT);doSave();tlSave()}});
addEventListener('pagehide',()=>{doSave()});
window.claude?.hot?.snapshot?.(()=>{doSave();return{}});
start();

/* Installed app icon: just the pencil, on a transparent background */
function appIcon(){
  const c=mk(256,256),x=cx2(c);x.translate(22,234);x.rotate(-Math.PI/4);x.scale(1.62,1.62);
  x.strokeStyle='#d35f27';x.lineWidth=14;x.lineJoin=x.lineCap='round';
  x.beginPath();x.moveTo(0,0);x.lineTo(40,-24);x.arcTo(170,-24,170,0,17);x.arcTo(170,24,40,24,17);x.lineTo(40,24);x.closePath();x.stroke();
  x.beginPath();x.moveTo(124,-24);x.lineTo(124,24);x.stroke();return c.toDataURL('image/png');
}
if(inClaude())window.claude.use('desktop').then(d=>d?.app?.dock.setIcon(appIcon())).catch(()=>{});
