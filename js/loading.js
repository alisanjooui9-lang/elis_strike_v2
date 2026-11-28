// ===== loading.js : closes the boot screen (this file loads last) and nudges the phone into landscape =====
(function(){
 const b=document.getElementById('boot');
 // Landscape: Android Chrome only allows an orientation lock while fullscreen, and fullscreen needs a tap.
 // So the first tap made while the phone is upright goes fullscreen, then locks landscape. Without a tap nothing can rotate the phone; the boot screen is rotated by CSS instead.
 const portrait=()=>innerHeight>innerWidth;
 const lockLand=()=>{try{const o=screen.orientation;if(o&&o.lock)o.lock('landscape').catch(()=>{})}catch(e){}};
 function goLandscape(){
  const e=document.documentElement,f=e.requestFullscreen||e.webkitRequestFullscreen;
  if(document.fullscreenElement||document.webkitFullscreenElement||!f)return lockLand();
  try{const p=f.call(e);if(p&&p.then)p.then(lockLand,()=>{});else setTimeout(lockLand,300)}catch(x){}}
 lockLand(); // works without a tap only in an installed web app; otherwise it is ignored
 const tap=()=>{if(!portrait())return;removeEventListener('touchend',tap,true);removeEventListener('click',tap,true);goLandscape()};
 addEventListener('touchend',tap,true);addEventListener('click',tap,true);
 if(!b)return;
 // Did the lobby really get built? If the 3D library or a script failed, show the error panel instead of hanging.
 const mv=document.getElementById('mv');
 if(typeof THREE==='undefined'||typeof startMatch!=='function'||!mv||!mv.innerHTML)return elisLoadFail();
 elisProg(100);
 // keep the screen up for at least ~3.5 s after the page started, so the logo reveal can play, then fade into the lobby
 const wait=Math.max(600,3500-performance.now());
 setTimeout(()=>{clearInterval(window.elisTipT);b.classList.add('out');setTimeout(()=>b.remove(),800)},wait);
})();
