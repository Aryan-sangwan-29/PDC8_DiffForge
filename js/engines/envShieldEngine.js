window.Engines = window.Engines || {};
window.Engines.env = {
  label: "EnvShield (Env)",
  sampleA: "DATABASE_URL=postgres://dev\nCORS_ORIGIN=*\nJWT_SECRET=changeme",
  sampleB: "DATABASE_URL=postgresql://neon-pooler/neondb\nCORS_ORIGIN=https://app.vercel.app\nJWT_SECRET=rotated_strong_key",
  run(a, b) {
    const lines = String(b || "").split("\n").map((s) => s.trim()).filter(Boolean);
    const findings = [];
    lines.forEach((l, i) => {
      if (/=\*$/.test(l)) findings.push({ line: i + 1, sev: "high", msg: "Wildcard CORS_ORIGIN in production." });
      if (/changeme|secret123/i.test(l)) findings.push({ line: i + 1, sev: "high", msg: "Weak default secret detected." });
    });
    const score = Math.max(0, 100 - findings.length * 30);
    return {
      score,
      metrics: { keys: lines.length, findings: findings.length },
      findings,
      diffText: lines.map((l) => l.replace(/=.+/, "=***MASKED***")).join("\n")
    };
  }
};
