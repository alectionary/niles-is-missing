import { Game } from "./game.js";
import { PORTRAIT } from "./sprites.js";

const canvas = document.querySelector("#lcd");
const statusEl = document.querySelector("#status");
const sayEl = document.querySelector("#say");
const game = new Game(canvas, statusEl, sayEl);

function handheld() {
  return window.matchMedia("(max-width: 900px), (max-height: 520px) and (orientation: landscape)").matches;
}

function fit() {
  const well = document.querySelector(".well");
  if (!well) return;
  let availW = well.clientWidth;
  let availH = well.clientHeight;
  if (handheld()) {
    const bar = document.querySelector(".handbar");
    const barH = bar ? bar.offsetHeight : 44;
    const landscape = window.matchMedia("(max-height: 520px) and (orientation: landscape)").matches;
    if (landscape) {
      availW = Math.max(160, window.innerWidth - 340);
      availH = Math.max(144, window.innerHeight - barH - 48);
    } else {
      availW = Math.max(160, window.innerWidth - 24);
      availH = Math.max(144, window.innerHeight - barH - 250);
    }
  }
  let scale = Math.max(1, Math.floor(availW / 160));
  if (handheld()) scale = Math.min(scale, Math.max(1, Math.floor(availH / 144)));
  canvas.style.width = 160 * scale + "px";
  canvas.style.height = 144 * scale + "px";
}

function paintCameo() {
  const cameo = document.querySelector("#cameo");
  if (!cameo) return;
  const ctx = cameo.getContext("2d");
  const spr = PORTRAIT.frasier;
  const pal = game.screen.base;
  ctx.imageSmoothingEnabled = false;
  const scale = 4;
  for (let y = 0; y < spr.h; y++) {
    for (let x = 0; x < spr.w; x++) {
      const i = spr.data[y * spr.w + x];
      if (i === 255) continue;
      const c = pal[i];
      ctx.fillStyle = "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")";
      ctx.fillRect(x * scale, y * scale, scale, scale);
    }
  }
}

game.setPalette(game.palId);
game.start();
fit();
requestAnimationFrame(fit);
paintCameo();
window.addEventListener("resize", fit);
window.visualViewport && window.visualViewport.addEventListener("resize", fit);

document.querySelectorAll("[data-pal]").forEach((btn) => {
  btn.addEventListener("click", () => {
    game.audio.unlock();
    game.audio.play(game.state === "combat" ? (game.levelDef().combat.boss ? "boss" : "battle") : game.state === "explore" ? "explore" : "title");
    game.setPalette(btn.dataset.pal);
    paintCameo();
  });
});

function syncMute() {
  const muted = game.audio.muted;
  document.querySelectorAll("[data-mute]").forEach((btn) => {
    btn.setAttribute("aria-pressed", muted ? "true" : "false");
  });
  const desk = document.querySelector("#mute");
  if (desk) desk.textContent = muted ? "SOUND OFF" : "SOUND ON";
  const mob = document.querySelector("#mute-mobile");
  if (mob) mob.textContent = muted ? "OFF" : "SOUND";
}

document.querySelectorAll("[data-mute]").forEach((btn) => {
  btn.addEventListener("click", () => {
    game.audio.unlock();
    game.audio.toggleMute();
    syncMute();
  });
});

const palCycle = document.querySelector("#pal-cycle");
if (palCycle) {
  palCycle.addEventListener("click", () => {
    game.audio.unlock();
    game.cyclePalette();
    paintCameo();
  });
}

const infoOpen = document.querySelector("#info-open");
const infoClose = document.querySelector("#info-close");
function setSheet(open) {
  document.body.classList.toggle("sheet-open", open);
  if (infoOpen) infoOpen.setAttribute("aria-expanded", open ? "true" : "false");
}
if (infoOpen) infoOpen.addEventListener("click", () => setSheet(true));
if (infoClose) infoClose.addEventListener("click", () => setSheet(false));

window.addEventListener("pointerdown", () => {
  game.audio.unlock();
  if (game.state === "boot" || game.state === "title") game.audio.play("title");
}, { once: false });
