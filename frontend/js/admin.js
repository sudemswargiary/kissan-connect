// js/admin.js
// Powers admin-dashboard.html: platform KPIs + three Chart.js charts
// built from real (seeded) data in the SQLite database.

Auth.requireRole(["admin"]);

async function loadAdmin() {
  const { data } = await api.get("/analytics");

  document.getElementById("admin-kpis").innerHTML = `
    <div class="kpi-card"><div class="lbl">Registered Farmers</div><div class="val">${data.farmers}</div></div>
    <div class="kpi-card"><div class="lbl">FPOs</div><div class="val">${data.fpos}</div></div>
    <div class="kpi-card"><div class="lbl">Buyers</div><div class="val">${data.buyers}</div></div>
    <div class="kpi-card"><div class="lbl">Active Orders</div><div class="val">${data.active_orders}</div></div>
    <div class="kpi-card"><div class="lbl">Total Produce</div><div class="val">${data.total_produce_kg} kg</div></div>
    <div class="kpi-card"><div class="lbl">Completed Deliveries</div><div class="val">${data.completed_deliveries}</div></div>
  `;

  new Chart(document.getElementById("demand-chart"), {
    type: "bar",
    data: {
      labels: data.most_demanded_crops.map((c) => c.name),
      datasets: [{ label: "Quantity Ordered (kg)", data: data.most_demanded_crops.map((c) => c.total_qty), backgroundColor: "#1a7a4c" }],
    },
    options: { plugins: { legend: { display: false } } },
  });

  new Chart(document.getElementById("supply-chart"), {
    type: "doughnut",
    data: {
      labels: data.supply_vs_demand.map((c) => c.category),
      datasets: [{ data: data.supply_vs_demand.map((c) => c.supply), backgroundColor: ["#1a7a4c", "#f2a93b", "#6b7a74", "#1f9d5a", "#d98c1a"] }],
    },
  });

  new Chart(document.getElementById("orders-chart"), {
    type: "line",
    data: {
      labels: data.orders_over_time.map((o) => o.day),
      datasets: [{ label: "Orders", data: data.orders_over_time.map((o) => o.count), borderColor: "#1a7a4c", tension: 0.3 }],
    },
  });
}

loadAdmin();
