window.Engines = window.Engines || {};
window.Engines.deps = {
  label: "DepCut (Deps)",
  sampleA: "lodash:4.17.21\nmoment:2.29.4\naxios:1.6.0\nuuid:9.0.0",
  sampleB: "lodash-es/pick:4.17.21\nfetch-native:1.0.0\ncrypto.randomUUID:builtin",
  run(a, b) {
    const listA = String(a || "").split("\n").map((s) => s.trim()).filter(Boolean);
    const listB = String(b || "").split("\n").map((s) => s.trim()).filter(Boolean);
    const heavy = listA.filter((x) => /moment|lodash/i.test(x));
    const findings = heavy.map((pkg, i) => ({ line: i + 1, sev: "med", msg: `Heavy package replaceable: ${pkg}` }));
    const score = Math.max(0, 100 - findings.length * 15);
    return {
      score,
      metrics: { beforeCount: listA.length, afterCount: listB.length, savedPkgs: Math.max(0, listA.length - listB.length) },
      findings,
      diffText: `Before (${listA.length}) -> After (${listB.length})\n` + listB.map((x) => "+ " + x).join("\n")
    };
  }
};
