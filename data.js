/* Sipzy starter data. Verify all menu names and prices against the original outlet menus before launch. */
const SIPZY_LOCATION = {
  label: "Bennett University Main Gate",
  lat: 28.448593,
  lng: 77.5819677
};
const SIPZY_MELTING_POT = {
  label: "Melting Pot",
  lat: 28.449945670371132,
  lng: 77.58421179999998
};
const SIPZY_OUTLET_LOCATIONS = {
  b2b: SIPZY_MELTING_POT,
  biggbear: SIPZY_MELTING_POT,
  bun: SIPZY_MELTING_POT,
  momobox: SIPZY_MELTING_POT,
  coffeevault: SIPZY_MELTING_POT,
  supermeal: SIPZY_MELTING_POT,
  infinity: {label:"Bistro 57 · Infinity Kitchens", lat:28.4505379, lng:77.5838918},
  southern: {label:"Opposite Maggi Hotspot · Southern Stories", lat:28.4503956, lng:77.5851931},
  snapeats: {label:"SnapEats counter", lat:28.4494891, lng:77.5843847},
  hoc: {label:"House of Chow counter", lat:28.4491357, lng:77.5845208},
  maggi: {label:"Maggi Hotspot counter", lat:28.4505819, lng:77.5850248},
  quench: {label:"Sports Complex · Quench", lat:28.4501963, lng:77.5870817},
  monginis: {label:"Campus counter · pin needed", search:"Monginis, Bennett University, Greater Noida", lat:null, lng:null},
  calcutta: {label:"Campus counter · pin needed", search:"Calcutta's Chef, Bennett University, Greater Noida", lat:null, lng:null}
};

