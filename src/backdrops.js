import { text } from "./font.js";

function skyline(s, x, y, w, h) {
  s.rect(x, y, w, h, 0);
  const base = y + h - 1;
  const blocks = [
    [1, 10, 5],
    [6, 4, 4],
    [11, 7, 6],
    [18, 2, 3],
    [22, 8, 5],
    [28, 5, 4],
  ];
  for (const [bx, top, bw] of blocks) {
    if (bx > w - 2) continue;
    const bh = h - top;
    s.rect(x + bx, base - bh, Math.min(bw, w - bx), bh, 2);
    s.rect(x + bx, base - bh, Math.min(bw, w - bx), 1, 3);
  }
  const nx = x + Math.min(14, w - 6);
  s.rect(nx, y + 2, 1, h - 4, 3);
  s.rect(nx - 2, y + 1, 5, 1, 3);
  s.rect(nx - 1, y + 4, 3, 1, 3);
}

function floor(s, y) {
  s.rect(0, y, 160, 144 - y, 0);
  for (let x = 0; x < 160; x += 12) s.rect(x, y, 1, 144 - y, 2);
}

function wall(s, y0, y1) {
  s.rect(0, y0, 160, y1 - y0, 0);
  for (let y = y0 + 4; y < y1; y += 7) {
    for (let x = (y & 2) ? 4 : 1; x < 160; x += 8) s.pset(x, y, 2);
  }
}

function door(s, x, y) {
  s.rect(x, y, 16, 40, 3);
  s.rect(x + 2, y + 2, 12, 36, 2);
  s.rect(x + 4, y + 6, 8, 10, 1);
  s.pset(x + 11, y + 22, 0);
}

function piano(s, x, y) {
  s.rect(x, y + 10, 40, 16, 3);
  s.rect(x + 2, y + 12, 36, 6, 2);
  s.rect(x + 4, y + 2, 28, 10, 3);
  s.rect(x + 6, y + 3, 22, 6, 2);
  for (let i = 0; i < 8; i++) s.rect(x + 6 + i * 4, y + 18, 3, 5, 0);
  for (let i = 0; i < 6; i++) s.rect(x + 8 + i * 4, y + 18, 2, 3, 3);
  s.rect(x + 12, y + 26, 16, 3, 3);
  s.rect(x + 14, y + 29, 2, 4, 3);
  s.rect(x + 24, y + 29, 2, 4, 3);
}

function chair(s, x, y) {
  s.rect(x, y, 18, 8, 3);
  s.rect(x + 2, y + 2, 14, 4, 2);
  s.rect(x, y + 8, 18, 6, 2);
  s.rect(x + 1, y + 14, 3, 6, 3);
  s.rect(x + 14, y + 14, 3, 6, 3);
  s.rect(x - 2, y - 10, 4, 12, 3);
}

function racks(s, x, y, cols, rows) {
  s.rect(x, y, cols * 6 + 4, rows * 7 + 4, 3);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const bx = x + 2 + c * 6;
      const by = y + 2 + r * 7;
      s.rect(bx, by, 4, 6, 2);
      s.rect(bx + 1, by, 2, 2, 0);
    }
  }
}

