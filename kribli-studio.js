(function(){
const sb=window.krbSb,$=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],CATS=['Rings','Bracelets','Couple Bands','Men','Necklaces','Earrings'];
/* purane auto-publish in 3 keys ko overwrite na karein */
const from=sb.from.bind(sb),OWN=['hero_slides','cat_thumbs','seven_days'];
sb.from=t=>{const q=from(t);if(t==='site_settings'){const up=q.upsert.bind(q);q.upsert=(r,o)=>{const keep=[].concat(r).filter(x=>!OWN.includes(x.key));return keep.length?up(keep,o):Object.assign(Promise.resolve({data:[{}],error:null}),{select(){return this}})}}return q};
const ok=r=>{if(r.error)throw r.error;return r.data};
const save=async(key,value)=>{if(!ok(await from('site_settings').upsert([{key,value}],{onConflict:'key'}).select()).length)throw Error('Permission denied. Sign in as admin.')};
document.head.appendChild(document.createElement('style')).textContent=`select[data-ord-st],select[data-ost],#fStatus,#kDays{display:none!important}
#ks{position:fixed;right:0;bottom:0;overflow:auto;background:#050606;color:#eee;padding:20px;z-index:10000}
#ks input,#ks select,#ksList select{background:#111;color:#eee;border:1px solid #555;border-radius:8px;padding:8px;margin:3px;max-width:100%}
.ksc{border:1px solid #444;border-radius:12px;padding:10px;margin:8px 0}.ksc img{display:block;max-width:320px;width:100%;margin:6px 0;border-radius:8px}
#ks .ksg{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px;margin-bottom:8px}#ks .ksc{margin:0}#ks .ksc input,#ks .ksc select{width:100%;box-sizing:border-box;margin:4px 0}.kstabs{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}#ksDisc{overflow-x:auto}#ksDisc table{width:100%}#ksDisc td,#ksDisc th{padding:8px;text-align:left}#ks table{width:100%;border-collapse:collapse}#ks td,#ks th{border-bottom:1px solid #333;padding:6px;text-align:left;vertical-align:top}`;
let panel;const close=()=>{panel?.remove();panel=null};
function shell(html){close();panel=document.createElement('div');panel.id='ks';const r=$('#sidebar').getBoundingClientRect();panel.style.left=r.right+'px';panel.style.top=r.top+'px';panel.innerHTML=html;document.body.appendChild(panel);return panel}
/* photo adjust: zoom + position */
const crop=(file,ratio)=>new Promise((done,fail)=>{const im=new Image();im.onerror=()=>fail(Error('Could not read the photo'));im.onload=()=>{
 const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;background:#000e;z-index:100002;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:#eee';
 d.innerHTML=`<canvas style="max-width:90vw;max-height:60vh;border:1px solid #D4AF5A"></canvas>${['Zoom 100 300 100','Left-Right 0 100 50','Up-Down 0 100 50'].map(s=>{const[n,a,b,v]=s.split(' ');return`<label>${n} <input type="range" min="${a}" max="${b}" value="${v}"></label>`}).join('')}<div><button class="btn-gold">Use photo</button> <button class="btn-ghost">Cancel</button></div>`;
 document.body.appendChild(d);const c=$('canvas',d),r=$$('input',d);c.width=ratio>1?1600:1000;c.height=c.width/ratio;
 const draw=()=>{const s=Math.max(c.width/im.width,c.height/im.height)*r[0].value/100,w=im.width*s,h=im.height*s,x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);x.drawImage(im,(c.width-w)*r[1].value/100,(c.height-h)*r[2].value/100,w,h)};
 r.forEach(i=>i.oninput=draw);draw();const[use,no]=$$('button',d);no.onclick=()=>{d.remove();done(null)};use.onclick=()=>c.toBlob(b=>{d.remove();done(b)},'image/jpeg',.88)};im.src=URL.createObjectURL(file)});