const SIPZY_OUTLETS = [
  {id:"b2b",name:"B2B Bukhara 2 Beijing",kind:"North Indian · Chinese",emoji:"🍛",minutes:15,items:[
    ["Soya Roll",129,"🌯",true],["Paneer Malai Roll",149,"🌯",true],["Egg Roll",119,"🥚",false],["Chicken Tikka",299,"🍗",false],["Veg Hakka Noodles",149,"🍜",true],["Chilli Paneer",249,"🥘",true],["Chicken Biryani",299,"🍚",false],["Gulab Jamun",79,"🍮",true]
  ]},
  {id:"biggbear",name:"Bigg Bear Bites",kind:"Combos · Snacks",emoji:"🐻",minutes:12,items:[
    ["Chai Chaska Combo",59,"☕",true],["Breakfast Combo",109,"🥪",true],["Maggie Mojito Combo",129,"🍜",true],["Snack & Sip",149,"🍟",true],["Bunk & Bite",159,"🌯",true],["Bigg Bear Feast",249,"🍔",true],["Bigg Bear Squad",399,"🍟",true]
  ]},
  {id:"bun",name:"BUN",kind:"Burgers",emoji:"🍔",minutes:14,items:[
    ["Bun Shammi Veg",99,"🍔",true],["Bun Mushroom Galouti",99,"🍔",true],["Bun Hare Bhare Kabab",99,"🍔",true],["Bun Chicken Shammi",129,"🍔",false],["Bun Chicken Kheema",139,"🍔",false],["Korean Streetbass Chicken",169,"🍔",false]
  ]},
  {id:"hoc",name:"HOC",kind:"Meals · Noodles · Momos",emoji:"🍽️",minutes:18,items:[
    ["Veg Fried Rice",100,"🍚",true],["Chicken Fried Rice",140,"🍚",false],["Chilli Garlic Noodles",90,"🍜",true],["Veg Steam Momos (8 pcs)",95,"🥟",true],["Chilli Paneer Burger",84,"🍔",true],["Choco Waffle",70,"🧇",true]
  ]},
  {id:"calcutta",name:"Calcutta's Chef",kind:"Indian · Chinese",emoji:"🍲",minutes:20,items:[
    ["Amritsari Aloo Kulcha",100,"🫓",true],["Veg Mini Meal",160,"🍛",true],["Chicken Tikka",84,"🍗",false],["Veg Hakka Noodles",220,"🍜",true],["Chicken Dum Biryani",280,"🍚",false],["Gulab Jamun",60,"🍮",true]
  ]},
  {id:"quench",name:"Quench",kind:"Burgers · Shakes · Drinks",emoji:"🥤",minutes:12,items:[
    ["Retro Aloo Tikki Burger",55,"🍔",true],["Spicy Chilli Lava Burger",65,"🍔",true],["Classic Veggie Burger",65,"🍔",true],["Classic Fries with Mayo",60,"🍟",true],["Chocolate Shake",70,"🥤",true],["Mint Mojito",70,"🍹",true]
  ]},
  {id:"snapeats",name:"SnapEats",kind:"Cafe · Rolls · Combos",emoji:"🥪",minutes:15,items:[
    ["Cappuccino",49,"☕",true],["Veg Sandwich",69,"🥪",true],["Veg Burger",59,"🍔",true],["Chicken Tikka Roll",99,"🌯",false],["Classic Salted Fries",80,"🍟",true],["Premium Thali — Veg",199,"🍛",true]
  ]},
  {id:"southern",name:"Southern Stories",kind:"South Indian",emoji:"🥞",minutes:16,items:[
    ["Plain Dosa",70,"🥞",true],["Masala Dosa",80,"🥞",true],["Rawa Onion Dosa",100,"🥞",true],["Onion Uttapam",80,"🫓",true],["Idli Sambhar",70,"🍘",true],["Filter Coffee",40,"☕",true]
  ]},
  {id:"momobox",name:"The Momo Box",kind:"Momos · Asian",emoji:"🥟",minutes:14,items:[
    ["Mix Veg Steamed Momos",129,"🥟",true],["Paneer Steamed Momos",149,"🥟",true],["Chicken Steamed Momos",189,"🥟",false],["Korean BBQ Momos",199,"🥟",false],["Peri Peri Momos",179,"🥟",true],["Chilli Potato",99,"🥔",true]
  ]},
  {id:"coffeevault",name:"The Coffee Vault",kind:"Cafe · Sandwiches",emoji:"☕",minutes:10,items:[
    ["Cheese Burst Melon Sandwich",149,"🥪",true],["Tandoori Paneer Toast",179,"🥪",true],["Burrito Veg",149,"🌯",true],["Crispy Chicken Quesadilla",179,"🌮",false],["Cold Coffee",120,"🥤",true],["Brownie",149,"🍫",true]
  ]},
  {id:"monginis",name:"Monginis",kind:"Bakery · Cakes · Savouries",emoji:"🧁",minutes:10,items:[
    ["Butter Scotch Pastry",55,"🍰",true],["Black Forest Pastry",70,"🍰",true],["Choco Lava",85,"🍫",true],["Choco Donut",50,"🍩",true],["Samosa",20,"🥟",true],["Veg Burger",55,"🍔",true]
  ]},
  {id:"supermeal",name:"Super Meal Bowls",kind:"Bowls · Combos",emoji:"🥗",minutes:15,items:[
    ["Veggie Power Bowl",249,"🥗",true],["Breakfast Rush",179,"🥪",true],["Classic Egg Roll",199,"🌯",false],["Korean Craze",349,"🍗",false],["Classic Power Duo",249,"🍕",true],["Chill & Grill Chef Special",299,"🍝",true]
  ]},
  {id:"infinity",name:"Infinity Kitchens",kind:"Burgers · Paratha · Drinks",emoji:"🍔",minutes:17,items:[
    ["Veg Patty",32,"🥟",true],["Veg Burger",63,"🍔",true],["Cheese Grilled Sandwich",95,"🥪",true],["Aloo Paratha",75,"🫓",true],["Chicken Tikka Wrap",180,"🌯",false],["Ice Latte",116,"🥤",true]
  ]},
  {id:"maggi",name:"Maggi Hotspot",kind:"Maggi · Coffee · Coolers",emoji:"🍜",minutes:8,items:[
    ["Double Maggi",45,"🍜",true],["Butter Maggi",50,"🍜",true],["Peri Peri Maggi",55,"🍜",true],["Cheese Maggi",60,"🍜",true],["Cappuccino",30,"☕",true],["Lemon Ice Tea",40,"🧋",true]
  ]}
].map((outlet) => ({
  ...outlet, location: SIPZY_OUTLET_LOCATIONS[outlet.id] || SIPZY_MELTING_POT,
  items: outlet.items.map(([name, price, emoji, veg], index) => ({
    id: outlet.id + "-" + (index + 1), name, price, emoji, veg,
    description: veg ? "Freshly prepared · Vegetarian" : "Freshly prepared · Non-vegetarian",
    available: true
  }))
}));

