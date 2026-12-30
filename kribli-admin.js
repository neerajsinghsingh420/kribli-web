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
/* ---- overview login data ---- */
async function logins(){const sb=window.krbSb;if(!sb||!(await sb.auth.getSession()).data.session)return;
 const [u,l]=await Promise.all([sb.from('app_users').select('full_name,phone,created_at').order('created_at',{ascending:false}),sb.from('login_log').select('phone,created_at').order('created_at',{ascending:false}).limit(1000)]);
 if(u.error)return;const by={};(l.data||[]).forEach(x=>(by[x.phone]=by[x.phone]||[]).push(x.created_at));
 const today=new Date().toDateString(),when=t=>new Date(t).toLocaleString('en-IN');
 const list=u.data.map(x=>{const h=by[x.phone]||[];return{name:String(x.full_name||'').replace(/[<>"'&]/g,''),phone:x.phone,city:'—',type:'Retail',loginCount:h.length||1,isNew:new Date(x.created_at).toDateString()===today,lastLogin:when(h[0]||x.created_at),at:h[0]||x.created_at}}).sort((a,b)=>new Date(b.at)-new Date(a.at));
 if(JSON.stringify(list)!==JSON.stringify(db.loginUsers)){db.loginUsers=list;window.render()}}
setTimeout(logins,2000);setInterval(logins,45000);
document.addEventListener('change',e=>{if(e.target.id==='uWhen'){(db.extUI=db.extUI||{}).uWhen=e.target.value;window.render()}});
/* ---- 7 Days side menu me ---- */
function menu(){const n=document.getElementById('sidebar');if(!n||!n.children.length||n.querySelector('#kDays'))return;
 const b=el('button','7 Days Combos');b.id='kDays';b.type='button';b.className='nav-btn';b.onclick=week;
 const after=n.querySelector('[data-nav="discounts"]');after?after.after(b):n.appendChild(b)}
new MutationObserver(menu).observe(document.body,{childList:true,subtree:true});menu();
/* ---- 15 min idle = logout ---- */
let t;const idle=()=>{clearTimeout(t);t=setTimeout(()=>window.krbSb?.auth.signOut(),9e5)};['click','keydown','pointermove'].forEach(n=>addEventListener(n,idle));idle();
})();
