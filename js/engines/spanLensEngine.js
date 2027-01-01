window.Engines = window.Engines || {};
window.Engines.spans = {
  label: "SpanLens (Latency)",
  sampleA: "auth:45ms\nquery_user:120ms\nquery_orders_loop:640ms\nrender:30ms",
  sampleB: "auth:40ms\nquery_joined:95ms\ncache_hit:5ms\nrender:25ms",
  run(a, b) {
    const sumMs = (txt) => String(txt || "").split("\n").reduce((acc, line) => {
      const m = line.match(/(\d+)\s*ms/i);
      return acc + (m ? Number(m[1]) : 0);
    }, 0);
    const beforeMs = sumMs(a), afterMs = sumMs(b);
    const findings = /loop/i.test(b) ? [{ line: 1, sev: "med", msg: "N+1 loop span still present." }] : [];
    const score = Math.max(0, Math.min(100, 100 - Math.max(0, afterMs - 200) / 10));
    return {
      score: Math.round(score),
      metrics: { beforeMs, afterMs, savedMs: Math.max(0, beforeMs - afterMs) },
      findings,
      diffText: `Total Before: ${beforeMs}ms | Total After: ${afterMs}ms`
    };
  }
};