SIPZY_OUTLETS.forEach((outlet) => {
  outlet.poster = "assets/menus/" + outlet.id + ".jpg";
});
const SIPZY_COVERS = {
  b2b:"photo-1563245372-f21724e3856d",
  biggbear:"photo-1568901346375-23c9450c58cd",
  bun:"photo-1568901346375-23c9450c58cd",
  hoc:"photo-1565299624946-b28f40a0ae38",
  calcutta:"photo-1547592180-85f173990554",
  quench:"photo-1551024506-0bccd828d307",
  snapeats:"photo-1528735602780-2552fd46c7af",
  southern:"photo-1630384060421-cb20d0e0649d",
  momobox:"photo-1563245372-f21724e3856d",
  coffeevault:"photo-1509042239860-f550ce710b93",
  monginis:"photo-1578985545062-69928b1d9587",
  supermeal:"photo-1546069901-ba9599a7e63c",
  infinity:"photo-1550547660-d9450f859349",
  maggi:"photo-1569718212165-3a8278d5f624"
};
const SIPZY_COVER_FALLBACKS = {
  infinity:"assets/food-covers/infinity-cover.jpg",
  snapeats:"assets/food-covers/snapeats-roll-cover.jpg"
};
SIPZY_OUTLETS.forEach((outlet) => {
  outlet.cover = "https://images.unsplash.com/" + SIPZY_COVERS[outlet.id] + "?auto=format&fit=crop&w=1000&q=82";
  outlet.coverFallback = SIPZY_COVER_FALLBACKS[outlet.id] || "";
});

// Local-only demo credentials. Do not use client-side passwords in a production site.
const SIPZY_SELLERS = [
  ["seller-b2b","B2Bdemo!27","b2b"],["seller-bear","BearDemo!41","biggbear"],["seller-bun","BunDemo!52","bun"],
  ["seller-hoc","HOCdemo!63","hoc"],["seller-calcutta","Calcutta!74","calcutta"],["seller-quench","Quench!85","quench"],
  ["seller-snap","SnapDemo!96","snapeats"],["seller-southern","South!107","southern"],["seller-momo","MomoBox!218","momobox"],
  ["seller-coffee","Coffee!329","coffeevault"],["seller-monginis","Mongi!430","monginis"],["seller-bowls","Bowls!541","supermeal"],
  ["seller-infinity","Infinity!652","infinity"],["seller-maggi","Maggi!763","maggi"]
].map(([login,password,outletId]) => ({login,password,outletId}));

const SIPZY_DB_KEY = "sipzy-demo-v1";
function sipzyReadDB() {
  try {
    const db = JSON.parse(localStorage.getItem(SIPZY_DB_KEY) || "{}");
    return {outlets:db.outlets||{},items:db.items||{},orders:db.orders||[],reviews:db.reviews||[]};
  } catch { return {outlets:{},items:{},orders:[],reviews:[]}; }
}
function sipzyWriteDB(db) {
  localStorage.setItem(SIPZY_DB_KEY, JSON.stringify(db));
  window.dispatchEvent(new Event("sipzy-data-changed"));
}
function sipzyOutlet(outletId) {
  const base = SIPZY_OUTLETS.find((o) => o.id === outletId);
  if (!base) return null;
  const db = sipzyReadDB(), outletChanges = db.outlets[outletId] || {}, itemChanges = db.items[outletId] || {};
  return {...base,...outletChanges,items:base.items.map((item) => ({...item,...(itemChanges[item.id]||{})}))};
}
function sipzyRating(outletId) {
  const reviews = sipzyReadDB().reviews.filter((r) => r.outletId === outletId);
  if (!reviews.length) return {average:0,count:0};
  return {average:reviews.reduce((sum,r)=>sum+r.stars,0)/reviews.length,count:reviews.length};
}
