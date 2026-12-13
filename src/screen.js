// 160×144 indexed framebuffer. Colors are palette indices 0 (light) … 3 (dark).

export class Screen {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: false });
    this.img = this.ctx.createImageData(160, 144);
    this.buf = this.img.data;
    this.cols = [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ];
    this.invert = false;
    this.setPalette([
      [0x9b, 0xbc, 0x0f],
      [0x8b, 0xac, 0x0f],
      [0x30, 0x62, 0x30],
      [0x0f, 0x38, 0x0f],
    ]);
  }

  setPalette(rgb) {
    this.base = rgb;
    this.rebuild();
  }

  rebuild() {
    for (let i = 0; i < 4; i++) {
      const src = this.invert ? this.base[3 - i] : this.base[i];
      this.cols[i] = src;
    }
  }

  setInvert(on) {
    if (this.invert === on) return;
    this.invert = on;
    this.rebuild();
  }

  clear(i = 0) {
    const c = this.cols[i];
    const d = this.buf;
    for (let p = 0; p < d.length; p += 4) {
      d[p] = c[0];
      d[p + 1] = c[1];
      d[p + 2] = c[2];
      d[p + 3] = 255;
    }
  }

  pset(x, y, i) {
    x |= 0;
    y |= 0;
    if (x < 0 || y < 0 || x >= 160 || y >= 144) return;
    if (i === 255 || i == null) return;
    const c = this.cols[i];
    const o = (y * 160 + x) * 4;
    this.buf[o] = c[0];
    this.buf[o + 1] = c[1];
    this.buf[o + 2] = c[2];
    this.buf[o + 3] = 255;
  }

  rect(x, y, w, h, i) {
    const x0 = Math.max(0, x | 0);
    const y0 = Math.max(0, y | 0);
    const x1 = Math.min(160, (x | 0) + (w | 0));
    const y1 = Math.min(144, (y | 0) + (h | 0));
    const c = this.cols[i];
    const d = this.buf;
    for (let yy = y0; yy < y1; yy++) {
      let o = (yy * 160 + x0) * 4;
      for (let xx = x0; xx < x1; xx++) {
        d[o] = c[0];
        d[o + 1] = c[1];
        d[o + 2] = c[2];
        d[o + 3] = 255;
        o += 4;
      }
    }
  }

  dither(x, y, w, h, a, b) {
    const x0 = Math.max(0, x | 0);
    const y0 = Math.max(0, y | 0);
    const x1 = Math.min(160, (x | 0) + (w | 0));
    const y1 = Math.min(144, (y | 0) + (h | 0));
    for (let yy = y0; yy < y1; yy++) {
      for (let xx = x0; xx < x1; xx++) {
        this.pset(xx, yy, ((xx + yy) & 1) === 0 ? a : b);
      }
    }
  }

  blit(spr, x, y, flip = false, scale = 1) {
    if (!spr) return;
    const { w, h, data } = spr;
    x |= 0;
    y |= 0;
    for (let yy = 0; yy < h; yy++) {
      for (let xx = 0; xx < w; xx++) {
        const sx = flip ? w - 1 - xx : xx;
        const ci = data[yy * w + sx];
        if (ci === 255) continue;
        if (scale === 1) this.pset(x + xx, y + yy, ci);
        else this.rect(x + xx * scale, y + yy * scale, scale, scale, ci);
      }
    }
  }

  present() {
    this.ctx.putImageData(this.img, 0, 0);
  }
}

export function makeSprite(w, h, draw) {
  const data = new Uint8Array(w * h);
  data.fill(255);
  const p = (x, y, c) => {
    if (c === 255 || x < 0 || y < 0 || x >= w || y >= h) return;
    data[(y | 0) * w + (x | 0)] = c;
  };
  const rect = (x, y, rw, rh, c) => {
    for (let yy = 0; yy < rh; yy++) {
      for (let xx = 0; xx < rw; xx++) p(x + xx, y + yy, c);
    }
  };
  draw({ p, rect, w, h });
  return { w, h, data };
}

export function spriteFromRows(rows) {
  const h = rows.length;
  const w = rows[0].length;
  const data = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    const row = rows[y];
    if (row.length !== w) {
      throw new Error("sprite row " + y + " width " + row.length + " != " + w);
    }
    for (let x = 0; x < w; x++) {
      const ch = row[x];
      data[y * w + x] = ch === "." ? 255 : ch.charCodeAt(0) - 48;
    }
  }
  return { w, h, data };
}
