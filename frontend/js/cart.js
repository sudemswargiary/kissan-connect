// js/cart.js
// Renders the shopping cart, lets the buyer adjust quantities,
// and proceeds to checkout.

function renderCart() {
  const root = document.getElementById("cart-root");
  const items = Cart.get();

  if (!items.length) {
    root.innerHTML = `
      <div class="empty-state card">
        🛒 Your cart is empty.
        <div class="mt-16"><a href="marketplace.html" class="btn btn-primary">Browse Marketplace</a></div>
      </div>`;
    return;
  }

  root.innerHTML = `
    <div class="card">
      <table>
        <thead><tr><th>Produce</th><th>Farmer</th><th>Price</th><th>Quantity</th><th>Subtotal</th><th></th></tr></thead>
        <tbody>
          ${items
            .map(
              (i) => `
            <tr>
              <td>${i.name}</td>
              <td class="muted">${i.farmer_name || "—"}</td>
              <td>${formatMoney(i.price)}/${i.unit}</td>
              <td><input type="number" min="1" value="${i.quantity}" style="width:70px;padding:6px;border:1px solid var(--border);border-radius:6px" data-id="${i.produce_id}" class="qty-input" /></td>
              <td><strong>${formatMoney(i.price * i.quantity)}</strong></td>
              <td><button class="btn btn-ghost btn-sm" data-remove="${i.produce_id}">Remove</button></td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>
    </div>

    <div class="flex-between card mt-24" style="max-width:400px;margin-left:auto">
      <div>
        <div class="muted" style="font-size:13px">Total (${Cart.count()} items)</div>
        <div style="font-size:22px;font-weight:800;color:var(--green-800)">${formatMoney(Cart.total())}</div>
      </div>
      <a href="checkout.html" class="btn btn-primary">Proceed to Checkout →</a>
    </div>
  `;

  root.querySelectorAll(".qty-input").forEach((input) => {
    input.addEventListener("change", () => {
      Cart.updateQty(Number(input.dataset.id), Number(input.value) || 1);
      renderCart();
      renderNavbar("cart");
    });
  });
  root.querySelectorAll("[data-remove]").forEach((btn) => {
    btn.addEventListener("click", () => {
      Cart.remove(Number(btn.dataset.remove));
      renderCart();
      renderNavbar("cart");
    });
  });
}

renderCart();
