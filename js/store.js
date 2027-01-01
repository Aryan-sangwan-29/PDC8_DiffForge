const STATE_KEY = "forgesuite_state_v1";
const ENGINES = ["patch", "deps", "locks", "env", "spans", "merge"];

function defaultState() {
  const data = {};
  ENGINES.forEach((k) => {
    const eng = window.Engines[k];
    data[k] = { title: eng.label, a: eng.sampleA, b: eng.sampleB };
  });
  return { activeEngine: "patch", data, localHistory: [] };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) {
      const s = defaultState();
      localStorage.setItem(STATE_KEY, JSON.stringify(s));
      return s;
    }
    const p = JSON.parse(raw);
    const def = defaultState();
    return {
      activeEngine: ENGINES.includes(p.activeEngine) ? p.activeEngine : "patch",
      data: { ...def.data, ...(p.data || {}) },
      localHistory: Array.isArray(p.localHistory) ? p.localHistory : []
    };
  } catch {
    return defaultState();
  }
}

function saveState(s) {
  localStorage.setItem(STATE_KEY, JSON.stringify(s));
}
