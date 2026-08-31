// js/nav.js
// Builds the top navbar + right-side hamburger drawer menu that
// appears on every page. The menu items shown depend on the
// logged-in user's role (Farmer / Buyer / Admin) or show a
// generic "guest" menu if nobody is logged in yet.

function navLinksForRole(role) {
  const discover = [
    { label: "Home", href: "index.html", icon: "🌱" },
    { label: "Digital Mandi / Marketplace", href: "marketplace.html", icon: "🛒", tag: "Live" },
  ];

  if (role === "farmer") {
    return {
      sections: [
        { title: "Discover", links: discover },
        {
          title: "Farmer Workspace",
          links: [
            { label: "Dashboard", href: "farmer-dashboard.html", icon: "📊" },
            { label: "My Produce", href: "farmer-dashboard.html#produce", icon: "🥬" },
            { label: "Orders Received", href: "farmer-orders.html", icon: "📦" },
            { label: "Logistics", href: "logistics.html", icon: "🚚" },
          ],
        },
        {
          title: "AI & Intelligence",
          links: [{ label: "AI Demand Insights", href: "ai-insights.html", icon: "📈" }],
        },
      ],
    };
  }

  if (role === "buyer") {
    return {
      sections: [
        { title: "Discover", links: discover },
        {
          title: "Buy & Supply",
          links: [
            { label: "Bulk Aggregator", href: "buyer-dashboard.html#bulk", icon: "📦" },
            { label: "My Orders", href: "buyer-dashboard.html", icon: "🧾" },
            { label: "Order Tracking", href: "order-tracking.html", icon: "🚚" },
            { label: "Shopping Cart", href: "cart.html", icon: "🛍️", tag: `${Cart.count()} items` },
          ],
        },
        {
          title: "AI & Intelligence",
          links: [{ label: "AI Demand Insights", href: "ai-insights.html", icon: "📈" }],
        },
      ],
    };
  }

  if (role === "admin") {
    return {
      sections: [
        { title: "Discover", links: discover },
        {
          title: "Admin",
          links: [
            { label: "Admin Dashboard", href: "admin-dashboard.html", icon: "🛡️" },
            { label: "Logistics Overview", href: "logistics.html", icon: "🚚" },
            { label: "AI Demand Insights", href: "ai-insights.html", icon: "📈" },
          ],
        },
      ],
    };
  }

  // Guest
  return {
    sections: [
      { title: "Discover", links: discover },
      {
        title: "Get Started",
        links: [
          { label: "Login / Demo Access", href: "login.html", icon: "🔐" },
          { label: "How It Works", href: "index.html#how-it-works", icon: "ℹ️" },
        ],
      },
    ],
  };
}

