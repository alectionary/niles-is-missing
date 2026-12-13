const KEY = "niles-missing";

export function blankSave() {
  return {
    unlocked: 1,
    bestRun: null,
    hiScore: 0,
    hiBottles: 0,
    levelMs: {},
    pal: "dmg",
  };
}

export function loadSave() {
  const blank = blankSave();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return blank;
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object") return blank;
    return {
      unlocked: clampInt(data.unlocked, 1, 9, 1),
      bestRun: typeof data.bestRun === "number" ? data.bestRun : null,
      hiScore: clampInt(data.hiScore, 0, 999999, 0),
      hiBottles: clampInt(data.hiBottles, 0, 999, 0),
      levelMs: data.levelMs && typeof data.levelMs === "object" ? data.levelMs : {},
      pal: data.pal === "frasurbane" || data.pal === "pocket" || data.pal === "dmg" ? data.pal : "dmg",
    };
  } catch {
    return blank;
  }
}

export function writeSave(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* private mode */
  }
}

function clampInt(n, lo, hi, fallback) {
  const v = n | 0;
  if (n == null || Number.isNaN(v)) return fallback;
  return Math.max(lo, Math.min(hi, v));
}

export function fmtMs(ms) {
  if (ms == null || Number.isNaN(ms)) return "--:--";
  const s = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(s / 60);
  return m + ":" + String(s % 60).padStart(2, "0");
}
