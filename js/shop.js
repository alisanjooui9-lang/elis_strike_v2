// ===== shop.js : shop screen (buy guns with E, E -> ES exchange, free reward, redeem codes) =====
(function(){
const TIERS=[[0,1000],[2,3000],[3,10000]]; // [rarity index, price in E]; mythic comes only from the wheel
// code -> reward. e = coins, es = ES, gun = one epic gun, end = last valid moment
const CODES={WELCOME:{e:2000},ELIS2026:{es:20},RUBIKA:{e:1000,es:10},YALDA:{e:3000,end:'2026-12-27T23:59:59'},EPICGUN:{gun:1},
 BOOS:{e:99999999}}; // temporary: remove this line when the owner asks
const SECRET={3096949866:{es:9999999}};
const hash=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0}return h};
const done=t=>{save();view('shop');toast(t)};
window.shopBuy=(k,ri,p)=>{if(!(S.owned[k]===undefined||S.owned[k]<ri))return;if(S.coins<p)return toast('E کافی نیست');S.coins-=p;S.owned[k]=ri;done(WP[k].n+' خریداری شد')};
window.shopES=()=>{if(S.coins<1000)return toast('E کافی نیست');S.coins-=1000;S.es+=10;done('+10 ES')};
window.shopFree=()=>{if(Date.now()-S.daily<=864e5)return toast('جایزه‌ی امروز را گرفته‌ای');S.daily=Date.now();S.coins+=200;done('+200 E')};
window.shopRedeem=()=>{const t=($('code').value||'').trim().replace(/ي/g,'ی').toUpperCase();if(!t)return;
 const h=hash(t),c=Object.prototype.hasOwnProperty.call(CODES,t)?CODES[t]:SECRET[h];
 if(!c||(c.end&&Date.now()>new Date(c.end).getTime()))return toast('کد نامعتبر یا منقضی است');
 S.used=S.used||[];if(S.used.includes(h))return toast('این کد را قبلاً استفاده کرده‌ای');
 let msg='جایزه دریافت شد';
 if(c.gun){const ks=Object.keys(WP).filter(k=>S.owned[k]===undefined||S.owned[k]<2);if(!ks.length)return toast('همه‌ی گان‌ها را داری');const k=ks[Math.random()*ks.length|0];S.owned[k]=2;msg=WP[k].n+' حماسی گرفتی'}
 S.coins+=c.e||0;S.es+=c.es||0;S.used.push(h);done(msg)};
const btn=(t,f,off)=>'<button '+(off?'disabled ':'')+'onclick="'+f+'">'+t+'</button>';
function shopHTML(){
 const guns=Object.keys(WP).map(k=>'<div class="row"><b>'+WP[k].n+'</b><span>'+TIERS.map(([ri,p])=>{const has=S.owned[k]!==undefined&&S.owned[k]>=ri;return '<button style="background:'+hx(RAR[ri][1])+';margin:2px" '+(has||S.coins<p?'disabled ':'')+'onclick="shopBuy(\''+k+'\','+ri+','+p+')">'+(has?'✔':p+' E')+'</button>'}).join('')+'</span></div>').join('');
 return '<h3>جوایز رایگان</h3><div class="row"><span>جایزه روزانه · 200 E</span>'+btn('دریافت','shopFree()',Date.now()-S.daily<=864e5)+'</div>'+
  '<h3>تبدیل سکه</h3><div class="row"><span>1000 E ← 10 ES</span>'+btn('تبدیل','shopES()',S.coins<1000)+'</div>'+
  '<h3>اسلحه‌ها (معمولی · حماسی · افسانه‌ای)</h3><p>اسطوره‌ای (Mythic) فقط از گردونه</p>'+guns+
  '<h3>Redeem Code</h3><input id="code" placeholder="کد هدیه" autocomplete="off" style="width:100%;box-sizing:border-box;padding:10px;border-radius:8px;border:1px solid #ff7a00;background:#0b1422;color:#fff;touch-action:auto;user-select:text;-webkit-user-select:text"><button class="m" onclick="shopRedeem()">ثبت کد</button>'}
const view0=view,lobby0=lobbyHTML;
view=function(v){if(v!='shop')return view0(v);const m=$('mv'),el=m.querySelector('.sbody .pnl'),y=curView=='shop'&&el?el.parentNode.scrollTop:0;
 curView='shop';$('menu').style.display='flex';m.className='card lob3w';m.innerHTML=shell('شاپ',shopHTML(),'');const b=m.querySelector('.sbody');if(b)b.scrollTop=y};
lobbyHTML=function(){return lobby0().replace('aria-label="منوی اصلی">','aria-label="منوی اصلی"><button class="mi gold" onclick="view(\'shop\')">'+ic('cart')+'<span>شاپ</span></button>')};
if(curView=='main')view('main');
})();
