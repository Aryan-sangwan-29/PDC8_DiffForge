(async function () {
  const root = document.getElementById("app");
  if (!root) return;
  const page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  document.querySelectorAll(".nav-links a[data-page]").forEach((a) => {
    if (a.dataset.page === page) a.classList.add("active");
  });

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const user = window.getAuthUser();

  if (!user && page !== "index.html") {
    root.innerHTML = `<div class="container">${window.buildAuthBox("gateAuth", "login")}</div>`;
    window.bindAuthBox("gateAuth", page);
    return;
  }

  const state = loadState();
  const key = state.activeEngine;
  const engine = window.Engines[key];
  const item = state.data[key];
  const result = engine.run(item.a, item.b);

  const allScores = {};
  let totalFindings = 0;
  Object.keys(window.Engines).forEach((k) => {
    const r = window.Engines[k].run(state.data[k].a, state.data[k].b);
    allScores[k] = r.score;
    totalFindings += r.findings.length;
  });

  const avgScore = Math.round(Object.values(allScores).reduce((a, b) => a + b, 0) / Object.keys(allScores).length);
  const verdict = avgScore >= 85 ? "GO" : avgScore >= 65 ? "HOLD" : "BLOCK";

  function renderPills() {
    return `<div class="pills">${
      Object.keys(window.Engines).map((k) =>
        `<button class="pill ${k === key ? "active" : ""}" data-eng="${k}" type="button">${esc(window.Engines[k].label)}</button>`
      ).join("")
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

  function drawCharts() {
    window.ForgeCharts.renderEngineBars("engineChart", allScores);
    window.ForgeCharts.renderTrendLine("trendChart", state.localHistory);
  }
  window.addEventListener("forgesuite:theme", drawCharts);
  window.addEventListener("resize", drawCharts);

  if (page === "index.html") {
    root.innerHTML = `
      <section class="hero">
        <div class="container">
          <div class="eyebrow">Multi-Engine Engineering Platform</div>
          <h1>Audit diffs, locks, configs, and latency before merge.</h1>
          <p>ForgeSuite unifies six specialized engines with visual telemetry, release-readiness scoring, and account-based workspace access.</p>
          <div class="cta-row">
            ${user
              ? `<a class="btn" href="studio.html">Open Studio</a><a class="btn ghost" href="profile.html">View Profile</a>`
              : `<a class="btn" href="#auth-signup">Create Account</a><a class="btn ghost" href="#auth-login">Login</a>`}
          </div>
        </div>
      </section>

      <div class="container">
        <div class="metrics-strip">
          <div class="metric"><strong>${avgScore}/100</strong><span>Portfolio Health</span></div>
          <div class="metric"><strong>${verdict}</strong><span>Release Signal</span></div>
          <div class="metric"><strong>${totalFindings}</strong><span>Total Findings</span></div>
          <div class="metric"><strong>${state.localHistory.length}</strong><span>Saved Snapshots</span></div>
        </div>

        <section class="section">
          <div class="section-head">
            <h2>Live Telemetry & Trend Graphs</h2>
            <p>Engine health comparison across all six modules and snapshot trajectory.</p>
          </div>
          <div class="charts-grid">
            <div class="chart-panel"><h3>Engine Health Scores</h3><canvas id="engineChart" class="chart"></canvas></div>
            <div class="chart-panel"><h3>Snapshot Score Trend</h3><canvas id="trendChart" class="chart"></canvas></div>
          </div>
        </section>

        <section class="section" id="features">
          <div class="section-head">
            <h2>Six Integrated Engines</h2>
            <p>Every module plugs into the same workspace, inspector, and history stream.</p>
          </div>
          <div class="feature-grid">
            <div class="feature-item"><div class="feature-tag">PatchTrace</div><h3>Diff & Risk Scanner</h3><p>Catches eval calls, debug logs, and risky edits before code review.</p></div>
            <div class="feature-item"><div class="feature-tag">DepCut</div><h3>Dependency Pruner</h3><p>Flags bloated packages replaceable by lean or native alternatives.</p></div>
            <div class="feature-item"><div class="feature-tag">LockTrace</div><h3>Deadlock Analyzer</h3><p>Detects circular lock waits and race timelines across threads.</p></div>
            <div class="feature-item"><div class="feature-tag">EnvShield</div><h3>Masked Config Guard</h3><p>Audits CORS rules and weak secrets while masking output values.</p></div>
            <div class="feature-item"><div class="feature-tag">SpanLens</div><h3>Latency Profiler</h3><p>Measures total waterfall ms and flags N+1 query loops.</p></div>
            <div class="feature-item"><div class="feature-tag">MergeRadar</div><h3>Semantic Overlap</h3><p>Spots conflicting branch changes even on clean git merges.</p></div>
          </div>
        </section>

        ${!user ? `
        <section class="section" id="auth-login">
          <div id="auth-signup"></div>
          ${window.buildAuthBox("homeAuth", location.hash === "#auth-signup" ? "signup" : "login")}
        </section>` : ""}
      </div>`;

    drawCharts();
    if (!user) window.bindAuthBox("homeAuth", "studio.html");
  } else if (page === "studio.html") {
    root.innerHTML = `
      <div class="container section">
        <div class="section-head">
          <div class="eyebrow">Workspace</div>
          <h2>Studio Editor <span class="badge ${verdict === "GO" ? "ok" : verdict === "HOLD" ? "med" : "high"}" style="vertical-align:middle;margin-left:8px">${verdict}</span></h2>
          <p>Edit Base (A) and Target (B), apply quick hardening, and save snapshots.</p>
        </div>
        ${renderPills()}
        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:20px;align-items:center">
          <input id="titleInp" value="${esc(item.title)}" style="max-width:320px" />
          <button class="btn ghost" id="autoFixBtn" type="button">Auto-Harden Target</button>
          <button class="btn" id="saveSnapBtn" type="button">Save Snapshot</button>
          <span id="saveMsg" style="color:var(--muted);font-size:0.9rem"></span>
        </div>
        <div class="split">
          <div><label>Input A (Base)</label><textarea id="boxA">${esc(item.a)}</textarea></div>
          <div><label>Input B (Target)</label><textarea id="boxB">${esc(item.b)}</textarea></div>
        </div>
        <div style="margin-top:24px">
          <label>Output · Score ${result.score}/100</label>
          <pre class="output">${esc(result.diffText)}</pre>
        </div>
      </div>`;
    bindPills();
    const boxA = document.getElementById("boxA"), boxB = document.getElementById("boxB"), titleInp = document.getElementById("titleInp");
    const sync = () => { item.title = titleInp.value; item.a = boxA.value; item.b = boxB.value; saveState(state); };
    boxA.addEventListener("input", sync); boxB.addEventListener("input", sync); titleInp.addEventListener("input", sync);

    document.getElementById("autoFixBtn").addEventListener("click", () => {
      boxB.value = boxB.value
        .replace(/=\*$/gm, "=https://app.vercel.app")
        .replace(/changeme|secret123/gi, "rotated_strong_key")
        .replace(/console\.log\([^\n]*\);?/g, "// removed debug log");
      sync();
      location.reload();
    });

    document.getElementById("saveSnapBtn").addEventListener("click", async () => {
      const msg = document.getElementById("saveMsg");
      const snap = { engine: key, title: item.title || engine.label, score: result.score, author: user.email, payload: { a: item.a, b: item.b, metrics: result.metrics }, created_at: new Date().toISOString() };
      state.localHistory.unshift(snap);
      saveState(state);
      try {
        const r = await fetch("/api/snapshots", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(snap) });
        msg.textContent = r.ok ? "Snapshot persisted." : "Saved in session history.";
      } catch { msg.textContent = "Saved in session history."; }
    });
  } else if (page === "compare.html") {
    root.innerHTML = `
      <div class="container section">
        <div class="section-head"><div class="eyebrow">Telemetry</div><h2>Compare Revisions</h2></div>
        ${renderPills()}
        <div class="charts-grid" style="margin-bottom:24px">
          <div class="chart-panel"><h3>All 6 Engines Score</h3><canvas id="engineChart" class="chart"></canvas></div>
          <div class="chart-panel"><h3>Saved Score Trend</h3><canvas id="trendChart" class="chart"></canvas></div>
        </div>
        <pre class="output">${esc(JSON.stringify(result.metrics, null, 2))}\n\n${esc(result.diffText)}</pre>
      </div>`;
    bindPills(); drawCharts();
  } else if (page === "inspector.html") {
    root.innerHTML = `
      <div class="container section">
        <div class="section-head"><div class="eyebrow">Audit Rules</div><h2>Inspector Report</h2><p>${result.findings.length} finding(s) in ${esc(engine.label)}.</p></div>
        ${renderPills()}
        ${result.findings.length
          ? result.findings.map((f) => `<div class="finding-row"><div><strong>Line ${f.line}</strong> — ${esc(f.msg)}</div><span class="badge ${esc(f.sev)}">${esc(f.sev)}</span></div>`).join("")
          : `<p style="color:var(--ok);font-weight:700;padding:16px 0">Clean pass — zero issues detected.</p>`}
      </div>`;
    bindPills();
  } else if (page === "profile.html") {
    root.innerHTML = `
      <div class="container section">
        <div class="section-head"><div class="eyebrow">Engineer Account</div><h2>Profile & Controls</h2></div>
        <div class="metrics-strip" style="padding-top:0">
          <div class="metric"><strong>${esc(user.name || "Engineer")}</strong><span>Active Member</span></div>
          <div class="metric"><strong>${esc(user.email)}</strong><span>Session Email</span></div>
          <div class="metric"><strong>${state.localHistory.length}</strong><span>Saved Snapshots</span></div>
          <div class="metric"><strong>${verdict}</strong><span>Readiness Status</span></div>
        </div>
        <div class="cta-row" style="margin-top:24px">
          <button class="btn" id="exportJsonBtn" type="button">Export Workspace JSON</button>
          <button class="btn ghost" id="resetSamplesBtn" type="button">Restore Engine Samples</button>
          <button class="btn ghost" type="button" onclick="logoutUser()">Logout</button>
        </div>
        <div class="charts-grid" style="margin-top:28px">
          <div class="chart-panel"><h3>Score Distribution</h3><canvas id="engineChart" class="chart"></canvas></div>
          <div class="chart-panel"><h3>History Trend</h3><canvas id="trendChart" class="chart"></canvas></div>
        </div>
      </div>`;
    drawCharts();
    document.getElementById("exportJsonBtn").onclick = () => {
      const blob = new Blob([JSON.stringify({ user, state }, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "forgesuite-workspace.json";
      a.click();
    };
    document.getElementById("resetSamplesBtn").onclick = () => {
      localStorage.removeItem("forgesuite_state_v1");
      location.reload();
    };
  } else {
    let rows = state.localHistory;
    try {
      const r = await fetch("/api/snapshots?engine=all");
      if (r.ok) { const j = await r.json(); if (Array.isArray(j.rows) && j.rows.length) rows = j.rows; }
    } catch {}
    root.innerHTML = `
      <div class="container section">
        <div class="section-head"><div class="eyebrow">Audit Log</div><h2>Snapshot History</h2></div>
        <div class="chart-panel" style="margin-bottom:24px"><h3>Score Trend</h3><canvas id="trendChart" class="chart"></canvas></div>
        ${rows.length
          ? rows.map((r) => `<div class="finding-row"><div><strong>${esc(r.title)}</strong> <span style="color:var(--muted)">· ${esc(r.engine)}</span></div><span class="badge med">Score ${r.score}</span></div>`).join("")
          : `<p style="color:var(--muted)">No snapshots saved yet.</p>`}
      </div>`;
    window.ForgeCharts.renderTrendLine("trendChart", rows);
  }
})();
