(function(){
const css=document.createElement('style');css.textContent=`
#heroSection{height:auto!important;aspect-ratio:auto;padding:16px 0 36px}
#heroSlidesContainer{position:relative;height:calc(var(--w)*9/16)!important;--w:min(64vw,1100px)}
.kc{position:absolute;top:0;left:50%;width:var(--w);height:100%;border-radius:18px;overflow:hidden;cursor:pointer;transition:transform .8s cubic-bezier(.65,0,.25,1),filter .8s,opacity .8s;transform:translateX(-50%) scale(.8);opacity:0}
.kc img{width:100%;height:100%;object-fit:cover}
.kc[data-p="0"]{transform:translateX(-50%);opacity:1;z-index:3}
.kc[data-p="-1"],.kc[data-p="1"]{opacity:.7;filter:blur(3px) brightness(.55);z-index:2}
.kc[data-p="-1"]{transform:translateX(-151%) scale(.9)}.kc[data-p="1"]{transform:translateX(51%) scale(.9)}
.kc div{position:absolute;inset:auto 0 0;padding:40px 16px 18px;text-align:center;background:linear-gradient(transparent,#000d);opacity:0;transition:opacity .5s}
.kc[data-p="0"] div{opacity:1}
@media(max-width:700px){#heroSlidesContainer{--w:84vw}.kc p{display:none}.kc div{padding:20px 8px 8px}}
@media(prefers-reduced-motion:reduce){.kc{transition:none}}`;document.head.appendChild(css);
let sig='';
window.renderHeroVideoSlider=function(){
 const box=heroSlidesContainer,n=VIDEO_SLIDES.length,now=JSON.stringify(VIDEO_SLIDES);
 if(now!==sig){sig=now;currentSlide%=n;
  const list=n<3?[...VIDEO_SLIDES,...VIDEO_SLIDES,...VIDEO_SLIDES].slice(0,n*(n<2?3:2)):VIDEO_SLIDES;
  box.innerHTML=list.map((s,i)=>`<article class="kc" data-i="${i%n}"><img src="${s.image_url||s.poster}" alt="${s.title}"><div><h2 class="font-brand text-lg sm:text-3xl gold-text uppercase">${s.title}</h2><p class="text-stone-200 text-sm">${s.subtitle||''}</p><button type="button" class="gold-btn mt-2 px-5 py-2 rounded-full text-xs uppercase">${s.cta}</button></div></article>`).join('');
  [...box.children].forEach(c=>c.onclick=e=>{const i=+c.dataset.i;if(c.dataset.p!=='0')goToSlide(i);else if(e.target.closest('button'))VIDEO_SLIDES[i].action?.()});}
 const m=box.children.length,at=window.kPos=((window.kPos||0)+(((currentSlide-(window.kPos||0))%n)+n)%n)%m;
 [...box.children].forEach((c,i)=>{let d=(i-at+m)%m;if(d>m/2)d-=m;c.dataset.p=d});
 heroDots.innerHTML=VIDEO_SLIDES.map((_,i)=>`<button type="button" aria-label="Slide ${i+1}" onclick="goToSlide(${i})" class="h-2 rounded-full ${i===currentSlide?'w-8 bg-[#F7E4AC]':'w-2 bg-white/30'}"></button>`).join('');
};
window.resetSlideTimer=function(){clearInterval(slideInterval);slideInterval=setInterval(()=>{if(!document.hidden)changeSlide(1)},3500)};
let x=0;heroSection.addEventListener('touchstart',e=>x=e.touches[0].clientX,{passive:true});
heroSection.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-x;if(Math.abs(d)>40)changeSlide(d<0?1:-1)});
/* login log */
const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){set.call(this,k,v);if(k==='kribli_customer')try{const ph=JSON.parse(v).phone||authPhone.value.trim();if(ph)db.rpc('log_login',{p_phone:ph}).then(()=>{})}catch(_){}};
/* 7 days: admin save ke baad bina reload update */
async function week(){const{data}=await db.from('site_settings').select('value').eq('key','seven_days').maybeSingle();if(!Array.isArray(data?.value))return;data.value.forEach((d,i)=>{if(SEVEN_DAYS_ACCESSORIES[i])Object.assign(SEVEN_DAYS_ACCESSORIES[i],d)});renderSevenDaysHome();renderSevenDaysFullPage();updateCartUI()}
setTimeout(week,2500);document.addEventListener('visibilitychange',()=>{if(!document.hidden)week()});
resetSlideTimer();
})();
/* top strip: combo wala text dobara na aaye */
(function(){const el=document.getElementById('headerSloganRight');if(!el)return;
const fix=()=>{const t=el.textContent.split('·').map(s=>s.trim()).filter(s=>s&&!/combo/i.test(s)).join(' · ');if(t!==el.textContent)el.textContent=t};
new MutationObserver(fix).observe(el,{childList:true,characterData:true,subtree:true});fix()})();

