import { Screen } from "./screen.js";
import { Input } from "./input.js";
import { AudioEngine } from "./audio.js";
import { PALETTES, PAL_ORDER } from "./palette.js";
import { loadSave, writeSave, fmtMs } from "./save.js";
import { text, textCenter, drawHud } from "./font.js";
import { SPR } from "./sprites.js";
import {
  LEVELS,
  ROOMS,
  PASSWORDS,
  lookupPassword,
  runScript,
  validateContent,
} from "./content.js";
import { drawExplore, updateExplore, pushDialogue, updateDialogue, drawDialogue } from "./explore.js";
import { initCombat, updateCombat, drawCombat } from "./combat.js";

export class Game {
  constructor(canvas, statusEl, sayEl) {
    validateContent();
    this.canvas = canvas;
    this.screen = new Screen(canvas);
    this.input = new Input();
    this.audio = new AudioEngine();
    this.statusEl = statusEl;
    this.sayEl = sayEl;
    this.saveData = loadSave();
    this.reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.state = "boot";
    this.bootT = 0;
    this.menu = 0;
    this.tick = 0;
    this.level = 1;
    this.part = 1;
    this.levelFrames = 0;
    this.runFrames = 0;
    this.runValid = false;
    this.score = 0;
    this.bottles = 0;
    this.flags = {};
    this.hasEddie = false;
    this.witBonus = false;
    this.maxHp = 8;
    this.hp = 8;
    this.px = 40;
    this.facing = 1;
    this.dlg = null;
    this.pending = null;
    this.paused = false;
    this.flash = 0;
    this.shake = 0;
    this.near = null;
    this.room = null;
    this.palId = PALETTES[this.saveData.pal] ? this.saveData.pal : "dmg";
    this.screen.setPalette(PALETTES[this.palId]);
    this.acc = 0;
    this.last = 0;
    this._st = "";
    this.pw = ["A", "A", "A", "A", "A"];
    this.pwI = 0;
    this.pwMsg = "";
    this.pwMsgT = 0;
    this.endPhase = "talk";
    this.savedRun = false;
  }

  start() {
    this.input.attach();
    this.last = performance.now();
    const loop = (now) => {
      let dt = now - this.last;
      this.last = now;
      if (dt > 80) dt = 80;
      this.acc += dt;
      let steps = 0;
      while (this.acc >= 1000 / 60 && steps < 4) {
        this.update();
        this.acc -= 1000 / 60;
        steps++;
      }
      this.draw();
      this.publish();
      requestAnimationFrame(loop);
    };
    this.draw();
    this.publish();
    requestAnimationFrame(loop);
  }

  levelDef() {
    return LEVELS[this.level];
  }