function renderNavbar(activePage = "") {
  const root = document.getElementById("navbar-root");
  if (!root) return;

  const user = Auth.getUser();
  const roleLabel = user ? `${user.role[0].toUpperCase()}${user.role.slice(1)} (${user.name.split(" ")[0]})` : "Guest";
  const cartCount = Cart.count();

  root.innerHTML = `
    <header class="navbar">
      <div class="navbar-inner">
        <a href="index.html" class="brand">
          <span class="brand-logo">🌱</span>
          <span>KISSAN<span style="color:var(--green-700)">CONNECT</span>
            <small>Farm-to-Market Intelligence</small>
          </span>
        </a>

        <div class="nav-search">
          🔎 <input type="text" placeholder="Search for vegetables, fruits, grains, FPOs..." id="nav-search-input" />
        </div>

        <div class="role-pill" title="Current demo role">👤 Role: ${roleLabel}</div>

        <a class="icon-btn" href="cart.html" title="Cart">
          🛒 ${cartCount > 0 ? `<span class="badge">${cartCount}</span>` : ""}
        </a>

        ${
          user
            ? `<button class="btn btn-outline btn-sm" id="logout-btn">Logout</button>`
            : `<a href="login.html" class="btn btn-primary btn-sm">👤 Login</a>`
        }

        <button class="icon-btn" id="hamburger-btn" title="Menu">☰</button>
      </div>
    </header>

    <div class="drawer-overlay" id="drawer-overlay"></div>
    <aside class="drawer" id="drawer">
      <div class="drawer-header">
        <div class="brand"><span class="brand-logo">🌱</span><span>KISSAN CONNECT<br/><small>Platform Menu</small></span></div>
        <button class="drawer-close" id="drawer-close">✕</button>
      </div>
      ${
        user
          ? `<div class="drawer-user">
              <div class="avatar">${user.name.charAt(0)}</div>
              <div><div class="name">${user.name}</div><div class="role">${user.role}</div></div>
             </div>`
          : ""
      }
      <div id="drawer-links"></div>
      <div class="drawer-footer">
        ${
          user
            ? `<button class="btn btn-ghost btn-block" id="drawer-logout">Logout</button>`
            : `<a href="login.html" class="btn btn-primary btn-block">Login / Try Demo</a>`
        }
      </div>
    </aside>
  `;

  const { sections } = navLinksForRole(user ? user.role : null);
  const linksRoot = document.getElementById("drawer-links");
  linksRoot.innerHTML = sections
    .map(
      (section) => `
      <div class="drawer-section-title">${section.title}</div>
      ${section.links
        .map(
          (link) => `
        <a href="${link.href}" class="drawer-link">
          <span class="left">${link.icon} ${link.label}</span>
          ${link.tag ? `<span class="tag">${link.tag}</span>` : ""}
        </a>`
        )
        .join("")}
    `
    )
    .join("");

  // Drawer open/close behaviour
  const drawer = document.getElementById("drawer");
  const overlay = document.getElementById("drawer-overlay");
  const openDrawer = () => { drawer.classList.add("open"); overlay.classList.add("open"); };
  const closeDrawer = () => { drawer.classList.remove("open"); overlay.classList.remove("open"); };

  document.getElementById("hamburger-btn").addEventListener("click", openDrawer);
  document.getElementById("drawer-close").addEventListener("click", closeDrawer);
  overlay.addEventListener("click", closeDrawer);

  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) logoutBtn.addEventListener("click", Auth.logout);
  const drawerLogout = document.getElementById("drawer-logout");
  if (drawerLogout) drawerLogout.addEventListener("click", Auth.logout);

  // Pressing Enter in the search box jumps to the marketplace with the query
  const searchInput = document.getElementById("nav-search-input");
  if (searchInput) {
    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && searchInput.value.trim()) {
        window.location.href = `marketplace.html?search=${encodeURIComponent(searchInput.value.trim())}`;
      }
    });
  }
}

function renderFooter() {
  const root = document.getElementById("footer-root");
  if (!root) return;
  root.innerHTML = `
    <footer class="footer">
      <div class="container grid-4">
        <div>
          <div class="brand" style="color:#fff"><span class="brand-logo">🌱</span> KISSAN CONNECT</div>
          <p style="color:#b9cdc0;font-size:13px;margin-top:12px;">
            AI-powered agricultural supply-chain infrastructure connecting farmers and FPOs
            directly with buyers &mdash; SIH 2026 prototype.
          </p>
        </div>
        <div>
          <h4>Platform</h4>
          <a href="marketplace.html">Digital Mandi</a>
          <a href="ai-insights.html">AI Demand Forecasting</a>
          <a href="logistics.html">Smart Logistics</a>
        </div>
        <div>
          <h4>Role Portals</h4>
          <a href="farmer-dashboard.html">Farmer &amp; FPO Console</a>
          <a href="buyer-dashboard.html">Buyer Procurement Desk</a>
          <a href="admin-dashboard.html">Admin Dashboard</a>
        </div>
        <div>
          <h4>SIH 2026</h4>
          <a href="#">Smart India Hackathon Prototype</a>
          <a href="#">All data shown is demo data</a>
        </div>
      </div>
      <div class="container bottom">© 2026 Kissan Connect &mdash; Built for SIH 2026. Demo prototype, not a live product.</div>
    </footer>
  `;
}
