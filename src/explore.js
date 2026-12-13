import { text } from "./font.js";
import { drawExploreBg } from "./backdrops.js";
import { PORTRAIT, SPR, ACTOR_SPRITE } from "./sprites.js";
import { wrap } from "./font.js";

const NAMES = {
  frasier: "FRASIER",
  niles: "NILES",
  martin: "MARTIN",
  daphne: "DAPHNE",
  roz: "ROZ",
  eddie: "EDDIE",
  thief: "THIEF",
  boss: "BROKER",
  man: "MAN",
};

const FEET = 106;

export function updateExplore(game) {
  const room = game.room;
  if (!room || game.dlg) return;
  const inp = game.input;
  if (inp.pressed("left")) {
    game.px -= 1.35;
    game.facing = -1;
  }
  if (inp.pressed("right")) {
    game.px += 1.35;
    game.facing = 1;
  }
  if (game.px < 10) game.px = 10;
  if (game.px > 154) game.px = 154;
  let best = null;
  let bestD = 1e9;
  for (const h of room.hotspots) {
    if (game.px >= h.x0 && game.px <= h.x1) {
      const d = Math.abs(game.px - (h.x0 + h.x1) / 2);
      if (d < bestD) {
        best = h;
        bestD = d;
      }
    }
  }
  game.near = best;
  if (inp.just.a && best) game.openScript(best.script);
}

export function drawExplore(game) {
  const s = game.screen;
  const room = game.room;
  if (!room) return;
  drawExploreBg(s, room.bg);
  for (const a of room.actors) {
    if (a.kind === "eddie" && game.flags.l1_key) continue;
    const spr = SPR[ACTOR_SPRITE[a.kind] || "npc"];
    s.rect(a.x - 6, FEET - 2, 12, 2, 3);
    s.blit(spr, Math.round(a.x - spr.w / 2), FEET - spr.h, false);
  }
  if (game.hasEddie) {
    const ed = SPR.eddie;
    const ex = game.px - game.facing * 18;
    s.blit(ed, Math.round(ex - ed.w / 2), FEET - ed.h, game.facing < 0);
  }
  const moving = game.input.pressed("left") || game.input.pressed("right");
  const bob = moving && game.tick & 8 ? 1 : 0;
  const spr = moving && game.tick & 8 ? SPR.frWalk : SPR.fr;
  s.rect(game.px - 6, FEET - 2, 12, 2, 3);
  s.blit(spr, Math.round(game.px - spr.w / 2), FEET - spr.h - bob, game.facing < 0);
  if (game.near && !game.dlg) {
    const label = "A " + game.near.label;
    const w = label.length * 5 + 4;
    s.rect(2, 17, w, 8, 3);
    s.rect(3, 18, w - 2, 6, 0);
    text(s, label, 4, 18, 3);
  }
}

export function pushDialogue(game, entries) {
  const pages = [];
  for (const e of entries) {
    const lines = wrap(e.t, 22);
    for (let i = 0; i < lines.length; i += 2) {
      pages.push({
        p: e.p,
        n: e.n || NAMES[e.p] || "FRASIER",
        lines: lines.slice(i, i + 2),
        full: e.t,
      });
    }
  }
  if (!pages.length) return;
  game.dlg = { pages, i: 0, ch: 0, ready: false };
}

export function updateDialogue(game) {
  const dlg = game.dlg;
  if (!dlg) return;
  const page = dlg.pages[dlg.i];
  const total = page.lines.reduce((n, l) => n + l.length, 0);
  if (!dlg.ready) {
    dlg.ch += 1;
    if (dlg.ch % 3 === 0) game.audio.sfx("blip");
    if (dlg.ch >= total) {
      dlg.ch = total;
      dlg.ready = true;
    }
  }
  if (game.input.just.a) {
    if (!dlg.ready) {
      dlg.ch = total;
      dlg.ready = true;
    } else if (dlg.i < dlg.pages.length - 1) {
      dlg.i += 1;
      dlg.ch = 0;
      dlg.ready = false;
    } else {
      game.closeDlg();
    }
  }
}

export function drawDialogue(game) {
  const dlg = game.dlg;
  if (!dlg) return;
  const s = game.screen;
  const page = dlg.pages[dlg.i];
  s.rect(1, 107, 158, 36, 3);
  s.rect(3, 109, 154, 32, 0);
  const port = PORTRAIT[page.p] || PORTRAIT.frasier;
  s.blit(port, 5, 109, false, 2);
  text(s, page.n, 42, 110, 3);
  let left = dlg.ch;
  for (let i = 0; i < page.lines.length; i++) {
    const line = page.lines[i];
    const n = Math.max(0, Math.min(line.length, left));
    text(s, line.slice(0, n), 42, 120 + i * 8, 3);
    left -= line.length;
  }
  if (dlg.ready && game.tick & 8) text(s, ">", 148, 132, 3);
}
