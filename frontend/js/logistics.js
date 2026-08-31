// js/logistics.js
// Renders the Leaflet map (real OpenStreetMap public tiles, no key
// needed) with demo farmer/buyer locations and a route line, plus
// the KPI cards and the "OPTIMIZE ROUTE" button behaviour.

let map, routeLine, markers = [];

function initMap(stops) {
  map = L.map("map").setView([26.2, 91.9], 8);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors",
  }).addTo(map);

  drawStops(stops);
}

function drawStops(stops) {
  markers.forEach((m) => map.removeLayer(m));
  if (routeLine) map.removeLayer(routeLine);
  markers = [];

  const icons = { fpo: "🧑‍🌾", hub: "🏭", buyer: "🏬" };

  stops.forEach((s) => {
    const marker = L.marker([s.lat, s.lng]).addTo(map).bindPopup(`${icons[s.type] || "📍"} <strong>${s.name}</strong>`);
    markers.push(marker);
  });

  routeLine = L.polyline(stops.map((s) => [s.lat, s.lng]), { color: "#1a7a4c", weight: 4, dashArray: "6 6" }).addTo(map);
  map.fitBounds(routeLine.getBounds(), { padding: [30, 30] });
}

function renderKpis(d) {
  document.getElementById("logistics-kpis").innerHTML = `
    <div class="kpi-card"><div class="lbl">Total Orders</div><div class="val">${d.total_orders}</div></div>
    <div class="kpi-card"><div class="lbl">Vehicles Required</div><div class="val">${d.vehicles_required}</div></div>
    <div class="kpi-card"><div class="lbl">Est. Delivery Time</div><div class="val">${d.estimated_delivery_hours} hrs</div></div>
    <div class="kpi-card"><div class="lbl">Vehicle Utilization</div><div class="val">${d.vehicle_utilization_percent}%</div></div>
  `;
}

async function loadRoute() {
  const { data } = await api.get("/route");
  initMap(data.stops);
  renderKpis(data);
  document.getElementById("original-distance").textContent = `${data.original_distance_km} km`;
}

async function optimizeRoute() {
  const btn = document.getElementById("optimize-btn");
  btn.disabled = true;
  btn.textContent = "Optimizing route...";
  document.getElementById("optimized-distance").textContent = "Calculating...";

  try {
    // small artificial delay so the "loading" state is visible in the demo
    await new Promise((r) => setTimeout(r, 900));
    const { data } = await api.post("/route/optimize", {});

    document.getElementById("optimized-distance").textContent = `${data.optimized_distance_km} km`;
    document.getElementById("reduction-badge").innerHTML =
      `<span class="badge badge-active">▼ ${data.distance_reduction_percent}% distance reduction</span>`;
    renderKpis(data);
    drawStops(data.stops);
    showToast(`Route optimized — ${data.distance_reduction_percent}% shorter`);
  } catch (err) {
    showToast(err.message, "error");
  } finally {
    btn.disabled = false;
    btn.textContent = "OPTIMIZE ROUTE";
  }
}

document.getElementById("optimize-btn").addEventListener("click", optimizeRoute);
loadRoute();
