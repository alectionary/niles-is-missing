import { text } from "./font.js";
import { drawCombatBg, LANE_FEET } from "./backdrops.js";
import { SPR } from "./sprites.js";

const KIND = {
  thug: { speed: 0.62, range: 16, dmg: 1, score: 100, spr: "thug", atkSpr: "thugAtk", hp: 3 },
  som: { speed: 0.32, range: 86, dmg: 1, score: 150, spr: "som", atkSpr: "som", hp: 4, shoot: true },
  cork: { speed: 0.7, range: 16, dmg: 1, score: 160, spr: "cork", atkSpr: "cork", hp: 4, charge: true },
  boss_som: { speed: 0.4, range: 22, dmg: 1, score: 800, spr: "boss", atkSpr: "boss", hp: 12, shoot: true, slam: true, boss: true, name: "HEAD SOMMELIER" },
  boss_cork: { speed: 0.55, range: 20, dmg: 1, score: 900, spr: "boss", atkSpr: "boss", hp: 14, slam: true, boss: true, name: "CORK CAPTAIN" },
  boss_broker: { speed: 0.48, range: 22, dmg: 1, score: 1500, spr: "boss", atkSpr: "boss", hp: 16, shoot: true, slam: true, boss: true, name: "THE BROKER" },
};

const ATTACK = {
  punch: { dur: 16, hit: 5, reach: 26, dmg: 1, knock: 2.2 },
  kick: { dur: 20, hit: 7, reach: 32, dmg: 2, knock: 3.2 },
  jump: { dur: 26, hit: 9, reach: 28, dmg: 2, knock: 3.4 },
};

export function initCombat(game) {
  const spec = game.levelDef().combat;
  game.combatSpec = spec;
  game.enemies = [];
  game.shots = [];
  game.drops = [];
  game.wave = 0;
  game.between = 30;
  game.clearT = 0;
  game.px = 40;
  game.plane = 1;
  game.facing = 1;
  game.atk = null;
  game.jumpH = 0;
  game.iframes = 24;
  game.hurtT = 0;
  game.hp = game.maxHp;
  game.dead = false;
  game.specialT = 0;
  game.eddieCd = 80;
  game.combo = 0;
  game.comboT = 0;
  game.hintT = 160;
  game.windT = 0;
  game.windDir = 1;
  game.part = 2;
  game.atkSeq = 1;
}

export function updateCombat(game) {
  const inp = game.input;
  if (game.iframes > 0) game.iframes--;
  if (game.hurtT > 0) game.hurtT--;
  if (game.specialT > 0) game.specialT--;
  if (game.eddieCd > 0) game.eddieCd--;
  if (game.comboT > 0) game.comboT--;
  else game.combo = 0;
  if (game.hintT > 0) game.hintT--;

  if (!game.dead && game.hurtT === 0) updatePlayer(game, inp);
  updateEnemies(game);
  updateShots(game);
  updateDrops(game);
  updateWaves(game);
  if (game.combatSpec.wind) updateWind(game);
  separate(game);
  if (game.dead) game.onGameOver();
}

function updatePlayer(game, inp) {
  if (game.atk) {
    const a = game.atk;
    const spec = ATTACK[a.kind];
    a.t += 1;
    if (a.kind === "jump") {
      game.px += game.facing * 1.15;
      game.jumpH = Math.sin((a.t / spec.dur) * Math.PI) * 18;
    }
    if (!a.did && a.t >= spec.hit) {
      a.did = true;
      let dmg = spec.dmg;
      if (a.kind === "punch") {
        game.combo = game.comboT > 0 ? Math.min(3, game.combo + 1) : 1;
        game.comboT = 28;
        if (game.combo >= 3) dmg = 2;
      } else {
        game.combo = 0;
      }
      strike(game, spec.reach, dmg, spec.knock);
      game.audio.sfx(a.kind === "punch" ? "punch" : "kick");
    }
    if (a.t >= spec.dur) {
      game.atk = null;
      game.jumpH = 0;
    }
    clampX(game);
    return;
  }
  game.jumpH = 0;
  const down = inp.pressed("down");
  const jump = (inp.just.a && inp.pressed("b")) || (inp.just.b && inp.pressed("a"));
  if (jump) beginAtk(game, "jump");
  else if (inp.just.b && down) bonMot(game);
  else if (inp.just.a && down && game.hasEddie) eddieLunge(game);
  else if (inp.just.a) beginAtk(game, "punch");
  else if (inp.just.b) beginAtk(game, "kick");
  else {
    if (inp.just.up && game.plane > 0) game.plane -= 1;
    if (inp.just.down && game.plane < 2) game.plane += 1;
    if (inp.pressed("left")) {
      game.px -= 1.25;
      game.facing = -1;
    }
    if (inp.pressed("right")) {
      game.px += 1.25;
      game.facing = 1;
    }
    if (!inp.pressed("left") && !inp.pressed("right")) {
      const near = nearestSame(game, 80);
      if (near) game.facing = near.x >= game.px ? 1 : -1;
    }
  }
  clampX(game);
  if (game.hasEddie && game.eddieCd === 0) {
    const near = nearestSame(game, 42);
    if (near) eddieLunge(game);
  }
}

