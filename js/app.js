(async function () {
  const root = document.getElementById("app");
  if (!root) return;
  const page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  document.querySelectorAll(".nav-links a[data-page]").forEach((a) => {
    if (a.dataset.page === page) a.classList.add("active");
  });

  const state = loadState();
  const key = state.activeEngine;
  const engine = window.Engines[key];
  const item = state.data[key];
  const result = engine.run(item.a, item.b);

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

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

  if (page === "index.html") {
    root.innerHTML = `
      <section class="hero">
        <div class="container">
          <div class="eyebrow">Engineering Audit Workbench</div>
          <h1>Ship cleaner code before every merge.</h1>
          <p>ForgeSuite brings code diffing, dependency hygiene, lock-safety checks, masked config validation, latency analysis, and merge-overlap detection into one fast workspace.</p>
          <div class="cta-row">
            <a class="btn" href="studio.html">Launch Studio</a>
            <a class="btn ghost" href="inspector.html">Run Inspector</a>
          </div>
        </div>
      </section>

      <div class="container">
        <div class="metrics-strip">
          <div class="metric"><strong>6</strong><span>Integrated audit engines</span></div>
          <div class="metric"><strong>${result.score}/100</strong><span>Current health score</span></div>
          <div class="metric"><strong>${result.findings.length}</strong><span>Active findings</span></div>
          <div class="metric"><strong>${state.localHistory.length}</strong><span>Saved snapshots</span></div>
        </div>

        <section class="section">
          <div class="section-head">
            <h2>Built for everyday engineering workflows</h2>
            <p>Switch engines seamlessly inside the same workspace without jumping across browser tabs or scripts.</p>
          </div>
          <div class="feature-grid">
            <div class="feature-item">
              <div class="feature-tag">PatchTrace</div>
              <h3>Diff & Risk Detection</h3>
              <p>Spot unsafe patterns, dynamic eval calls, and leftover debug logs while comparing revisions side by side.</p>
            </div>
            <div class="feature-item">
              <div class="feature-tag">DepCut</div>
              <h3>Dependency Pruning</h3>
              <p>Highlight heavy packages that can be replaced with built-in APIs or lighter tree-shakeable alternatives.</p>
            </div>
            <div class="feature-item">
              <div class="feature-tag">LockTrace</div>
              <h3>Concurrency Safety</h3>
              <p>Inspect lock acquisition sequences and catch circular wait deadlocks before they reach production.</p>
            </div>
            <div class="feature-item">
              <div class="feature-tag">EnvShield</div>
              <h3>Config & Secret Guard</h3>
              <p>Detect wildcard CORS rules and weak default secrets while keeping sensitive values automatically masked.</p>
            </div>
            <div class="feature-item">
              <div class="feature-tag">SpanLens</div>
              <h3>Latency Waterfall</h3>
              <p>Sum request durations, compare before vs after timings, and surface slow N+1 loop bottlenecks.</p>
            </div>
            <div class="feature-item">
              <div class="feature-tag">MergeRadar</div>
              <h3>Branch Overlap Radar</h3>
              <p>Identify semantic overlaps between parallel branches even when line-based merges look clean.</p>
            </div>
          </div>
        </section>
      </div>`;
  } else if (page === "studio.html") {
    root.innerHTML = `
      <div class="container section">
        <div class="section-head">
          <div class="eyebrow">Workspace</div>
          <h2>Studio Editor</h2>
          <p>Edit Base (A) and Target (B) inputs for the active engine. Output updates as you type.</p>
        </div>
        ${renderPills()}
        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:20px;align-items:center">
          <input id="titleInp" value="${esc(item.title)}" style="max-width:320px" placeholder="Snapshot title" />
          <button class="btn" id="saveSnapBtn" type="button">Save Snapshot</button>
          <span id="saveMsg" style="color:var(--muted);font-size:0.9rem"></span>
        </div>
        <div class="split">
          <div><label>Input A (Base)</label><textarea id="boxA">${esc(item.a)}</textarea></div>
          <div><label>Input B (Target)</label><textarea id="boxB">${esc(item.b)}</textarea></div>
        </div>
        <div style="margin-top:26px">
          <label>Live Output · Score ${result.score}/100</label>
          <pre class="output">${esc(result.diffText)}</pre>
        </div>
      </div>`;
    bindPills();
    const boxA = document.getElementById("boxA"), boxB = document.getElementById("boxB"), titleInp = document.getElementById("titleInp");
    const sync = () => { item.title = titleInp.value; item.a = boxA.value; item.b = boxB.value; saveState(state); };
    boxA.addEventListener("input", sync); boxB.addEventListener("input", sync); titleInp.addEventListener("input", sync);

    document.getElementById("saveSnapBtn").addEventListener("click", async () => {
      const msg = document.getElementById("saveMsg");
      const snap = { engine: key, title: item.title || engine.label, score: result.score, payload: { a: item.a, b: item.b, metrics: result.metrics }, created_at: new Date().toISOString() };
      state.localHistory.unshift(snap);
      saveState(state);
      try {
        const r = await fetch("/api/snapshots", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(snap) });
        msg.textContent = r.ok ? "Snapshot saved." : "Saved in browser history.";
      } catch { msg.textContent = "Saved in browser history."; }
    });
  } else if (page === "compare.html") {
    root.innerHTML = `
      <div class="container section">
        <div class="section-head">
          <div class="eyebrow">Delta View</div>
          <h2>Compare Revisions</h2>
          <p>Review parsed metrics and computed differences for ${esc(engine.label)}.</p>
        </div>
        ${renderPills()}
        <div class="metrics-strip" style="padding-top:0">
          <div class="metric"><strong>${result.score}/100</strong><span>Health Score</span></div>
          ${Object.entries(result.metrics).map(([k, v]) => `<div class="metric"><strong>${esc(v)}</strong><span>${esc(k)}</span></div>`).join("")}
        </div>
        <div style="margin-top:26px">
          <label>Computed Output</label>
          <pre class="output">${esc(result.diffText)}</pre>
        </div>
      </div>`;
    bindPills();
  } else if (page === "inspector.html") {
    root.innerHTML = `
      <div class="container section">
        <div class="section-head">
          <div class="eyebrow">Rule Engine</div>
          <h2>Inspector Report</h2>
          <p>${result.findings.length} finding(s) flagged for ${esc(engine.label)}.</p>
        </div>
        ${renderPills()}
        ${result.findings.length
          ? result.findings.map((f) => `<div class="finding-row"><div><strong>Line ${f.line}</strong> — ${esc(f.msg)}</div><span class="badge ${esc(f.sev)}">${esc(f.sev)}</span></div>`).join("")
          : `<p style="color:var(--ok);font-weight:700;padding:18px 0">Clean pass — no issues detected.</p>`}
      </div>`;
    bindPills();
  } else {
    let rows = state.localHistory;
    try {
      const r = await fetch("/api/snapshots?engine=all");
      if (r.ok) { const j = await r.json(); if (Array.isArray(j.rows) && j.rows.length) rows = j.rows; }
    } catch {}
    root.innerHTML = `
      <div class="container section">
        <div class="section-head">
          <div class="eyebrow">Audit Log</div>
          <h2>Snapshot History</h2>
          <p>Browse previous runs saved from the Studio workspace.</p>
        </div>
        ${rows.length
          ? rows.map((r) => `<div class="finding-row"><div><strong>${esc(r.title)}</strong> <span style="color:var(--muted)">· ${esc(r.engine)}</span></div><span class="badge med">Score ${r.score}</span></div>`).join("")
          : `<p style="color:var(--muted)">No snapshots saved yet. Open Studio to save your first run.</p>`}
      </div>`;
  }
})();
