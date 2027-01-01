window.Engines = window.Engines || {};
window.Engines.patch = {
  label: "PatchTrace (Diff)",
  sampleA: "function verify(token) {\n  console.log(token);\n  if (!token) return true;\n  return eval(token);\n}",
  sampleB: "function verify(token, checkHmac) {\n  if (!token || typeof token !== 'string') return false;\n  return checkHmac(token);\n}",
  run(a, b) {
    const la = String(a || "").split("\n"), lb = String(b || "").split("\n");
    const setA = new Set(la), setB = new Set(lb);
    const added = lb.filter((x) => !setA.has(x)).length;
    const removed = la.filter((x) => !setB.has(x)).length;
    const findings = [];
    lb.forEach((line, i) => {
      if (/\beval\s*\(/.test(line)) findings.push({ line: i + 1, sev: "high", msg: "Dynamic eval() detected." });
      if (/console\.(log|warn)\(/.test(line)) findings.push({ line: i + 1, sev: "med", msg: "Debug log present." });
    });
    const score = Math.max(0, 100 - findings.reduce((s, f) => s + (f.sev === "high" ? 25 : 10), 0));
    return {
      score,
      metrics: { added, removed, findings: findings.length },
      findings,
      diffText: [...la.map((x) => "- " + x), ...lb.map((x) => "+ " + x)].join("\n")
    };
  }
};
