// js/farmer.js
// Powers farmer-dashboard.html: KPI cards, produce table,
// "Add Produce" form, and a small live weather widget that calls
// the free public Open-Meteo API directly from the browser
// (no API key required - great for a student hackathon demo).

const user = Auth.requireRole(["farmer"]);

function renderKpis(produce, orders) {
  const totalListed = produce.reduce((s, p) => s + Number(p.quantity), 0);
  const activeOrders = orders.length;
  const revenue = orders.reduce((s, o) => s + Number(o.total_price), 0);
  const pending = orders.filter((o) => o.status !== "Delivered").length;

  document.getElementById("kpi-row").innerHTML = `
    <div class="kpi-card"><div class="lbl">Total Produce Listed</div><div class="val">${totalListed} kg</div></div>
    <div class="kpi-card"><div class="lbl">Active Orders</div><div class="val">${activeOrders}</div></div>
    <div class="kpi-card"><div class="lbl">Revenue</div><div class="val">${formatMoney(revenue)}</div></div>
    <div class="kpi-card"><div class="lbl">Pending Payments</div><div class="val">${pending}</div></div>
  `;
}

function renderProduceTable(produce) {
  const tbody = document.getElementById("produce-table-body");
  if (!produce.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="empty-state">No produce listed yet. Click "+ Add Produce" to get started.</td></tr>`;
    return;
  }
  tbody.innerHTML = produce
    .map(
      (p) => `
    <tr>
      <td><strong>${p.name}</strong></td>
      <td>${p.quantity} ${p.unit}</td>
      <td>${formatMoney(p.price)}/${p.unit}</td>
      <td><span class="badge badge-${p.demand_level.toLowerCase()}">${p.demand_level}</span></td>
      <td><span class="badge badge-active">${p.status}</span></td>
      <td>
        <label class="btn btn-outline btn-sm" style="cursor:pointer">
          ${p.image_url ? "🔄 Replace Photo" : "📷 Add Photo"}
          <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" style="display:none" onchange="uploadProduceImage(${p.id}, this)" />
        </label>
      </td>
    </tr>`
    )
    .join("");
}

async function uploadProduceImage(produceId, inputEl) {
  const file = inputEl.files[0];
  if (!file) return;
  const formData = new FormData();
  formData.append("image", file);
  try {
    await api.postForm(`/products/${produceId}/image`, formData, "PATCH");
    showToast("Photo added.");
    loadDashboard();
  } catch (err) {
    showToast(err.message, "error");
  }
}

function renderPaymentsTable(orders) {
  const tbody = document.getElementById("payments-table-body");
  if (!orders.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="empty-state">No orders yet.</td></tr>`;
    return;
  }
  tbody.innerHTML = orders
    .map((o) => {
      const status = o.payment ? o.payment.status : "Pending";
      return `
    <tr>
      <td>#${o.id}</td>
      <td>${o.buyer_name || "—"}</td>
      <td>${formatMoney(o.total_price)}</td>
      <td><span class="badge badge-${status.toLowerCase()}">${status}</span></td>
      <td>${o.payment && o.payment.paid_at ? o.payment.paid_at : "—"}</td>
    </tr>`;
    })
    .join("");
}

async function loadDashboard() {
  document.getElementById("welcome-heading").textContent = `Welcome back, ${user.name.split(" ")[0]} 👋`;
  try {
    const [{ data: produce }, { data: orders }] = await Promise.all([
      api.get(`/products?farmerId=${user.id}`),
      api.get(`/orders?farmerId=${user.id}`),
    ]);
    renderKpis(produce, orders);
    renderProduceTable(produce);
    renderPaymentsTable(orders);
  } catch (err) {
    showToast(err.message, "error");
  }
}

// --- Free public weather API (Open-Meteo, no key required) ---
async function loadWeather() {
  const line = document.getElementById("weather-line");
  try {
    // Guwahati, Assam coordinates (demo farm location)
    const lat = 26.1445, lon = 91.7362;
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,precipitation,weather_code&timezone=auto`
    );
    const data = await res.json();
    const temp = data.current?.temperature_2m;
    const rain = data.current?.precipitation;
    line.textContent = `📍 ${user.location || "Assam"} · 🌡️ ${temp}°C · 🌧️ ${rain}mm precipitation (live, via Open-Meteo public API)`;
  } catch (err) {
    line.textContent = `📍 ${user.location || "Assam"}`;
  }
}

// --- Add Produce modal ---
const overlay = document.getElementById("add-produce-overlay");
const modal = document.getElementById("add-produce-modal");
function openModal() { overlay.classList.add("open"); modal.style.display = "block"; }
function closeModal() { overlay.classList.remove("open"); modal.style.display = "none"; }

document.getElementById("open-add-produce").addEventListener("click", openModal);
document.getElementById("close-add-produce").addEventListener("click", closeModal);
overlay.addEventListener("click", closeModal);

const imageInput = document.querySelector('#add-produce-form input[name="image"]');
const imagePreview = document.getElementById("add-produce-preview");
imageInput.addEventListener("change", () => {
  const file = imageInput.files[0];
  if (!file) { imagePreview.style.display = "none"; return; }
  imagePreview.src = URL.createObjectURL(file);
  imagePreview.style.display = "block";
});

document.getElementById("add-produce-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  // FormData sent as-is (not converted to a plain object) so the photo
  // file, if the farmer picked one, travels along with the other fields.
  const formData = new FormData(e.target);
  formData.set("farmer_id", user.id);

  try {
    await api.postForm("/products", formData);
    showToast("Produce successfully listed.");
    closeModal();
    e.target.reset();
    imagePreview.style.display = "none";
    loadDashboard();
  } catch (err) {
    showToast(err.message, "error");
  }
});

loadDashboard();
loadWeather();
