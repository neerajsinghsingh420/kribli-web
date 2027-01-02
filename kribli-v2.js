(function(){
const $=s=>document.querySelector(s),sb=window.krbSb;
if(!$('#sidebar')){
 document.head.appendChild(document.createElement('style')).textContent='#bgWatermarkText{display:none!important}#bgWatermarkImg{display:block!important}';
 const w=$('#bgWatermarkImg');if(w)w.src='kribli-logo.webp';
 const t=window.updateCartUI;if(t)window.updateCartUI=function(){t.apply(this,arguments);const b=$('#whatsappOrderBtn')||$('[data-m]');if(b&&!$('#v2gst'))b.parentElement.insertAdjacentHTML('beforebegin','<p id="v2gst" class="text-xs text-stone-400">All product prices include GST.</p>')}; /* website: GST note + ₹499 minimum */
 const open=window.openCheckoutModal;
 if(open)window.openCheckoutModal=function(step){const low=step>1&&calculateTotals().total<499;if(low)showAlert('Minimum order ₹499','Add more items to continue. All prices include GST.','🛍️');return open.call(this,low?1:step)};
 document.addEventListener('click',e=>{if(e.target.closest('[data-m]')&&calculateTotals().total<499){e.stopImmediatePropagation();showAlert('Minimum order ₹499','Add more items to continue.','🛍️')}},true);
 return}
document.head.appendChild(document.createElement('style')).textContent='#ksC img{aspect-ratio:1;object-fit:cover;max-width:100%}#ksC{grid-template-columns:repeat(auto-fill,minmax(180px,220px))!important}.v2p{width:110px;height:110px;object-fit:cover;border-radius:8px;display:block;margin-top:6px}';
function listing(){const first=$('#v3Sku');if(!first)return;const panel=first.closest('.panel');if(panel.dataset.v2)return;panel.dataset.v2=1;
 const list=(db.products||[]).filter(p=>p.sku);
 panel.innerHTML=`<select id="v2Pick"><option value="">Select SKU from inventory</option>${list.map((p,i)=>`<option value="${i}">${p.sku} · ${p.name} · ${p.stock||0} pcs</option>`).join('')}</select>
 <p id="v2Info"></p><label>Selling price ₹ (GST included) <input id="v2Price" type="number" min="1"></label> <label>MRP ₹ <input id="v2Mrp" type="number"></label>
 <div style="display:flex;gap:12px;flex-wrap:wrap;margin:12px 0">${[1,2,3,4].map(n=>`<label class="card">Photo ${n}<input type="file" accept="image/*"><img class="v2p" hidden></label>`).join('')}</div><button type="button" class="btn-gold">Publish on website</button>`;
 const pick=$('#v2Pick'),files=[...panel.querySelectorAll('[type=file]')];
 pick.onchange=()=>{const p=list[pick.value]||{};$('#v2Info').textContent=p.sku?`${p.cat} › ${p.sub||'General'}`:'';$('#v2Price').value=p.price||'';$('#v2Mrp').value=p.mrp||''};
 files.forEach(f=>f.onchange=()=>{const i=f.nextElementSibling;i.hidden=!f.files[0];if(f.files[0])i.src=URL.createObjectURL(f.files[0])});
 const btn=panel.querySelector('button');
 btn.onclick=async()=>{const p=list[pick.value],price=Number($('#v2Price').value);if(!p||!(price>0))return alert('Select a SKU and enter a price.');btn.disabled=true;
  try{const ok=r=>{if(r.error)throw r.error;return r.data};
   const old=ok(await sb.from('products').select('image_url,images').eq('sku',p.sku).maybeSingle()),urls=[];
   for(const[n,f]of files.entries()){const file=f.files[0];if(!file)continue;const path=`products/${p.sku}-${Date.now()}-${n}.${file.name.split('.').pop()}`,st=sb.storage.from('product-images');ok(await st.upload(path,file));urls.push(st.getPublicUrl(path).data.publicUrl)}
   const images=urls.length?urls:(old?.images?.length?old.images:[old?.image_url].filter(Boolean));
   if(!images.length)throw Error('Add at least one photo.');
   const row={sku:p.sku,name:p.name,category:p.cat,sub_category:p.sub||'General',price,mrp:Number($('#v2Mrp').value)||price,images,image_url:images[0],listed:true,is_active:true};
   const q=old?sb.from('products').update(row).eq('sku',p.sku):sb.from('products').insert(row);
   if(!ok(await q.select()).length)throw Error('Permission denied. Sign in as admin.');
   p.price=price;p.mrp=row.mrp;saveDB();alert('Published. Refresh the website to see it.')}catch(x){alert('Could not publish: '+x.message)}btn.disabled=false}}
/* sub-category: list gayab ho to bhi suggestions */
function subs(){const i=$('input#v3NewSkuSub');if(!i||i.list)return;const d=document.createElement('datalist');d.id='v2subs';[...new Set((db.products||[]).map(p=>p.sub).filter(Boolean))].forEach(s=>d.append(new Option(s)));i.after(d);i.setAttribute('list','v2subs')}
new MutationObserver(()=>{listing();subs()}).observe(document.body,{childList:true,subtree:true});listing();
const esc=v=>String(v??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
/* 7 Days: sirf Listings se */
let wk=false;document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.id==='v3Sub7Days'){e.preventDefault();e.stopImmediatePropagation();[...document.querySelectorAll('#sidebar button')].find(x=>/^Posters/.test(x.textContent.trim()))?.click();wk=true}
 else if(b.closest('#sidebar')&&e.isTrusted)wk=false},true);
