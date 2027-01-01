window.ForgeCharts = {
  renderEngineBars(canvasId, scoresMap) {
    const c = document.getElementById(canvasId);
    if (!c) return;
    const ctx = c.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const rect = c.getBoundingClientRect();
    c.width = rect.width * dpr;
    c.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const isLight = document.body.classList.contains("light");
    const textCol = isLight ? "#18345c" : "#f5f1e8";
    const mutedCol = isLight ? "#4a5d79" : "#b3c0d4";
    const barCol = isLight ? "#c98a1c" : "#e5a93c";
    const trackCol = isLight ? "rgba(24,52,92,0.12)" : "rgba(245,241,232,0.12)";

    const entries = Object.entries(scoresMap);
    const pad = { top: 16, right: 12, bottom: 34, left: 12 };
    const w = rect.width - pad.left - pad.right;
    const h = rect.height - pad.top - pad.bottom;
    const step = w / entries.length;

    ctx.clearRect(0, 0, rect.width, rect.height);
    entries.forEach(([label, val], i) => {
      const x = pad.left + i * step + step * 0.18;
      const bw = step * 0.64;
      const bh = (Math.max(0, Math.min(100, val)) / 100) * h;
      const y = pad.top + (h - bh);

      ctx.fillStyle = trackCol;
      ctx.fillRect(x, pad.top, bw, h);

      ctx.fillStyle = val < 60 ? "#ef4444" : barCol;
      ctx.fillRect(x, y, bw, bh);

      ctx.fillStyle = textCol;
      ctx.font = "700 11px ui-sans-serif, system-ui";
      ctx.textAlign = "center";
      ctx.fillText(String(val), x + bw / 2, Math.max(pad.top + 12, y - 4));

      ctx.fillStyle = mutedCol;
      ctx.font = "600 10px ui-sans-serif, system-ui";
      ctx.fillText(label.toUpperCase(), x + bw / 2, rect.height - 10);
    });
  },

  renderTrendLine(canvasId, historyRows) {
    const c = document.getElementById(canvasId);
    if (!c) return;
    const ctx = c.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const rect = c.getBoundingClientRect();
    c.width = rect.width * dpr;
    c.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const isLight = document.body.classList.contains("light");
    const strokeCol = isLight ? "#18345c" : "#e5a93c";
    const mutedCol = isLight ? "#4a5d79" : "#b3c0d4";

    const pts = (historyRows || []).slice(0, 10).reverse().map((r) => Number(r.score || 0));
    ctx.clearRect(0, 0, rect.width, rect.height);
    if (pts.length < 2) {
      ctx.fillStyle = mutedCol;
      ctx.font = "600 13px ui-sans-serif, system-ui";
      ctx.textAlign = "center";
      ctx.fillText("Save 2+ snapshots in Studio to plot trend", rect.width / 2, rect.height / 2);
      return;
    }

    const pad = 26;
    const w = rect.width - pad * 2;
    const h = rect.height - pad * 2;

    ctx.beginPath();
    pts.forEach((v, i) => {
      const x = pad + (i / (pts.length - 1)) * w;
      const y = pad + h - (Math.max(0, Math.min(100, v)) / 100) * h;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    pts.forEach((v, i) => {
      const x = pad + (i / (pts.length - 1)) * w;
      const y = pad + h - (Math.max(0, Math.min(100, v)) / 100) * h;
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fillStyle = "#e5a93c";
      ctx.fill();
    });
  }
};