function beginAtk(game, kind) {
  game.atkSeq += 1;
  game.atk = { kind, t: 0, did: false, id: game.atkSeq };
}

function bonMot(game) {
  if (game.specialT > 0) return;
  game.specialT = game.witBonus ? 110 : 180;
  game.shots.push({
    x: game.px + game.facing * 10,
    plane: game.plane,
    vx: game.facing * 2.6,
    friendly: true,
    dmg: 2,
    life: 46,
    kind: "wit",
    hit: new Set(),
  });
  game.audio.sfx("special");
}

function eddieLunge(game) {
  if (!game.hasEddie || game.eddieCd > 0) return;
  game.eddieCd = 120;
  const e = nearestSame(game, 56);
  if (!e) return;
  e.hp -= 1;
  e.flinch = 10;
  e.kx = Math.sign(e.x - game.px) * 2 || game.facing * 2;
  game.audio.sfx("kick");
  game.score = Math.min(999999, game.score + 10);
  if (e.hp <= 0) reward(game, e);
}

function nearestSame(game, reach) {
  let best = null;
  let bestD = reach;
  for (const e of game.enemies) {
    if (e.hp <= 0 || e.plane !== game.plane) continue;
    const d = Math.abs(e.x - game.px);
    if (d < bestD) {
      best = e;
      bestD = d;
    }
  }
  return best;
}

function strike(game, reach, dmg, knock) {
  for (const e of game.enemies) {
    if (e.hp <= 0 || e.plane !== game.plane) continue;
    const dx = e.x - game.px;
    if (Math.abs(dx) > reach) continue;
    if (Math.abs(dx) > 8 && Math.sign(dx) !== game.facing) continue;
    e.hp -= dmg;
    e.flinch = 12;
    e.atk = 0;
    e.kx = game.facing * knock;
    e.flash = 4;
    game.shake = 3;
    game.flash = 2;
    game.score = Math.min(999999, game.score + 10);
    if (e.hp <= 0) reward(game, e);
  }
  for (const shot of game.shots) {
    if (shot.friendly || shot.plane !== game.plane) continue;
    const dx = shot.x - game.px;
    if (Math.abs(dx) < reach && (Math.abs(dx) < 8 || Math.sign(dx) === game.facing)) {
      shot.life = 0;
      game.audio.sfx("cork");
    }
  }
}

function reward(game, e) {
  if (e.rewarded) return;
  e.rewarded = true;
  e.hp = 0;
  game.score = Math.min(999999, game.score + e.score);
  game.drops.push({ x: e.x, plane: e.plane, age: 0 });
  game.audio.sfx("cork");
}

function clampX(game) {
  if (game.px < 16) game.px = 16;
  if (game.px > 146) game.px = 146;
}

function updateEnemies(game) {
  for (const e of game.enemies) {
    if (e.hp <= 0) continue;
    if (e.boss && !e.phase2 && e.hp <= e.max / 2) {
      e.phase2 = true;
      e.speed *= 1.3;
      e.slamCd = 70;
      game.shake = 4;
    }
    if (e.flinch > 0) {
      e.flinch--;
      e.x += e.kx;
      e.kx *= 0.6;
      e.x = Math.max(18, Math.min(148, e.x));
      continue;
    }
    if (e.tele > 0) {
      e.tele--;
      if (e.tele === 0 && e.plane === game.plane && Math.abs(e.x - game.px) < 36) {
        hurtPlayer(game, e.dmg);
      }
      continue;
    }
    if (e.slam) {
      e.slamCd--;
      if (e.slamCd <= 0) {
        e.tele = 34;
        e.slamCd = e.phase2 ? 110 : 190;
      }
    }
    if (e.atk > 0) {
      e.atk--;
      if (e.atk === 12 && e.plane === game.plane && Math.abs(game.px - e.x) < e.range + 8) {
        hurtPlayer(game, e.dmg);
      }
      continue;
    }
    think(game, e);
  }
}

