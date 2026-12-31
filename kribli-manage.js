(function(){
const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const esc=v=>String(v??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const open=document.createElement('button');open.textContent='Combos, Banners & Listing';open.className='btn-gold';open.style.cssText='position:fixed;left:14px;bottom:122px;z-index:9999';document.body.appendChild(open);
const field=(k,v,ph)=>`<input data-k="${k}" value="${esc(v)}" placeholder="${ph}" style="margin:3px;padding:8px;background:#111;color:#eee;border:1px solid #555;min-width:200px">`;
const row=(d,label)=>`<fieldset style="margin:8px 0;padding:8px;border:1px solid #444"><legend>${label}</legend>${field('title',d.title,'Title')}${field('text',d.desc??d.subtitle,'Description')}${label==='Banner'?field('cta',d.cta,'Button text'):field('skus',(d.skus||[]).join(', '),'SKUs, comma separated')}${field('img',d.img??d.image_url,'Image link')} Upload: <input type="file" accept="image/*">${label==='Banner'?' <button type="button" data-del class="btn-ghost">Remove</button>':''}</fieldset>`;
open.onclick=async()=>{const sb=window.krbSb;
 const{data,error}=await sb.from('site_settings').select('*').in('key',['hero_slides','seven_days']);if(error)return alert(error.message);
 const get=k=>data.find(r=>r.key===k)?.value||[],week=get('seven_days');
 const m=document.createElement('div');m.style.cssText='position:fixed;inset:0;z-index:100001;background:#050606;color:#eee;overflow:auto;padding:20px';
 m.innerHTML=`<button data-a="close" class="btn-ghost">Close</button>
 <h3>Product listing</h3>${field('sku','','SKU')} <button data-a="list" class="btn-gold">List on website</button> <button data-a="unlist" class="btn-ghost">Unlist</button>
 <h3>Hero banners</h3><div id="kmHero">${get('hero_slides').map(d=>row(d,'Banner')).join('')}</div><button data-a="add" class="btn-ghost">Add banner</button> <button data-a="hero" class="btn-gold">Save banners</button>
 <h3>7 Days combos (a day without SKUs is hidden)</h3><div id="kmWeek">${DAYS.map((n,i)=>row(week[i]?.skus?week[i]:{},n)).join('')}</div><button data-a="week" class="btn-gold">Save combos</button>`;
 document.body.appendChild(m);
 const read=async(box,i)=>{const v=k=>box.querySelector(`[data-k="${k}"]`)?.value.trim()||'',f=box.querySelector('[type=file]').files[0];let img=v('img');
  if(f){const path=`cms/${Date.now()}-${i}.${f.name.split('.').pop()}`;const{error}=await sb.storage.from('product-images').upload(path,f,{contentType:f.type});if(error)throw error;img=sb.storage.from('product-images').getPublicUrl(path).data.publicUrl}
  return{v,img}};
 const save=async(key,value)=>{const{data,error}=await sb.from('site_settings').upsert([{key,value}],{onConflict:'key'}).select();if(error)throw error;if(!data.length)throw Error('Permission denied. Please sign in as admin.')};
 m.onclick=async e=>{if(e.target.hasAttribute('data-del'))return e.target.closest('fieldset').remove();
  const a=e.target.dataset.a;if(!a)return;
  if(a==='close')return m.remove();
  if(a==='add')return m.querySelector('#kmHero').insertAdjacentHTML('beforeend',row({},'Banner'));
  e.target.disabled=true;
  try{
   if(a==='list'||a==='unlist'){const sku=m.querySelector('[data-k="sku"]').value.trim();if(!sku)throw Error('Enter a SKU.');
    const{data,error}=await sb.from('products').update({listed:a==='list'}).eq('sku',sku).select();if(error)throw error;if(!data.length)throw Error('SKU not found, or you do not have permission.');
    alert(a==='list'?'Product listed. It needs a price and a photo to appear.':'Product removed from the website.')}
   else{const out=[];for(const[i,box]of[...m.querySelectorAll(a==='hero'?'#kmHero fieldset':'#kmWeek fieldset')].entries()){const{v,img}=await read(box,i);box.querySelector('[data-k="img"]').value=img;box.querySelector('[type=file]').value='';
      if(a==='hero'){if(img)out.push({title:v('title'),subtitle:v('text'),cta:v('cta')||'SHOP NOW',poster:img,image_url:img})}
      else out.push({day:DAYS[i],title:v('title'),desc:v('text'),img,skus:v('skus').split(',').map(s=>s.trim()).filter(Boolean)})}
    if(a==='hero'&&!out.length)throw Error('Add at least one banner with an image.');
    await save(a==='hero'?'hero_slides':'seven_days',out);alert('Saved. Refresh the website to see the changes.')}
  }catch(err){alert('Could not save: '+err.message)}
  e.target.disabled=false};
};
})();