/* 7 Days combos by SKU: price and photo come from the listed products */
(function(){
const find=l=>(l.skus||[]).map(s=>allProducts.find(p=>String(p.sku||'').toLowerCase()===s.toLowerCase()));
const ready=l=>{const p=find(l);return p.length&&p.every(Boolean)?p:null};
const pct=l=>Math.min(90,Math.max(0,Number(l.discount)||0));
/* checkout total: pay function jaisa hi combo discount */
const totals=window.calculateTotals;window.calculateTotals=function(){const t=totals(),left={},price={};
 cart.forEach(i=>{if(i.isCombo||!i.sku)return;const k=String(i.sku).toUpperCase();left[k]=(left[k]||0)+i.qty;price[k]=i.price});
 let off=0;SEVEN_DAYS_ACCESSORIES.forEach(l=>{const s=(l.skus||[]).map(x=>String(x).toUpperCase());if(!pct(l)||!s.length)return;const n=Math.min(...s.map(x=>left[x]||0));if(!n)return;off+=Math.round(s.reduce((a,x)=>a+price[x],0)*pct(l)/100)*n;s.forEach(x=>left[x]-=n)});
 const discount=Math.max(t.discount,off);return{subtotal:t.subtotal,discount,total:Math.max(0,t.subtotal-discount)}};
const wrap=(name,boxId)=>{const orig=window[name];window[name]=function(){
 SEVEN_DAYS_ACCESSORIES.forEach(l=>{const p=ready(l);if(!p)return;const t=p.reduce((a,x)=>a+Number(x.price),0);l.comboPrice=t-Math.round(t*pct(l)/100);l.mrp=p.reduce((a,x)=>a+Number(x.mrp||x.price),0);if(!l.img)l.img=p[0].image_url});
 orig();[...document.getElementById(boxId).children].forEach((c,i)=>{if(ready(SEVEN_DAYS_ACCESSORIES[i]))return;c.querySelectorAll('*').forEach(x=>{if(!x.children.length&&x.textContent.includes('₹'))x.style.display='none'});c.querySelectorAll('button[onclick*=shopDayLook]').forEach(b=>{b.disabled=true;b.textContent='Coming soon'})})};window[name]()};
wrap('renderSevenDaysHome','sevenDaysHomeRow');wrap('renderSevenDaysFullPage','sevenDaysFullList');
const rp=window.renderProducts;window.renderProducts=function(){rp.apply(this,arguments);renderSevenDaysHome();renderSevenDaysFullPage()};
window.shopDayLook=i=>{const p=ready(SEVEN_DAYS_ACCESSORIES[i]);if(!p)return;p.forEach(x=>addToCartById(x.id,null));openCheckoutModal(1)};
})();

/* Shop by Category: khali/kaali photo ho to product photo ya naam wala tile */
(function(){
const grid=document.getElementById('visualCategoryGrid'),NAMES=['Rings','Bracelets','Couple Bands','Men','Necklaces','Earrings'];
const tile=n=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="#0d2a2b"/><circle cx="150" cy="150" r="92" fill="none" stroke="#D4AF5A" stroke-width="3"/><text x="150" y="182" font-family="Georgia,serif" font-size="96" text-anchor="middle" fill="#F7E4AC">${n[0]}</text></svg>`);
const usable=src=>new Promise(res=>{const i=new Image();i.crossOrigin='anonymous';i.onerror=()=>res(false);i.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=8;const g=c.getContext('2d');g.drawImage(i,0,0,8,8);res(g.getImageData(0,0,8,8).data.some((v,k)=>k%4<3&&v>30))}catch(_){res(true)}};i.src=src});
function fix(){[...grid.querySelectorAll('img')].forEach(async(img,k)=>{const n=NAMES[k];img.loading='eager';img.dataset.own=img.dataset.own||img.getAttribute('src');
 const p=allProducts.find(x=>x.category===n),list=[img.dataset.own,p&&p.image_url].filter(Boolean);let pick=tile(n);
 for(const u of list)if(await usable(u)){pick=u;break}
 img.onerror=null;if(img.getAttribute('src')!==pick)img.src=pick})}
new MutationObserver(fix).observe(grid,{childList:true});
const rp=window.renderProducts;window.renderProducts=function(){rp.apply(this,arguments);fix()};fix();
})();
