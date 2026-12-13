// SweetCrave website
// This is a front-end project. The sample information is saved in the browser.
const $ = (id) => document.getElementById(id);
const money = (n) => "RM " + Number(n || 0).toLocaleString("en-MY",{minimumFractionDigits:2,maximumFractionDigits:2});
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const seed = {
 desserts:[
  {id:"D001",name:"Strawberry Cheesecake",category:"Cake",price:12,stock:18},
  {id:"D002",name:"Chocolate Brownies",category:"Brownies",price:8,stock:25},
  {id:"D003",name:"Vanilla Cupcakes",category:"Cupcake",price:6,stock:30},
  {id:"D004",name:"Red Velvet Cake",category:"Cake",price:15,stock:8},
  {id:"D005",name:"Butter Cookies",category:"Cookies",price:10,stock:16},
  {id:"D006",name:"Chocolate Eclair",category:"Pastry",price:9,stock:12}
 ],
 orders:[
  {id:"SC1001",customer:"Aina",date:"2026-12-02",dessert:"Strawberry Cheesecake",total:36,status:"Completed"},
  {id:"SC1002",customer:"Sarah",date:"2026-12-03",dessert:"Chocolate Brownies",total:24,status:"Pending"},
  {id:"SC1003",customer:"Mira",date:"2026-12-04",dessert:"Vanilla Cupcakes",total:18,status:"Preparing"},
  {id:"SC1004",customer:"Adam",date:"2026-12-05",dessert:"Red Velvet Cake",total:30,status:"Completed"},
  {id:"SC1005",customer:"Nadia",date:"2026-12-06",dessert:"Butter Cookies",total:20,status:"Cancelled"}
 ],
 customers:[
  {id:"C001",name:"Aina",email:"aina@example.com",phone:"012-345 6789"},
  {id:"C002",name:"Sarah",email:"sarah@example.com",phone:"013-456 7890"},
  {id:"C003",name:"Mira",email:"mira@example.com",phone:"014-567 8901"},
  {id:"C004",name:"Adam",email:"adam@example.com",phone:"016-678 9012"},
  {id:"C005",name:"Nadia",email:"nadia@example.com",phone:"017-789 0123"}
 ],
 promotions:[
  {id:"P001",name:"Sweet Weekend",code:"SWEET10",discount:10},
  {id:"P002",name:"First Treat",code:"FIRST15",discount:15}
 ]
};
for (const [key,value] of Object.entries(seed)) if (!localStorage.getItem("sc_"+key)) save("sc_"+key,value);
const getData = key => read("sc_"+key,seed[key]);
const setData = (key,value) => save("sc_"+key,value);
const statusBadge = status => `<span class="badge-soft badge-${status.toLowerCase()}">${status}</span>`;
const page = location.pathname.split("/").pop().replace(".html","");
document.querySelectorAll(".side-nav a").forEach(a=>{if(a.dataset.page===page)a.classList.add("active");});
if ($("todayDate")) $("todayDate").textContent = new Date().toLocaleDateString("en-MY",{weekday:"short",day:"numeric",month:"short",year:"numeric"});

// Check the demo login details entered by the admin.
if ($("loginForm")) $("loginForm").addEventListener("submit",e=>{
 e.preventDefault();
 if ($("username").value.trim()==="admin" && $("password").value==="12345") location.href="dashboard.html";
 else $("loginError").textContent="Incorrect username or password. Please try again.";
});

