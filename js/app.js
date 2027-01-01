(async function () {
  const root = document.getElementById("app");
  if (!root) return;
  const page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  document.querySelectorAll(".nav a[data-page]").forEach((a) => {
    if (a.dataset.page === page) a.classList.add("active");
  });

  const state = loadState();
  const key = state.activeEngine;
  const engine = window.Engines[key];
  const item = state.data[key];
  const result = engine.run(item.a, item.b);

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  async function fetchNeonHistory() {
    try {
      const r = await fetch("/api/snapshots?engine=all");
      if (!r.ok) return { ok: false, rows: state.localHistory };
      const j = await r.json();
      return { ok: true, rows: j.rows || [] };
    } catch {
      return { ok: false, rows: state.localHistory };
    }
  }

  function renderEnginePills() {
    return `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">${
      Object.keys(window.Engines).map((k) => `<button class="pill ${k === key ? "active" : ""}" data-eng="${k}" type="button">${esc(window.Engines[k].label)}</button>`).join("")
    }</div>`;
  }

  function bindPills() {
    root.querySelectorAll("[data-eng]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeEngine = btn.dataset.eng;
        saveState(state);
        location.reload();
      });
    });
  }

  if (page === "index.html") {
    let dbStatus = "Checking...";
    try {
      const h = await fetch("/api/health").then((r) => r.json());
      dbStatus = h.db || "unknown";
    } catch { dbStatus = "offline"; }

    root.innerHTML = `
      <div class="card">
        <h1>ForgeSuite — 6-Engine Engineering Workbench</h1>
        <p style="color:var(--muted)">Vercel Serverless + Neon Postgres (with local fallback). DB status: <strong>${esc(dbStatus)}</strong></p>
        ${renderEnginePills()}
        <div class="stats">
          <div class="stat"><span style="color:var(--muted)">Active Engine</span><strong>${esc(engine.label)}</strong></div>
          <div class="stat"><span style="color:var(--muted)">Health Score</span><strong>${result.score}/100</strong></div>
          <div class="stat"><span style="color:var(--muted)">Findings</span><strong>${result.findings.length}</strong></div>
        </div>
      </div>
      <div class="card">
        <button class="btn amber" id="initDbBtn" type="button">Init Neon Table (Once)</button>
        <a class="btn" href="studio.html">Open Studio</a>
        <a class="btn secondary" href="compare.html">Compare</a>
        <a class="btn secondary" href="inspector.html">Inspector</a>
        <a class="btn secondary" href="history.html">History</a>
        <span id="initMsg" style="margin-left:10px;color:var(--muted)"></span>
      </div>`;
    bindPills();
    document.getElementById("initDbBtn").addEventListener("click", async () => {
      const msg = document.getElementById("initMsg");
      msg.textContent = "Initializing...";
      try {
        const res = await fetch("/api/init", { method: "POST" }).then((r) => r.json());
        msg.textContent = res.ok ? res.message : (res.error || "Failed");
      } catch (e) { msg.textContent = e.message; }
    });
  } else if (page === "studio.html") {
    root.innerHTML = `
      <div class="card">
        ${renderEnginePills()}
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:10px">
          <input id="titleInp" value="${esc(item.title)}" style="max-width:300px" />
          <button class="btn" id="saveNeonBtn" type="button">Save to Neon</button>
          <span id="saveMsg" style="color:var(--muted);align-self:center"></span>
        </div>
        <div class="grid-2">
          <div><label><strong>Input A (Base)</strong></label><textarea id="boxA">${esc(item.a)}</textarea></div>
          <div><label><strong>Input B (Target)</strong></label><textarea id="boxB">${esc(item.b)}</textarea></div>
        </div>
      </div>
      <div class="card"><h3>Output (Score ${result.score}/100)</h3><div class="box">${esc(result.diffText)}</div></div>`;
    bindPills();
    const boxA = document.getElementById("boxA"), boxB = document.getElementById("boxB"), titleInp = document.getElementById("titleInp");
    const sync = () => { item.title = titleInp.value; item.a = boxA.value; item.b = boxB.value; saveState(state); };
    boxA.addEventListener("input", sync); boxB.addEventListener("input", sync); titleInp.addEventListener("input", sync);

    document.getElementById("saveNeonBtn").addEventListener("click", async () => {
      const msg = document.getElementById("saveMsg");
      const snap = { engine: key, title: item.title || engine.label, score: result.score, payload: { a: item.a, b: item.b, metrics: result.metrics }, created_at: new Date().toISOString() };
      state.localHistory.unshift(snap);
      saveState(state);
      try {
        const r = await fetch("/api/snapshots", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(snap) });
        msg.textContent = r.ok ? "Saved to Neon + localStorage." : "Saved locally (Neon env pending).";
      } catch { msg.textContent = "Saved locally."; }
    });
  } else if (page === "compare.html") {
    root.innerHTML = `<div class="card">${renderEnginePills()}<h2>Compare — Score ${result.score}/100</h2><div class="box">${esc(JSON.stringify(result.metrics, null, 2))}</div><div class="box" style="margin-top:10px">${esc(result.diffText)}</div></div>`;
    bindPills();
  } else if (page === "inspector.html") {
    root.innerHTML = `<div class="card">${renderEnginePills()}<h2>Inspector — ${result.findings.length} Findings</h2>${result.findings.length ? `<ul>${result.findings.map((f) => `<li>Line ${f.line} [${f.sev}]: ${esc(f.msg)}</li>`).join("")}</ul>` : "<p style='color:var(--ok)'>Clean pass.</p>"}</div>`;
    bindPills();
  } else {
    const hist = await fetchNeonHistory();
    root.innerHTML = `<div class="card"><h2>History (${hist.ok ? "Neon DB" : "Local Fallback"})</h2>${
      hist.rows.length ? hist.rows.map((r) => `<div class="card"><strong>${esc(r.title)}</strong> · ${esc(r.engine)} · Score ${r.score}</div>`).join("") : "<p style='color:var(--muted)'>No snapshots yet.</p>"
    }</div>`;
  }
})();
