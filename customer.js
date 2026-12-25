(() => {
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const screens = ["home","outlets","menu","cart","payment","orders","rewards","profile"];
  let activeOutlet = null, filter = "All", query = "", foodFilter = "All items", foodQuery = "", customerCoords = null, reviewOrderId = null, chosenStars = 0;
  let channel = null, toastTimer;
  try { channel = new BroadcastChannel("sipzy-demo-sync"); channel.onmessage = renderAll; } catch {}
  function toast(message) {
    const el=$("#toast"); el.textContent=message; el.classList.add("show");
    clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove("show"),2500);
  }
  function setScreen(name) {
    screens.forEach((n)=>$("#"+n+"Screen").classList.toggle("hidden",n!==name));
    document.querySelectorAll(".nav-item").forEach((b)=>b.classList.toggle("active",b.dataset.screen===name));
    document.querySelectorAll(".side-link[data-screen]").forEach((b)=>b.classList.toggle("active",b.dataset.screen===name));
    document.querySelectorAll(".side-link[data-nav-menu],.nav-item[data-nav-menu]").forEach((b)=>b.classList.toggle("active",name==="menu"));
    const titles={home:"Home",outlets:"Outlets",menu:"Menu",cart:"Order summary",payment:"Payment",orders:"My Orders",rewards:"Rewards",profile:"Profile"};
    const selectedOutlet=name==="menu"&&activeOutlet?sipzyOutlet(activeOutlet):null;
    $("#pageTitle").textContent=selectedOutlet?selectedOutlet.name:(titles[name]||"Home");
    window.scrollTo({top:0,behavior:"smooth"});
    if(name==="cart") renderCart();
    if(name==="orders") renderOrders();
    if(name==="menu" && activeOutlet) renderMenu();
    if(name==="home") renderFoodGrid();
  }
  document.querySelectorAll("[data-screen]").forEach((b)=>b.addEventListener("click",()=>setScreen(b.dataset.screen)));
  $("#cartNav").addEventListener("click",()=>setScreen("cart"));
  $("#cartSide").addEventListener("click",()=>setScreen("cart"));
  document.querySelectorAll("[data-nav-menu]").forEach((b)=>b.addEventListener("click",()=>{
    if(!activeOutlet)activeOutlet=SIPZY_OUTLETS[0].id;
    document.querySelectorAll(".side-link[data-screen]").forEach(x=>x.classList.remove("active"));
    setScreen("menu");
  }));
  function setTheme(theme) {
    const selected=theme==="auto"?(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):theme;
    document.documentElement.dataset.theme=selected;localStorage.setItem("sipzy-theme",theme);
    document.querySelectorAll("[data-theme-choice]").forEach((b)=>b.classList.toggle("selected",b.dataset.themeChoice===theme));
  }
  document.querySelectorAll("[data-theme-choice]").forEach((b)=>b.addEventListener("click",()=>setTheme(b.dataset.themeChoice)));
  setTheme(localStorage.getItem("sipzy-theme")||"dark");
  try { matchMedia("(prefers-color-scheme: dark)").addEventListener("change",()=>{if(localStorage.getItem("sipzy-theme")==="auto")setTheme("auto");}); } catch {}
  const filters=["All","Meals","Quick Bites","Cafe","Bakery","Drinks"];
  $("#categoryFilters").innerHTML=filters.map((f)=>'<button class="filter-chip '+(f===filter?"active":"")+'" data-filter="'+esc(f)+'">'+esc(f)+"</button>").join("");
  $("#categoryFilters").addEventListener("click",(e)=>{
    const b=e.target.closest("[data-filter]");if(!b)return;filter=b.dataset.filter;
    document.querySelectorAll(".filter-chip").forEach(x=>x.classList.toggle("active",x===b));renderOutlets();
  });
  $("#searchOutlets").addEventListener("input",(e)=>{query=e.target.value.toLowerCase();renderOutlets();});
  function outletMatches(o) {
    const kind=o.kind.toLowerCase();
    const categoryOk=filter==="All"||kind.includes(filter.toLowerCase())||
      (filter==="Meals"&&/meal|indian|south/.test(kind))||
      (filter==="Quick Bites"&&/snack|burger|momo|maggi|roll/.test(kind));
    const itemText=o.items.map(i=>i.name).join(" ").toLowerCase();
    return categoryOk&&(o.name+" "+o.kind+" "+itemText).toLowerCase().includes(query);
  }
  function ratingText(id) {
    const r=sipzyRating(id);
    return '<span class="rating">★ '+(r.count?r.average.toFixed(1):"0.0")+' <span>('+r.count+')</span></span>';
  }
  function ratingMarkup(r) {
    return '<span class="rating">★ '+(r&&r.count?(r.sum/r.count).toFixed(1):"0.0")+' <span>('+(r?r.count:0)+')</span></span>';
  }
  function distanceText(outlet) {
    if(!customerCoords) return "Tap map for distance";
    if(!outlet||!outlet.location||!Number.isFinite(outlet.location.lat)||!Number.isFinite(outlet.location.lng)) return "Pin needed";
    return distanceKm(customerCoords.lat,customerCoords.lng,outlet.location.lat,outlet.location.lng)+" km from you";
  }
  function distanceKm(a,b,c,d) {
    const rad=(x)=>x*Math.PI/180,p=rad(c-a),q=rad(d-b);
    const x=Math.sin(p/2)**2+Math.cos(rad(a))*Math.cos(rad(c))*Math.sin(q/2)**2;
    return (6371*2*Math.atan2(Math.sqrt(x),Math.sqrt(1-x))).toFixed(1);
  }
  function renderOutlets() {
    const list=SIPZY_OUTLETS.map(o=>sipzyOutlet(o.id)).filter(outletMatches);
    $("#outletGrid").innerHTML=list.length?list.map(o=>{
      const available=o.open!==false;
      return '<article class="outlet-card"><div class="food-art"><img class="outlet-photo" src="'+esc(o.cover)+'" data-food-fallback="'+esc(o.coverFallback||"")+'" alt="Food at '+esc(o.name)+'" loading="lazy"><b class="outlet-kind">'+esc(o.kind)+'</b></div><div class="outlet-info"><div class="outlet-title-line"><h3>'+esc(o.name)+'</h3>'+ratingText(o.id)+'</div><p>'+esc(o.location.label)+' · Bennett University</p><div class="meta-line"><span>◷ '+o.minutes+' min prep</span><span>⌖ '+esc(distanceText(o))+'</span><span>'+(available?"Open for pickup":"Currently closed")+'</span></div><div class="outlet-actions"><button class="small-gold" data-open-menu="'+o.id+'" '+(available?"":"disabled")+'>View menu →</button><button class="map-button" data-map="'+o.id+'" aria-label="Directions to '+esc(o.name)+'">⌖ Directions</button></div></div></article>';
    }).join(""):'<div class="empty-state">No outlets match that search.</div>';
    document.querySelectorAll(".outlet-photo").forEach((img)=>img.addEventListener("error",()=>{if(img.dataset.foodFallback){img.src=img.dataset.foodFallback;delete img.dataset.foodFallback;}else img.remove();},{once:true}));
  }
  function money(v){return "₹"+Math.round(v).toLocaleString("en-IN");}
  function foodCategoryMatches(item, outlet, selected) {
    if(selected==="All items") return true;
    if(selected==="Vegetarian") return item.veg===true;
    if(selected==="Non-veg") return item.veg===false;
    const text=(item.category+" "+item.name+" "+outlet.kind).toLowerCase();
    if(selected==="Drinks") return /drink|beverage|coffee|tea|juice|shake|mojito|cooler|lassi|soda|frappe|crusher/.test(text);
    if(selected==="Bakery") return /cake|pastry|dessert|donut|brownie|waffle|bakery|muffin/.test(text);
    if(selected==="Meals") return /meal|bowl|biryani|rice|thali|combo|curry|dosa|uttapam|paratha|main course/.test(text);
    if(selected==="Quick bites") return /snack|fries|burger|sandwich|roll|momo|maggi|noodle|wrap|toast|side|appetizer/.test(text);
    return true;
  }
  function renderFoodFilters() {
    const filters=["All items","Meals","Quick bites","Drinks","Bakery","Vegetarian","Non-veg"];
    $("#foodFilters").innerHTML=filters.map((f)=>'<button class="filter-chip '+(f===foodFilter?"active":"")+'" data-food-filter="'+esc(f)+'">'+esc(f)+"</button>").join("");
  }
  function renderFoodGrid() {
    if(!$("#foodGrid")) return;
    const db=sipzyReadDB(), needle=foodQuery.trim().toLowerCase(), ratings={};
    db.reviews.forEach((r)=>{const entry=ratings[r.outletId]||(ratings[r.outletId]={sum:0,count:0});entry.sum+=Number(r.stars)||0;entry.count++;});
    const rows=[];
    SIPZY_OUTLETS.forEach((base)=>{
      const outlet=sipzyOutlet(base.id);
      outlet.items.forEach((item)=>{
        const current=(db.items[outlet.id]||{})[item.id]||item;
        const match=!needle||(item.name+" "+item.category+" "+outlet.name+" "+outlet.kind).toLowerCase().includes(needle);
        if(match&&foodCategoryMatches(item,outlet,foodFilter)) rows.push({outlet,item,current});
      });
    });
    $("#foodGrid").innerHTML=rows.length?rows.map(({outlet,item,current})=>{
      const price=Math.max(0,Math.round(Number(current.price)*(1-(Number(outlet.discount||0)/100))));
      const soldOut=current.available===false||price<=0;
      return '<article class="food-item-card"><button class="food-item-art" data-food-menu="'+outlet.id+'" aria-label="View '+esc(item.name)+' at '+esc(outlet.name)+'"><span>'+esc(item.emoji||outlet.emoji||"🍽️")+'</span><small>'+esc(item.category||"Menu")+'</small></button><div class="food-item-info"><div class="food-outlet-line"><span>'+esc(outlet.name)+'</span>'+ratingMarkup(ratings[outlet.id])+'</div><h3>'+esc(item.name)+'</h3><div class="food-item-bottom"><strong>'+(price>0?money(price):"Set price")+'</strong><span>◷ '+outlet.minutes+' min</span><button class="food-distance" data-map="'+outlet.id+'">⌖ '+(customerCoords?distanceText(outlet):"Distance")+'</button><button class="small-gold" data-add-home="'+item.id+'" data-outlet="'+outlet.id+'" '+(soldOut?"disabled":"")+'>'+(price<=0?"Price pending":soldOut?"Sold out":"Add +")+'</button></div></div></article>';
    }).join(""):'<div class="empty-state">No menu items match those filters.</div>';
  }
  $("#foodFilters").addEventListener("click",(e)=>{
    const b=e.target.closest("[data-food-filter]");if(!b)return;foodFilter=b.dataset.foodFilter;renderFoodFilters();renderFoodGrid();
  });
  $("#searchFoods").addEventListener("input",(e)=>{foodQuery=e.target.value;renderFoodGrid();});
  $("#foodGrid").addEventListener("click",(e)=>{
    const menu=e.target.closest("[data-food-menu]");
    if(menu){activeOutlet=menu.dataset.foodMenu;setScreen("menu");return;}
    const add=e.target.closest("[data-add-home]");if(add)addToCart(add.dataset.addHome,add.dataset.outlet);
  });
  function renderMenu() {
    const o=sipzyOutlet(activeOutlet); if(!o)return;
    $("#menuHeading").innerHTML='<p class="eyebrow">'+esc(o.location.label)+' · PICKUP</p><h1>'+esc(o.name)+'</h1><p>'+esc(o.kind)+' · Estimated prep '+o.minutes+' minutes · '+esc(distanceText(o))+'</p><div class="menu-tools"><label class="outlet-select-label">Choose outlet<select id="menuOutletSelect">'+SIPZY_OUTLETS.map(x=>'<option value="'+x.id+'" '+(x.id===o.id?"selected":"")+'>'+esc(x.name)+'</option>').join("")+'</select></label><button class="map-button" data-map="'+o.id+'">⌖ Directions</button></div><details class="full-menu-poster"><summary>View the original menu poster</summary><img src="'+esc(o.poster)+'" alt="Complete original menu for '+esc(o.name)+'"></details><p class="eyebrow orderable-title">ORDERABLE MENU · '+o.items.length+' ITEMS</p>';
    $("#menuOutletSelect").addEventListener("change",(e)=>{activeOutlet=e.target.value;setScreen("menu");});
    const db=sipzyReadDB();
    $("#menuGrid").innerHTML=o.items.map((item)=>{
      const current=(db.items[o.id]||{})[item.id]||item;
      const price=Math.max(0,Math.round(Number(current.price)*(1-(Number(o.discount||0)/100))));
      const unavailable=current.available===false||price<=0;
      return '<article class="menu-row"><div class="dish-thumb" aria-hidden="true">'+esc(item.emoji)+'</div><div class="dish-info"><h3>'+esc(item.name)+' <span class="diet-dot '+(item.veg?"veg":"nonveg")+'"></span></h3><p>'+esc(item.description)+'</p>'+(price<=0?'<p class="closed-chip">Price pending from outlet</p>':current.available===false?'<p class="closed-chip">Sold out for now</p>':"")+'</div><div class="dish-price">'+(price>0?money(price):"Set price")+'<button data-add="'+item.id+'" '+(unavailable?"disabled":"")+' aria-label="Add '+esc(item.name)+'">+</button></div></article>';
    }).join("");
  }
  $("#outletGrid").addEventListener("click",(e)=>{const b=e.target.closest("[data-open-menu]");if(b){activeOutlet=b.dataset.openMenu;setScreen("menu");}});
  $("#menuGrid").addEventListener("click",(e)=>{const b=e.target.closest("[data-add]");if(b)addToCart(b.dataset.add);});
  function addToCart(itemId, outletId=activeOutlet) {
    let cart=JSON.parse(localStorage.getItem("sipzy-cart")||"[]");
    if(cart.length&&!cart.some(x=>x.outletId===outletId)){toast("Please finish your order from one outlet before starting another.");return;}
    const existing=cart.find(x=>x.itemId===itemId&&x.outletId===outletId);
    if(existing)existing.qty++;else cart.push({outletId,itemId,qty:1});
    localStorage.setItem("sipzy-cart",JSON.stringify(cart));renderCartBadge();toast("Added to your cart.");
  }
  function cartLines() {
    const cart=JSON.parse(localStorage.getItem("sipzy-cart")||"[]"),db=sipzyReadDB();
    return cart.map(line=>{
      const o=sipzyOutlet(line.outletId),item=o&&o.items.find(i=>i.id===line.itemId);
      if(!o||!item)return null;
      const current=(db.items[o.id]||{})[item.id]||item,price=Math.round(Number(current.price)*(1-(Number(o.discount||0)/100)));
      return {...line,outlet:o,item,price};
    }).filter(Boolean);
  }
  function renderCartBadge(){const cart=JSON.parse(localStorage.getItem("sipzy-cart")||"[]"),count=cart.reduce((n,x)=>n+x.qty,0);$("#cartBadge").textContent=count;$("#cartBadgeDesk").textContent=count;}
  function renderCart() {
    const lines=cartLines(),subtotal=lines.reduce((s,l)=>s+l.price*l.qty,0);
    const grouped=lines.length?'<p class="eyebrow">'+esc(lines[0].outlet.name)+'</p>'+lines.map(l=>'<div class="cart-row"><span>'+esc(l.item.name)+'<br><small>'+esc(l.outlet.name)+'</small></span><span>'+money(l.price*l.qty)+'</span><span class="qty-controls"><button data-qty="-1" data-item="'+l.item.id+'">−</button>'+l.qty+'<button data-qty="1" data-item="'+l.item.id+'">+</button></span></div>').join(""):'<p class="muted">Your cart is empty. Explore the outlet menus to add something.</p>';
    $("#cartSummary").innerHTML=grouped;$("#cartTotal").textContent=money(subtotal);$("#paymentAmount").querySelector("strong").textContent=money(subtotal);$("#continuePayment").disabled=!lines.length;
  }
  $("#cartSummary").addEventListener("click",(e)=>{
    const b=e.target.closest("[data-qty]");if(!b)return;
    let cart=JSON.parse(localStorage.getItem("sipzy-cart")||"[]"),line=cart.find(x=>x.itemId===b.dataset.item);
    if(line){line.qty+=Number(b.dataset.qty);if(line.qty<1)cart=cart.filter(x=>x.itemId!==b.dataset.item);localStorage.setItem("sipzy-cart",JSON.stringify(cart));renderCart();renderCartBadge();}
  });
  $("#continuePayment").addEventListener("click",()=>{renderCart();setScreen("payment");});
  $("#demoPay").addEventListener("click",()=>{
    const lines=cartLines();if(!lines.length)return;
    const db=sipzyReadDB(),subtotal=lines.reduce((s,l)=>s+l.price*l.qty,0);
    const order={id:"SZ-"+Date.now().toString().slice(-7),outletId:lines[0].outletId,lines:lines.map(l=>({itemId:l.item.id,name:l.item.name,qty:l.qty,price:l.price})),total:subtotal,method:document.querySelector('input[name="payMethod"]:checked').value,status:"Paid (demo)",createdAt:new Date().toISOString(),collected:false};
    db.orders.unshift(order);sipzyWriteDB(db);localStorage.removeItem("sipzy-cart");renderCartBadge();
    if(channel)channel.postMessage("changed");toast("Demo payment recorded; no funds were moved.");setScreen("orders");
  });
  $("#ordersList").addEventListener("click",(e)=>{
    const b=e.target.closest("[data-collected]");if(!b)return;
    const db=sipzyReadDB(),order=db.orders.find(x=>x.id===b.dataset.collected);if(!order)return;
    order.collected=true;order.status="Collected";sipzyWriteDB(db);reviewOrderId=order.id;chosenStars=0;$("#reviewText").value="";$("#submitReview").disabled=true;paintStars();$("#reviewDialog").showModal();renderOrders();
  });
  function renderOrders() {
    const orders=sipzyReadDB().orders;
    $("#ordersList").innerHTML=orders.length?orders.map(o=>{
      const outlet=sipzyOutlet(o.outletId),items=o.lines.map(l=>esc(l.name)+" × "+l.qty).join(", ");
      return '<article class="order-card"><div class="order-top"><h3>'+esc(outlet?outlet.name:"Sipzy outlet")+'</h3><span class="status-pill">'+esc(o.status)+'</span></div><p>'+items+'</p><div class="meta-line"><span>'+esc(o.id)+'</span><span>'+money(o.total)+'</span></div>'+(o.status==="Ready for pickup"&&!o.collected?'<button class="small-gold" data-collected="'+o.id+'">I have collected this order</button>':o.status==="Paid (demo)"?'<p class="fine-print">Waiting for seller to mark the order ready.</p>':"")+'</article>';
    }).join(""):'<div class="empty-state">Your orders will show here.</div>';
  }
  function paintStars(){document.querySelectorAll("[data-stars]").forEach((b)=>b.classList.toggle("selected",Number(b.dataset.stars)<=chosenStars));}
  $("#starPicker").addEventListener("click",(e)=>{const b=e.target.closest("[data-stars]");if(!b)return;chosenStars=Number(b.dataset.stars);paintStars();$("#submitReview").disabled=false;});
  $("#submitReview").addEventListener("click",()=>{
    if(!reviewOrderId||!chosenStars)return;
    const db=sipzyReadDB(),order=db.orders.find(x=>x.id===reviewOrderId);if(!order)return;
    db.reviews.push({outletId:order.outletId,orderId:order.id,stars:chosenStars,text:$("#reviewText").value.trim(),createdAt:new Date().toISOString()});
    order.reviewed=true;sipzyWriteDB(db);$("#reviewDialog").close();if(channel)channel.postMessage("changed");renderAll();toast("Thanks for rating your order.");
  });
  function mapsUrl(coords,outlet) {
    const place=outlet&&outlet.location?outlet.location:null;
    const destination=place&&Number.isFinite(place.lat)&&Number.isFinite(place.lng)?place.lat+","+place.lng:place?(place.search||place.label+", Bennett University, Greater Noida"):SIPZY_LOCATION.lat+","+SIPZY_LOCATION.lng;
    const dest=encodeURIComponent(destination),origin=coords?encodeURIComponent(coords.lat+","+coords.lng):"";
    return "https://www.google.com/maps/dir/?api=1&destination="+dest+"&travelmode=walking"+(origin?"&origin="+origin:"");
  }
  function openMap(outletId) {
    const outlet=outletId&&outletId!=="common"?sipzyOutlet(outletId):null;
    const tab=window.open("about:blank","_blank");
    if(!navigator.geolocation){if(tab)tab.location.href=mapsUrl(null,outlet);toast("Location is unavailable; opening the map.");return;}
    navigator.geolocation.getCurrentPosition((pos)=>{
      customerCoords={lat:pos.coords.latitude,lng:pos.coords.longitude};renderOutlets();renderFoodGrid();if(activeOutlet)renderMenu();
      if(tab)tab.location.href=mapsUrl(customerCoords,outlet);toast("Distance updated from your location.");
    },()=>{
      if(tab)tab.location.href=mapsUrl(null,outlet);toast("Location not shared. Opening the map without distance.");
    },{enableHighAccuracy:true,timeout:10000,maximumAge:60000});
  }
  document.body.addEventListener("click",(e)=>{const button=e.target.closest("[data-map]");if(button)openMap(button.dataset.map);});
  function renderAll(){renderOutlets();renderFoodGrid();renderCartBadge();if(!$("#menuScreen").classList.contains("hidden"))renderMenu();if(!$("#cartScreen").classList.contains("hidden"))renderCart();if(!$("#ordersScreen").classList.contains("hidden"))renderOrders();}
  window.addEventListener("storage",(e)=>{if(e.key===SIPZY_DB_KEY)renderAll();});
  window.addEventListener("sipzy-data-changed",()=>{renderAll();if(channel)channel.postMessage("changed");});
  renderFoodFilters();renderCartBadge();renderFoodGrid();renderOutlets();
})();