export function drawExploreBg(s, bg) {
  if (bg === "apartment") {
    wall(s, 16, 86);
    s.rect(0, 84, 160, 4, 3);
    floor(s, 88);
    s.rect(46, 110, 64, 16, 1);
    s.rect(14, 22, 50, 40, 3);
    s.rect(16, 24, 46, 36, 0);
    skyline(s, 18, 26, 42, 32);
    s.rect(38, 24, 2, 36, 3);
    s.rect(2, 36, 12, 46, 3);
    for (let i = 0; i < 4; i++) {
      s.rect(3, 40 + i * 10, 10, 2, 2);
      s.rect(4, 36 + i * 10, 2, 5, 0);
      s.rect(7, 37 + i * 10, 2, 4, 1);
      s.rect(10, 36 + i * 10, 2, 5, 2);
    }
    piano(s, 64, 78);
    chair(s, 112, 100);
    door(s, 142, 46);
    s.rect(54, 96, 8, 6, 3);
    s.rect(55, 90, 6, 6, 0);
    return;
  }
  if (bg === "lobby") {
    wall(s, 16, 78);
    s.rect(0, 76, 160, 6, 0);
    s.rect(0, 80, 160, 2, 3);
    floor(s, 82);
    for (let x = 0; x < 160; x += 16) s.rect(x, 82, 8, 62, 1);
    s.rect(70, 28, 36, 48, 3);
    s.rect(74, 32, 28, 40, 0);
    s.rect(86, 32, 2, 40, 3);
    s.rect(78, 48, 8, 10, 2);
    s.rect(96, 48, 4, 10, 2);
    text(s, "EB", 80, 36, 3);
    s.rect(8, 30, 28, 36, 3);
    s.rect(10, 32, 24, 32, 0);
    for (let i = 0; i < 5; i++) s.rect(12, 36 + i * 5, 20, 1, 2);
    s.rect(116, 40, 22, 16, 3);
    s.rect(118, 42, 18, 8, 1);
    s.rect(40, 96, 10, 16, 2);
    s.rect(42, 90, 6, 8, 3);
    s.rect(148, 36, 10, 40, 3);
    return;
  }
  if (bg === "cafe") {
    wall(s, 16, 80);
    floor(s, 80);
    s.rect(0, 16, 160, 8, 3);
    for (let x = 2; x < 160; x += 10) s.rect(x, 18, 6, 4, 0);
    s.rect(6, 28, 40, 28, 3);
    s.rect(8, 30, 36, 24, 0);
    skyline(s, 10, 32, 32, 20);
    s.rect(4, 70, 50, 12, 3);
    s.rect(6, 68, 46, 4, 2);
    s.rect(10, 62, 6, 6, 0);
    s.rect(24, 60, 8, 8, 0);
    s.rect(70, 96, 16, 4, 3);
    s.rect(86, 92, 4, 12, 3);
    s.rect(66, 92, 4, 12, 3);
    s.rect(100, 100, 18, 4, 3);
    s.rect(118, 90, 4, 14, 3);
    s.rect(146, 40, 12, 36, 3);
    s.rect(148, 44, 8, 8, 0);
    return;
  }
  if (bg === "kacl") {
    wall(s, 16, 88);
    floor(s, 88);
    s.rect(8, 24, 56, 36, 3);
    s.rect(12, 28, 48, 28, 0);
    text(s, "ON AIR", 18, 36, 3);
    s.rect(70, 40, 16, 10, 3);
    s.rect(74, 30, 4, 12, 3);
    s.rect(86, 32, 20, 28, 2);
    s.rect(88, 34, 16, 8, 0);
    s.rect(90, 46, 12, 4, 3);
    s.rect(112, 26, 30, 40, 3);
    s.rect(116, 30, 22, 14, 1);
    text(s, "780", 118, 34, 3);
    door(s, 142, 48);
    return;
  }
  if (bg === "pike") {
    s.rect(0, 16, 160, 70, 0);
    skyline(s, 0, 20, 70, 40);
    s.rect(0, 58, 160, 8, 3);
    for (let x = 0; x < 160; x += 8) s.rect(x, 16, 4, 8, 2);
    floor(s, 86);
    s.rect(4, 70, 36, 22, 3);
    s.rect(6, 64, 32, 8, 2);
    s.rect(8, 74, 8, 6, 0);
    s.rect(18, 76, 8, 4, 1);
    s.rect(28, 74, 8, 6, 0);
    s.rect(48, 72, 40, 20, 2);
    s.rect(50, 66, 36, 8, 3);
    text(s, "BRIE", 56, 76, 3);
    s.rect(100, 78, 24, 16, 3);
    s.rect(148, 60, 10, 28, 3);
    return;
  }
  if (bg === "dining") {
    wall(s, 16, 84);
    s.rect(0, 16, 160, 10, 3);
    floor(s, 84);
    s.dither(0, 84, 160, 60, 2, 1);
    s.rect(20, 96, 22, 4, 3);
    s.rect(18, 90, 3, 14, 3);
    s.rect(40, 90, 3, 14, 3);
    s.rect(8, 30, 24, 30, 3);
    s.rect(10, 32, 20, 26, 2);
    text(s, "VIN", 12, 40, 0);
    racks(s, 90, 28, 6, 4);
    door(s, 142, 44);
    return;
  }
  if (bg === "cellar") {
    s.rect(0, 16, 160, 144, 3);
    for (let y = 16; y < 144; y += 6) s.rect(0, y, 160, 1, 2);
    floor(s, 100);
    s.rect(0, 100, 160, 44, 3);
    racks(s, 6, 28, 5, 6);
    racks(s, 48, 36, 6, 5);
    racks(s, 100, 24, 5, 7);
    s.rect(148, 40, 10, 50, 2);
    return;
  }
  if (bg === "needle") {
    s.rect(0, 16, 160, 78, 0);
    skyline(s, 4, 28, 150, 48);
    s.rect(0, 70, 160, 6, 3);
    s.rect(0, 76, 160, 4, 2);
    floor(s, 92);
    s.rect(8, 78, 28, 16, 3);
    s.rect(10, 80, 24, 10, 0);
    s.rect(36, 40, 4, 36, 3);
    s.rect(30, 36, 16, 4, 3);
    door(s, 140, 50);
    s.rect(70, 96, 30, 8, 3);
    return;
  }
  s.rect(0, 16, 160, 80, 3);
  for (let y = 20; y < 90; y += 8) {
    const off = (y / 8) % 2 ? 6 : 0;
    for (let x = -8; x < 160; x += 14) s.rect(x + off, y, 12, 6, 2);
  }
  floor(s, 96);
  s.rect(0, 96, 160, 48, 3);
  for (let x = 0; x < 160; x += 12) s.rect(x, 96, 1, 48, 2);
  racks(s, 8, 40, 4, 4);
  s.rect(90, 100, 16, 12, 2);
  s.rect(94, 96, 8, 6, 3);
  s.rect(120, 88, 14, 18, 2);
  door(s, 142, 56);
}

