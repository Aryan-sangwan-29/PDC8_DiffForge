(function () {
  const THEME_KEY = "forgesuite_theme";
  const USER_KEY = "forgesuite_user";

  if (localStorage.getItem(THEME_KEY) === "light") document.body.classList.add("light");

  window.toggleTheme = function () {
    document.body.classList.toggle("light");
    const isLight = document.body.classList.contains("light");
    localStorage.setItem(THEME_KEY, isLight ? "light" : "dark");
    const btn = document.getElementById("themeBtn");
    if (btn) btn.textContent = isLight ? "Dark" : "Light";
  };

  window.getAuthUser = function () {
    try { return JSON.parse(localStorage.getItem(USER_KEY) || "null"); }
    catch { return null; }
  };

  window.renderAuthNav = function () {
    const slot = document.getElementById("authSlot");
    if (!slot) return;
    const u = window.getAuthUser();
    if (u && u.name) {
      slot.innerHTML = `<span class="user-chip">${u.name}</span><button class="btn ghost" type="button" id="logoutBtn">Logout</button>`;
      document.getElementById("logoutBtn").onclick = () => {
        localStorage.removeItem(USER_KEY);
        window.renderAuthNav();
      };
    } else {
      slot.innerHTML = `<button class="btn" type="button" id="loginOpenBtn">Login</button>`;
      document.getElementById("loginOpenBtn").onclick = () => {
        document.getElementById("loginModal").classList.add("open");
      };
    }
  };

  window.addEventListener("DOMContentLoaded", () => {
    const btn = document.getElementById("themeBtn");
    if (btn) btn.textContent = document.body.classList.contains("light") ? "Dark" : "Light";
    window.renderAuthNav();

    const modal = document.getElementById("loginModal");
    const closeBtn = document.getElementById("closeLogin");
    const form = document.getElementById("loginForm");
    if (closeBtn && modal) closeBtn.onclick = () => modal.classList.remove("open");
    if (form && modal) {
      form.onsubmit = (e) => {
        e.preventDefault();
        const name = document.getElementById("loginName").value.trim() || "Developer";
        const email = document.getElementById("loginEmail").value.trim();
        localStorage.setItem(USER_KEY, JSON.stringify({ name, email }));
        modal.classList.remove("open");
        window.renderAuthNav();
      };
    }
  });
})();
