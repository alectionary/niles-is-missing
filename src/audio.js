// Original 4-channel chiptune: pulse, pulse, wave, noise. No samples.

const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

function midi(s) {
  const m = s.match(/^([A-G])([#b]?)(\d)$/);
  if (!m) throw new Error("bad note " + s);
  let n = PC[m[1]];
  if (m[2] === "#") n += 1;
  if (m[2] === "b") n -= 1;
  return (parseInt(m[3], 10) + 1) * 12 + n;
}

function freq(m) {
  return 440 * 2 ** ((m - 69) / 12);
}

function parseNotes(str) {
  return str
    .replace(/\|/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => (t === "." || t === "R" ? 0 : midi(t)));
}

function parseDrum(str) {
  return str
    .replace(/\|/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => (t === "K" ? 3 : t === "S" ? 2 : t === "H" ? 1 : 0));
}

function fit(song) {
  const n = Math.max(song.p1.length, song.p2.length, song.wav.length, song.noi.length);
  for (const k of ["p1", "p2", "wav", "noi"]) {
    while (song[k].length < n) song[k].push(0);
  }
  song.len = n;
  return song;
}

function song(bpm8, loop, p1, p2, wav, noi) {
  return fit({
    bpm8,
    loop,
    p1: parseNotes(p1),
    p2: parseNotes(p2),
    wav: parseNotes(wav),
    noi: parseDrum(noi),
  });
}

const SONGS = {
  title: song(
    372,
    true,
    `
    Eb4 . G4 Bb4 . G4 | C5 Bb4 G4 Eb4 . . | F4 . Ab4 C5 . Ab4 | B3 F4 D4 B3 . .
    Eb4 G4 Bb4 C5 . G4 | Ab4 G4 Eb4 C4 . . | D4 F4 G4 B4 . G4 | C5 . Eb4 . C4 .
    `,
    `
    . . Eb4 . G4 . | . Eb4 . G4 . Bb4 | . . F4 . Ab4 . | . . G4 . D4 .
    . . Eb4 . G4 . | . . Ab4 . C4 . | . . G4 . D4 . | . . Eb4 . G4 .
    `,
    `
    C2 . . G2 . . | C2 . . Eb2 . . | F2 . . C2 . . | G2 . . D2 . .
    C2 . . G2 . . | Ab2 . . Eb2 . . | G2 . . D2 . . | C2 . . G2 C3 .
    `,
    `
    K . H . H . | K . H . S . | K . H . H . | K . S . H .
    K . H . H . | K . H . S . | K . H . H . | K . H . S .
    `,
  ),
  explore: song(
    210,
    true,
    `
    Eb4 . . G4 . Bb4 . . | C5 . Bb4 . G4 . Eb4 . | F4 . . Ab4 . G4 . . | Eb4 . . D4 . C4 . .
    G4 . Bb4 . C5 . . . | Ab4 . . G4 . Eb4 . . | F4 G4 . D4 . . B3 . | C4 . . . Eb4 . . .
    `,
    `
    . Eb4 . G4 . Bb4 . . | . G4 . Eb4 . C4 . . | . F4 . Ab4 . C5 . . | . G4 . B3 . D4 . .
    . Eb4 . G4 . Bb4 . . | . C5 . Ab4 . Eb4 . . | . F4 . D4 . G4 . . | . C4 . E4 . G4 . .
    `,
    `
    C2 . G2 . C2 . E2 . | A2 . E2 . A2 . C3 . | F2 . C3 . A2 . F2 . | G2 . D2 . B2 . G2 .
    C2 . G2 . Eb2 . C2 . | Ab2 . Eb2 . C2 . Ab2 . | G2 . D3 . B2 . G2 . | C2 . G2 . C3 . . .
    `,
    `
    K . . H . . S . | K . . H . . S . | K . H . . . S . | K . . H S . . H
    K . . H . . S . | K . . H . . S . | K . H . . . S . | K . . . H . . .
    `,
  ),
  battle: song(
    480,
    true,
    `
    C4 . Eb4 . G4 Eb4 C4 . | Bb3 . D4 . F4 D4 Bb3 . | C4 Eb4 G4 Bb4 C5 . G4 . | Eb4 . D4 . C4 . . .
    C4 . Eb4 . G4 . Bb4 . | C5 . Bb4 G4 Eb4 C4 . . | F4 . A4 . C5 A4 F4 . | G4 F4 Eb4 D4 C4 . . .
    `,
    `
    G3 . . Bb3 . . Eb4 . | F3 . . A3 . . D4 . | Eb3 . G3 . Bb3 . C4 . | G3 . Bb3 . C4 . . .
    G3 . Bb3 . Eb4 . G4 . | Eb4 . C4 . Bb3 . G3 . | A3 . C4 . F4 . A4 . | G3 . B3 . D4 . G4 .
    `,
    `
    C2 . G2 . C2 . G2 . | Bb2 . F2 . Bb2 . F2 . | Ab2 . Eb2 . G2 . D2 . | C2 . G2 . C3 . G2 .
    C2 . G2 . C2 . G2 . | Ab2 . Eb2 . Bb2 . F2 . | F2 . C2 . G2 . D2 . | C2 . G2 . C2 . . .
    `,
    `
    K . H . S . H . | K . H . S . H . | K . H K S . H . | K H S H K . H .
    K . H . S . H . | K . H . S . H . | K . H K S . H . | K . S . H . . .
    `,
  ),
  boss: song(
    520,
    true,
    `
    C4 . Db4 . D4 . Eb4 . | C4 . . Eb4 . G4 . . | Bb3 . B3 . C4 . Db4 . | C4 . G3 . Eb3 . . .
    C4 Eb4 . G4 . Bb4 . . | Ab3 . . A3 . Bb3 . . | G3 . Bb3 . Db4 . C4 . | C4 . . . Eb4 . . .
    `,
    `
    Eb3 . G3 . C4 . G3 . | Eb3 . G3 . Bb3 . G3 . | Db3 . F3 . Ab3 . F3 . | C3 . Eb3 . G3 . Eb3 .
    Eb3 . G3 . Bb3 . G3 . | F3 . Ab3 . C4 . Ab3 . | D3 . F3 . Ab3 . G3 . | C3 . Eb3 . G3 . C4 .
    `,
    `
    C2 . . C2 . . G2 . | C2 . . Ab1 . . G1 . | Bb1 . . F1 . . G1 . | C2 . . G1 . . C2 .
    C2 . . G1 . . C2 . | F1 . . C2 . . Ab1 . | G1 . . D2 . . G1 . | C2 . . G1 . . C2 .
    `,
    `
    K . H . S . H K | K . H . S . H . | K H K . S . H . | K . S . H K . .
    K . H . S . H K | K . H . S . H . | K H K . S . H . | K . S . . . . .
    `,
  ),
  clear: song(
    420,
    false,
    `C4 E4 G4 C5 E5 G5 C5 . . . . . . . . .`,
    `. . E4 G4 C5 E5 . . . . . . . . . .`,
    `C3 . G3 . C3 . E3 . . . . . . . . .`,
    `K . . H S . H . . . . . . . . .`,
  ),
  ending: song(
    240,
    true,
    `
    E4 . G4 . C5 . . . | B4 . C5 . D5 . . . | E5 . C5 . G4 . E4 . | D4 . B3 . C4 . . .
    `,
    `
    G3 . C4 . E4 . . . | F3 . G3 . B3 . . . | C4 . G3 . E3 . C4 . | G3 . B3 . C4 . . .
    `,
    `
    C2 . G2 . C2 . E2 . | G2 . D2 . G2 . B2 . | A2 . E2 . F2 . G2 . | C2 . G2 . C3 . . .
    `,
    `
    K . . H . . S . | K . . H . . S . | K . . H . . S . | K . . . H . . .
    `,
  ),
  over: song(
    280,
    false,
    `G3 . Eb3 . C3 . . . . . . .`,
    `Eb3 . C3 . G2 . . . . . . .`,
    `C2 . G2 . C2 . . . . . . .`,
    `K . S . K . . . . . . .`,
  ),
};

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.song = null;
    this.songId = null;
    this.playing = false;
    this.step = 0;
    this.nextTime = 0;
    this.hold = false;
    this.queued = null;
    this.timer = null;
    this.master = null;
  }

  unlock() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    if (!this.ctx) {
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.2;
      this.master.connect(this.ctx.destination);
      this.noise = this.makeNoise();
      this.waves = {
        0.125: this.square(0.125),
        0.25: this.square(0.25),
        0.5: this.square(0.5),
      };
    }
    if (this.ctx.state === "suspended") this.ctx.resume();
    if (this.queued) {
      const q = this.queued;
      this.queued = null;
      this.songId = null;
      this.play(q);
    }
    return true;
  }

  square(duty) {
    const n = 48;
    const real = new Float32Array(n);
    const imag = new Float32Array(n);
    for (let i = 1; i < n; i++) {
      imag[i] = (2 * Math.sin(Math.PI * i * duty)) / (i * Math.PI);
    }
    return this.ctx.createPeriodicWave(real, imag, { disableNormalization: false });
  }

  makeNoise() {
    const len = 2 * this.ctx.sampleRate;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    let s = 1;
    for (let i = 0; i < len; i++) {
      s = (s * 16807) % 2147483647;
      data[i] = s / 2147483647 * 2 - 1;
    }
    return buf;
  }

  setMuted(m) {
    this.muted = m;
    if (this.master) this.master.gain.value = m ? 0 : 0.2;
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  setHold(on) {
    this.hold = on;
    if (!on && this.ctx) this.nextTime = this.ctx.currentTime + 0.04;
  }

  play(id) {
    if (!SONGS[id]) return;
    if (!this.ctx) {
      this.queued = id;
      return;
    }
    if (this.songId === id && this.playing && SONGS[id].loop) return;
    this.songId = id;
    this.song = SONGS[id];
    this.step = 0;
    this.playing = true;
    this.nextTime = this.ctx.currentTime + 0.05;
    this.ensureTimer();
  }

  ensureTimer() {
    if (this.timer) return;
    this.timer = window.setInterval(() => this.pump(), 25);
  }

  pump() {
    if (!this.ctx || !this.playing || !this.song || this.hold) return;
    const stepDur = 60 / this.song.bpm8;
    while (this.nextTime < this.ctx.currentTime + 0.08) {
      this.fireStep(this.nextTime, stepDur);
      this.step += 1;
      this.nextTime += stepDur;
      if (this.step >= this.song.len) {
        if (this.song.loop) this.step = 0;
        else {
          this.playing = false;
          break;
        }
      }
    }
  }

  fireStep(t, dur) {
    const i = this.step;
    const s = this.song;
    if (s.p1[i]) this.tone(freq(s.p1[i]), t, dur * 0.9, 0.5, 0.16);
    if (s.p2[i]) this.tone(freq(s.p2[i]), t, dur * 0.85, 0.25, 0.07);
    if (s.wav[i]) this.tone(freq(s.wav[i]), t, dur * 0.95, "tri", 0.18);
    const d = s.noi[i];
    if (d === 3) this.noiseHit(t, 0.08, 180, 0.2);
    else if (d === 2) this.noiseHit(t, 0.1, 900, 0.14);
    else if (d === 1) this.noiseHit(t, 0.03, 4000, 0.06);
  }

  tone(f, t, dur, duty, vol) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    if (duty === "tri") o.type = "triangle";
    else o.setPeriodicWave(this.waves[duty] || this.waves[0.5]);
    o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.001, vol), t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.03, dur));
    o.connect(g);
    g.connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  noiseHit(t, dur, center, vol) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const f = this.ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.setValueAtTime(center, t);
    f.Q.value = 0.7;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.001, vol), t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(this.master);
    src.start(t);
    src.stop(t + dur + 0.02);
  }

  sfx(kind) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    if (kind === "blip") this.tone(740, t, 0.03, 0.125, 0.08);
    else if (kind === "punch") this.noiseHit(t, 0.05, 320, 0.22);
    else if (kind === "kick") this.noiseHit(t, 0.08, 180, 0.24);
    else if (kind === "cork") {
      this.noiseHit(t, 0.04, 1800, 0.18);
      this.tone(880, t, 0.06, 0.5, 0.08);
    }
    else if (kind === "clink") {
      this.tone(1480, t, 0.07, 0.25, 0.1);
      this.tone(1960, t + 0.04, 0.08, 0.125, 0.06);
    }
    else if (kind === "hurt") this.tone(140, t, 0.16, 0.5, 0.16);
    else if (kind === "special") {
      this.tone(523, t, 0.08, 0.25, 0.1);
      this.tone(659, t + 0.06, 0.1, 0.25, 0.1);
      this.tone(784, t + 0.12, 0.12, 0.5, 0.1);
    }
    else if (kind === "collect") this.sfx("clink");
  }
}
