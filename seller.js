(() => {
  const $ = (selector) => document.querySelector(selector);
  const escapeText = (value) => String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));

  let account = null;
  let toastTimer = null;
  let channel = null;
  try { channel = new BroadcastChannel("sipzy-demo-sync"); } catch {}

  function toast(message) {
    const element = $("#sellerToast");
    element.textContent = message;
    element.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => element.classList.remove("show"), 2200);
  }

  function signIn() {
    const login = $("#loginId").value.trim();
    const password = $("#loginPassword").value;
    account = SIPZY_SELLERS.find((seller) => seller.login === login && seller.password === password) || null;
    if (!account) {
      $("#loginError").classList.remove("hidden");
      return;
    }
    $("#loginError").classList.add("hidden");
    sessionStorage.setItem("sipzy-seller-session", account.login);
    showDashboard();
  }

  $("#loginButton").addEventListener("click", signIn);
  $("#loginPassword").addEventListener("keydown", (event) => {
    if (event.key === "Enter") signIn();
  });

  function showDashboard() {
    if (!account) return;
    $("#loginPanel").classList.add("hidden");
    $("#dashboardPanel").classList.remove("hidden");
    const outlet = sipzyOutlet(account.outletId);
    if (!outlet) {
      toast("Outlet account unavailable.");
      return;
    }
    $("#sellerOutletName").textContent = outlet.name;
    $("#sellerLocation").textContent = outlet.location.label + " · Bennett University";
    $("#prepMinutes").value = outlet.minutes;
    $("#discountPercent").value = outlet.discount || 0;
    $("#outletOpen").checked = outlet.open !== false;
    renderSellerItems();
    renderOrders();
  }

  function saveOutlet(changes) {
    const db = sipzyReadDB();
    db.outlets[account.outletId] = {...(db.outlets[account.outletId] || {}), ...changes};
    sipzyWriteDB(db);
    if (channel) channel.postMessage("changed");
    toast("Customer menu updated.");
  }

  $("#prepMinutes").addEventListener("change", () => {
    saveOutlet({minutes: Math.min(180, Math.max(1, Number($("#prepMinutes").value) || 1))});
  });
  $("#discountPercent").addEventListener("change", () => {
    saveOutlet({discount: Math.min(80, Math.max(0, Number($("#discountPercent").value) || 0))});
  });
  $("#outletOpen").addEventListener("change", () => {
    saveOutlet({open: $("#outletOpen").checked});
  });

  function renderSellerItems() {
    const outlet = sipzyOutlet(account.outletId);
    $("#sellerMenuItems").innerHTML = outlet.items.map((item) =>
      '<article class="seller-product"><div><h3>' + escapeText(item.name) +
      '</h3><small>' + (item.veg ? "Vegetarian" : "Non-vegetarian") +
      '</small></div><label>Price (₹)<input type="number" min="0" step="1" data-price="' +
      item.id + '" value="' + Number(item.price) + '"></label><label class="stock">' +
      '<input type="checkbox" data-stock="' + item.id + '" ' +
      (item.available === false ? "" : "checked") +
      '> Available</label><small>Shown to customers</small></article>'
    ).join("");
  }

  $("#sellerMenuItems").addEventListener("change", (event) => {
    const priceInput = event.target.closest("[data-price]");
    const stockInput = event.target.closest("[data-stock]");
    if (!priceInput && !stockInput) return;
    const itemId = (priceInput || stockInput).dataset[priceInput ? "price" : "stock"];
    const db = sipzyReadDB();
    db.items[account.outletId] = db.items[account.outletId] || {};
    const changes = db.items[account.outletId][itemId] || {};
    if (priceInput) changes.price = Math.max(0, Number(priceInput.value) || 0);
    if (stockInput) changes.available = stockInput.checked;
    db.items[account.outletId][itemId] = changes;
    sipzyWriteDB(db);
    if (channel) channel.postMessage("changed");
    toast("Customer menu updated.");
  });

  function renderOrders() {
    if (!account) return;
    const orders = sipzyReadDB().orders.filter((order) => order.outletId === account.outletId);
    $("#sellerOrders").innerHTML = orders.length ? orders.map((order) =>
      '<article class="order-card"><div class="order-top"><h3>Pickup order ' +
      escapeText(order.id) + '</h3><span class="status-pill">' + escapeText(order.status) +
      '</span></div><p>' + order.lines.map((line) => escapeText(line.name) + " × " + line.qty).join(", ") +
      '</p><div class="meta-line"><span>' + escapeText(order.method) +
      ' · Paid (demo)</span><span>₹' + Math.round(order.total) +
      '</span></div>' + (!order.collected && order.status === "Paid (demo)"
        ? '<button class="small-gold" data-ready="' + escapeText(order.id) + '">Mark ready for pickup</button>'
        : order.collected ? '<small class="muted">Collected by customer</small>' : "") + '</article>'
    ).join("") : '<div class="empty-state">No pickup orders yet.</div>';
  }

  $("#sellerOrders").addEventListener("click", (event) => {
    const button = event.target.closest("[data-ready]");
    if (!button) return;
    const db = sipzyReadDB();
    const order = db.orders.find((entry) => entry.id === button.dataset.ready);
    if (!order || order.outletId !== account.outletId) return;
    order.status = "Ready for pickup";
    sipzyWriteDB(db);
    if (channel) channel.postMessage("changed");
    renderOrders();
    toast("Customer order marked ready.");
  });

  document.querySelectorAll("[data-tab]").forEach((button) => button.addEventListener("click", () => {
    document.querySelectorAll("[data-tab]").forEach((tab) => tab.classList.toggle("active", tab === button));
    $("#manageTab").classList.toggle("hidden", button.dataset.tab !== "manage");
    $("#ordersTab").classList.toggle("hidden", button.dataset.tab !== "orders");
  }));

  $("#logoutButton").addEventListener("click", () => {
    account = null;
    sessionStorage.removeItem("sipzy-seller-session");
    $("#dashboardPanel").classList.add("hidden");
    $("#loginPanel").classList.remove("hidden");
    $("#loginPassword").value = "";
  });

  window.addEventListener("storage", (event) => {
    if (event.key === SIPZY_DB_KEY && account) showDashboard();
  });
  window.addEventListener("sipzy-data-changed", () => {
    if (account) {
      renderSellerItems();
      renderOrders();
    }
  });

  const savedLogin = sessionStorage.getItem("sipzy-seller-session");
  if (savedLogin) {
    account = SIPZY_SELLERS.find((seller) => seller.login === savedLogin) || null;
    if (account) showDashboard();
  }
})();