const card=(name,d,inputs,ratio)=>`<div class="ksc" data-ratio="${ratio}" data-img="${esc(d.img)}"><b>${name}</b><img src="${esc(d.img)}" ${d.img?'':'hidden'}>${inputs}<input type="file" accept="image/*"></div>`;
const inp=(k,v,ph)=>`<input data-k="${k}" value="${esc(v)}" placeholder="${ph}">`;
const hero=d=>card('Banner',{img:d.image_url||d.poster},inp('title',d.title,'Title')+inp('subtitle',d.subtitle,'Description')+inp('cta',d.cta,'Button text')+'<button data-a="del" class="btn-ghost">Remove</button>',16/9);
let tab='hero';
async function posters(){
 const m=shell('<h2>Posters & Banners</h2><p>Loading…</p>');
 const rows=ok(await from('site_settings').select('*').in('key',OWN)),get=k=>rows.find(r=>r.key===k)?.value;
 const prods=ok(await from('products').select('sku,name,price').order('sku'));let week=get('seven_days')||[];const cats=get('cat_thumbs')||{};
 if(panel!==m)return;
 const sec=(id,body,key,label)=>`<section data-s="${id}">${body}<p><button data-a="${key}" class="btn-gold">${label}</button></p></section>`;
 m.innerHTML=`<h2>Posters & Banners</h2><div class="kstabs">${[['hero','Hero Banners'],['cats','Shop by Category'],['week','7 Days Combos']].map(([i,l])=>`<button data-t="${i}" class="btn-ghost">${l}</button>`).join('')}</div>`+
 sec('hero',`<div id="ksH" class="ksg">${(get('hero_slides')||[]).map(hero).join('')}</div><button data-a="add" class="btn-ghost">+ Add banner</button>`,'hero_slides','Save banners')+
 sec('cats',`<div id="ksC" class="ksg">${CATS.map(n=>card(n,{img:cats[n]},'',1)).join('')}</div>`,'cat_thumbs','Save category photos')+
 sec('week',`<p>Pick the products for each day. Set combo discounts in Discounts & Combos.</p><div id="ksW" class="ksg">${DAYS.map((n,i)=>{const d=week[i]||{};return card(n,d,inp('title',d.title,'Title')+inp('desc',d.desc,'Description')+`<select multiple size="6">${prods.map(p=>`<option value="${esc(p.sku)}" data-p="${Number(p.price)||0}" ${(d.skus||[]).includes(p.sku)?'selected':''}>${esc(p.sku)} · ${esc(p.name)} · ₹${esc(p.price)}</option>`).join('')}</select><b data-sum></b>`,1)}).join('')}</div>`,'seven_days','Save combos');
 const show=()=>{$$('[data-s]',m).forEach(x=>x.hidden=x.dataset.s!==tab);$$('[data-t]',m).forEach(x=>x.className=x.dataset.t===tab?'btn-gold':'btn-ghost')};show();
 const sums=()=>$$('#ksW .ksc',m).forEach(c=>$('[data-sum]',c).textContent='Products total: ₹'+[...$('select',c).selectedOptions].reduce((a,o)=>a+Number(o.dataset.p),0));sums();
 m.onchange=async e=>{if(e.target.type!=='file')return sums();const c=e.target.closest('.ksc'),f=e.target.files[0];if(!f)return;try{const b=await crop(f,Number(c.dataset.ratio));if(b){c.blob=b;const i=$('img',c);i.src=URL.createObjectURL(b);i.hidden=false}}catch(x){alert(x.message)}e.target.value=''};
 m.onclick=async e=>{const b=e.target,a=b.dataset.a;if(b.dataset.t){tab=b.dataset.t;return show()}if(!a)return;if(a==='del')return b.closest('.ksc').remove();if(a==='add')return $('#ksH',m).insertAdjacentHTML('beforeend',hero({}));
  b.disabled=true;try{const box={hero_slides:'#ksH',cat_thumbs:'#ksC',seven_days:'#ksW'}[a],out=[];
   if(a==='seven_days')week=ok(await from('site_settings').select('value').eq('key',a).maybeSingle())?.value||[];
   for(const[i,c]of $$(box+' .ksc',m).entries()){if(c.blob){const p=`cms/${a}-${Date.now()}-${i}.jpg`,st=sb.storage.from('product-images');ok(await st.upload(p,c.blob,{contentType:'image/jpeg'}));c.dataset.img=st.getPublicUrl(p).data.publicUrl;c.blob=null}
    const img=c.dataset.img,v={};$$('[data-k]',c).forEach(x=>v[x.dataset.k]=x.value.trim());
    if(a==='hero_slides'){if(img)out.push({...v,cta:v.cta||'SHOP NOW',poster:img,image_url:img})}
    else if(a==='seven_days')out.push({day:DAYS[i],discount:week[i]?.discount||0,...v,...(img&&{img}),skus:[...$('select',c).selectedOptions].map(o=>o.value)});
    else out.push([CATS[i],img])}
   if(a==='hero_slides'&&!out.length)throw Error('Add at least one banner photo.');
   await save(a,a==='cat_thumbs'?Object.fromEntries(out.filter(x=>x[1])):out);alert('Saved. Refresh the website to see it.')}catch(x){alert('Could not save: '+x.message)}b.disabled=false}}
