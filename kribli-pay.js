(function(){
const FN='pay'; // change to 'pay2' after deploying the new function
const old=document.getElementById('whatsappOrderBtn');if(!old)return;
const val=id=>document.getElementById(id).value.replace(/[<>]/g,'').trim();
const wrap=document.createElement('div');wrap.className='space-y-2';
wrap.innerHTML='<button type="button" data-m="full" class="w-full gold-btn py-4 rounded-xl text-xs uppercase">Pay Full Online</button><button type="button" data-m="cod" class="w-full py-4 rounded-xl text-xs uppercase border border-[#D4AF5A] text-[#F7E4AC]">Cash on Delivery · 20% advance now</button>';
old.replaceWith(wrap);
if(FN==='pay2')wrap.insertAdjacentHTML('afterbegin','<p class="text-xs text-stone-300">Delivery: free in Delhi, ₹80 elsewhere in India. Minimum order ₹499.</p>');
const lock=v=>wrap.querySelectorAll('button').forEach(b=>b.disabled=v);
async function call(body){const{data,error}=await db.functions.invoke(FN,{body});if(error){let m='';try{const j=await error.context.json();m=j.error||j.message||j.msg||''}catch(_){}
 throw Error((m||error.message)+' (code: '+(error.context?.status||'no response')+')')}
 if(data?.error)throw Error(data.error);return data}
const sdk=()=>window.Razorpay?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://checkout.razorpay.com/v1/checkout.js';s.onload=ok;s.onerror=()=>no(Error('Razorpay could not load'));document.head.appendChild(s)});
wrap.onclick=async e=>{const mode=e.target.dataset.m;if(!mode||!cart.length)return;lock(true);
 try{await sdk();const user=JSON.parse(localStorage.getItem('kribli_customer')||'null'),phone=val('custPhone'),name=val('custName'),address=val('custAddress')+', '+val('custCity'),pincode=val('custPincode');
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
