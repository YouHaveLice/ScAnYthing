const $=id=>document.getElementById(id);
const STORE="scanything-pos-v1";
const money=n=>new Intl.NumberFormat(undefined,{style:"currency",currency:"CAD"}).format(Number(n)||0);
const uid=()=>Math.random().toString(36).slice(2,10);
let state=load();
let cart={};
let lastReceipt=null;
function load(){try{return JSON.parse(localStorage.getItem(STORE))||{products:[],sales:[],tax:0.0}}catch{return{products:[],sales:[],tax:0}}}
function save(){localStorage.setItem(STORE,JSON.stringify(state));render()}
function escapeHTML(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function subtotal(){return Object.entries(cart).reduce((sum,[id,q])=>sum+(state.products.find(p=>p.id===id)?.price||0)*q,0)}
function taxAmount(){return Math.round(subtotal()*state.tax)/100}
function total(){return Math.round((subtotal()+taxAmount())*100)/100}
function render(){
  $("today").textContent=new Date().toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"});
  $("taxRateLabel").textContent="("+state.tax+"%)";
  const query=$("scanInput").value.trim().toLowerCase();
  const matches=state.products.filter(p=>!query||p.name.toLowerCase().includes(query)||p.barcode.toLowerCase().includes(query));
  $("productGrid").innerHTML=matches.map(p=>'<button class="product-tile" data-add="'+p.id+'"><span><b>'+escapeHTML(p.name)+'</b><small>'+escapeHTML(p.barcode||"No barcode")+' · Stock '+p.stock+'</small></span><strong>'+money(p.price)+'</strong></button>').join("");
  $("emptyProducts").classList.toggle("hidden",matches.length>0);
  const entries=Object.entries(cart).filter(([id,q])=>q>0&&state.products.some(p=>p.id===id));
  $("cartCount").textContent=entries.reduce((n,[,q])=>n+q,0);
  $("cartItems").innerHTML=entries.length?entries.map(([id,q])=>{const p=state.products.find(x=>x.id===id);return '<div class="cart-line"><div><b>'+escapeHTML(p.name)+'</b><small>'+money(p.price)+' each</small></div><div class="line-controls"><button class="qty-btn" data-qty="'+id+'" data-delta="-1" aria-label="Decrease">−</button><span class="qty">'+q+'</span><button class="qty-btn" data-qty="'+id+'" data-delta="1" aria-label="Increase">＋</button><span class="line-price">'+money(p.price*q)+'</span></div></div>'}).join(""):'<div class="cart-empty"><span>🛒</span><b>Your basket is empty</b><small>Scan a barcode to add an item.</small></div>';
  $("subtotal").textContent=money(subtotal());$("tax").textContent=money(taxAmount());$("total").textContent=money(total());$("chargeTotal").textContent=money(total());$("chargeBtn").disabled=!entries.length;
  const inv=$("inventorySearch").value.toLowerCase();
  const products=state.products.filter(p=>(p.name+" "+p.barcode).toLowerCase().includes(inv));
  $("inventoryRows").innerHTML=products.map(p=>'<tr><td><strong>'+escapeHTML(p.name)+'</strong></td><td>'+escapeHTML(p.barcode||"—")+'</td><td>'+money(p.price)+'</td><td>'+p.stock+'</td><td><div class="row-actions"><button data-edit="'+p.id+'">Edit</button><button data-delete="'+p.id+'">Delete</button></div></td></tr>').join("");
  $("inventoryCount").textContent=state.products.length+" products";$("emptyInventory").classList.toggle("hidden",products.length>0);
  renderSales();
}
function addToCart(id){const p=state.products.find(x=>x.id===id);if(!p)return;if((cart[id]||0)>=p.stock){alert("Not enough stock for "+p.name+".");return}cart[id]=(cart[id]||0)+1;render()}
function addByBarcode(value){const code=value.trim();if(!code)return;const p=state.products.find(x=>x.barcode===code);if(p){addToCart(p.id);$("scanInput").value="";render()}else{openProduct(null,code)}}
function openProduct(id=null,barcode=""){const p=state.products.find(x=>x.id===id);$("productForm").reset();$("editId").value=p?.id||"";$("productName").value=p?.name||"";$("productBarcode").value=p?.barcode||barcode;$("productPrice").value=p?.price??"";$("productStock").value=p?.stock??0;$("modalTitle").textContent=p?"Edit product":"Add product";$("productModal").classList.remove("hidden");setTimeout(()=>$("productName").focus(),50)}
function closeProduct(){$("productModal").classList.add("hidden")}
function renderSales(){const sales=state.sales;const today=new Date().toDateString();const todays=sales.filter(s=>new Date(s.date).toDateString()===today);$("salesToday").textContent=money(todays.reduce((n,s)=>n+s.total,0));$("salesCount").textContent=sales.length;$("itemsSold").textContent=sales.reduce((n,s)=>n+s.items.reduce((a,i)=>a+i.qty,0),0);$("salesRows").innerHTML=sales.slice().reverse().map(s=>'<tr><td><strong>'+escapeHTML(s.id)+'</strong></td><td>'+new Date(s.date).toLocaleString()+'</td><td>'+s.items.reduce((n,i)=>n+i.qty,0)+'</td><td>'+money(s.total)+'</td><td><div class="row-actions"><button data-receipt="'+s.id+'">Receipt</button></div></td></tr>').join("");$("emptySales").classList.toggle("hidden",sales.length>0)}
function finishSale(payment={method:"demo",tendered:0,change:0}){const items=Object.entries(cart).map(([id,qty])=>{const p=state.products.find(x=>x.id===id);return p?{id,name:p.name,price:p.price,barcode:p.barcode,qty}:null}).filter(Boolean);if(!items.length)return;for(const item of items){const p=state.products.find(x=>x.id===item.id);if(p.stock<item.qty){alert("Stock changed for "+p.name+". Adjust the basket first.");return}}for(const item of items)state.products.find(x=>x.id===item.id).stock-=item.qty;const sale={payment,id:"POS-"+Date.now().toString().slice(-8),date:new Date().toISOString(),items,subtotal:subtotal(),tax:taxAmount(),total:total()};state.sales.push(sale);cart={};lastReceipt=sale;save();showReceipt(sale)}
function showReceipt(s){$("receiptContent").innerHTML='<div class="receipt"><h3>ScAnYthing POS</h3><p style="text-align:center">SALE RECEIPT</p><p>'+escapeHTML(s.id)+'<br>'+new Date(s.date).toLocaleString()+'</p>'+s.items.map(i=>'<div class="receipt-row"><span>'+escapeHTML(i.name)+' × '+i.qty+'</span><b>'+money(i.price*i.qty)+'</b></div>').join("")+'<div class="receipt-row"><span>Subtotal</span><b>'+money(s.subtotal)+'</b></div><div class="receipt-row"><span>Tax</span><b>'+money(s.tax)+'</b></div><div class="receipt-row receipt-total"><span>TOTAL</span><b>'+money(s.total)+'</b></div><p class="receipt-note">Thank you!</p></div>';$("receiptModal").classList.remove("hidden")}
function switchView(view){document.querySelectorAll(".view").forEach(el=>el.classList.remove("active"));$(view+"View").classList.add("active");document.querySelectorAll(".nav-btn").forEach(b=>b.classList.toggle("active",b.dataset.view===view));if(view==="checkout")$("scanInput").focus()}
document.querySelectorAll(".nav-btn").forEach(b=>b.addEventListener("click",()=>switchView(b.dataset.view)));
$("scanInput").addEventListener("input",render);$("scanInput").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();addByBarcode($("scanInput").value)}});
$("productGrid").addEventListener("click",e=>{const b=e.target.closest("[data-add]");if(b)addToCart(b.dataset.add)});
$("cartItems").addEventListener("click",e=>{const b=e.target.closest("[data-qty]");if(!b)return;const id=b.dataset.qty;cart[id]=(cart[id]||0)+Number(b.dataset.delta);if(cart[id]<=0)delete cart[id];else cart[id]=Math.min(cart[id],state.products.find(p=>p.id===id)?.stock||0);render()});
$("clearCart").addEventListener("click",()=>{cart={};render()});
$("chargeBtn").addEventListener("click",()=>openPayment());
$("addProductBtn").addEventListener("click",()=>openProduct());$("inventoryAddBtn").addEventListener("click",()=>openProduct());
$("closeModal").addEventListener("click",closeProduct);$("cancelModal").addEventListener("click",closeProduct);
$("productModal").addEventListener("click",e=>{if(e.target===$("productModal"))closeProduct()});
$("productForm").addEventListener("submit",e=>{e.preventDefault();const id=$("editId").value;const barcode=$("productBarcode").value.trim();if(barcode&&state.products.some(p=>p.barcode===barcode&&p.id!==id)){alert("That barcode is already in your inventory.");return}const p={id:id||uid(),name:$("productName").value.trim(),barcode,price:Math.max(0,Number($("productPrice").value)),stock:Math.max(0,Math.floor(Number($("productStock").value)))};if(id)state.products=state.products.map(x=>x.id===id?p:x);else state.products.push(p);save();closeProduct();$("scanInput").value="";$("inventorySearch").value="";});
$("inventoryRows").addEventListener("click",e=>{const edit=e.target.closest("[data-edit]"),del=e.target.closest("[data-delete]");if(edit)openProduct(edit.dataset.edit);if(del){const p=state.products.find(x=>x.id===del.dataset.delete);if(p&&confirm("Delete "+p.name+" from inventory?")){state.products=state.products.filter(x=>x.id!==p.id);delete cart[p.id];save()}}});
$("inventorySearch").addEventListener("input",render);
$("closeReceipt").addEventListener("click",()=>$("receiptModal").classList.add("hidden"));$("doneReceipt").addEventListener("click",()=>$("receiptModal").classList.add("hidden"));$("printReceipt").addEventListener("click",()=>window.print());
$("salesRows").addEventListener("click",e=>{const b=e.target.closest("[data-receipt]");if(b){const s=state.sales.find(x=>x.id===b.dataset.receipt);if(s)showReceipt(s)}});
$("exportBtn").addEventListener("click",()=>{const rows=[["Receipt","Date","Product","Barcode","Quantity","Unit price","Line total"],...state.sales.flatMap(s=>s.items.map(i=>[s.id,s.date,i.name,i.barcode||state.products.find(p=>p.id===i.id)?.barcode||"",i.qty,i.price,i.price*i.qty]))];const csv=rows.map(r=>r.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(",")).join("\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="scanything-sales.csv";a.click();URL.revokeObjectURL(a.href)});
$("settingsBtn").addEventListener("click",()=>{const value=prompt("Sales tax percentage:",String(state.tax));if(value!==null){const n=Number(value);if(Number.isFinite(n)&&n>=0&&n<=100){state.tax=n;save()}else alert("Enter a tax rate between 0 and 100.")}});
window.addEventListener("online",()=>{$("connection").innerHTML="<i></i> Online · local data";});window.addEventListener("offline",()=>{$("connection").innerHTML="<i></i> Offline ready";});
if("serviceWorker"in navigator&&location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
render();$("scanInput").focus();
// Register payment screen: cash and external terminal are recorded, not processed.
function openPayment(){
 const due=total(); if(!Object.values(cart).some(q=>q>0))return;
 const modal=$("paymentModal"); $("paymentDue").textContent=money(due); $("cashReceived").value=due.toFixed(2); $("paymentMethod").value="cash"; updatePayment(); modal.classList.remove("hidden"); $("cashReceived").focus(); $("cashReceived").select();
}
function updatePayment(){const cash=$("paymentMethod").value==="cash", due=total(), received=Number($("cashReceived").value); $("cashArea").classList.toggle("hidden",!cash); $("changeDue").textContent=money(Math.max(0,received-due)); $("confirmPayment").disabled=cash&&(!Number.isFinite(received)||received<due||$("cashReceived").value==="");}
$("paymentMethod").addEventListener("change",updatePayment); $("cashReceived").addEventListener("input",updatePayment);
$("cancelPayment").onclick=()=>$("paymentModal").classList.add("hidden");
$("paymentForm").onsubmit=e=>{e.preventDefault();updatePayment();if($("confirmPayment").disabled)return;const method=$("paymentMethod").value;const tendered=method==="cash"?Number($("cashReceived").value):total();const change=Math.round((tendered-total())*100)/100;$("paymentModal").classList.add("hidden");finishSale({method,tendered,change});};
$("backupBtn").onclick=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:"application/json"}));a.download="scanything-backup.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
$("restoreBtn").onclick=()=>$("restoreFile").click();
$("restoreFile").onchange=async e=>{const file=e.target.files[0];if(!file)return;try{const data=JSON.parse(await file.text());if(!Array.isArray(data.products)||!Array.isArray(data.sales)||!Number.isFinite(data.tax)||data.tax<0||data.tax>100||!data.products.every(p=>p&&typeof p.id==="string"&&typeof p.name==="string"&&typeof p.barcode==="string"&&Number.isFinite(p.price)&&p.price>=0&&Number.isInteger(p.stock)&&p.stock>=0)||!data.sales.every(s=>s&&typeof s.id==="string"&&Array.isArray(s.items)&&Number.isFinite(s.total)&&s.items.every(i=>i&&typeof i.name==="string"&&Number.isFinite(i.price)&&Number.isInteger(i.qty))))throw Error("Invalid backup");if(confirm("Replace this device's inventory and sales with this backup?")){state=data;cart={};save();}}catch(err){alert("Could not restore backup: "+err.message)}finally{e.target.value=""}};
$("dataBtn").onclick=()=>$("dataModal").classList.remove("hidden"); $("closeData").onclick=()=>$("dataModal").classList.add("hidden");
document.addEventListener("keydown",e=>{if(e.key==="Escape"){for(const id of ["paymentModal","dataModal","productModal","receiptModal"])$(id).classList.add("hidden");}});