/* Discounts menu: 7 Days combo discount */
async function discounts(box){
 const week=ok(await from('site_settings').select('value').eq('key','seven_days').maybeSingle())?.value||[],prods=ok(await from('products').select('sku,price'));
 const total=d=>(d.skus||[]).reduce((a,s)=>a+Number(prods.find(p=>p.sku===s)?.price||0),0),fin=(t,p)=>t-Math.round(t*Math.min(90,Math.max(0,p))/100);
 box.innerHTML=`<strong>7 Days Combo Discounts</strong><table><tr><th>Day</th><th>Products</th><th>Price</th><th>Discount %</th><th>Final price</th></tr>${DAYS.map((n,i)=>{const d=week[i]||{},t=total(d);return`<tr><td>${n}<br><small>${esc(d.title)}</small></td><td>${esc((d.skus||[]).join(', '))||'No products yet'}</td><td>₹${t}</td><td><input type="number" min="0" max="90" data-i="${i}" data-t="${t}" value="${Number(d.discount)||0}" ${t?'':'disabled'}></td><td><b>₹${fin(t,Number(d.discount)||0)}</b></td></tr>`}).join('')}</table><button type="button" class="btn-gold">Save discounts</button>`;
 box.oninput=e=>{const x=e.target;x.closest('tr').querySelector('b').textContent='₹'+fin(Number(x.dataset.t),Number(x.value))};
 $('button',box).onclick=async()=>{try{const now=ok(await from('site_settings').select('value').eq('key','seven_days').maybeSingle())?.value||[];$$('input:not(:disabled)',box).forEach(x=>now[x.dataset.i].discount=Math.min(90,Math.max(0,Number(x.value)||0)));await save('seven_days',now);alert('Discounts saved.')}catch(x){alert('Could not save: '+x.message)}}}