function week(){const t=$('#ks [data-t=week]');if(!t)return;t.hidden=true;if(wk&&!t.dataset.on){t.dataset.on=1;t.click();$('#ks h2').textContent='7 Days Combos';$('#ks .kstabs').hidden=true}}
/* discounts + KRIBLI combos website par bhejo */
async function publish(){const d=db.discounts||{};
 if(!confirm(`Publish to website?\nWhole website: ${d.storewide||0}% off\nCustom combo: ${d.customCombo||0}% off\nFestive: ${d.festiveEnabled?d.festivePercent+'%':'off'}\nKRIBLI combos: ${(db.combos||[]).length}`))return;
 try{const combos=[];for(const c of db.combos||[]){let img=c.poster||'';
   if(img.startsWith('data:')){const b=await(await fetch(img)).blob(),path=`cms/combo-${c.id}-${Date.now()}.jpg`,st=sb.storage.from('product-images'),r=await st.upload(path,b,{contentType:b.type});if(r.error)throw r.error;img=c.poster=st.getPublicUrl(path).data.publicUrl}
   const found=(c.skus||[]).map(s=>(db.products||[]).find(p=>p.sku===s)).filter(Boolean),price=c.price||0,mrp=found.reduce((a,p)=>a+Number(p.mrp||p.price),0)||price;
   combos.push({id:c.id,name:c.name,itemsText:found.map(p=>p.name).join(' + '),skus:c.skus||[],cats:found.map(p=>p.cat),price,mrp,badge:mrp>price?'Save ₹'+(mrp-price):'Combo',img})}
  const rows=[{key:'site_discounts',value:d},{key:'custom_combo_discount',value:{percent:d.customCombo||0}}];if(combos.length)rows.push({key:'curated_combos',value:combos});
  const r=await sb.from('site_settings').upsert(rows,{onConflict:'key'}).select();if(r.error)throw r.error;if(!r.data.length)throw Error('Permission denied.');saveDB();alert('Published. Refresh the website.')}catch(x){alert('Could not publish: '+x.message)}}
function pubBtn(){const h=[...document.querySelectorAll('#workspace h1')].find(x=>/Discounts|Combo Listing/.test(x.textContent));if(!h||$('#v2Pub'))return;const b=document.createElement('button');b.id='v2Pub';b.type='button';b.className='btn-gold';b.textContent='Publish discounts & combos to website';b.onclick=publish;h.after(b)}
/* Logistics: self ship, dropship, reseller */
const TYPES=['Self ship','Dropship','Reseller'],F=[['party','Supplier / Reseller'],['cost','Product cost ₹'],['ship','Shipping ₹'],['margin','Reseller margin ₹'],['courier','Courier'],['awb','AWB']];
function logi(){const h=[...document.querySelectorAll('#workspace h1')].find(x=>/Logistics/.test(x.textContent));if(!h||$('#v2Log'))return;
 db.fulfil=db.fulfil||{};const orders=(db.orders||[]).filter(o=>!['cancelled','rto'].includes(o.status)),box=document.createElement('div');box.id='v2Log';box.className='panel';box.style.overflowX='auto';
 const profit=o=>{const f=db.fulfil[o.id]||{};return f.cost?Number(o.amount||0)-Number(f.cost)-Number(f.ship||0)-Number(f.margin||0):null};
 const total=()=>TYPES.map(t=>{const l=orders.filter(o=>(db.fulfil[o.id]?.type||TYPES[0])===t);return`${t}: ${l.length} orders, profit ₹${l.reduce((a,o)=>a+(profit(o)||0),0)}`}).join(' | ');
 box.innerHTML=`<h3>Fulfilment manager</h3><p id="v2Sum">${total()}</p><table><tr><th>Order</th><th>Type</th>${F.map(f=>`<th>${f[1]}</th>`).join('')}</tr>${orders.map(o=>{const f=db.fulfil[o.id]||{};return`<tr data-id="${esc(o.id)}"><td>${esc(o.id)}<br>${esc(o.customer)} · ₹${esc(o.amount)}</td><td><select data-k="type">${TYPES.map(t=>`<option ${f.type===t?'selected':''}>${t}</option>`).join('')}</select></td>${F.map(([k])=>`<td><input data-k="${k}" value="${esc(f[k])}" style="width:100px"></td>`).join('')}</tr>`}).join('')}</table>`;
 box.onchange=e=>{const id=e.target.closest('tr').dataset.id;(db.fulfil[id]=db.fulfil[id]||{})[e.target.dataset.k]=e.target.value;saveDB();$('#v2Sum').textContent=total()};
 $('#workspace').append(box)}
new MutationObserver(()=>{week();pubBtn();logi()}).observe(document.body,{childList:true,subtree:true});
})();
