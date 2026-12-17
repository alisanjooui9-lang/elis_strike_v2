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

// ===== News page: opened by the lobby mail button. It shakes and shows a red dot while there is unread news =====
// To publish news, add an entry at the TOP of NEWS with a bigger id.
(function(){
 const NEWS=[{id:1,title:'📢 کدهای هدیه',text:'اطلاع‌رسانی‌ها و کدهای هدیه داخل کانال روبیکای ماست.',url:'https://rubika.ir/ElisStrike'}];
 const unread=()=>NEWS.length&&NEWS[0].id>(S.readNews||0);
 const css=document.createElement('style');
 css.textContent='.ib.nw{position:relative;animation:nws 1.4s infinite}.ib.nw::after{content:"";position:absolute;top:-3px;right:-3px;width:11px;height:11px;border-radius:50%;background:#ff2d3d;border:2px solid #0b1422}@keyframes nws{0%,60%,100%{transform:rotate(0)}10%,30%{transform:rotate(-14deg)}20%,40%{transform:rotate(14deg)}}@media(prefers-reduced-motion:reduce){.ib.nw{animation:none}}';
 document.head.appendChild(css);
 const html=()=>NEWS.map(n=>'<div class="pn" style="margin-bottom:10px"><h3>'+n.title+'</h3><p>'+n.text+'</p>'+(n.url?'<a href="'+n.url+'" target="_blank" rel="noopener" class="m" style="display:block;text-align:center;padding:11px;border-radius:8px;background:#ff7a00;color:#fff;text-decoration:none">Join</a>':'')+'</div>').join('');
 const view0=view,lobby0=lobbyHTML;
 view=function(v){if(v!='news')return view0(v);const m=$('mv');curView='news';$('menu').style.display='flex';m.className='card lob3w';m.innerHTML=shell('اعلان‌ها',html(),'');
  if(unread()){S.readNews=NEWS[0].id;save()}};
 lobbyHTML=function(){return lobby0().replace('class="ib" aria-label="پیام‌ها"','class="ib'+(unread()?' nw':'')+'" aria-label="اعلان‌ها"').replace("soon('پیام‌ها')","view('news')")};
 if(curView=='main')view('main');
})();

// ===== Shop and pack store: loaded from their own files =====
for(const src of['js/shop.js','js/buy.js'])document.body.appendChild(Object.assign(document.createElement('script'),{src}));
