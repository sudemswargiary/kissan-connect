// js/buyer.js
// Powers buyer-dashboard.html: KPIs, order list, the bulk supply
// aggregation demo, and a "Recommended for You" supplier list.

const buyerUser = Auth.requireRole(["buyer"]);

function renderBuyerKpis(orders) {
  const active = orders.filter((o) => o.status !== "Delivered").length;
  const totalPurchases = orders.reduce((s, o) => s + Number(o.total_price), 0);
  const pendingDeliveries = orders.filter((o) => o.status !== "Delivered").length;

  document.getElementById("kpi-row").innerHTML = `
    <div class="kpi-card"><div class="lbl">Active Orders</div><div class="val">${active}</div></div>
    <div class="kpi-card"><div class="lbl">Total Purchases</div><div class="val">${formatMoney(totalPurchases)}</div></div>
    <div class="kpi-card"><div class="lbl">Pending Deliveries</div><div class="val">${pendingDeliveries}</div></div>
    <div class="kpi-card"><div class="lbl">Saved Suppliers</div><div class="val">4</div></div>
  `;
}

function renderOrdersTable(orders) {
  const tbody = document.getElementById("orders-body");
  if (!orders.length) {
    tbody.innerHTML = `<tr><td colspan="4" class="empty-state">No orders yet. <a href="marketplace.html">Browse the marketplace</a>.</td></tr>`;
    return;
  }
  tbody.innerHTML = orders
    .map(
      (o) => `
    <tr>
      <td>#${o.id}</td>
      <td><span class="badge badge-medium">${o.status}</span></td>
      <td>${formatMoney(o.total_price)}</td>
      <td><a href="order-tracking.html?orderId=${o.id}" class="btn btn-ghost btn-sm">Track →</a></td>
    </tr>`
    )
    .join("");
}

async function loadBuyerDashboard() {
  document.getElementById("welcome-heading").textContent = `Welcome back, ${buyerUser.name} 👋`;
  try {
    const { data: orders } = await api.get(`/orders?buyerId=${buyerUser.id}`);
    renderBuyerKpis(orders);
    renderOrdersTable(orders);
  } catch (err) {
    showToast(err.message, "error");
  }
}

async function loadSuppliers() {
  try {
    const { data: products } = await api.get("/products");
    const seen = new Set();
    const suppliers = [];
    products.forEach((p) => {
      if (!seen.has(p.farmer_id)) {
        seen.add(p.farmer_id);
        suppliers.push(p);
      }
    });
    document.getElementById("suppliers-list").innerHTML = suppliers
      .slice(0, 6)
      .map(
        (p) => `
      <div class="product-card">
        <div class="thumb">🧑‍🌾</div>
        <div class="body">
          <div class="pname">${p.farmer_name}</div>
          <div class="pmeta">📍 ${p.location || p.farmer_location}</div>
          <div class="pmeta">Supplies: ${p.name}</div>
        </div>
      </div>`
      )
      .join("");
  } catch (err) { /* non-critical */ }
}

// Uses the most recent bulk order for the demo aggregation call,
// otherwise falls back to order #1 (seeded demo order).
async function runAggregation() {
  const resultBox = document.getElementById("aggregate-result");
  resultBox.innerHTML = "Matching supply from nearby farmers/FPOs...";
  try {
    const { data: orders } = await api.get(`/orders?buyerId=${buyerUser.id}`);
    const targetOrder = orders.find((o) => o.is_bulk) || orders[0];
    if (!targetOrder) {
      resultBox.innerHTML = `<div class="empty-state">Place a bulk order first from the marketplace to run aggregation.</div>`;
      return;
    }
    const { data: breakdown } = await api.get(`/orders/${targetOrder.id}/aggregate`);

    resultBox.innerHTML = breakdown
      .map(
        (item) => `
      <div class="card mb-16">
        <div class="flex-between">
          <strong>${item.produce_name}</strong>
          <span class="badge ${item.fulfillment >= 100 ? "badge-active" : "badge-medium"}">${item.fulfillment}% Fulfilled</span>
        </div>
        <div class="muted" style="font-size:13px">Required: ${item.required} kg · Matched: ${item.matched} kg</div>
        <ul class="mt-8">
          ${item.sources.map((s) => `<li style="font-size:13px">• ${s.farmer_name} — ${s.quantity} kg</li>`).join("")}
        </ul>
      </div>`
      )
      .join("");
  } catch (err) {
    resultBox.innerHTML = `<div class="empty-state">Could not run aggregation. (${err.message})</div>`;
  }
}

document.getElementById("run-aggregate").addEventListener("click", runAggregation);

loadBuyerDashboard();
loadSuppliers();
