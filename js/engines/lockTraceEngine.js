window.Engines = window.Engines || {};
window.Engines.locks = {
  label: "LockTrace (Locks)",
  sampleA: "T1: lock(wallet)\nT2: lock(ledger)\nT1: wait(ledger)\nT2: wait(wallet)",
  sampleB: "T1: lock(wallet)\nT1: lock(ledger)\nT1: unlock(ledger)\nT1: unlock(wallet)",
  run(a, b) {
    const steps = String(b || "").split("\n").map((s) => s.trim()).filter(Boolean);
    const hasCycle = /wait\(ledger\)/.test(a) && /wait\(wallet\)/.test(a);
    const findings = hasCycle ? [{ line: 3, sev: "high", msg: "Base timeline had circular lock wait (deadlock)." }] : [];
    const score = hasCycle ? 78 : 100;
    return {
      score,
      metrics: { steps: steps.length, deadlockInBase: hasCycle ? 1 : 0, findings: findings.length },
      findings,
      diffText: steps.map((s, i) => `${i + 1}. ${s}`).join("\n")
    };
  }
};
