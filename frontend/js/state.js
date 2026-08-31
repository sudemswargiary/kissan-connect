// js/state.js
// Handles the "logged in user" and shopping cart using localStorage.
// This is enough for a hackathon demo - a real app would use
// server-side sessions / JWT instead.

const StateKeys = {
  USER: "kc_user",
  CART: "kc_cart",
};

const Auth = {
  getUser() {
    const raw = localStorage.getItem(StateKeys.USER);
    return raw ? JSON.parse(raw) : null;
  },
  setUser(user) {
    localStorage.setItem(StateKeys.USER, JSON.stringify(user));
  },
  logout() {
    localStorage.removeItem(StateKeys.USER);
    window.location.href = "index.html";
  },
  requireRole(roles) {
    const user = Auth.getUser();
    if (!user || !roles.includes(user.role)) {
      window.location.href = "login.html";
      return null;
    }
    return user;
  },
};

const Cart = {
  get() {
    const raw = localStorage.getItem(StateKeys.CART);
    return raw ? JSON.parse(raw) : [];
  },
  save(items) {
    localStorage.setItem(StateKeys.CART, JSON.stringify(items));
  },
  add(product, quantity) {
    const items = Cart.get();
    const existing = items.find((i) => i.produce_id === product.id);
    if (existing) {
      existing.quantity += quantity;
    } else {
      items.push({
        produce_id: product.id,
        name: product.name,
        price: product.price,
        unit: product.unit,
        farmer_name: product.farmer_name,
        quantity,
      });
    }
    Cart.save(items);
  },
  remove(produceId) {
    Cart.save(Cart.get().filter((i) => i.produce_id !== produceId));
  },
  updateQty(produceId, quantity) {
    const items = Cart.get().map((i) => (i.produce_id === produceId ? { ...i, quantity } : i));
    Cart.save(items);
  },
  clear() {
    Cart.save([]);
  },
  count() {
    return Cart.get().reduce((sum, i) => sum + i.quantity, 0);
  },
  total() {
    return Cart.get().reduce((sum, i) => sum + i.quantity * i.price, 0);
  },
};

function showToast(message, type = "success") {
  let wrap = document.querySelector(".toast-wrap");
  if (!wrap) {
    wrap = document.createElement("div");
    wrap.className = "toast-wrap";
    document.body.appendChild(wrap);
  }
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.innerHTML = `${type === "success" ? "✅" : "⚠️"} ${message}`;
  wrap.appendChild(toast);
  setTimeout(() => toast.remove(), 3200);
}

function formatMoney(n) {
  return "₹" + Number(n || 0).toLocaleString("en-IN");
}