// Show the latest shop information on the dashboard.
function renderDashboard(){
 const desserts=getData("desserts"),orders=getData("orders"),customers=getData("customers");
 const completed=orders.filter(o=>o.status==="Completed"),revenue=completed.reduce((s,o)=>s+Number(o.total),0);
 if($("statDesserts"))$("statDesserts").textContent=desserts.length;
 if($("statOrders"))$("statOrders").textContent=orders.length;
 if($("statCustomers"))$("statCustomers").textContent=customers.length;
 if($("statRevenue"))$("statRevenue").textContent=money(revenue);
 if($("recentOrders"))$("recentOrders").innerHTML=orders.slice(-5).reverse().map(o=>`<tr><td><b>${o.id}</b></td><td>${o.customer}</td><td>${o.dessert}</td><td>${money(o.total)}</td><td>${statusBadge(o.status)}</td></tr>`).join("");
 const canvas=$("dashboardChart");if(canvas&&window.Chart){new Chart(canvas,{type:"bar",data:{labels:["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],datasets:[{label:"Revenue (RM)",data:[420,560,490,680,720,610,850,790,930,880,1050,revenue],backgroundColor:"#e9a4bb",borderRadius:7,maxBarThickness:27}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true,grid:{color:"#f5eeee"}},x:{grid:{display:false}}}}});}
}
// Display the dessert list and filter it when someone searches.
function renderDesserts(filter=""){
 const body=$("dessertRows");if(!body)return;
 const list=getData("desserts").filter(d=>(d.name+" "+d.category+" "+d.id).toLowerCase().includes(filter.toLowerCase()));
 const dessertPhotos = {
  "strawberry cheesecake":"picture/cheesecake.png",
  "chocolate brownies":"picture/brownise.png",
  "vanilla cupcakes":"picture/cupcake.png",
  "red velvet cake":"picture/red_velvet.png",
  "butter cookies":"picture/cookies.png",
  "chocolate eclair":"picture/chocolate.png"
 };
 body.innerHTML=list.length?list.map(d=>{
  const photo=dessertPhotos[d.name.toLowerCase()] || "picture/logo.png";
  return `<tr><td>${d.id}</td><td><img class="dessert-menu-photo" src="${photo}" alt="${d.name}"></td><td><b>${d.name}</b></td><td>${d.category}</td><td>${money(d.price)}</td><td>${d.stock}</td><td>${d.stock===0?'<span class="badge-soft badge-cancelled">Out of stock</span>':d.stock<=10?'<span class="badge-soft badge-pending">Low stock</span>':'<span class="badge-soft badge-completed">Available</span>'}</td><td><button class="action-btn" onclick="editDessert('${d.id}')">Edit</button><button class="action-btn delete" onclick="deleteDessert('${d.id}')">Delete</button></td></tr>`;
 }).join(""):'<tr><td colspan="8" class="empty-state">No desserts found.</td></tr>';
}
let dessertModal;
if($("dessertModal"))dessertModal=new bootstrap.Modal($("dessertModal"));
if($("addDessertBtn"))$("addDessertBtn").onclick=()=>{ $("dessertForm").reset();$("dessertId").value="";$("dessertModalTitle").textContent="Add dessert";dessertModal.show(); };
window.editDessert=id=>{const d=getData("desserts").find(x=>x.id===id);if(!d)return;$("dessertId").value=d.id;$("dessertName").value=d.name;$("dessertCategory").value=d.category;$("dessertPrice").value=d.price;$("dessertStock").value=d.stock;$("dessertModalTitle").textContent="Edit dessert";dessertModal.show();};
window.deleteDessert=id=>{if(confirm("Delete this dessert?")){setData("desserts",getData("desserts").filter(d=>d.id!==id));renderDesserts($("dessertSearch").value);}};
if($("dessertForm"))$("dessertForm").onsubmit=e=>{e.preventDefault();const list=getData("desserts"),id=$("dessertId").value;const item={id:id||"D"+Date.now().toString().slice(-5),name:$("dessertName").value.trim(),category:$("dessertCategory").value,price:Number($("dessertPrice").value),stock:Number($("dessertStock").value)};setData("desserts",id?list.map(d=>d.id===id?item:d):[...list,item]);dessertModal.hide();renderDesserts($("dessertSearch").value);};
if($("dessertSearch"))$("dessertSearch").oninput=e=>renderDesserts(e.target.value);

// Show orders and let the admin change their status.
function renderOrders(){
 const body=$("orderRows");if(!body)return;const q=$("orderSearch").value.toLowerCase(),f=$("orderFilter").value;
 const list=getData("orders").filter(o=>(o.id+" "+o.customer+" "+o.dessert).toLowerCase().includes(q)&&(f==="All"||o.status===f));
 body.innerHTML=list.length?list.map(o=>`<tr><td><b>${o.id}</b></td><td>${o.customer}</td><td>${o.date}</td><td>${o.dessert}</td><td>${money(o.total)}</td><td>${statusBadge(o.status)}</td><td><select class="form-select form-select-sm" style="min-width:115px;font-size:10px" onchange="updateOrder('${o.id}',this.value)">${["Pending","Preparing","Completed","Cancelled"].map(s=>`<option ${o.status===s?"selected":""}>${s}</option>`).join("")}</select></td></tr>`).join(""):'<tr><td colspan="7" class="empty-state">No orders found.</td></tr>';
}
window.updateOrder=(id,status)=>{setData("orders",getData("orders").map(o=>o.id===id?{...o,status}:o));renderOrders();};
if($("orderSearch"))$("orderSearch").oninput=renderOrders;if($("orderFilter"))$("orderFilter").onchange=renderOrders;

let customerModal;if($("customerModal"))customerModal=new bootstrap.Modal($("customerModal"));
// Display customer details and their order count.
function renderCustomers(){
 const body=$("customerRows");if(!body)return;const q=$("customerSearch").value.toLowerCase();
 const list=getData("customers").filter(c=>(c.name+" "+c.email+" "+c.phone).toLowerCase().includes(q));
 body.innerHTML=list.length?list.map(c=>{const count=getData("orders").filter(o=>o.customer.toLowerCase()===c.name.toLowerCase()).length;return `<tr><td><b>${c.name}</b><br><small class="text-muted">${c.id}</small></td><td>${c.email}</td><td>${c.phone}</td><td>${count}</td><td><button class="action-btn" onclick="editCustomer('${c.id}')">Edit</button><button class="action-btn delete" onclick="deleteCustomer('${c.id}')">Delete</button></td></tr>`}).join(""):'<tr><td colspan="5" class="empty-state">No customers found.</td></tr>';
}
if($("addCustomerBtn"))$("addCustomerBtn").onclick=()=>{$("customerForm").reset();$("customerId").value="";$("customerModalTitle").textContent="Add customer";customerModal.show();};
window.editCustomer=id=>{const c=getData("customers").find(x=>x.id===id);if(!c)return;$("customerId").value=c.id;$("customerName").value=c.name;$("customerEmail").value=c.email;$("customerPhone").value=c.phone;$("customerModalTitle").textContent="Edit customer";customerModal.show();};
window.deleteCustomer=id=>{if(confirm("Delete this customer?")){setData("customers",getData("customers").filter(c=>c.id!==id));renderCustomers();}};
if($("customerForm"))$("customerForm").onsubmit=e=>{e.preventDefault();const list=getData("customers"),id=$("customerId").value,item={id:id||"C"+Date.now().toString().slice(-5),name:$("customerName").value.trim(),email:$("customerEmail").value.trim(),phone:$("customerPhone").value.trim()};setData("customers",id?list.map(c=>c.id===id?item:c):[...list,item]);customerModal.hide();renderCustomers();};
if($("customerSearch"))$("customerSearch").oninput=renderCustomers;

// Work out the sales figures and draw the sales chart.
function renderSales(){
 const orders=getData("orders").filter(o=>o.status==="Completed"),revenue=orders.reduce((s,o)=>s+Number(o.total),0),avg=orders.length?revenue/orders.length:0;
 if($("reportRevenue"))$("reportRevenue").textContent=money(revenue);if($("reportCompleted"))$("reportCompleted").textContent=orders.length;if($("reportAverage"))$("reportAverage").textContent=money(avg);
 const canvas=$("salesReportChart");if(canvas&&window.Chart)new Chart(canvas,{type:"line",data:{labels:["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],datasets:[{label:"Revenue (RM)",data:[420,560,490,680,720,610,850,790,930,880,1050,revenue],borderColor:"#d981a0",backgroundColor:"#fbe7ee",fill:true,tension:.35,pointBackgroundColor:"#d981a0"}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true,grid:{color:"#f5eeee"}},x:{grid:{display:false}}}}});
}
let promoModal;if($("promoModal"))promoModal=new bootstrap.Modal($("promoModal"));
// Show the discount codes saved by the admin.
function renderPromotions(){const el=$("promotionCards");if(!el)return;const list=getData("promotions");el.innerHTML=list.length?list.map(p=>`<article class="promo-card"><div class="promo-discount">${p.discount}% OFF</div><h3>${p.name}</h3><p>Special discount for selected dessert orders.</p><span class="promo-code">${p.code}</span><div class="mt-3"><button class="action-btn delete" onclick="deletePromo('${p.id}')">Delete promotion</button></div></article>`).join(""):'<p class="empty-state">No promotions yet. Add your first promotion.</p>';}
if($("addPromoBtn"))$("addPromoBtn").onclick=()=>{$("promoForm").reset();promoModal.show();};
if($("promoForm"))$("promoForm").onsubmit=e=>{e.preventDefault();const list=getData("promotions");list.push({id:"P"+Date.now().toString().slice(-5),name:$("promoName").value.trim(),code:$("promoCode").value.trim().toUpperCase(),discount:Number($("promoDiscount").value)});setData("promotions",list);promoModal.hide();renderPromotions();};
window.deletePromo=id=>{if(confirm("Delete this promotion?")){setData("promotions",getData("promotions").filter(p=>p.id!==id));renderPromotions();}};

renderDashboard();renderDesserts();renderOrders();renderCustomers();renderSales();renderPromotions();
