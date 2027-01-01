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
    window.dispatchEvent(new Event("forgesuite:theme"));
  };

  window.getAuthUser = function () {
    try {
      const u = JSON.parse(localStorage.getItem(USER_KEY) || "null");
      return u && u.email ? u : null;
    } catch { return null; }
  };

  window.setAuthUser = function (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    window.renderAuthNav();
  };

  window.logoutUser = function () {
    localStorage.removeItem(USER_KEY);
    window.renderAuthNav();
    location.href = "index.html";
  };

  window.renderAuthNav = function () {
    const slot = document.getElementById("authSlot");
    if (!slot) return;
    const u = window.getAuthUser();
    if (u) {
      slot.innerHTML = `<a class="user-chip" href="profile.html" style="text-decoration:none">${u.name || "Engineer"}</a><button class="btn ghost" type="button" onclick="logoutUser()">Logout</button>`;
    } else {
      slot.innerHTML = `<a class="btn" href="index.html#login">Login Required</a>`;
    }
  };

  window.addEventListener("DOMContentLoaded", () => {
    const btn = document.getElementById("themeBtn");
    if (btn) btn.textContent = document.body.classList.contains("light") ? "Dark" : "Light";
    window.renderAuthNav();
  });
})();
