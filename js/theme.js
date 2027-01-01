(function () {
  const THEME_KEY = "forgesuite_theme";
  const USER_KEY = "forgesuite_user";
  const ACCOUNTS_KEY = "forgesuite_accounts";

  if (localStorage.getItem(THEME_KEY) === "light") document.body.classList.add("light");

  window.toggleTheme = function () {
    document.body.classList.toggle("light");
    const isLight = document.body.classList.contains("light");
    localStorage.setItem(THEME_KEY, isLight ? "light" : "dark");
    const btn = document.getElementById("themeBtn");
    if (btn) btn.textContent = isLight ? "Dark" : "Light";
    window.dispatchEvent(new Event("forgesuite:theme"));
  };

  window.getAccounts = function () {
    try { return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || "[]"); }
    catch { return []; }
  };

  window.createAccount = function ({ name, email, password }) {
    const cleanEmail = String(email || "").trim().toLowerCase();
    const accounts = window.getAccounts();
    if (accounts.some((a) => a.email === cleanEmail)) {
      return { ok: false, error: "Account already exists with this email. Please login." };
    }
    const acc = {
      name: String(name || "Engineer").trim() || "Engineer",
      email: cleanEmail,
      password: String(password || ""),
      role: "Systems Engineer",
      joinedAt: new Date().toISOString().slice(0, 10)
    };
    accounts.push(acc);
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
    localStorage.setItem(USER_KEY, JSON.stringify({ name: acc.name, email: acc.email, role: acc.role, joinedAt: acc.joinedAt }));
    window.renderAuthNav();
    return { ok: true, user: acc };
  };

  window.loginAccount = function ({ email, password }) {
    const cleanEmail = String(email || "").trim().toLowerCase();
    const accounts = window.getAccounts();
    const found = accounts.find((a) => a.email === cleanEmail);
    if (!found) {
      return { ok: false, error: "No account found. Click Create Account first." };
    }
    if (found.password !== String(password || "")) {
      return { ok: false, error: "Incorrect password." };
    }
    localStorage.setItem(USER_KEY, JSON.stringify({ name: found.name, email: found.email, role: found.role, joinedAt: found.joinedAt }));
    window.renderAuthNav();
    return { ok: true, user: found };
  };

  window.getAuthUser = function () {
    try {
      const u = JSON.parse(localStorage.getItem(USER_KEY) || "null");
      return u && u.email ? u : null;
    } catch { return null; }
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
      slot.innerHTML = `<a class="btn ghost" href="index.html#auth-login">Login</a><a class="btn" href="index.html#auth-signup">Create Account</a>`;
    }
  };

  window.buildAuthBox = function (idPrefix, initialMode) {
    const mode = initialMode === "signup" ? "signup" : "login";
    return `
      <div class="auth-gate" id="${idPrefix}">
        <div class="eyebrow">Workspace Access</div>
        <div class="auth-tabs">
          <button type="button" class="auth-tab ${mode === "login" ? "active" : ""}" data-mode="login">Login</button>
          <button type="button" class="auth-tab ${mode === "signup" ? "active" : ""}" data-mode="signup">Create Account</button>
        </div>
        <h2 id="${idPrefix}Title">${mode === "login" ? "Login to ForgeSuite" : "Create Account"}</h2>
        <p id="${idPrefix}Sub">${mode === "login" ? "Enter your registered email and password." : "Register a new engineer workspace account."}</p>
        <div class="auth-msg" id="${idPrefix}Msg"></div>
        <form id="${idPrefix}Form">
          <div id="${idPrefix}NameWrap" style="display:${mode === "signup" ? "block" : "none"};margin-bottom:12px">
            <label>Full Name</label>
            <input id="${idPrefix}Name" type="text" placeholder="Aryan" />
          </div>
          <label>Email</label>
          <input id="${idPrefix}Email" type="email" placeholder="aryan@forgesuite.dev" required style="margin-bottom:12px" />
          <label>Password</label>
          <input id="${idPrefix}Password" type="password" placeholder="••••••••" required style="margin-bottom:18px" />
          <button class="btn" id="${idPrefix}Submit" type="submit" style="width:100%;justify-content:center">${mode === "login" ? "Login" : "Create Account"}</button>
        </form>
      </div>`;
  };

  window.bindAuthBox = function (idPrefix, onSuccessRedirect) {
    const box = document.getElementById(idPrefix);
    if (!box) return;
    let currentMode = location.hash === "#auth-signup" ? "signup" : "login";
    const tabs = box.querySelectorAll(".auth-tab");
    const nameWrap = document.getElementById(`${idPrefix}NameWrap`);
    const title = document.getElementById(`${idPrefix}Title`);
    const sub = document.getElementById(`${idPrefix}Sub`);
    const submit = document.getElementById(`${idPrefix}Submit`);
    const msg = document.getElementById(`${idPrefix}Msg`);

    function applyMode(m) {
      currentMode = m;
      tabs.forEach((t) => t.classList.toggle("active", t.dataset.mode === m));
      nameWrap.style.display = m === "signup" ? "block" : "none";
      title.textContent = m === "login" ? "Login to ForgeSuite" : "Create Account";
      sub.textContent = m === "login" ? "Enter your registered email and password." : "Register a new engineer workspace account.";
      submit.textContent = m === "login" ? "Login" : "Create Account";
      msg.textContent = "";
    }

    applyMode(currentMode);
    tabs.forEach((t) => t.addEventListener("click", () => applyMode(t.dataset.mode)));

    document.getElementById(`${idPrefix}Form`).addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document.getElementById(`${idPrefix}Email`).value;
      const password = document.getElementById(`${idPrefix}Password`).value;
      const name = document.getElementById(`${idPrefix}Name`).value;
      const res = currentMode === "signup"
        ? window.createAccount({ name, email, password })
        : window.loginAccount({ email, password });
      if (!res.ok) {
        msg.textContent = res.error;
        return;
      }
      location.href = onSuccessRedirect || "studio.html";
    });
  };

  window.addEventListener("DOMContentLoaded", () => {
    const btn = document.getElementById("themeBtn");
    if (btn) btn.textContent = document.body.classList.contains("light") ? "Dark" : "Light";
    window.renderAuthNav();
  });
})();
