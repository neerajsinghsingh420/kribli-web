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
 const s=el('select');s.id=b;s.disabled=old.disabled;const fill=v=>{s.innerHTML='<option value="">Select sub-category</option>'+SUB[cat.value].map(x=>`<option>${E(x)}</option>`).join('');s.value=SUB[cat.value].includes(v)?v:''};fill(old.value);cat.addEventListener('change',()=>fill(''));old.replaceWith(s)})}
new MutationObserver(dropdowns).observe(document.body,{childList:true,subtree:true});
/* ---- 7 days ---- */
const DAYS=[['Monday','Office Elegance',649,1299],['Tuesday','Minimal Mood',599,1199],['Wednesday','Everyday Glam',699,1399],['Thursday','Classic Charm',749,1499],['Friday','Date Night',799,1599],['Saturday','Party Glam',899,1799],['Sunday','Relaxed Luxury',579,1149]];
const listed=p=>p&&(p.photos||[]).length&&+p.price>0;
document.head.appendChild(el('style')).textContent='body.k-week #workspace{display:none!important}body.k-week #sidebar [data-nav].active{background:none;color:inherit}';
const closeWeek=()=>{document.body.classList.remove('k-week');$('#kWeek')?.remove();$('#kDays')?.classList.remove('active')};
document.addEventListener('click',e=>{if(e.target.closest('[data-nav]'))closeWeek()},true);
async function week(){closeWeek();const sb=window.krbSb,ws=document.getElementById('workspace');
 const v=el('div','Loading…');v.id='kWeek';v.className=ws.className;ws.after(v);document.body.classList.add('k-week');$('#kDays')?.classList.add('active');
 const read=async()=>{const{data,error}=await sb.from('site_settings').select('value').eq('key','seven_days').maybeSingle();if(error)throw error;
  return DAYS.map(([day,title,comboPrice,mrp],i)=>({day,title,comboPrice,mrp,skus:[],...(data?.value?.[i]||{})}))};
 let rows;try{rows=await read()}catch(e){v.textContent=e.message;return}
 const input=(n,label,val,extra='')=>`<input name="${n}" value="${E(val)}" placeholder="${label}" aria-label="${label}" ${extra}>`;
 v.innerHTML=`<h1 style="margin:0;font-size:22px">7 Days Combos</h1><div style="color:var(--muted);font-size:12px;margin-bottom:14px">Har din ka poster, naam, price aur 2 SKU yahan se badlein.</div>
 <datalist id="kSku">${db.products.filter(listed).map(p=>`<option value="${E(p.sku)}">${E(p.name)} · ₹${E(p.price)}</option>`).join('')}</datalist><div class="grid-kpi">`+rows.map((r,i)=>`<div class="panel" data-i="${i}" style="display:flex;flex-direction:column;gap:8px"><div class="pill">${r.day}</div>
  <div style="aspect-ratio:4/5;background:var(--bg);border-radius:10px;overflow:hidden;display:flex;align-items:center;justify-content:center">${r.img?`<img src="${E(r.img)}" style="width:100%;height:100%;object-fit:cover">`:'<span style="color:var(--muted);font-size:11px">No Poster</span>'}</div>
  ${input('title','Combo name',r.title)}${input('comboPrice','Price',r.comboPrice,'type="number"')}${input('mrp','MRP',r.mrp,'type="number"')}${input('s0','SKU 1',r.skus[0]||'','list="kSku"')}${input('s1','SKU 2',r.skus[1]||'','list="kSku"')}
  <input type="file" id="day_${i}" accept="image/*"><button type="button" class="btn-gold">Save ${r.day}</button></div>`).join('')+'</div>';
 v.querySelectorAll('[data-i]').forEach(card=>{const i=+card.dataset.i,btn=$('button',card),file=$('[type=file]',card),val=n=>$(`[name=${n}]`,card).value.trim();
  file.onchange=()=>{const f=file.files[0],box=card.children[1];if(f)box.innerHTML=`<img src="${URL.createObjectURL(f)}" style="width:100%;height:100%;object-fit:cover">`};
  btn.onclick=async()=>{btn.disabled=true;try{const skus=[val('s0'),val('s1')].filter(Boolean).map(s=>s.toUpperCase());
   if(skus.length===1||skus.some(s=>!listed(db.products.find(p=>String(p.sku).toUpperCase()===s))))throw Error('2 listed SKU (photo aur price wale) dalein, ya dono khali chhodein');
   const all=await read(),r=all[i];Object.assign(r,{title:val('title'),comboPrice:+val('comboPrice'),mrp:+val('mrp'),skus});
   const f=file.files[0];if(f){const path=`cms/day-${i}-${Date.now()}.jpg`,up=await sb.storage.from('product-images').upload(path,f);if(up.error)throw up.error;r.img=sb.storage.from('product-images').getPublicUrl(path).data.publicUrl}
   const res=await sb.from('site_settings').upsert({key:'seven_days',value:all},{onConflict:'key'}).select();if(res.error)throw res.error;if(!res.data.length)throw Error('Permission denied');
   file.value='';alert(r.day+' website par update ho gaya')}catch(e){alert(e.message)}btn.disabled=false}})}
/* ---- admin data ka cloud backup (roz ki ek copy) ---- */
const KEY='kribli_admin_os_final_v1';let ready=!window.KRB_FRESH,lastSaved='',warned=false;
async function signedIn(){const sb=window.krbSb;return sb&&(await sb.auth.getSession()).data.session?sb:null}
async function restore(ask){const sb=await signedIn();if(!sb)return;
 const{data,error}=await sb.from('admin_backup').select('day,data').order('day',{ascending:false}).limit(1);
 if(error)return ask?alert('Backup read failed: '+error.message):null;
 if(!data.length){ready=true;return ask?alert('Abhi koi backup nahi hai'):null}
 if(ask&&!confirm(data[0].day+' ka backup wapas laayein?'))return;
 const{products,nav,filters,role,...keep}=data[0].data;Object.assign(db,keep);localStorage.setItem(KEY,JSON.stringify(db));location.reload()}
async function backup(){if(!ready)return restore(false);const sb=await signedIn();if(!sb)return;
 const now=JSON.stringify(db);if(now===lastSaved)return;
 const{error}=await sb.from('admin_backup').upsert({day:new Date().toLocaleDateString('en-CA'),data:JSON.parse(now)},{onConflict:'day'});
 if(!error)lastSaved=now;else if(!warned){warned=true;alert('Cloud backup nahi hua: '+error.message+'\nSupabase me backup.sql run karein.')}}
setTimeout(backup,4000);setInterval(backup,60000);document.addEventListener('visibilitychange',()=>{if(document.hidden&&ready)backup()});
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
 const after=n.querySelector('[data-nav="discounts"]');after?after.after(b):n.appendChild(b);
 const r=el('button','Restore Backup');r.type='button';r.className='nav-btn';r.onclick=()=>restore(true);n.appendChild(r);if(document.body.classList.contains('k-week'))b.classList.add('active')}
new MutationObserver(menu).observe(document.body,{childList:true,subtree:true});menu();
/* ---- 15 min idle = logout ---- */
let t;const idle=()=>{clearTimeout(t);t=setTimeout(()=>window.krbSb?.auth.signOut(),9e5)};['click','keydown','pointermove'].forEach(n=>addEventListener(n,idle));idle();
})();
