// js/product-details.js
// Shows one product with quantity selector, Add to Cart / Buy Now,
// and the "AI Demand Insight" panel (clearly labelled demo data).

const CATEGORY_ICONS2 = { Vegetables: "🥬", Fruits: "🍋", Grains: "🌾", Spices: "🌶️", Oilseeds: "🌻" };

async function loadProductDetails() {
  const root = document.getElementById("details-root");
  const id = new URLSearchParams(window.location.search).get("id");
  if (!id) { root.innerHTML = `<div class="empty-state">No product selected.</div>`; return; }

  try {
    const { data: p } = await api.get(`/products/${id}`);
    let forecast = null;
    try {
      const fRes = await api.get(`/forecast?crop=${encodeURIComponent(p.name)}&location=${encodeURIComponent(p.location || p.farmer_location)}`);
      forecast = fRes.data;
    } catch (e) { /* forecast is optional */ }

    root.innerHTML = `
      <div class="grid-2">
        <div class="card" id="details-photo" style="display:flex;align-items:center;justify-content:center;font-size:110px;background:var(--green-100);position:relative;overflow:hidden">
          ${p.image_url ? `<img src="${p.image_url}" alt="${p.name}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover" onerror="this.remove()" />` : ""}
          <span style="position:relative;z-index:0">${CATEGORY_ICONS2[p.category] || "🌱"}</span>
        </div>
        <div>
          <span class="badge badge-${p.demand_level.toLowerCase()}">${p.demand_level} Demand</span>
          <h2 class="mt-8">${p.name}</h2>
          <p class="muted">📍 ${p.farmer_name} · ${p.location || p.farmer_location}</p>

          <div class="grid-2 mb-16">
            <div><strong>Available Quantity</strong><div class="muted">${p.quantity} ${p.unit}</div></div>
            <div><strong>Price</strong><div class="muted">${formatMoney(p.price)} / ${p.unit}${
      p.mandi_price && p.mandi_price > p.price
        ? ` <span class="price-mandi">${formatMoney(p.mandi_price)}</span> <span class="price-save">(${Math.round(((p.mandi_price - p.price) / p.mandi_price) * 100)}% off Mandi)</span>`
        : ""
    }</div></div>
            <div><strong>Harvest Date</strong><div class="muted">${p.harvest_date || "—"}</div></div>
            <div><strong>Quality Grade</strong><div class="muted">${p.quality_grade}</div></div>
            <div><strong>Seller Rating</strong><div class="muted">⭐ 4.6 / 5 (demo)</div></div>
            <div><strong>Category</strong><div class="muted">${p.category}</div></div>
          </div>

          <div class="field" style="max-width:160px">
            <label>Quantity (${p.unit})</label>
            <input type="number" id="qty-input" min="1" max="${p.quantity}" value="1" />
          </div>

          <div class="flex gap-12 mt-16">
            <button class="btn btn-outline" id="add-cart-btn">Add to Cart</button>
            <button class="btn btn-primary" id="buy-now-btn">Buy Now</button>
          </div>
        </div>
      </div>

      ${
        forecast
          ? `
      <div class="card ai-card mt-32">
        <div class="flex-between">
          <div>
            <span class="demo-tag">Demo AI Prediction</span>
            <h3 style="color:#fff;margin-top:8px">AI Demand Insight</h3>
          </div>
          <div class="demand-level">${forecast.demand_level} ${forecast.demand_level === "HIGH" ? "↑" : ""}</div>
        </div>
        <p style="color:#e6f5ec">${forecast.recommendation}</p>
        <small>Predicted demand: ${forecast.predicted_demand} kg · Confidence: ${forecast.confidence}%</small>
      </div>`
          : ""
      }
    `;

    document.getElementById("add-cart-btn").addEventListener("click", () => {
      const qty = Number(document.getElementById("qty-input").value) || 1;
      Cart.add(p, qty);
      showToast(`${p.name} added to cart`);
      renderNavbar("marketplace");
    });

    document.getElementById("buy-now-btn").addEventListener("click", () => {
      const qty = Number(document.getElementById("qty-input").value) || 1;
      Cart.add(p, qty);
      window.location.href = "cart.html";
    });
  } catch (err) {
    root.innerHTML = `<div class="empty-state">Could not load this product. (${err.message})</div>`;
  }
}

loadProductDetails();
