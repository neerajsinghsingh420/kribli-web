(function(){
const bar=document.createElement('div');bar.style.cssText='position:fixed;right:12px;bottom:12px;z-index:9999;display:flex;gap:8px';
bar.innerHTML='<button type="button" class="btn-gold">Push all</button><button type="button" class="btn-gold">Pull</button>';document.body.appendChild(bar);
const[push,pull]=bar.children,ok=r=>{if(r.error)throw r.error;return r.data};
const run=(btn,f)=>btn.onclick=async()=>{if(!window.krbSb)return alert('Please sign in first.');btn.disabled=true;try{alert(await f(window.krbSb.from('products')))}catch(x){alert('Sync failed: '+x.message)}btn.disabled=false};
run(push,async()=>{if(!confirm('Update the website with the prices and names saved on this device?'))return'Cancelled.';let n=0;
 for(const p of db.products||[]){if(!p.sku||!(p.price>0))continue;const t=()=>window.krbSb.from('products'),row={name:p.name,category:p.cat,sub_category:p.sub||'General',price:p.price,mrp:p.mrp||p.price};
  const old=ok(await t().select('sku').eq('sku',p.sku).maybeSingle());
  ok(await(old?t().update(row).eq('sku',p.sku):t().insert({...row,sku:p.sku,listed:false,is_active:true})).select());n++}
 return n+' products sent to the website.'});
run(pull,async t=>{const rows=ok(await t.select('*'));db.products=db.products||[];
 for(const r of rows){let p=db.products.find(x=>x.sku===r.sku);if(!p){p={sku:r.sku,stock:0,sizes:['Adjustable'],colors:['Gold'],blocked:[],photos:[],lowThreshold:5};db.products.push(p)}
  Object.assign(p,{name:r.name,cat:r.category,sub:r.sub_category,price:r.price,mrp:r.mrp})}
 saveDB();if(typeof render==='function')render();return rows.length+' products received.'});
})();
