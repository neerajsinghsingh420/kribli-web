(function(){
const say=m=>{const e=document.getElementById('krbSyncText');e?e.textContent=m:alert(m)};
async function url(src,i){if(!String(src).startsWith('data:'))return src;const sb=window.krbSb,path=`cms/hero-${i}-${Date.now()}.jpg`;
 const{error}=await sb.storage.from('product-images').upload(path,await(await fetch(src)).blob(),{contentType:'image/jpeg'});if(error)throw error;return sb.storage.from('product-images').getPublicUrl(path).data.publicUrl}
async function publish(){try{const cms=db.cms||{},rows=[],s=String(cms.promoStrip||'').split('·').map(x=>x.trim()).filter(Boolean);
 if(s.length)rows.push({key:'header_slogans',value:{left:s[0],right:s.slice(1).join(' · ')}});
 const slides=[];for(const[i,b]of(cms.heroBanners||[]).entries()){if(!b.image)continue;b.image=await url(b.image,i);slides.push({title:b.slogan||'',subtitle:b.sub||'',cta:b.cta||'SHOP NOW',poster:b.image,image_url:b.image})}
 if(slides.length)rows.push({key:'hero_slides',value:slides});if(!rows.length)return;
 const{data,error}=await window.krbSb.from('site_settings').upsert(rows,{onConflict:'key'}).select();if(error)throw error;if(!data.length)throw Error('Permission denied, admin login karein');
 say('Website update ho gayi ✓')}catch(e){alert('Website update nahi hui: '+e.message)}}
document.addEventListener('click',e=>{if(e.target.closest('[data-hb-save],#cmsSavePromoBtn'))setTimeout(publish,2500)},true);
/* status hatao + payment tools */
document.head.appendChild(document.createElement('style')).textContent='select[data-ord-st],select[data-ost],#fStatus{display:none!important}';
const box=document.createElement('button');box.textContent='₹ Paid Orders';box.className='btn-gold';box.style.cssText='position:fixed;left:14px;bottom:74px;z-index:9999';document.body.appendChild(box);
box.onclick=async()=>{const{data,error}=await window.krbSb.from('leads').select('*').in('payment_status',['paid','advance']).order('created_at',{ascending:false});if(error)return alert(error.message);
 const esc=v=>String(v??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),today=new Date().toDateString();
 const m=document.createElement('div');m.style.cssText='position:fixed;inset:0;z-index:100001;background:#050606;color:#eee;overflow:auto;padding:20px';
 m.innerHTML=`<button class="btn-ghost">Close</button> <button class="btn-gold">Download CSV</button><p>Aaj ke orders: ${data.filter(o=>new Date(o.created_at).toDateString()===today).length} · COD balance (sab): ₹${data.reduce((a,o)=>a+Number(o.balance||0),0)}</p>`+
 data.map(o=>`<p><b>${esc(o.order_code)}</b> ${esc(o.customer_name)} · ₹${esc(o.total)} · ${esc(o.payment_method)} · Balance ₹${esc(o.balance)} ${o.price_ok?'':'⚠ amount check karein'} <a style="color:#d4af5a" target="_blank" href="https://wa.me/91${esc(o.phone)}">WhatsApp</a><br><small>${esc(o.address)} - ${esc(o.pincode)}</small></p>`).join('');
 document.body.appendChild(m);const[close,csv]=m.querySelectorAll('button');close.onclick=()=>m.remove();
 csv.onclick=()=>{const k=['order_code','created_at','customer_name','phone','address','pincode','total','advance','balance','rzp_payment_id'];const q=v=>'"'+String(v??'').replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"';
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([[k.join(','),...data.map(o=>k.map(x=>q(o[x])).join(','))].join('\n')]));a.download='kribli-orders.csv';a.click()}};
})();
