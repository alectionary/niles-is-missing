// 4×6 pixel font, 5px advance. Uppercase Game Boy dialogue.

const G = {
  " ": [0, 0, 0, 0, 0, 0],
  A: [6, 9, 9, 15, 9, 9],
  B: [14, 9, 14, 9, 9, 14],
  C: [6, 9, 8, 8, 9, 6],
  D: [14, 9, 9, 9, 9, 14],
  E: [15, 8, 14, 8, 8, 15],
  F: [15, 8, 14, 8, 8, 8],
  G: [6, 9, 8, 11, 9, 6],
  H: [9, 9, 15, 9, 9, 9],
  I: [15, 6, 6, 6, 6, 15],
  J: [3, 1, 1, 1, 9, 6],
  K: [9, 10, 12, 10, 9, 9],
  L: [8, 8, 8, 8, 8, 15],
  M: [9, 15, 15, 9, 9, 9],
  N: [9, 13, 11, 9, 9, 9],
  O: [6, 9, 9, 9, 9, 6],
  P: [14, 9, 9, 14, 8, 8],
  Q: [6, 9, 9, 11, 6, 1],
  R: [14, 9, 14, 10, 9, 9],
  S: [7, 8, 6, 1, 1, 14],
  T: [15, 6, 6, 6, 6, 6],
  U: [9, 9, 9, 9, 9, 6],
  V: [9, 9, 9, 9, 6, 6],
  W: [9, 9, 9, 15, 15, 9],
  X: [9, 9, 6, 6, 9, 9],
  Y: [9, 9, 6, 6, 6, 6],
  Z: [15, 1, 2, 4, 8, 15],
  0: [6, 9, 9, 9, 9, 6],
  1: [6, 14, 6, 6, 6, 15],
  2: [14, 1, 6, 8, 8, 15],
  3: [14, 1, 6, 1, 1, 14],
  4: [9, 9, 15, 1, 1, 1],
  5: [15, 8, 14, 1, 1, 14],
  6: [6, 8, 14, 9, 9, 6],
  7: [15, 1, 2, 4, 4, 4],
  8: [6, 9, 6, 9, 9, 6],
  9: [6, 9, 9, 7, 1, 6],
  ".": [0, 0, 0, 0, 6, 6],
  ",": [0, 0, 0, 6, 6, 4],
  "!": [6, 6, 6, 0, 6, 6],
  "?": [6, 9, 1, 2, 0, 2],
  "'": [6, 6, 4, 0, 0, 0],
  '"': [10, 10, 0, 0, 0, 0],
  "-": [0, 0, 15, 0, 0, 0],
  ":": [0, 6, 0, 0, 6, 0],
  "+": [0, 6, 15, 6, 0, 0],
  "/": [1, 2, 2, 4, 4, 8],
  "(": [2, 4, 4, 4, 4, 2],
  ")": [4, 2, 2, 2, 2, 4],
  ">": [4, 6, 15, 6, 4, 0],
  "<": [2, 6, 15, 6, 2, 0],
  "*": [0, 10, 4, 10, 0, 0],
};

export function textWidth(str, scale = 1) {
  return String(str).length * 5 * scale;
}

export function text(screen, str, x, y, color, scale = 1) {
  let cx = x | 0;
  const s = String(str).toUpperCase();
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === "\n") continue;
    const g = G[ch] || G[" "];
    for (let r = 0; r < 6; r++) {
      const bits = g[r];
      for (let c = 0; c < 4; c++) {
        if (bits & (8 >> c)) {
          if (scale === 1) screen.pset(cx + c, y + r, color);
          else screen.rect(cx + c * scale, y + r * scale, scale, scale, color);
        }
      }
    }
    cx += 5 * scale;
  }
  return cx;
}

export function textCenter(screen, str, y, color, scale = 1) {
  const w = textWidth(str, scale);
  text(screen, str, ((160 - w) / 2) | 0, y, color, scale);
}

export function wrap(str, cols) {
  const words = String(str).split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = "";
  for (const w of words) {
    if (!cur) {
      cur = w;
      continue;
    }
    if (cur.length + 1 + w.length <= cols) cur += " " + w;
    else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines.length ? lines : [""];
}

export function drawHud(screen, game) {
  screen.rect(0, 0, 160, 16, 0);
  screen.rect(0, 15, 160, 1, 3);
  const c = 3;
  text(screen, "FRASIER", 1, 1, c);
  text(screen, "WINE BOTTLES", 40, 1, c);
  text(screen, "WORLD", 108, 1, c);
  text(screen, "TIME", 136, 1, c);
  const score = String(Math.min(999999, game.score | 0)).padStart(6, "0");
  const bottles = String(Math.min(999, game.bottles | 0)).padStart(3, "0");
  const world = game.level + "-" + game.part;
  const secs = Math.min(999, Math.floor(game.levelFrames / 60));
  const time = String(secs).padStart(3, "0");
  text(screen, score, 1, 9, c);
  text(screen, bottles, 52, 9, c);
  text(screen, world, 112, 9, c);
  text(screen, time, 140, 9, c);
  if (game.audio && game.audio.muted) {
    text(screen, "M", 152, 9, 2);
  }
}