async function orders(paidOnly){
 const all=ok(await from('leads').select('*').order('created_at',{ascending:false}));
 const type=o=>o.payment_status==='paid'?'Prepaid':o.payment_status==='advance'?'COD (advance paid)':/cod/i.test(o.payment_method)?'COD':'Unpaid / enquiry';
 const list=paidOnly?all.filter(o=>['paid','advance'].includes(o.payment_status)):all;
 const items=o=>{try{const x=typeof o.items==='string'?JSON.parse(o.items):o.items;return Array.isArray(x)?x:[]}catch(_){return[]}};
 const m=shell(`<h2>${paidOnly?'Paid Orders':'All Orders'}</h2><select>${['All','Prepaid','COD (advance paid)','COD','Unpaid / enquiry'].map(t=>`<option>${t}</option>`).join('')}</select> <button class="btn-gold">Download CSV</button><div></div>`);
 const sel=$('select',m),out=$('div',m);let shown=list;
 const table=(h,r)=>`<table><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>${r.map(c=>`<tr>${c.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</table>`;
 const draw=()=>{shown=list.filter(o=>sel.value==='All'||type(o)===sel.value);const sum=f=>shown.reduce((a,o)=>a+Number(f(o)||0),0),by={};
  shown.filter(o=>['paid','advance'].includes(o.payment_status)).forEach(o=>{const it=items(o),gross=it.reduce((a,i)=>a+(i.price||0)*(i.qty||1),0),got=o.payment_status==='paid'?Number(o.total):Number(o.advance);
   it.forEach(i=>{const k=i.sku||i.name,p=by[k]||(by[k]={n:i.name,q:0,g:0,d:0}),share=gross?(i.price||0)*(i.qty||1)/gross:0;p.q+=i.qty||1;p.g+=got*share;p.d+=(Number(o.total)-got)*share})});
  out.innerHTML=`<p><b>${shown.length}</b> orders · Total ₹${sum(o=>o.total)} · COD pending ₹${sum(o=>o.payment_status==='advance'&&o.balance)}</p>`+
  (paidOnly?'<h3>Product wise payment</h3>'+(Object.keys(by).length?table(['SKU','Product','Qty','Received ₹','Pending ₹'],Object.entries(by).map(([k,p])=>[esc(k),esc(p.n),p.q,Math.round(p.g),Math.round(p.d)])):'<p>No product items saved on these orders.</p>'):'')+
  '<h3>Orders</h3>'+table(['Order','Customer','Type','Total','Balance','Address'],shown.map(o=>[esc(o.order_code)+(o.price_ok===false?' ⚠ amount check':''),`${esc(o.customer_name)}<br><a style="color:#D4AF5A" target="_blank" href="https://wa.me/91${esc(o.phone)}">${esc(o.phone)}</a>`,type(o),'₹'+esc(o.total),'₹'+esc(o.balance),esc(o.address)+' '+esc(o.pincode)]))};
 sel.onchange=draw;draw();
 $('button',m).onclick=()=>{const k=['order_code','created_at','customer_name','phone','address','pincode','payment_status','total','advance','balance','rzp_payment_id'],q=v=>'"'+String(v??'').replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"';
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([[k.join(','),...shown.map(o=>k.map(x=>q(o[x])).join(','))].join('\n')]));a.download='kribli-orders.csv';a.click()}}
const run=f=>f().catch(e=>alert(e.message));
let cur='';const mark=()=>$$('#sidebar button').forEach(x=>{const on=x.textContent.trim()===cur;if(x.classList.contains('active')!==on)x.classList.toggle('active',on)});
document.addEventListener('click',e=>{const b=e.target.closest('#sidebar button');if(!b)return;const t=b.textContent.trim();
 const f=b.id==='ksPaid'?()=>orders(true):/^Posters/.test(t)?posters:/^(Orders|• Retail)/.test(t)?()=>orders(false):null;
 if(!f){if(cur){cur='';close();const on=$('#sidebar .active');if(on&&on!==b)on.classList.remove('active');b.classList.add('active')}return}
 e.preventDefault();e.stopImmediatePropagation();cur=t;mark();run(f)},true);
/* side menu item + listing dropdown */
async function listBar(box){const d=ok(await from('products').select('sku,name,price,image_url,images,listed').order('sku'));
 const have=new Set(d.map(p=>String(p.sku).toUpperCase())),local=(typeof db!=='undefined'&&db.products||[]).filter(p=>p.sku&&!have.has(String(p.sku).toUpperCase())).map(p=>({...p,local:true}));
 const all=[...d,...local];
 box.innerHTML=`Add a product to the website: <select><option value="">Select SKU</option>${all.map(p=>`<option value="${esc(p.sku)}">${esc(p.sku)} · ${esc(p.name)} (${p.local?'not synced':p.listed?'live':'not listed'})</option>`).join('')}</select> <button class="btn-gold">List on website</button> <button class="btn-ghost">Unlist</button>`;
 const s=$('select',box),[on,off]=$$('button',box);
 const set=async listed=>{const p=all.find(x=>x.sku===s.value);if(!p)return alert('Select a SKU first.');if(p.local)return alert('This SKU is not synced yet. Press "Push all" in the sync box, then try again.');
  try{if(!ok(await from('products').update({listed}).eq('sku',p.sku).select()).length)throw Error('Permission denied.');alert(listed?(p.price>0&&(p.image_url||p.images?.length)?'Product listed.':'Listed. It will show once it has a price and a photo.'):'Removed from the website.');run(()=>listBar(box))}catch(x){alert(x.message)}};
 on.onclick=()=>set(true);off.onclick=()=>set(false)}
const tidy=()=>{if(cur)mark();const w=$('#dComboListWrap');if(w&&!$('#ksDisc')){w.parentElement.style.display='none';const d=document.createElement('div');d.id='ksDisc';d.className='panel';w.parentElement.after(d);run(()=>discounts(d))}
 const n=$('#sidebar');if(n&&!$('#ksPaid')){const b=document.createElement('button');b.id='ksPaid';b.type='button';b.className='nav-btn';b.textContent='₹ Paid Orders';n.appendChild(b)}
 const h=$$('h1,h2').find(x=>x.textContent.trim()==='Listings');if(!h)return;
 if(!$('#ksList')){const d=document.createElement('div');d.id='ksList';d.style.margin='8px 0';h.parentElement.parentElement.after(d);run(()=>listBar(d))}
 $$('tr').filter(r=>/\b0\s*\/\s*4 photos/.test(r.textContent)&&!r.hidden).forEach(r=>r.hidden=true)};
new MutationObserver(tidy).observe(document.body,{childList:true,subtree:true});tidy();
})();