export function drawCombatBg(s, bg) {
  const bands = [64, 92, 118];
  if (bg === "hall" || bg === "cellarfight" || bg === "lair") {
    s.rect(0, 16, 160, 52, 1);
    racks(s, 4, 28, 8, 3);
    racks(s, 70, 30, 7, 3);
    racks(s, 122, 28, 5, 3);
    s.rect(0, 62, 160, 4, 3);
  } else if (bg === "dock") {
    s.rect(0, 16, 160, 50, 1);
    s.rect(8, 28, 30, 24, 3);
    s.rect(48, 34, 26, 18, 2);
    s.rect(90, 24, 40, 28, 3);
    s.rect(94, 28, 14, 10, 0);
    s.rect(0, 60, 160, 6, 3);
  } else if (bg === "street" || bg === "market") {
    s.rect(0, 16, 160, 46, 0);
    skyline(s, 0, 18, 80, 36);
    s.rect(0, 16, 160, 6, 3);
    for (let x = 0; x < 160; x += 10) s.rect(x, 17, 6, 4, 2);
    s.rect(86, 26, 34, 24, 3);
    s.rect(90, 30, 26, 12, 0);
    s.rect(124, 30, 28, 20, 2);
    s.rect(0, 58, 160, 6, 3);
  } else if (bg === "studio") {
    s.rect(0, 16, 160, 48, 2);
    for (let y = 20; y < 60; y += 8) s.rect(0, y, 160, 2, 1);
    s.rect(8, 24, 40, 22, 3);
    text(s, "ON AIR", 12, 30, 0);
    s.rect(100, 22, 24, 16, 3);
    s.rect(0, 60, 160, 4, 3);
  } else if (bg === "deck") {
    s.rect(0, 16, 160, 46, 0);
    skyline(s, 0, 20, 160, 32);
    s.rect(0, 52, 160, 4, 3);
    s.rect(0, 56, 160, 6, 2);
    for (let x = 4; x < 160; x += 8) s.rect(x, 52, 1, 8, 3);
  } else {
    s.rect(0, 16, 160, 48, 1);
    s.rect(0, 60, 160, 4, 3);
  }
  s.rect(0, 66, 160, 78, 0);
  for (const y of bands) {
    s.dither(0, y + 2, 160, 6, 0, 2);
    s.rect(0, y + 8, 160, 1, 3);
  }
}

export const LANE_FEET = [78, 104, 128];
