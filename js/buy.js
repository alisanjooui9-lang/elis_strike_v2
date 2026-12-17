// ===== buy.js : E / ES pack store. Card-to-card payment, then a signed activation code tied to this device =====
(function(){
const CARD=''; // <-- write your card number between the quotes, e.g. '6037-....'
const RUBIKA='@Elis_Support';
const KEY={kty:'EC',crv:'P-256',x:'VCdcxDappmm48CYLz2aPI_1gP8rpFA79E4vNHR9DOJs',y:'QCIAT9lfUJZibQm_nINLwHTweUXx28tAf24Ch2HxQlI'}; // public key only
// id -> [E, ES, price in toman]
const P={st:[30000,1500,15000],
 e1:[5000,0,2000],e2:[10000,0,3500],e3:[20000,0,6000],e4:[50000,0,12000],e5:[100000,0,20000],e6:[500000,0,68000],e7:[1000000,0,100000],
 s1:[0,10,300],s2:[0,100,1500],s3:[0,250,3000],s4:[0,500,5500],s5:[0,1000,9000],s6:[0,1500,13000],s7:[0,5000,35000]};
const name=i=>(i=='st'?'بسته شروع: ':'')+[P[i][0]&&P[i][0]+' E',P[i][1]&&P[i][1]+' ES'].filter(Boolean).join(' + ');
const fa=n=>n.toLocaleString('fa-IR')+' تومان';
let cart=[],pay=false;
if(!S.dev){S.dev=Array.from(crypto.getRandomValues(new Uint8Array(5)),b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();save()}
const row=(a,b)=>'<div class="row"><span>'+a+'</span>'+b+'</div>';
function html(){
 const total=cart.reduce((s,i)=>s+P[i][2],0);
 const packs=Object.keys(P).filter(i=>i!='st'||!S.starter).map(i=>row(name(i)+' · '+fa(P[i][2]),'<button onclick="buyAdd(\''+i+'\')">خرید</button>')).join('');
 const basket=cart.length?'<h3>سبد خرید</h3>'+cart.map((i,n)=>row(name(i),'<button onclick="buyDel('+n+')">حذف</button>')).join('')+'<p><b>جمع: '+fa(total)+'</b></p><button class="m" onclick="buyPay()">خرید</button>':'';
 const info=pay&&cart.length?(CARD?'<p>مبلغ <b>'+fa(total)+'</b> را به کارت زیر واریز کن:</p><h3 dir="ltr">'+CARD+'</h3><p>پس از واریز، فیش را همراه شناسه‌ی دستگاه و بسته‌ها به آیدی <b dir="ltr">'+RUBIKA+'</b> در روبیکا بفرست تا کد فعال‌سازی بگیری.</p>':'<p>پرداخت به‌زودی فعال می‌شود.</p>'):'';
 return '<p>شناسه‌ی دستگاه: <b dir="ltr" style="user-select:text;-webkit-user-select:text">'+S.dev+'</b></p>'+basket+info+'<h3>بسته‌ها</h3>'+packs+
  '<h3>کد فعال‌سازی</h3><input id="act" dir="ltr" autocomplete="off" style="width:100%;box-sizing:border-box;padding:10px;border-radius:8px;border:1px solid #ff7a00;background:#0b1422;color:#fff;touch-action:auto;user-select:text;-webkit-user-select:text"><button class="m" onclick="buyActivate()">فعال‌سازی</button>'}
window.buyAdd=i=>{if(i=='st'&&cart.includes('st'))return toast('بسته شروع فقط یک بار است');cart.push(i);pay=false;view('buy');toast('به سبد اضافه شد')};
window.buyDel=n=>{cart.splice(n,1);view('buy')};
window.buyPay=()=>{pay=true;view('buy')};
window.buyActivate=async()=>{try{
 const [items,nonce,sig]=$('act').value.trim().split('.');
 const bytes=Uint8Array.from(atob(sig.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
 const key=await crypto.subtle.importKey('jwk',KEY,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
 if(!await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,bytes,new TextEncoder().encode(S.dev+'|'+items+'.'+nonce)))throw 0;
 S.act=S.act||[];if(S.act.includes(nonce))return toast('این کد قبلاً استفاده شده');
 for(const i of items.split('+')){S.coins+=P[i][0];S.es+=P[i][1];if(i=='st')S.starter=true}
 S.act.push(nonce);cart=[];pay=false;save();view('buy');toast('خرید فعال شد')}catch(e){toast('کد نامعتبر است')}};
const view0=view,lobby0=lobbyHTML;
view=function(v){if(v!='buy')return view0(v);const m=$('mv'),el=m.querySelector('.sbody .pnl'),y=curView=='buy'&&el?el.parentNode.scrollTop:0;
 curView='buy';$('menu').style.display='flex';m.className='card lob3w';m.innerHTML=shell('خرید E و ES',html(),'');const b=m.querySelector('.sbody');if(b)b.scrollTop=y};
lobbyHTML=function(){return lobby0().replace('onclick="daily()">+</button>','onclick="view(\'buy\')">+</button>').replace('onclick="view(\'ms\')">+</button>','onclick="view(\'buy\')">+</button>')};
if(curView=='main')view('main');
})();