function think(game, e) {
  const dx = game.px - e.x;
  e.face = dx >= 0 ? 1 : -1;
  if (e.wait > 0) {
    e.wait--;
    if (Math.abs(dx) > 10) e.x += Math.sign(dx) * e.speed * 0.75;
    return;
  }
  if (e.plane < game.plane && game.tick % 14 === 0) e.plane++;
  else if (e.plane > game.plane && game.tick % 14 === 0) e.plane--;
  const same = e.plane === game.plane;
  const dist = Math.abs(dx);
  if (e.shoot) {
    e.shootCd--;
    if (same && dist > 28 && dist < 96 && e.shootCd <= 0) {
      e.shootCd = e.phase2 ? 70 : 105;
      game.shots.push({
        x: e.x + e.face * 8,
        plane: e.plane,
        vx: e.face * 1.8,
        friendly: false,
        dmg: 1,
        life: 80,
        kind: "cork",
      });
      game.audio.sfx("cork");
    }
    if (same && dist < 34) e.x -= e.face * 0.45;
    else if (dist > 8) e.x += Math.sign(dx) * e.speed;
  } else {
    let speed = e.speed;
    if (e.charge && same && dist < 78 && dist > e.range) speed = 1.45;
    if (same && dist <= e.range) e.atk = 30;
    else if (dist > 6) e.x += Math.sign(dx) * speed;
  }
  e.x = Math.max(18, Math.min(150, e.x));
}

function updateShots(game) {
  for (const shot of game.shots) {
    shot.x += shot.vx;
    shot.life--;
    if (shot.friendly) {
      for (const e of game.enemies) {
        if (e.hp <= 0 || e.plane !== shot.plane) continue;
        if (shot.hit && shot.hit.has(e)) continue;
        if (Math.abs(e.x - shot.x) < 12) {
          if (shot.hit) shot.hit.add(e);
          e.hp -= shot.dmg;
          e.flinch = 8;
          e.kx = Math.sign(shot.vx) * 2;
          game.score = Math.min(999999, game.score + 10);
          if (!shot.hit) shot.life = 0;
          if (e.hp <= 0) reward(game, e);
        }
      }
    } else if (shot.plane === game.plane && Math.abs(shot.x - game.px) < 10) {
      hurtPlayer(game, shot.dmg);
      shot.life = 0;
    }
  }
  game.shots = game.shots.filter((s) => s.life > 0 && s.x > -8 && s.x < 170);
}

function updateDrops(game) {
  const keep = [];
  for (const d of game.drops) {
    d.age++;
    if (d.age > 14) {
      if (d.plane < game.plane) d.plane++;
      else if (d.plane > game.plane) d.plane--;
      if (Math.abs(d.x - game.px) > 3) d.x += Math.sign(game.px - d.x) * 1.7;
    }
    if (d.plane === game.plane && Math.abs(d.x - game.px) < 20) {
      game.bottles = Math.min(999, game.bottles + 1);
      game.score = Math.min(999999, game.score + 50);
      game.audio.sfx("clink");
    } else keep.push(d);
  }
  game.drops = keep;
}

function updateWaves(game) {
  const alive = game.enemies.some((e) => e.hp > 0);
  game.enemies = game.enemies.filter((e) => e.hp > 0);
  if (alive) {
    game.between = 0;
    game.clearT = 0;
    return;
  }
  const waves = game.combatSpec.waves;
  if (game.wave < waves.length) {
    game.between++;
    if (game.between > 36) {
      spawnWave(game, waves[game.wave]);
      game.wave += 1;
      game.between = 0;
    }
    return;
  }
  if (game.drops.length > 0) return;
  game.clearT++;
  if (game.clearT > 36) game.onCombatWin();
}

function spawnWave(game, wave) {
  for (const f of wave) {
    const k = KIND[f.type];
    const hp = f.hp || k.hp;
    game.enemies.push({
      type: f.type,
      plane: f.plane,
      x: f.x,
      hp,
      max: hp,
      speed: k.speed,
      range: k.range,
      dmg: k.dmg,
      score: k.score,
      spr: k.spr,
      atkSpr: k.atkSpr,
      shoot: !!k.shoot,
      slam: !!k.slam,
      charge: !!k.charge,
      boss: !!k.boss,
      name: k.name || "",
      shootCd: 70,
      slamCd: k.slam ? 150 : 0,
      tele: 0,
      atk: 0,
      wait: 28,
      flinch: 0,
      kx: 0,
      face: -1,
      phase2: false,
      flash: 0,
      rewarded: false,
    });
  }
}

function updateWind(game) {
  game.windT++;
  if (game.windT % 220 === 0) game.windDir *= -1;
  const blowing = game.windT % 220 < 28;
  if (!blowing) return;
  game.px += game.windDir * 0.45;
  clampX(game);
  for (const e of game.enemies) e.x = Math.max(18, Math.min(150, e.x + game.windDir * 0.35));
}

