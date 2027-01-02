(function(){
let FN='pay'; // switches to pay2 automatically once that function is deployed
db.functions.invoke('pay2',{body:{action:'ping'}}).then(r=>{if(!r.error)FN='pay2'}).catch(()=>{});
const old=document.getElementById('whatsappOrderBtn');if(!old)return;
const val=id=>document.getElementById(id).value.replace(/[<>]/g,'').trim();
const STATES=['Andaman and Nicobar Islands','Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chandigarh','Chhattisgarh','Dadra and Nagar Haveli and Daman and Diu','Delhi','Goa','Gujarat','Haryana','Himachal Pradesh','Jammu and Kashmir','Jharkhand','Karnataka','Kerala','Ladakh','Lakshadweep','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Puducherry','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal'];
const city=document.getElementById('custCity');city.placeholder='City *';
const st=document.createElement('select');st.id='custState';st.className=city.className;st.innerHTML='<option value="">Select State *</option>'+STATES.map(x=>'<option>'+x+'</option>').join('');city.before(st);
const CITIES=`Andaman and Nicobar Islands:Port Blair|Andhra Pradesh:Visakhapatnam,Vijayawada,Guntur,Nellore,Kurnool,Tirupati,Rajahmundry,Kakinada,Anantapur|Arunachal Pradesh:Itanagar,Naharlagun,Pasighat,Tawang|Assam:Guwahati,Silchar,Dibrugarh,Jorhat,Nagaon,Tezpur|Bihar:Patna,Gaya,Bhagalpur,Muzaffarpur,Darbhanga,Purnia,Arrah,Begusarai|Chandigarh:Chandigarh|Chhattisgarh:Raipur,Bhilai,Bilaspur,Korba,Durg,Rajnandgaon|Dadra and Nagar Haveli and Daman and Diu:Daman,Diu,Silvassa|Delhi:New Delhi,Delhi|Goa:Panaji,Margao,Vasco da Gama,Mapusa|Gujarat:Ahmedabad,Surat,Vadodara,Rajkot,Bhavnagar,Jamnagar,Junagadh,Gandhinagar,Anand,Bhuj,Vapi|Haryana:Gurugram,Faridabad,Panipat,Ambala,Hisar,Rohtak,Karnal,Sonipat,Yamunanagar|Himachal Pradesh:Shimla,Dharamshala,Solan,Mandi,Kullu|Jammu and Kashmir:Srinagar,Jammu,Anantnag,Baramulla|Jharkhand:Ranchi,Jamshedpur,Dhanbad,Bokaro,Deoghar,Hazaribagh|Karnataka:Bengaluru,Mysuru,Mangaluru,Hubballi,Belagavi,Kalaburagi,Davanagere,Shivamogga|Kerala:Thiruvananthapuram,Kochi,Kozhikode,Thrissur,Kollam,Kannur|Ladakh:Leh,Kargil|Lakshadweep:Kavaratti|Madhya Pradesh:Indore,Bhopal,Jabalpur,Gwalior,Ujjain,Sagar,Satna,Rewa,Ratlam|Maharashtra:Mumbai,Pune,Nagpur,Thane,Navi Mumbai,Nashik,Aurangabad,Solapur,Kolhapur,Amravati|Manipur:Imphal,Thoubal|Meghalaya:Shillong,Tura|Mizoram:Aizawl,Lunglei|Nagaland:Kohima,Dimapur|Odisha:Bhubaneswar,Cuttack,Rourkela,Sambalpur,Puri,Berhampur|Puducherry:Puducherry,Karaikal|Punjab:Ludhiana,Amritsar,Jalandhar,Patiala,Bathinda,Mohali,Pathankot|Rajasthan:Jaipur,Jodhpur,Udaipur,Kota,Ajmer,Bikaner,Alwar,Bhilwara,Sikar|Sikkim:Gangtok,Namchi|Tamil Nadu:Chennai,Coimbatore,Madurai,Tiruchirappalli,Salem,Tirunelveli,Erode,Vellore|Telangana:Hyderabad,Warangal,Nizamabad,Karimnagar,Khammam|Tripura:Agartala,Udaipur|Uttar Pradesh:Lucknow,Kanpur,Noida,Ghaziabad,Agra,Varanasi,Prayagraj,Meerut,Bareilly,Aligarh,Moradabad,Gorakhpur,Jhansi,Mathura|Uttarakhand:Dehradun,Haridwar,Haldwani,Roorkee,Rishikesh|West Bengal:Kolkata,Howrah,Durgapur,Asansol,Siliguri,Kharagpur`;
const map=Object.fromEntries(CITIES.split('|').map(x=>{const[k,v]=x.split(':');return[k,v.split(',')]}));
const cs=document.createElement('select');cs.id='custCitySelect';cs.className=city.className;city.before(cs);
const fill=()=>{cs.innerHTML='<option value="">Select City *</option>'+(map[st.value]||[]).sort().map(x=>'<option>'+x+'</option>').join('')+(st.value?'<option value="other">Other (type below)</option>':'');cs.disabled=!st.value;city.value='';city.style.display='none';city.placeholder='Type your city *'};
st.onchange=fill;cs.onchange=()=>{const o=cs.value==='other';city.style.display=o?'':'none';city.value=o?'':cs.value;city.dispatchEvent(new Event('input',{bubbles:true}))};fill();
city.parentElement.style.cssText='display:flex;flex-direction:column;gap:8px';
const stateError=()=>!st.value?'Please select your state.':(st.value==='Delhi')!==val('custPincode').startsWith('110')?'The pincode does not match the selected state.':'';
const prev=window.renderFinalOrderPreview;window.renderFinalOrderPreview=function(){prev.apply(this,arguments);
 const box=document.getElementById('finalOrderPreviewBox'),delhi=val('custPincode').startsWith('110'),fee=!delhi&&FN==='pay2'?80:0,total=calculateTotals().total+fee;
 const row=box.lastElementChild;if(st.value)box.children[box.children.length-2].append(', '+st.value);
 if(delhi||FN==='pay2')row.insertAdjacentHTML('beforebegin','<div class="flex justify-between text-stone-300"><span>Delivery charge</span><span>'+(fee?'₹'+fee:'FREE')+'</span></div>');
 row.lastElementChild.textContent='₹'+total;setTimeout(()=>{document.getElementById('finalStepTotal').textContent='₹'+total});
 if(stateError())showAlert('Check your address',stateError(),'📍')};
const wrap=document.createElement('div');wrap.className='space-y-2';
wrap.innerHTML='<button type="button" data-m="full" class="w-full gold-btn py-4 rounded-xl text-xs uppercase">Pay Full Online</button><button type="button" data-m="cod" class="w-full py-4 rounded-xl text-xs uppercase border border-[#D4AF5A] text-[#F7E4AC]">Cash on Delivery · 20% advance now</button>';
old.replaceWith(wrap);
const lock=v=>wrap.querySelectorAll('button').forEach(b=>b.disabled=v);
async function call(body){const{data,error}=await db.functions.invoke(FN,{body});if(error){let m='';try{const j=await error.context.json();m=j.error||j.message||j.msg||''}catch(_){}
 throw Error((m||error.message)+' (code: '+(error.context?.status||'no response')+')')}
 if(data?.error)throw Error(data.error);return data}
const sdk=()=>window.Razorpay?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://checkout.razorpay.com/v1/checkout.js';s.onload=ok;s.onerror=()=>no(Error('Razorpay could not load'));document.head.appendChild(s)});
wrap.onclick=async e=>{const mode=e.target.dataset.m;if(!mode||!cart.length)return;if(stateError())return showAlert('Check your address',stateError(),'📍');lock(true);
 try{await sdk();const user=JSON.parse(localStorage.getItem('kribli_customer')||'null'),phone=val('custPhone'),name=val('custName'),address=val('custAddress')+', '+val('custCity')+', '+st.value,pincode=val('custPincode');
  const items=cart.map(i=>({...i}));
  const o=await call({action:'create',mode,items,coupon:appliedCoupon?.code||null,customer:{name,phone,address,pincode,user_phone:user?.phone||phone}});
  const shown=calculateTotals().total+(FN==='pay2'&&!pincode.startsWith('110')?80:0);if(Math.abs(o.total-shown)>1)throw Error('Price mismatch: bag ₹'+shown+', payment ₹'+o.total+'. No money was taken. Please contact us on WhatsApp.');
  new Razorpay({key:o.key,order_id:o.rzp_order_id,amount:o.pay*100,currency:'INR',name:'KRIBLI',description:(mode==='cod'?'20% advance ':'Order ')+o.order_code,prefill:{name,contact:phone},theme:{color:'#D4AF5A'},
   modal:{ondismiss:()=>lock(false)},
   handler:async r=>{let ok=true;try{await call({action:'verify',...r})}catch(_){ok=false}
    const msg=`*KRIBLI ORDER ${o.order_code}*\n${items.map(i=>`• ${i.name} ${i.sku||''} [${i.size||'Adjustable'}] x${i.qty}`).join('\n')}\nTotal: ₹${o.total}\nPaid: ₹${o.pay}\nBalance (COD): ₹${o.total-o.pay}\nPayment ID: ${r.razorpay_payment_id}\n\n${name}, ${phone}\n${address} - ${pincode}`;
    const waUrl=`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
    cart=[];appliedCoupon=null;saveCart();closeCheckoutModal();lock(false);
    showOrderSuccess({orderCode:o.order_code,total:o.total,waUrl,saved:true,opened:false,phone});
    if(!ok)showAlert('Payment received','Confirmation will take a little while. Please save Payment ID '+r.razorpay_payment_id+'. Do not pay again.','⏳')}
  }).open();
 }catch(err){lock(false);showAlert('Payment could not start',err.message,'⚠️')}};
})();
