window.Engines = window.Engines || {};
window.Engines.merge = {
  label: "MergeRadar (Merge)",
  sampleA: "src/auth.js: verifyToken\napi/users.js: getUser",
  sampleB: "src/auth.js: verifyToken\napi/billing.js: chargeCard",
  run(a, b) {
    const setA = new Set(String(a || "").split("\n").map((s) => s.trim()).filter(Boolean));
    const listB = String(b || "").split("\n").map((s) => s.trim()).filter(Boolean);
    const overlap = listB.filter((x) => setA.has(x));
    const findings = overlap.map((item, i) => ({ line: i + 1, sev: "med", msg: `Semantic overlap: ${item}` }));
    const score = Math.max(0, 100 - overlap.length * 25);
    return {
      score,
      metrics: { branchBFiles: listB.length, overlaps: overlap.length },
      findings,
      diffText: overlap.length ? "Overlaps:\n" + overlap.join("\n") : "No semantic overlaps detected."
    };
  }
};
