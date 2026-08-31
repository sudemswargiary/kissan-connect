// js/auth.js
// Logic for login.html - fetches the demo user list from the
// backend and lets the visitor "log in" as one of them.

const ROLE_ICONS = { farmer: "🧑‍🌾", buyer: "🏬", admin: "🛡️" };
const ROLE_HOME = { farmer: "farmer-dashboard.html", buyer: "buyer-dashboard.html", admin: "admin-dashboard.html" };

async function loadDemoUsers() {
  const listEl = document.getElementById("role-list");
  try {
    const { data } = await api.get("/auth/demo-users");
    listEl.innerHTML = data
      .map(
        (u) => `
        <div class="role-option" onclick="loginAs(${u.id})">
          <div class="avatar">${ROLE_ICONS[u.role] || "👤"}</div>
          <div>
            <div class="r-name">${u.name}</div>
            <div class="r-sub">${u.subtitle} · ${u.location}</div>
          </div>
        </div>`
      )
      .join("");
  } catch (err) {
    listEl.innerHTML = `<p style="color:var(--danger)">Could not reach the backend. Is the server running? (${err.message})</p>`;
  }
}

async function loginAs(userId) {
  try {
    const { data: user } = await api.post("/auth/login", { userId });
    Auth.setUser(user);
    showToast(`Logged in as ${user.name}`);
    setTimeout(() => {
      window.location.href = ROLE_HOME[user.role] || "index.html";
    }, 400);
  } catch (err) {
    showToast(err.message, "error");
  }
}

loadDemoUsers();