  setPalette(id) {
    if (!PALETTES[id]) return;
    this.palId = id;
    this.screen.setPalette(PALETTES[id]);
    this.saveData.pal = id;
    writeSave(this.saveData);
    document.body.dataset.palette = id;
    document.querySelectorAll("[data-pal]").forEach((b) => {
      const on = b.dataset.pal === id;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    const short = { dmg: "DMG", frasurbane: "GBC", pocket: "POCKET" };
    const cycle = document.querySelector("#pal-cycle");
    if (cycle) cycle.textContent = short[id] || "DMG";
    const muted = this.audio.muted;
    document.querySelectorAll("[data-mute]").forEach((mute) => {
      mute.textContent = muted ? "OFF" : "SOUND";
      mute.setAttribute("aria-pressed", muted ? "true" : "false");
    });
    const desk = document.querySelector("#mute");
    if (desk) desk.textContent = muted ? "SOUND OFF" : "SOUND ON";
  }

  cyclePalette() {
    const i = PAL_ORDER.indexOf(this.palId);
    this.setPalette(PAL_ORDER[(i + 1) % PAL_ORDER.length]);
  }

  update() {
    const inp = this.input;
    this.tick++;
    if (inp.just.mute) {
      const muted = this.audio.toggleMute();
      const mute = document.querySelector("#mute");
      if (mute) mute.textContent = muted ? "SOUND OFF" : "SOUND ON";
    }
    if (inp.just.select && this.state !== "password") this.cyclePalette();
    if (this.flash > 0) this.flash--;

    const playing = this.state === "explore" || this.state === "combat";
    if (playing && inp.just.start) {
      this.paused = !this.paused;
      this.audio.setHold(this.paused);
      this.menu = 0;
      this.input.typing = false;
      inp.end();
      return;
    }
    if (this.paused) {
      this.updatePause();
      this.input.typing = false;
      inp.end();
      return;
    }
    if (playing || this.state === "card") {
      this.levelFrames++;
      if (this.runValid) this.runFrames++;
    }

    if (this.state === "boot") this.updateBoot();
    else if (this.state === "title") this.updateTitle();
    else if (this.state === "password") this.updatePassword();
    else if (this.state === "records") this.updateRecords();
    else if (this.state === "card") this.updateCard();
    else if (this.state === "explore") {
      if (this.dlg) updateDialogue(this);
      else updateExplore(this);
    } else if (this.state === "combat") {
      if (this.dlg) updateDialogue(this);
      else updateCombat(this);
    } else if (this.state === "clear") this.updateClear();
    else if (this.state === "gameover") this.updateOver();
    else if (this.state === "ending") this.updateEnding();

    this.input.typing = this.state === "password";
    inp.end();
  }

  updateBoot() {
    this.bootT++;
    if (this.bootT > 150 || this.input.just.a || this.input.just.start) this.toTitle();
  }

  toTitle() {
    this.state = "title";
    this.menu = 0;
    this.paused = false;
    this.dlg = null;
    this.pending = null;
    this.audio.play("title");
  }

  titleItems() {
    const u = this.saveData.unlocked;
    if (u > 1 && u <= 8) {
      return [
        { id: "continue", label: "CONTINUE " + u },
        { id: "new", label: "NEW GAME" },
        { id: "pass", label: "PASSWORD" },
        { id: "rec", label: "RECORDS" },
      ];
    }
    return [
      { id: "new", label: "START GAME" },
      { id: "pass", label: "PASSWORD" },
      { id: "rec", label: "RECORDS" },
    ];
  }

  updateTitle() {
    const items = this.titleItems();
    if (this.menu >= items.length) this.menu = 0;
    if (this.input.just.up) this.menu = (this.menu + items.length - 1) % items.length;
    if (this.input.just.down) this.menu = (this.menu + 1) % items.length;
    if (this.input.just.a || this.input.just.start) this.pickTitle(items[this.menu].id);
  }

  pickTitle(id) {
    if (id === "new") this.startRun(1, true, false);
    else if (id === "continue") this.startRun(this.saveData.unlocked, false, false);
    else if (id === "pass") this.openPassword();
    else if (id === "rec") this.state = "records";
  }

  startRun(level, runValid, eddie) {
    this.level = level;
    this.score = 0;
    this.bottles = 0;
    this.flags = {};
    this.hasEddie = !!eddie;
    this.witBonus = false;
    this.runFrames = 0;
    this.runValid = runValid;
    this.levelFrames = 0;
    this.maxHp = 8;
    this.hp = 8;
    this.dead = false;
    this.paused = false;
    this.pending = null;
    this.dlg = null;
    this.savedRun = false;
    this.beginCard(1);
  }

  beginCard(part) {
    this.part = part;
    this.state = "card";
    this.cardT = 0;
    this.dlg = null;
    this.paused = false;
    const lv = this.levelDef();
    this.cardTitle = part === 1 ? lv.name : lv.fight;
    this.cardKind = part === 1 ? "FIND NILES!" : "FIGHT THIEVES!";
    this.audio.play(part === 1 ? "explore" : lv.combat.boss ? "boss" : "battle");
  }

  updateCard() {
    this.cardT++;
    if (this.input.just.a || this.input.just.start) {
      if (this.part === 1) this.enterRoom(this.levelDef().room);
      else {
        this.state = "combat";
        initCombat(this);
      }
    }
  }

  enterRoom(id) {
    const room = ROOMS[id];
    this.room = room;
    this.roomId = id;
    this.px = room.spawn;
    this.facing = 1;
    this.near = null;
    this.state = "explore";
    this.part = 1;
    this.dlg = null;
    for (const a of room.auto || []) {
      if (a.once && this.flags[a.once]) continue;
      if (a.once) this.flags[a.once] = true;
      this.openScript(a.script);
      break;
    }
  }

  openScript(id) {
    const lines = runScript(id, this);
    pushDialogue(this, lines);
  }

  closeDlg() {
    this.dlg = null;
    const p = this.pending;
    this.pending = null;
    if (p && p.go === "combat") {
      this.beginCard(2);
      return;
    }
    if (p && p.go === "room") {
      this.enterRoom(p.room);
      return;
    }
    if (this.state === "ending") {
      this.endPhase = "stats";
      this.commitRun();
    }
  }

  openPassword() {
    this.state = "password";
    this.pw = ["A", "A", "A", "A", "A"];
    this.pwI = 0;
    this.pwMsg = "";
    this.pwMsgT = 0;
  }

  updatePassword() {
    if (this.pwMsgT > 0) this.pwMsgT--;
    const inp = this.input;
    for (const ch of inp.chars) {
      this.pw[this.pwI] = ch;
      if (this.pwI < 4) this.pwI++;
    }
    if (inp.just.b && this.pwI === 0 && this.pw.every((c) => c === "A") && inp.chars.length === 0 && !inp.back) {
      this.toTitle();
      return;
    }
    if (inp.back || inp.just.b) {
      this.pw[this.pwI] = "A";
      if (this.pwI > 0) this.pwI--;
    }
    if (inp.just.left) this.pwI = Math.max(0, this.pwI - 1);
    if (inp.just.right) this.pwI = Math.min(4, this.pwI + 1);
    if (inp.just.up) this.pw[this.pwI] = shift(this.pw[this.pwI], -1);
    if (inp.just.down) this.pw[this.pwI] = shift(this.pw[this.pwI], 1);
    if (inp.just.start || inp.just.a) this.submitPassword();
  }

  submitPassword() {
    const found = lookupPassword(this.pw.join(""));
    if (!found) {
      this.pwMsg = "NO SUCH VINTAGE";
      this.pwMsgT = 100;
      this.audio.sfx("hurt");
      return;
    }
    this.saveData.unlocked = Math.max(this.saveData.unlocked, found.level);
    writeSave(this.saveData);
    this.startRun(found.level, false, found.eddie);
  }

  updateRecords() {
    if (this.input.just.a || this.input.just.b || this.input.just.start) this.toTitle();
  }

  updateClear() {
    if (this.input.just.a || this.input.just.start) {
      this.level += 1;
      this.levelFrames = 0;
      this.hp = this.maxHp;
      this.beginCard(1);
    }
  }

  updateOver() {
    if (this.input.just.up || this.input.just.down) this.menu = this.menu ? 0 : 1;
    if (this.input.just.a || this.input.just.start) {
      if (this.menu === 0) {
        this.dead = false;
        this.state = "combat";
        initCombat(this);
        this.audio.play(this.levelDef().combat.boss ? "boss" : "battle");
      } else this.toTitle();
    }
  }

  updateEnding() {
    if (this.endPhase === "talk") {
      if (this.dlg) updateDialogue(this);
      return;
    }
    if (this.input.just.a || this.input.just.start) this.toTitle();
  }

  updatePause() {
    const n = 3;
    if (this.input.just.up) this.menu = (this.menu + n - 1) % n;
    if (this.input.just.down) this.menu = (this.menu + 1) % n;
    if (this.input.just.a) {
      if (this.menu === 0) {
        this.paused = false;
        this.audio.setHold(false);
      } else if (this.menu === 1) this.cyclePalette();
      else this.toTitle();
    }
  }

  onCombatWin() {
    if (this.state !== "combat") return;
    this.score = Math.min(999999, this.score + 500);
    if (this.level === 8) this.beginEnding();
    else this.showClear();
  }

  onGameOver() {
    if (this.state !== "combat") return;
    this.state = "gameover";
    this.menu = 0;
    this.audio.play("over");
  }

  showClear() {
    this.commitLevel();
    this.state = "clear";
    this.audio.play("clear");
  }

  beginEnding() {
    this.commitLevel();
    this.state = "ending";
    this.endPhase = "talk";
    this.savedRun = false;
    this.pending = null;
    this.dlg = null;
    this.audio.play("ending");
    this.openScript("ending");
  }

  commitLevel() {
    const ms = Math.round(this.levelFrames * 1000 / 60);
    const prev = num(this.saveData.levelMs[this.level]);
    if (prev == null || ms < prev) this.saveData.levelMs[this.level] = ms;
    if (this.level < 8) this.saveData.unlocked = Math.max(this.saveData.unlocked, this.level + 1);
    if (this.score > this.saveData.hiScore) this.saveData.hiScore = this.score;
    if (this.bottles > this.saveData.hiBottles) this.saveData.hiBottles = this.bottles;
    writeSave(this.saveData);
  }

  commitRun() {
    if (this.savedRun) return;
    this.savedRun = true;
    const ms = Math.round(this.runFrames * 1000 / 60);
    if (this.runValid && (this.saveData.bestRun == null || ms < this.saveData.bestRun)) {
      this.saveData.bestRun = ms;
    }
    this.saveData.unlocked = Math.max(this.saveData.unlocked, 9);
    if (this.score > this.saveData.hiScore) this.saveData.hiScore = this.score;
    if (this.bottles > this.saveData.hiBottles) this.saveData.hiBottles = this.bottles;
    writeSave(this.saveData);
  }

  draw() {
    const s = this.screen;
    s.setInvert(this.flash > 0);
    s.clear(0);
    if (this.state === "boot") this.drawBoot();
    else if (this.state === "title") this.drawTitle();
    else if (this.state === "password") this.drawPassword();
    else if (this.state === "records") this.drawRecords();
    else if (this.state === "card") this.drawCard();
    else if (this.state === "explore") {
      drawExplore(this);
      drawHud(s, this);
      drawDialogue(this);
    } else if (this.state === "combat") {
      drawCombat(this);
      drawHud(s, this);
    } else if (this.state === "clear") this.drawClear();
    else if (this.state === "gameover") this.drawOver();
    else if (this.state === "ending") this.drawEnding();
    if (this.paused) this.drawPause();
    s.present();
    this.applyShake();
  }

  applyShake() {
    if (this.reduce) {
      this.canvas.style.transform = "";
      this.shake = 0;
      return;
    }
    if (this.shake > 0) {
      const mag = this.shake > 3 ? 2 : 1;
      const x = (this.tick & 1 ? mag : -mag);
      this.canvas.style.transform = "translate(" + x + "px,0)";
      this.shake--;
    } else this.canvas.style.transform = "";
  }

  drawBoot() {
    const s = this.screen;
    s.rect(0, 40, 160, 40, 1);
    textCenter(s, "CRANE & CRANE", 52, 3);
    textCenter(s, "PRESENTS", 66, 3);
    textCenter(s, "A SEATTLE CARTRIDGE", 100, 2);
    if (this.tick & 16) textCenter(s, "PRESS START", 120, 3);
  }

  drawTitle() {
    const s = this.screen;
    s.rect(0, 0, 160, 144, 0);
    textCenter(s, "NILES IS", 4, 3, 2);
    textCenter(s, "MISSING!", 20, 3, 2);
    textCenter(s, "FRASIER", 38, 3);
    textCenter(s, "NILES IN PERIL", 48, 2);
    s.rect(0, 62, 160, 40, 2);
    s.rect(0, 62, 160, 1, 3);
    s.rect(18, 66, 2, 18, 3);
    s.rect(14, 64, 10, 2, 3);
    s.rect(36, 74, 16, 20, 3);
    s.rect(70, 70, 22, 24, 3);
    s.rect(110, 76, 18, 18, 3);
    s.blit(SPR.fr, 16, 74, false);
    s.blit(SPR.thug, 124, 74, true);
    s.blit(SPR.bottle, 76, 90, false);
    const items = this.titleItems();
    const top = 112;
    items.forEach((it, i) => {
      const y = top + i * 8;
      text(s, i === this.menu ? ">" : " ", 28, y, 3);
      text(s, it.label, 40, y, 3);
    });
  }

  drawPassword() {
    const s = this.screen;
    textCenter(s, "PASSWORD", 16, 3);
    const word = this.pw.join(" ");
    textCenter(s, word, 40, 3, 2);
    const caretX = ((160 - textWidthOf(word, 2)) / 2) + this.pwI * 10 * 2;
    if (this.tick & 8) s.rect(caretX, 58, 8, 2, 3);
    if (this.pwMsgT > 0) textCenter(s, this.pwMsg, 72, 3);
    textCenter(s, "TYPE OR USE ARROWS", 96, 2);
    textCenter(s, "START OK   B BACK", 108, 3);
    text(s, "EDDIE IS A GUEST", 30, 128, 2);
  }

  drawRecords() {
    const s = this.screen;
    textCenter(s, "RECORDS", 4, 3);
    text(s, "RUN   " + fmtMs(this.saveData.bestRun), 8, 16, 3);
    text(s, "SCORE " + String(this.saveData.hiScore).padStart(6, "0"), 8, 26, 3);
    text(s, "WINE  " + String(this.saveData.hiBottles).padStart(3, "0"), 8, 36, 3);
    for (let i = 1; i <= 8; i++) {
      const y = 46 + (i - 1) * 8;
      text(s, i + " " + fmtMs(num(this.saveData.levelMs[i])), 8, y, 3);
    }
    textCenter(s, "B BACK", 128, 2);
  }

  drawCard() {
    const s = this.screen;
    s.rect(0, 0, 160, 144, 0);
    s.rect(8, 16, 144, 100, 3);
    s.rect(10, 18, 140, 96, 0);
    textCenter(s, "WORLD " + this.level + "-" + this.part, 28, 3);
    textCenter(s, this.cardKind, 46, 3);
    const title = this.cardTitle;
    if (title.length > 18) {
      const cut = title.lastIndexOf(" ", 18);
      textCenter(s, title.slice(0, cut), 66, 2);
      textCenter(s, title.slice(cut + 1), 76, 2);
    } else textCenter(s, title, 70, 2);
    if (this.tick & 8) textCenter(s, "PRESS A", 96, 3);
  }

  drawClear() {
    const s = this.screen;
    drawHud(s, this);
    s.rect(10, 28, 140, 100, 3);
    s.rect(12, 30, 136, 96, 0);
    textCenter(s, "STAGE CLEAR", 36, 3);
    textCenter(s, "BOTTLES " + String(this.bottles).padStart(3, "0"), 52, 3);
    textCenter(s, "SCORE " + String(this.score).padStart(6, "0"), 64, 3);
    const next = PASSWORDS[this.level + 1];
    if (next) {
      textCenter(s, "PASSWORD", 80, 2);
      textCenter(s, next, 92, 3);
    }
    if (this.tick & 8) textCenter(s, "PRESS A", 112, 3);
  }

  drawOver() {
    const s = this.screen;
    textCenter(s, "OUT COLD", 28, 3);
    textCenter(s, "THE CORK CREW", 42, 2);
    textCenter(s, "REMAINS UNCORKED", 52, 2);
    const items = ["CONTINUE", "TITLE"];
    items.forEach((label, i) => {
      const y = 80 + i * 12;
      if (i === this.menu && this.tick & 8) text(s, ">", 40, y, 3);
      text(s, label, 52, y, 3);
    });
  }

  drawEnding() {
    const s = this.screen;
    if (this.endPhase === "talk") {
      s.rect(0, 16, 160, 90, 1);
      textCenter(s, "THE HIDEOUT", 24, 3);
      s.blit(SPR.niles, 40, 48, false);
      s.blit(SPR.fr, 88, 48, false);
      drawDialogue(this);
      return;
    }
    textCenter(s, "NILES IS HOME", 8, 3);
    textCenter(s, "THEY BEGGED", 20, 2);
    text(s, "BOTTLES " + String(this.bottles).padStart(3, "0"), 16, 40, 3);
    text(s, "SCORE   " + String(this.score).padStart(6, "0"), 16, 52, 3);
    text(s, "TIME    " + fmtMs(Math.round(this.runFrames * 1000 / 60)), 16, 64, 3);
    text(s, "BEST    " + fmtMs(this.saveData.bestRun), 16, 76, 3);
    textCenter(s, "FRASIER  NILES", 96, 3);
    textCenter(s, "MARTIN   DAPHNE", 106, 2);
    textCenter(s, "ROZ  EDDIE  ROZ", 116, 2);
    if (this.tick & 8) textCenter(s, "THE END", 128, 3);
  }

  drawPause() {
    const s = this.screen;
    s.rect(30, 36, 100, 72, 3);
    s.rect(32, 38, 96, 68, 0);
    textCenter(s, "PAUSED", 44, 3);
    const items = ["RESUME", "PALETTE", "QUIT"];
    items.forEach((label, i) => {
      const y = 58 + i * 12;
      if (i === this.menu && this.tick & 8) text(s, ">", 40, y, 3);
      text(s, label, 50, y, 3);
    });
  }

  publish() {
    const t = this.statusText();
    if (t === this._st) return;
    this._st = t;
    if (this.statusEl) this.statusEl.textContent = t;
    if (this.sayEl && t.startsWith("dialogue")) {
      const m = /text=(.*)$/.exec(t);
      if (m) this.sayEl.textContent = m[1];
    }
  }

  statusText() {
    if (this.paused) return "pause " + this.state;
    if (this.state === "boot") return "boot";
    if (this.state === "title") return "title sel=" + this.menu;
    if (this.state === "password") return "password buf=" + this.pw.join("") + " i=" + this.pwI;
    if (this.state === "records") return "records";
    if (this.state === "card") return "card w=" + this.level + "-" + this.part + " " + this.cardKind;
    if (this.state === "clear") {
      return "clear w=" + this.level + " password=" + (PASSWORDS[this.level + 1] || "") + " bottles=" + this.bottles;
    }
    if (this.state === "gameover") return "gameover";
    if (this.state === "ending") return "ending phase=" + this.endPhase;
    if (this.dlg) {
      const page = this.dlg.pages[this.dlg.i];
      return "dialogue ready=" + (this.dlg.ready ? 1 : 0) + " text=" + (page ? page.full : "");
    }
    if (this.state === "explore") {
      return "explore w=" + this.level + "-1 x=" + Math.round(this.px) + " near=" + (this.near ? this.near.id : "none");
    }
    if (this.state === "combat") {
      const enemies = this.enemies ? this.enemies.length : 0;
      return "combat w=" + this.level + "-2 bottles=" + this.bottles + " enemies=" + enemies + " hp=" + this.hp + " score=" + this.score;
    }
    return this.state;
  }
}

function shift(ch, d) {
  const n = ch.charCodeAt(0) - 65;
  return String.fromCharCode((((n + d) % 26) + 26) % 26 + 65);
}

function num(v) {
  return typeof v === "number" ? v : null;
}

function textWidthOf(str, scale) {
  return String(str).length * 5 * scale;
}