function separate(game) {
  const list = game.enemies;
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      const a = list[i];
      const b = list[j];
      if (a.plane !== b.plane) continue;
      const dx = b.x - a.x;
      if (Math.abs(dx) < 14) {
        const push = dx === 0 ? 1 : Math.sign(dx);
        a.x -= push * 0.4;
        b.x += push * 0.4;
      }
    }
  }
}

function hurtPlayer(game, dmg) {
  if (game.iframes > 0 || game.hp <= 0) return;
  game.hp = Math.max(0, game.hp - dmg);
  game.iframes = 46;
  game.hurtT = 16;
  game.atk = null;
  game.jumpH = 0;
  game.shake = 5;
  game.flash = 3;
  game.audio.sfx("hurt");
  if (game.hp <= 0) game.dead = true;
}

export function drawCombat(game) {
  const s = game.screen;
  drawCombatBg(s, game.combatSpec.bg);
  for (const e of game.enemies) {
    if (e.tele > 0 && game.tick & 4) {
      s.rect(0, LANE_FEET[e.plane] - 3, 160, 2, 3);
    }
  }
  const drawables = [];
  for (const d of game.drops) {
    drawables.push({ plane: d.plane, y: LANE_FEET[d.plane], draw: () => {
      s.blit(SPR.bottle, Math.round(d.x - 3), LANE_FEET[d.plane] - 12, false);
    } });
  }
  for (const e of game.enemies) {
    drawables.push({ plane: e.plane, y: LANE_FEET[e.plane], draw: () => drawEnemy(s, game, e) });
  }
  if (!(game.iframes > 0 && game.tick & 2)) {
    drawables.push({ plane: game.plane, y: LANE_FEET[game.plane] + 1, draw: () => drawHero(s, game) });
  }
  if (game.hasEddie) {
    const ex = game.px - game.facing * 16;
    drawables.push({
      plane: game.plane,
      y: LANE_FEET[game.plane] - 1,
      draw: () => s.blit(SPR.eddie, Math.round(ex - 7), LANE_FEET[game.plane] - 14, game.facing < 0),
    });
  }
  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) d.draw();
  for (const shot of game.shots) {
    const y = LANE_FEET[shot.plane] - 12;
    if (shot.kind === "wit") {
      s.rect(shot.x - 6, y, 10, 6, 0);
      s.rect(shot.x - 2, y - 2, 4, 10, 3);
    } else {
      s.blit(SPR.corkBit, Math.round(shot.x), y, false);
    }
  }
  const boss = game.enemies.find((e) => e.boss);
  if (boss) {
    text(s, boss.name, 4, 18, 3);
    s.rect(4, 26, 60, 4, 3);
    s.rect(5, 27, Math.max(0, Math.ceil(58 * boss.hp / boss.max)), 2, 0);
  }
  for (let i = 0; i < game.maxHp; i++) {
    s.rect(4 + i * 6, 136, 5, 5, i < game.hp ? 3 : 1);
  }
  const ready = game.specialT <= 0;
  text(s, ready ? "WIT" : "WIT", 132, 136, ready ? 3 : 2);
  if (game.hintT > 0) {
    s.rect(0, 16, 160, 8, 0);
    text(s, "Z PUNCH  X KICK  ZX JUMP", 2, 17, 3);
  }
  if (game.combatSpec.wind && game.windT % 220 < 28) {
    text(s, game.windDir > 0 ? "WIND >" : "< WIND", 58, 18, 3);
  }
}

function drawHero(s, game) {
  const feet = LANE_FEET[game.plane];
  let spr = SPR.fr;
  if (game.hurtT > 0) spr = SPR.frHurt;
  else if (game.atk && game.atk.kind === "punch") spr = SPR.frPunch;
  else if (game.atk && game.atk.kind === "kick") spr = SPR.frKick;
  else if (game.atk && game.atk.kind === "jump") spr = SPR.frJump;
  else if ((game.input.pressed("left") || game.input.pressed("right")) && game.tick & 8) spr = SPR.frWalk;
  s.rect(game.px - 6, feet - 2, 12, 2, 3);
  s.blit(spr, Math.round(game.px - spr.w / 2), Math.round(feet - spr.h - game.jumpH), game.facing < 0);
}

function drawEnemy(s, game, e) {
  if (e.flinch > 0 && game.tick & 2) return;
  const feet = LANE_FEET[e.plane];
  const spr = e.atk > 12 ? SPR[e.atkSpr] : SPR[e.spr];
  s.rect(e.x - 6, feet - 2, spr.w > 16 ? 14 : 12, 2, 3);
  s.blit(spr, Math.round(e.x - spr.w / 2), feet - spr.h, e.face < 0);
}
