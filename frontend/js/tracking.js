// js/tracking.js
// Renders the order timeline: Order Placed -> Confirmed ->
// Produce Aggregated -> Pickup Scheduled -> In Transit -> Delivered.
// Includes demo "Advance Status" controls so judges can click through
// the whole flow live during the SIH demo.

const STAGES = ["Order Placed", "Confirmed", "Produce Aggregated", "Pickup Scheduled", "In Transit", "Delivered"];
const STAGE_ICONS = ["🧾", "✅", "📦", "🚚", "🛣️", "🏁"];

async function getOrderIdFromUrlOrLatest() {
  const fromUrl = new URLSearchParams(window.location.search).get("orderId");
  if (fromUrl) return fromUrl;
  // Fall back to the most recent order for this buyer (or order #1 as a demo default)
  const user = Auth.getUser();
  if (user && user.role === "buyer") {
    const { data } = await api.get(`/orders?buyerId=${user.id}`);
    if (data.length) return data[0].id;
  }
  return 1;
}

function renderTimeline(order) {
  const currentIndex = STAGES.indexOf(order.status);
  const progressPercent = (currentIndex / (STAGES.length - 1)) * 100;

  return `
    <div class="timeline">
      <div class="progress-bar" style="width:${progressPercent}%"></div>
      ${STAGES.map((stage, i) => `
        <div class="timeline-step ${i < currentIndex ? "done" : i === currentIndex ? "current" : ""}">
          <div class="dot">${i <= currentIndex ? "✓" : STAGE_ICONS[i]}</div>
          <div class="lbl">${stage}</div>
        </div>`).join("")}
    </div>
  `;
}

async function loadTracking() {
  const root = document.getElementById("tracking-root");
  try {
    const orderId = await getOrderIdFromUrlOrLatest();
    const { data: order } = await api.get(`/orders/${orderId}`);

    root.innerHTML = `
      <div class="card">
        ${renderTimeline(order)}
      </div>

      <div class="grid-2 mt-24">
        <div class="card">
          <h3>Order Details</h3>
          <p class="muted">Order ID: <strong>#${order.id}</strong></p>
          <p class="muted">Buyer: <strong>${order.buyer_name}</strong></p>
          <p class="muted">Status: <span class="badge badge-medium">${order.status}</span></p>
          <p class="muted">Total: <strong>${formatMoney(order.total_price)}</strong></p>
          <p class="muted">Vehicle: <strong>Refrigerated Mini-Truck #${(order.id % 5) + 1}</strong></p>
        </div>
        <div class="card">
          <h3>Products</h3>
          <table>
            <thead><tr><th>Produce</th><th>Farmer</th><th>Qty</th></tr></thead>
            <tbody>
              ${order.items.map(i => `<tr><td>${i.produce_name}</td><td>${i.farmer_name}</td><td>${i.quantity} kg</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card mt-24">
        <h3>Demo Controls</h3>
        <p class="muted" style="font-size:13px">For the SIH demo: advance the order through each stage live.</p>
        <button class="btn btn-primary" id="advance-btn" ${order.status === "Delivered" ? "disabled" : ""}>
          ${order.status === "Delivered" ? "Order Delivered ✅" : "Advance to Next Stage →"}
        </button>
      </div>
    `;

    const advanceBtn = document.getElementById("advance-btn");
    if (advanceBtn) {
      advanceBtn.addEventListener("click", async () => {
        const nextIndex = STAGES.indexOf(order.status) + 1;
        if (nextIndex >= STAGES.length) return;
        await api.patch(`/orders/${order.id}/status`, { status: STAGES[nextIndex] });
        showToast(`Order moved to "${STAGES[nextIndex]}"`);
        loadTracking();
      });
    }
  } catch (err) {
    root.innerHTML = `<div class="empty-state">No order found. (${err.message})</div>`;
  }
}

loadTracking();
