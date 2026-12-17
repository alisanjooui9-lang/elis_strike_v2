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

// ===== News popup: the lobby mail button shows where gift codes are published =====
(function(){
 const URL_CHANNEL='https://rubika.ir/ElisStrike';
 function notice(){
  if(document.getElementById('news'))return;
  const o=document.createElement('div');o.id='news';
  o.style.cssText='position:fixed;inset:0;z-index:50;background:#000b;display:flex;align-items:center;justify-content:center';
  o.innerHTML='<div role="dialog" aria-label="اعلان" style="width:min(88vw,380px);padding:18px;background:#0b1422;border:1px solid #ff7a00;border-radius:12px;text-align:center"><h3>📢 اعلان</h3><p>اطلاع‌رسانی‌ها و کدهای هدیه داخل کانال روبیکای ماست.</p><a href="'+URL_CHANNEL+'" target="_blank" rel="noopener" class="m" style="display:block;padding:11px;border-radius:8px;background:#ff7a00;color:#fff;text-decoration:none">Join</a><button type="button" class="m g" style="color:#fff">بستن</button></div>';
  o.addEventListener('click',e=>{if(e.target===o||e.target.tagName==='BUTTON')o.remove()});
  document.body.appendChild(o);
 }
 addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[aria-label="پیام‌ها"]')){e.stopPropagation();notice()}},true);
})();

// ===== Shop: loaded from its own file =====
document.body.appendChild(Object.assign(document.createElement('script'),{src:'js/shop.js'}));
