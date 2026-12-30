(function(){
const $=(s,r=document)=>r.querySelector(s),E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const el=(t,h,c)=>{const e=document.createElement(t);e.innerHTML=h||'';if(c)e.style.cssText=c;return e};
const box='position:fixed;inset:0;z-index:100000;background:#000d;overflow:auto;padding:20px';
function modal(title){const m=el('div',`<div class="panel" style="max-width:860px;margin:auto;background:#0b1010"><div class="row-flex"><strong>${title}</strong><button type="button" class="btn-ghost">Close</button></div><div></div></div>`,box);document.body.appendChild(m);$('button',m).onclick=()=>m.remove();return $('.panel',m).lastChild}
/* ---- crop + preview ---- */
function crop(file,ratio){return new Promise(done=>{const img=new Image();img.onload=()=>{
 const W=1600,H=Math.round(W/ratio),m=el('div','<div style="max-width:640px;margin:auto;text-align:center;color:#fff"><p>Website par bilkul aisa dikhega. Photo ko drag karein.</p><canvas style="max-width:100%;max-height:65vh;border:1px solid #d4af5a;touch-action:none;cursor:move"></canvas><input type="range" step="0.001" style="width:100%"><button type="button" class="btn-gold">Use photo</button> <button type="button" class="btn-ghost">Cancel</button></div>',box);
 document.body.appendChild(m);const c=$('canvas',m),g=c.getContext('2d'),z=$('input',m),b=m.querySelectorAll('button');c.width=W;c.height=H;
 const fit=Math.min(W/img.width,H/img.height),fill=Math.max(W/img.width,H/img.height);z.min=fit;z.max=fill*4;z.value=fill;let x=0,y=0,last;
 const draw=()=>{const w=img.width*z.value,h=img.height*z.value;g.fillStyle='#050606';g.fillRect(0,0,W,H);g.drawImage(img,(W-w)/2+x,(H-h)/2+y,w,h)};z.oninput=draw;draw();
 c.onpointerdown=e=>{last=e;c.setPointerCapture(e.pointerId)};c.onpointerup=()=>last=null;
 c.onpointermove=e=>{if(!last)return;const k=W/c.clientWidth;x+=(e.clientX-last.clientX)*k;y+=(e.clientY-last.clientY)*k;last=e;draw()};
 const end=f=>{URL.revokeObjectURL(img.src);m.remove();done(f)};b[1].onclick=()=>end(null);
 b[0].onclick=()=>c.toBlob(o=>end(new File([o],'crop.jpg',{type:'image/jpeg'})),'image/jpeg',.9)};img.onerror=()=>done(file);img.src=URL.createObjectURL(file)})}
const ratioOf=id=>/hb_file/.test(id)?16/9:/CF_|DF_|Poster/i.test(id)?4/3:/^day_/.test(id)?4/5:1;
document.addEventListener('change',async e=>{const i=e.target;if(i.type!=='file'||i.dataset.kc||/chat/i.test(i.id)||!i.files.length)return;
 e.stopImmediatePropagation();const out=new DataTransfer();for(const f of i.files){const r=await crop(f,ratioOf(i.id));if(r)out.items.add(r)}
 i.files=out.files;if(!out.files.length)return;i.dataset.kc=1;i.dispatchEvent(new Event('change',{bubbles:true}));delete i.dataset.kc},true);
/* ---- category / sub dropdown ---- */
const SUB={'Rings':['Adjustable Rings','Solitaire Rings','Crown & Tiara','Statement Nail Rings'],'Bracelets & Bangles':['Cuff Bangles','Charm Bracelets','Chain Bracelets'],'Couple Bands':['Promise Rings','Heart Solitaire Sets','Matching Bands'],'Men Edit':['Dual-Tone Rings','Men Chains','Kadas & Cuffs'],'Necklaces & Chains':['Snake Chains','Layered Necklaces','Minimal Pendants'],'Earrings':['Everyday Hoops','Studs','Statement Drops']};
const WEB={'Bracelets & Bangles':'Bracelets','Necklaces & Chains':'Necklaces','Men Edit':"Men's Jewellery"};
function dropdowns(){[['pCat','pSub'],['v2Cat','v2Sub'],['v3Cat','v3Sub'],['ePCat','ePSub']].forEach(([a,b])=>{const cat=document.getElementById(a),old=document.getElementById(b);if(!cat||!old||old.tagName==='SELECT')return;
 const cur=cat.value;cat.innerHTML=Object.keys(SUB).map(k=>`<option value="${E(k)}">${E(WEB[k]||k)}</option>`).join('');cat.value=SUB[cur]?cur:'Rings';
 const s=el('select');s.id=b;s.disabled=old.disabled;const fill=v=>{s.innerHTML='<option value="">Sub-category chunein</option>'+SUB[cat.value].map(x=>`<option>${E(x)}</option>`).join('');s.value=SUB[cat.value].includes(v)?v:''};fill(old.value);cat.addEventListener('change',()=>fill(''));old.replaceWith(s)})}
new MutationObserver(dropdowns).observe(document.body,{childList:true,subtree:true});
/* ---- 7 days ---- */
const DAYS=[['Monday','Office Elegance',649,1299],['Tuesday','Minimal Mood',599,1199],['Wednesday','Everyday Glam',699,1399],['Thursday','Classic Charm',749,1499],['Friday','Date Night',799,1599],['Saturday','Party Glam',899,1799],['Sunday','Relaxed Luxury',579,1149]];
async function week(){const sb=window.krbSb,m=modal('7 Days · 7 Accessories');const {data,error}=await sb.from('site_settings').select('value').eq('key','seven_days').maybeSingle();if(error)return m.textContent=error.message;
 const rows=DAYS.map(([day,title,comboPrice,mrp],i)=>({day,title,comboPrice,mrp,skus:[],...(data?.value?.[i]||{})}));
 m.innerHTML=`<datalist id="kSku">${db.products.map(p=>`<option value="${E(p.sku)}">${E(p.name)} · ₹${E(p.price)}</option>`).join('')}</datalist>`+rows.map((r,i)=>`<fieldset data-i="${i}" style="margin-top:10px;display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:6px"><legend>${r.day}</legend><label>Name<input name="title" value="${E(r.title)}"></label><label>Price<input name="comboPrice" type="number" value="${r.comboPrice}"></label><label>MRP<input name="mrp" type="number" value="${r.mrp}"></label>${[0,1].map(n=>`<label>SKU ${n+1}<input name="s${n}" list="kSku" value="${E(r.skus[n])}"><small></small></label>`).join('')}<label>Poster<input type="file" id="day_${i}" accept="image/*">${r.img?`<img src="${E(r.img)}" style="width:60px">`:''}</label></fieldset>`).join('')+'<button type="button" class="btn-gold" style="margin-top:10px">Website par save karein</button>';
 const find=v=>db.products.find(p=>String(p.sku).toUpperCase()===v.trim().toUpperCase());
 const show=i=>{const p=find(i.value);i.nextElementSibling.textContent=!i.value?'':p?p.name+' · stock '+p.stock:'SKU nahi mila'};m.querySelectorAll('[list]').forEach(i=>{i.oninput=()=>show(i);show(i)});
 const btn=m.lastElementChild;btn.onclick=async()=>{btn.disabled=true;try{for(const f of m.querySelectorAll('fieldset')){const r=rows[f.dataset.i],v=n=>$(`[name=${n}]`,f).value.trim();
  r.title=v('title');r.comboPrice=+v('comboPrice');r.mrp=+v('mrp');r.skus=[v('s0'),v('s1')].filter(Boolean).map(s=>s.toUpperCase());
  if(r.skus.length===1||r.skus.some(s=>!find(s)))throw Error(r.day+': 2 sahi SKU daalein (ya dono khali chhodein)');
  const file=$('[type=file]',f).files[0];if(file){const path=`cms/day-${f.dataset.i}-${Date.now()}.jpg`,up=await sb.storage.from('product-images').upload(path,file);if(up.error)throw up.error;r.img=sb.storage.from('product-images').getPublicUrl(path).data.publicUrl}}
  const res=await sb.from('site_settings').upsert({key:'seven_days',value:rows},{onConflict:'key'}).select();if(res.error)throw res.error;if(!res.data.length)throw Error('Permission nahi hai');alert('Website update ho gayi')}catch(e){alert(e.message)}btn.disabled=false}}
/* ---- users + logins ---- */
async function users(){const sb=window.krbSb,m=modal('Users aur Login Log');
 const [u,l]=await Promise.all([sb.from('app_users').select('full_name,phone,created_at').order('created_at',{ascending:false}),sb.from('login_log').select('*').order('created_at',{ascending:false}).limit(500)]);
 m.innerHTML='<select><option value="u">New users (signup)</option><option value="l">Login log</option></select><select><option value="0">All / recent</option><option value="1">Today</option><option value="7">Last 7 days</option></select><div style="overflow:auto"></div>';
 const [a,b]=m.querySelectorAll('select'),out=m.lastChild;const draw=()=>{const r=a.value==='u'?u:l;if(r.error)return out.textContent=r.error.message+(a.value==='l'?' — pehle kribli.sql chalayein':'');
  const from=new Date();from.setHours(0,0,0,0);from.setDate(from.getDate()-(+b.value-1));const list=r.data.filter(x=>b.value==='0'||new Date(x.created_at)>=from);
  out.innerHTML=`<p>${list.length} records</p><table style="width:100%"><tr><th>Name</th><th>Mobile</th><th>Date aur time</th></tr>${list.map(x=>`<tr><td>${E(x.full_name||x.name)}</td><td>${E(x.phone)}</td><td>${new Date(x.created_at).toLocaleString('en-IN')}</td></tr>`).join('')}</table>`};a.onchange=b.onchange=draw;draw()}
document.addEventListener('click',e=>{if(e.target.closest('#viewLoginsBtn,[data-drill="logins"]')){e.stopImmediatePropagation();users()}},true);
const bar=el('div','<button type="button" class="btn-gold">7 Days</button> <button type="button" class="btn-gold">Users / Logins</button>','position:fixed;left:12px;bottom:12px;z-index:9999');document.body.appendChild(bar);[week,users].forEach((f,i)=>bar.querySelectorAll('button')[i].onclick=f);
/* ---- 15 min idle = logout ---- */
let t;const idle=()=>{clearTimeout(t);t=setTimeout(()=>window.krbSb?.auth.signOut(),9e5)};['click','keydown','pointermove'].forEach(n=>addEventListener(n,idle));idle();
})();
