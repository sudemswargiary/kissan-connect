// js/marketplace.js
// Loads produce from the backend, renders the product grid,
// and handles category chips + search/location filters.

const CATEGORY_ICONS = {
  Vegetables: "🥬",
  Fruits: "🍋",
  Grains: "🌾",
  Spices: "🌶️",
  Oilseeds: "🌻",
};

let currentCategory = "all";
let allProducts = [];

function renderCategoryChips() {
  const categories = ["all", ...new Set(allProducts.map((p) => p.category))];
  const chipRow = document.getElementById("category-chips");
  chipRow.innerHTML = categories
    .map((c) => {
      const count = c === "all" ? allProducts.length : allProducts.filter((p) => p.category === c).length;
      return `<div class="chip ${c === currentCategory ? "active" : ""}" data-cat="${c}">
        ${c === "all" ? "🧺 All Categories" : `${CATEGORY_ICONS[c] || "🌱"} ${c}`}
        <span class="count">${count} Available</span>
      </div>`;
    })
    .join("");

  chipRow.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      currentCategory = chip.dataset.cat;
      renderProducts();
      renderCategoryChips();
    });
  });
}

function priceCompareHtml(p) {
  if (!p.mandi_price || p.mandi_price <= p.price) return "";
  const pct = Math.round(((p.mandi_price - p.price) / p.mandi_price) * 100);
  return `
    <span class="price-mandi">${formatMoney(p.mandi_price)}</span>
    <div class="price-save">${pct}% off Mandi price</div>`;
}

function renderProducts() {
  const grid = document.getElementById("product-grid");
  const filtered = currentCategory === "all" ? allProducts : allProducts.filter((p) => p.category === currentCategory);

  if (!filtered.length) {
    grid.innerHTML = `<div class="empty-state">No produce found. Try a different filter.</div>`;
    return;
  }

  grid.innerHTML = filtered
    .map(
      (p) => `
    <div class="product-card">
      <a href="product-details.html?id=${p.id}" class="thumb">
        ${p.image_url ? `<img src="${p.image_url}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover" onerror="this.remove()" />` : ""}
        <span class="thumb-emoji">${CATEGORY_ICONS[p.category] || "🌱"}</span>
        <span class="badge-demand ${p.demand_level}">${p.demand_level} Demand</span>
      </a>
      <div class="body">
        <a href="product-details.html?id=${p.id}" class="pname">${p.name}</a>
        <div class="pmeta">📍 ${p.farmer_name} · ${p.location || p.farmer_location}</div>
        <div class="pmeta">Available: ${p.quantity} ${p.unit} · Harvest: ${p.harvest_date || "—"}</div>
        <div class="pfooter">
          <div>
            <div class="price">${formatMoney(p.price)}<span class="unit">/${p.unit}</span> ${priceCompareHtml(p)}</div>
          </div>
          <button class="btn btn-primary btn-sm" onclick="quickAdd(${p.id})">+ Add</button>
        </div>
      </div>
    </div>`
    )
    .join("");
}

async function quickAdd(productId) {
  const product = allProducts.find((p) => p.id === productId);
  if (!product) return;
  Cart.add(product, 1);
  showToast(`${product.name} added to cart`);
  renderNavbar("marketplace");
}

async function loadProducts() {
  const grid = document.getElementById("product-grid");
  grid.innerHTML = `<div class="empty-state">Loading produce...</div>`;
  try {
    const params = new URLSearchParams(window.location.search);
    const search = params.get("search") || document.getElementById("filter-search").value;
    const location = document.getElementById("filter-location").value;

    if (search) document.getElementById("filter-search").value = search;

    const query = new URLSearchParams();
    if (search) query.set("search", search);
    if (location) query.set("location", location);

    const { data } = await api.get(`/products?${query.toString()}`);
    allProducts = data;
    renderCategoryChips();
    renderProducts();
  } catch (err) {
    grid.innerHTML = `<div class="empty-state">Could not load produce. Is the backend running? (${err.message})</div>`;
  }
}

document.getElementById("apply-filters").addEventListener("click", loadProducts);
document.getElementById("filter-search").addEventListener("keydown", (e) => e.key === "Enter" && loadProducts());

loadProducts();
