const $=s=>document.querySelector(s);let cart={},prods=[],cat='';
const api=(u,o)=>fetch(u,o).then(r=>r.json());
async function init(){const cs=await api('/api/categories');
 $('#cats').innerHTML='<span class="cat on" data-c="">الكل</span>'+cs.map(c=>`<span class="cat" data-c="${c.id}">${c.name}</span>`).join('');
 $('#cats').onclick=e=>{const c=e.target.closest('.cat');if(!c)return;cat=c.dataset.c;document.querySelectorAll('.cat').forEach(x=>x.classList.toggle('on',x===c));load()};
 window.icons=Object.fromEntries(cs.map(c=>[c.id,c.icon]));load()}
async function load(){prods=await api('/api/products?category='+cat+'&q='+encodeURIComponent($('#q').value));
 $('#grid').innerHTML=prods.map(p=>`<div class="card"><div class="ph"><svg width="54" height="54" viewBox="0 0 24 24" fill="none" stroke="#0e9f6e" stroke-width="1.6"><rect x="2" y="8" width="20" height="8" rx="4" transform="rotate(-35 12 12)"/><path d="M9 7.5l6 9" transform="rotate(0)"/></svg></div>${p.requires_rx?'<span class="rx">بروشتة فقط</span>':''}<h4>${p.name}</h4><p>${p.description}</p><div class="pr"><b>${p.price} ج.م</b>${p.requires_rx?'':`<button onclick="add(${p.id})">أضف للسلة</button>`}</div></div>`).join('')||'<p>لا توجد نتائج</p>'}
function add(id){cart[id]=(cart[id]||0)+1;draw()}
function draw(){const ids=Object.keys(cart);let t=0;$('#cnt').textContent=ids.reduce((a,i)=>a+cart[i],0);
 $('#items').innerHTML=ids.map(i=>{const p=prods.find(x=>x.id==i)||{name:'#'+i,price:0};t+=p.price*cart[i];return`<div class="row"><span>${p.name} × ${cart[i]}</span><span>${p.price*cart[i]}</span></div>`}).join('')||'<p>السلة فاضية</p>';$('#total').textContent=t}
$('#q').oninput=load;$('#cartBtn').onclick=()=>{draw();$('#cart').classList.remove('hidden')};$('#close').onclick=()=>$('#cart').classList.add('hidden');
$('#f').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);
 const r=await api('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:f.get('name'),phone:f.get('phone'),address:f.get('address'),items:Object.keys(cart).map(i=>({id:+i,qty:cart[i]}))})});
 $('#msg').textContent=r.error||('تم استلام طلبك رقم '+r.order_id+'، هنتصل بيك للتأكيد');if(!r.error){cart={};draw();load()}};
init();
