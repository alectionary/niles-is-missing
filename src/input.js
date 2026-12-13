const MAP = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  KeyW: "up",
  KeyS: "down",
  KeyA: "left",
  KeyD: "right",
  KeyZ: "a",
  KeyJ: "a",
  KeyX: "b",
  KeyK: "b",
  Enter: "start",
  Space: "a",
  ShiftLeft: "select",
  ShiftRight: "select",
  KeyM: "mute",
};

const BTNS = ["up", "down", "left", "right", "a", "b", "start", "select"];

export class Input {
  constructor() {
    this.count = {};
    this.just = {};
    for (const k of BTNS) {
      this.count[k] = 0;
      this.just[k] = false;
    }
    this.just.mute = false;
    this.chars = [];
    this.back = false;
    this.typing = false;
    this.ptrs = new Map();
    this.dpadPtrs = new Map();
    this.heldKeys = new Set();
  }

  pressed(k) {
    return this.count[k] > 0;
  }

  attach() {
    window.addEventListener("keydown", (e) => this.onKey(e, true));
    window.addEventListener("keyup", (e) => this.onKey(e, false));
    window.addEventListener("blur", () => this.reset());
    document.querySelectorAll("[data-btn]").forEach((btn) => {
      if (btn.closest("[data-dpad]")) return;
      btn.addEventListener("pointerdown", (e) => this.onPtrDown(e));
      btn.addEventListener("pointerup", (e) => this.onPtrUp(e));
      btn.addEventListener("pointercancel", (e) => this.onPtrUp(e));
      btn.addEventListener("lostpointercapture", (e) => this.onPtrUp(e));
    });
    const dpad = document.querySelector("[data-dpad]");
    if (dpad) {
      this.dpadEl = dpad;
      dpad.addEventListener("pointerdown", (e) => this.onDpad(e, "down"));
      dpad.addEventListener("pointermove", (e) => this.onDpad(e, "move"));
      dpad.addEventListener("pointerup", (e) => this.onDpad(e, "up"));
      dpad.addEventListener("pointercancel", (e) => this.onDpad(e, "up"));
      dpad.addEventListener("lostpointercapture", (e) => this.onDpad(e, "up"));
    }
  }

  onDpad(e, phase) {
    if (!this.dpadEl) return;
    if (phase === "down") {
      if (this.dpadPtrs.has(e.pointerId)) return;
      e.preventDefault();
      try {
        this.dpadEl.setPointerCapture(e.pointerId);
      } catch {
        /* pointer already released */
      }
      this.dpadPtrs.set(e.pointerId, new Set());
      this.applyDpad(e);
      return;
    }
    if (!this.dpadPtrs.has(e.pointerId)) return;
    if (phase === "move") {
      this.applyDpad(e);
      return;
    }
    const prev = this.dpadPtrs.get(e.pointerId);
    this.dpadPtrs.delete(e.pointerId);
    for (const dir of prev) this._up(dir);
  }

  applyDpad(e) {
    const next = new Set(this.dirsAt(e.clientX, e.clientY));
    const prev = this.dpadPtrs.get(e.pointerId) || new Set();
    for (const dir of prev) if (!next.has(dir)) this._up(dir);
    for (const dir of next) if (!prev.has(dir)) this._down(dir);
    this.dpadPtrs.set(e.pointerId, next);
  }

  dirsAt(x, y) {
    const r = this.dpadEl.getBoundingClientRect();
    const dx = x - (r.left + r.width / 2);
    const dy = y - (r.top + r.height / 2);
    const dead = Math.min(r.width, r.height) * 0.16;
    if (Math.hypot(dx, dy) < dead) return [];
    const dirs = [];
    if (Math.abs(dy) >= Math.abs(dx) * 0.55) dirs.push(dy < 0 ? "up" : "down");
    if (Math.abs(dx) >= Math.abs(dy) * 0.55) dirs.push(dx < 0 ? "left" : "right");
    return dirs;
  }

  onPtrDown(e) {
    const k = e.currentTarget.dataset.btn;
    if (!k || this.ptrs.has(e.pointerId)) return;
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* older browsers */
    }
    this.ptrs.set(e.pointerId, k);
    this._down(k);
  }

  onPtrUp(e) {
    const k = this.ptrs.get(e.pointerId);
    if (!k) return;
    this.ptrs.delete(e.pointerId);
    this._up(k);
  }

  onKey(e, down) {
    if (e.repeat) return;
    const typingLetter = this.typing && /^[a-zA-Z]$/.test(e.key || "");
    if (down && typingLetter) {
      this.chars.push(e.key.toUpperCase());
      e.preventDefault();
      return;
    }
    if (this.typing && e.key === "Backspace") {
      if (down) this.back = true;
      e.preventDefault();
      return;
    }
    const k = MAP[e.code];
    if (!k) return;
    const scroll = ["up", "down", "left", "right", "a", "start", "select"].includes(k);
    if (scroll) e.preventDefault();
    if (k === "mute") {
      if (down) this.just.mute = true;
      return;
    }
    if (down) {
      if (this.heldKeys.has(e.code)) return;
      this.heldKeys.add(e.code);
      this._down(k);
    } else if (this.heldKeys.has(e.code)) {
      this.heldKeys.delete(e.code);
      this._up(k);
    }
  }

  _down(k) {
    if (this.count[k] === 0) this.just[k] = true;
    this.count[k]++;
    this.paint(k);
  }

  _up(k) {
    this.count[k] = Math.max(0, this.count[k] - 1);
    this.paint(k);
  }

  paint(k) {
    if (!["up", "down", "left", "right", "a", "b", "start", "select"].includes(k)) return;
    const on = this.pressed(k);
    document.querySelectorAll('[data-btn="' + k + '"]').forEach((el) => {
      el.classList.toggle("held", on);
      el.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  reset() {
    for (const k of BTNS) {
      this.count[k] = 0;
      this.paint(k);
    }
    this.heldKeys.clear();
    this.ptrs.clear();
    this.dpadPtrs.clear();
  }

  end() {
    for (const k of BTNS) this.just[k] = false;
    this.just.mute = false;
    this.chars.length = 0;
    this.back = false;
  }
}
