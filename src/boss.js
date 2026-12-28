(function () {
  const FG = window.FG;
  const SFX = FG.SFX;
  const FishingEngine = FG.FishingEngine;
  if (!FishingEngine) return;

  const NOZZLE_NORM = { x: 0.9033, y: 0.3392 };
  const BOSS_MAX_HP = 50;
  const PLAYER_MAX_HP = 5;
  const VICTORY_PRIZE = 2500;

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  const proto = FishingEngine.prototype;

  proto.isBossState = function () {
    return ["BOSS_INTRO", "BOSS_FIGHT", "BOSS_DEATH", "BOSS_PLAYER_DROWNING", "BOSS_RESULT"].includes(this.state);
  };

  proto.isAllUpgradesMaxed = function () {
    const D = FG.DATA;
    return (
      this.rodLv >= D.RODS.length &&
      this.baitLv >= D.BAITS.length &&
      this.sonarLv >= D.SONAR_UPGRADES.length &&
      this.reelLv >= D.REEL_UPGRADES.length
    );
  };

  proto.getKrakenWaterY = function (layout, size) {
    return layout.waterY - size * 0.34;
  };

  proto.startBossBattle = function () {
    if (!this.isAllUpgradesMaxed()) return false;
    SFX.unlock();
    this.clearCastObjects();
    const layout = this.getLayout();
    const boatW = Math.round(clamp(layout.w * 0.135, 130, 184));
    const boatH = Math.round(boatW * (228 / 344));
    const size = Math.round(clamp(layout.w * 0.13, 138, 182));
    const waterCy = this.getKrakenWaterY(layout, size);

    this.boss = {
      hp: BOSS_MAX_HP,
      maxHp: BOSS_MAX_HP,
      phase: 1,
      size,
      side: "right",
      x: layout.w * 0.78,
      y: layout.waterY + size * 0.45,
      baseY: waterCy,
      vx: 0,
      targetX: layout.w * 0.78,
      moveState: "WATER_HOLD",
      sideTimer: 4.2,
      patrolTimer: 1.4,
      jumpCooldown: 5.5,
      leap: null,
      telegraphTimer: 0,
      pendingSide: null,
      pendingDestX: null,

      anim: "idle",
      animTimer: 0,
      throwFrame: 0,
      hurtTimer: 0,
      attackCd: 1.5,
      patternIdx: 0,
      pendingWave: null,
      facingRight: true,

      boatX: Math.round(layout.w * 0.18),
      boatVx: 0,
      boatW,
      boatH,
      boatRecoil: 0,
      playerHp: PLAYER_MAX_HP,
      playerMaxHp: PLAYER_MAX_HP,
      playerInvuln: 0,
      fireCd: 0,

      introTimer: 2.0,
      deathTimer: 2.2,
      deathBurstCd: 0,
      drownTimer: 2.4,
      drownMax: 2.4,
      drownBubbleCd: 0,
      elapsed: 0,
      shotsFired: 0,
      hitsTaken: 0,
      lightning: 0,
      victory: false,

      playerShots: [],
      hazards: [],
      bursts: [],
    };

    this.particles = [];
    this.floaters = [];
    this.ripples = [];
    this.keys.clear();
    this.pointerDown = false;
    this.state = "BOSS_INTRO";
    SFX.bossRoar();
    this.shake = 10;
    this.showBanner("KRAKEN RISES! A/D TO DODGE • SPACE TO FIRE WATER GUN", 2.6);
    this.emitState();
    return true;
  };

  proto.exitBossBattle = function () {
    this.boss = null;
    this.clearCastObjects();
    this.rollEncounter();
    this.state = "SETUP";
    this.savePersistent();
    this.emitState();
  };

  proto.getBossNozzle = function (layout) {
    const b = this.boss;
    const cx = b.boatX + b.boatW * 0.5;
    const bob = Math.sin(this.time * 2.6) * 3.5;
    const boatY = layout.waterY - b.boatH + Math.round(b.boatH * 0.19) + bob;
    const cy = boatY + b.boatH * 0.5;
    const recoilShift = b.boatRecoil * 10;
    const facing = b.facingRight ? 1 : -1;
    const lx = (NOZZLE_NORM.x - 0.5) * b.boatW - recoilShift;
    const ly = (NOZZLE_NORM.y - 0.5) * b.boatH;
    return {
      x: cx + lx * facing,
      y: cy + ly,
      cx,
      cy,
      boatY,
    };
  };

  proto.fireWaterGun = function (layout) {
    const b = this.boss;
    if (!b || b.fireCd > 0 || this.state !== "BOSS_FIGHT") return;
    const nz = this.getBossNozzle(layout);
    const tx = b.x + (Math.random() - 0.5) * 16;
    const ty = b.y + b.size * 0.04 + (Math.random() - 0.5) * 20;
    const dx = tx - nz.x;
    const dy = ty - nz.y;
    const dist = Math.max(1, Math.hypot(dx, dy));
    const speed = 800;

    b.playerShots.push({
      x: nz.x,
      y: nz.y,
      vx: (dx / dist) * speed,
      vy: (dy / dist) * speed,
      life: 1.5,
      frame: 0,
    });
    b.fireCd = 0.16;
    b.boatRecoil = 1.0;
    b.shotsFired += 1;
    SFX.waterGunShot();

    for (let i = 0; i < 3; i++) {
      this.particles.push({
        x: nz.x,
        y: nz.y,
        vx: (dx / dist) * (95 + Math.random() * 110) + (Math.random() - 0.5) * 40,
        vy: (dy / dist) * (95 + Math.random() * 110) + (Math.random() - 0.5) * 40,
        size: 3,
        color: "#b8f4ff",
        life: 0.22,
        maxLife: 0.22,
        grav: 220,
      });
    }
  };

  proto.spawnHazard = function (tx, kind, dur, apexBoost) {
    const b = this.boss;
    const layout = this.getLayout();
    const clampedX = clamp(tx, 54, layout.w - 54);
    b.hazards.push({
      sx: b.x + (b.x > clampedX ? -24 : 24),
      sy: b.y + b.size * 0.05,
      tx: clampedX,
      ty: layout.waterY,
      apexY: Math.min(layout.waterY - 175, b.y - (apexBoost || 110) - Math.random() * 35),
      t: 0,
      dur: dur,
      kind: kind || "krakenOrb",
      radius: kind === "orb" ? 28 : 34,
      hitDone: false,
    });
  };

  proto.spawnBossPattern = function (layout) {
    const b = this.boss;
    // Never fire projectiles while preparing or executing a leap slam attack
    if (b.moveState === "LEAP_TELEGRAPH" || b.moveState === "LEAP_ARC") return;
    const playerCx = b.boatX + b.boatW * 0.5;
    const predictedX = clamp(playerCx + b.boatVx * 0.18, 70, layout.w - 70);
    const p = b.phase;
    const idx = b.patternIdx++;
    b.anim = "throw";
    b.animTimer = 0.78;
    b.throwFrame = 0;

    if (p === 1) {
      if (idx % 2 === 0) {
        [-175, 0, 175].forEach((off) => this.spawnHazard(playerCx + off, "krakenOrb", 1.38, 115));
        b.attackCd = 2.45;
      } else {
        const start = b.side === "right" ? layout.w * 0.78 : layout.w * 0.22;
        const dir = b.side === "right" ? -1 : 1;
        for (let i = 0; i < 3; i++) {
          this.spawnHazard(start + dir * (layout.w * 0.22) * i, "krakenOrb", 1.30 + i * 0.22, 125);
        }
        b.attackCd = 2.55;
      }
    } else if (p === 2) {
      const m = idx % 2;
      if (m === 0) {
        // Leaves a clear safe escape lane in center or outside!
        [-255, -118, 118, 255].forEach((off, i) => {
          this.spawnHazard(predictedX + off, "krakenOrb", 1.22 + (i % 2) * 0.08, 125);
        });
        b.attackCd = 2.15;
      } else {
        [-165, 0, 165].forEach((off, i) => {
          this.spawnHazard(predictedX + off, "orb", 1.15 + i * 0.14, 135);
        });
        b.attackCd = 2.05;
      }
    } else {
      const m = idx % 3;
      if (m === 0) {
        [-245, -82, 82, 245].forEach((off) => this.spawnHazard(predictedX + off, "krakenOrb", 1.08, 130));
        b.attackCd = 1.85;
      } else if (m === 1) {
        [-170, 0, 170].forEach((off, i) => this.spawnHazard(predictedX + off, "orb", 1.02 + i * 0.12, 140));
        b.attackCd = 1.78;
      } else {
        const start = b.side === "right" ? layout.w * 0.84 : layout.w * 0.16;
        const dir = b.side === "right" ? -1 : 1;
        for (let i = 0; i < 4; i++) {
          this.spawnHazard(start + dir * i * (layout.w * 0.19), "krakenOrb", 1.05 + i * 0.18, 135);
        }
        b.attackCd = 1.98;
      }
    }
  };

  proto.beginSideSwitch = function (layout) {
    const b = this.boss;
    const nextSide = b.side === "right" ? "left" : "right";
    const destX = nextSide === "right" ? layout.w * 0.78 : layout.w * 0.22;

    // Occasional dramatic leap-slam attack from right<->left with NO projectiles!
    const shouldLeap = b.jumpCooldown <= 0 && Math.random() < (b.phase >= 2 ? 0.52 : 0.45);
    if (shouldLeap) {
      b.moveState = "LEAP_TELEGRAPH";
      b.telegraphTimer = 0.68;
      b.pendingSide = nextSide;
      b.pendingDestX = destX;
      b.pendingWave = null;
      b.hazards = [];
      b.attackCd = 1.65;
      b.anim = "idle";
      this.spawnSplash(b.x, layout.waterY, 14, "#d8f6ff");
      this.showBanner("KRAKEN LEAP! DODGE THE SPLASH ZONE!", 1.5);
    } else {
      b.side = nextSide;
      b.moveState = "SWITCH_RUN";
      b.targetX = destX;
      b.anim = "run";
      this.spawnSplash(b.x, layout.waterY, 10, "#e6a4ff");
    }
  };

  proto.damageBoss = function (hx, hy) {
    const b = this.boss;
    if (!b || this.state !== "BOSS_FIGHT") return;
    b.hp = Math.max(0, b.hp - 1);
    b.hurtTimer = 0.16;
    b.bursts.push({ x: hx, y: hy, kind: "bubble", t: 0, dur: 0.28, size: 42 });
    this.shake = Math.max(this.shake, 2.2);
    SFX.bossHit();

    if (b.hp === 33 && b.phase === 1) {
      b.phase = 2;
      b.lightning = 0.4;
      SFX.bossRoar();
      this.shake = 7;
      this.showBanner("PHASE 2 — RIPTIDE FURY!", 2.0);
    } else if (b.hp === 16 && b.phase === 2) {
      b.phase = 3;
      b.lightning = 0.55;
      SFX.bossRoar();
      this.shake = 9;
      this.showBanner("PHASE 3 — ABYSSAL WRATH!", 2.0);
    }

    if (b.hp <= 0) {
      b.victory = true;
      b.hazards = [];
      b.pendingWave = null;
      b.deathTimer = 2.2;
      b.deathBurstCd = 0;
      this.state = "BOSS_DEATH";
      this.shake = 12;
      SFX.bossDefeat();
      this.showBanner("KRAKEN DEFEATED!", 2.4);
      this.emitState();
      return;
    }
    this.emitState();
  };

  proto.damagePlayer = function (layout) {
    const b = this.boss;
    if (!b || b.playerInvuln > 0 || this.state !== "BOSS_FIGHT") return;
    b.playerHp = Math.max(0, b.playerHp - 1);
    b.hitsTaken += 1;
    b.playerInvuln = 1.45;
    this.shake = 9;
    this.hitstop = 0.05;
    SFX.playerHurt();
    this.addFloater(b.boatX + b.boatW * 0.5, layout.waterY - b.boatH - 8, "-1 HP!", "#ff705e", 1.2);

    if (b.playerHp <= 0) {
      b.hazards = [];
      b.pendingWave = null;
      b.playerShots = [];
      b.drownTimer = b.drownMax;
      b.drownBubbleCd = 0;
      b.boatVx = 0;
      this.hitstop = 0;
      this.keys.clear();
      this.pointerDown = false;
      this.state = "BOSS_PLAYER_DROWNING";
      this.spawnSplash(b.boatX + b.boatW * 0.5, layout.waterY, 22, "#c8f6ff");
      SFX.bossSplashDrop();
      this.showBanner("BOAT SINKING!", 2.0);
      this.emitState();
    } else {
      this.emitState();
    }
  };

  proto.finishBossBattle = function (victory) {
    const b = this.boss;
    const clearTime = Number(b.elapsed.toFixed(1));
    let prize = 0;
    let isBestTime = false;
    if (victory) {
      prize = VICTORY_PRIZE;
      this.wallet += prize;
      this.todayEarned += prize;
      this.persistent.bossDefeated = true;
      if (this.persistent.bestBossTime == null || clearTime < this.persistent.bestBossTime) {
        this.persistent.bestBossTime = clearTime;
        isBestTime = true;
      }
    }
    this.lastBossResult = {
      victory,
      clearTime,
      playerHp: b.playerHp,
      playerMaxHp: b.playerMaxHp,
      bossHpLeft: b.hp,
      bossMaxHp: b.maxHp,
      shotsFired: b.shotsFired,
      hitsTaken: b.hitsTaken,
      prize,
      isBestTime,
      bestBossTime: this.persistent.bestBossTime ?? null,
    };
    this.state = "BOSS_RESULT";
    this.savePersistent();
    this.emitState();
    if (this.cb.onBossResult) this.cb.onBossResult(this.lastBossResult);
  };

  proto.updateBoss = function (dt) {
    const b = this.boss;
    if (!b) return;
    const layout = this.getLayout();
    b.boatW = Math.round(clamp(layout.w * 0.135, 130, 184));
    b.boatH = Math.round(b.boatW * (228 / 344));
    b.size = Math.round(clamp(layout.w * 0.13, 138, 182));
    b.baseY = this.getKrakenWaterY(layout, b.size);

    if (b.lightning > 0) b.lightning = Math.max(0, b.lightning - dt * 1.4);
    if (b.boatRecoil > 0) b.boatRecoil = Math.max(0, b.boatRecoil - dt * 7);
    if (b.hurtTimer > 0) b.hurtTimer = Math.max(0, b.hurtTimer - dt);
    if (b.anim === "throw") b.throwFrame += dt * 10;
    if (b.animTimer > 0) {
      b.animTimer -= dt;
      if (b.animTimer <= 0 && b.moveState !== "SWITCH_RUN") b.anim = "idle";
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      p.vy += p.grav * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.r += 54 * dt;
      r.alpha -= 1.1 * dt;
      if (r.alpha <= 0) this.ripples.splice(i, 1);
    }
    for (let i = this.floaters.length - 1; i >= 0; i--) {
      const f = this.floaters[i];
      f.life -= dt;
      f.y -= 32 * dt;
      if (f.life <= 0) this.floaters.splice(i, 1);
    }
    for (let i = b.bursts.length - 1; i >= 0; i--) {
      b.bursts[i].t += dt / b.bursts[i].dur;
      if (b.bursts[i].t >= 1) b.bursts.splice(i, 1);
    }
    for (const c of this.clouds) {
      c.x += (c.speed * 2.1) * dt;
      if (c.x > layout.w + 140) c.x = -c.w - 40;
    }

    if (this.state === "BOSS_INTRO") {
      b.introTimer -= dt;
      const u = clamp(1 - b.introTimer / 2.0, 0, 1);
      b.x = layout.w * 0.78;
      b.y = lerp(layout.waterY + b.size * 0.55, b.baseY, Math.sin(u * Math.PI * 0.5));
      b.facingRight = b.x >= b.boatX + b.boatW * 0.5;
      if (this.introSplashCd === undefined || this.introSplashCd <= 0) {
        this.spawnSplash(b.x, layout.waterY, 6, "#d4f7ff");
        this.introSplashCd = 0.28;
      } else {
        this.introSplashCd -= dt;
      }
      if (b.introTimer <= 0) {
        this.state = "BOSS_FIGHT";
        b.moveState = "WATER_HOLD";
        b.anim = "idle";
        this.emitState();
      }
      return;
    }

    if (this.state === "BOSS_DEATH") {
      b.deathTimer -= dt;
      b.y += 38 * dt;
      b.deathBurstCd -= dt;
      if (b.deathBurstCd <= 0) {
        b.deathBurstCd = 0.22;
        b.bursts.push({
          x: b.x + (Math.random() - 0.5) * b.size * 0.8,
          y: b.y + (Math.random() - 0.5) * b.size * 0.6,
          kind: Math.random() < 0.5 ? "ink" : "bubble",
          t: 0,
          dur: 0.42,
          size: 58,
        });
        this.spawnSplash(b.x + (Math.random() - 0.5) * 60, layout.waterY, 8, "#e6a6ff");
      }
      if (b.deathTimer <= 0) {
        this.finishBossBattle(true);
      }
      return;
    }

    if (this.state === "BOSS_PLAYER_DROWNING") {
      b.drownTimer -= dt;
      b.drownBubbleCd -= dt;
      b.anim = "idle";
      b.y = b.baseY + Math.sin(this.time * 2.4) * 6;
      if (b.drownBubbleCd <= 0) {
        b.drownBubbleCd = 0.16;
        const cx = b.boatX + b.boatW * 0.5;
        this.spawnSplash(cx + (Math.random() - 0.5) * 32, layout.waterY, 5, "#d8f6ff");
        this.ripples.push({ x: cx, y: layout.waterY + 2, r: 10, maxR: 54, alpha: 0.85 });
      }
      if (b.drownTimer <= 0) {
        this.finishBossBattle(false);
      }
      return;
    }

    if (this.state !== "BOSS_FIGHT") return;

    b.elapsed += dt;
    if (b.fireCd > 0) b.fireCd = Math.max(0, b.fireCd - dt);
    if (b.playerInvuln > 0) b.playerInvuln = Math.max(0, b.playerInvuln - dt);
    if (b.jumpCooldown > 0) b.jumpCooldown = Math.max(0, b.jumpCooldown - dt);

    // Strictly A/D or Left/Right only (W/S disabled!)
    const left = this.keys.has("KeyA") || this.keys.has("ArrowLeft");
    const right = this.keys.has("KeyD") || this.keys.has("ArrowRight");
    const moveDir = (right ? 1 : 0) - (left ? 1 : 0);
    if (moveDir !== 0) {
      b.boatVx = clamp(b.boatVx + moveDir * 2850 * dt, -490, 490);
    } else {
      const decel = 1750 * dt;
      if (Math.abs(b.boatVx) <= decel) b.boatVx = 0;
      else b.boatVx -= Math.sign(b.boatVx) * decel;
    }
    b.boatX = clamp(b.boatX + b.boatVx * dt, 18, layout.w - b.boatW - 18);
    const boatCx = b.boatX + b.boatW * 0.5;
    b.facingRight = b.x >= boatCx;

    if (Math.abs(b.boatVx) > 120 && Math.random() < 0.35) {
      this.particles.push({
        x: boatCx - Math.sign(b.boatVx) * (b.boatW * 0.36),
        y: layout.waterY + 2,
        vx: -b.boatVx * 0.25 + (Math.random() - 0.5) * 40,
        vy: -35 - Math.random() * 45,
        size: 3,
        color: "#c8f6ff",
        life: 0.28,
        maxLife: 0.28,
        grav: 240,
      });
    }

    if (this.keys.has("Space") || this.pointerDown) {
      this.fireWaterGun(layout);
    }

    // Kraken state machine: mostly in water, switching sides Right <-> Left, occasional leap!
    const sideMin = b.side === "right" ? layout.w * 0.64 : layout.w * 0.12;
    const sideMax = b.side === "right" ? layout.w * 0.88 : layout.w * 0.36;

    if (b.moveState === "WATER_HOLD") {
      b.sideTimer -= dt;
      b.patrolTimer -= dt;
      if (b.patrolTimer <= 0 || Math.abs(b.x - b.targetX) < 10) {
        b.targetX = sideMin + Math.random() * (sideMax - sideMin);
        b.patrolTimer = 1.6 + Math.random() * 1.1;
      }
      const walkSpeed = b.phase === 1 ? 68 : b.phase === 2 ? 96 : 122;
      const dx = b.targetX - b.x;
      b.vx = clamp(dx * 2.5, -walkSpeed, walkSpeed);
      b.x += b.vx * dt;
      b.y = b.baseY + Math.sin(this.time * (2.6 + b.phase * 0.4)) * 7;
      if (b.animTimer <= 0) {
        b.anim = Math.abs(b.vx) > 20 ? "walk" : "idle";
      }
      if (b.sideTimer <= 0) {
        this.beginSideSwitch(layout);
      }
    } else if (b.moveState === "SWITCH_RUN") {
      const runSpeed = b.phase === 1 ? 245 : b.phase === 2 ? 325 : 415;
      const dx = b.targetX - b.x;
      b.vx = Math.sign(dx) * Math.min(runSpeed, Math.abs(dx) / Math.max(dt, 0.016));
      b.x += clamp(dx, -runSpeed * dt, runSpeed * dt);
      b.y = b.baseY + 8 + Math.sin(this.time * 10) * 6;
      if (b.animTimer <= 0) b.anim = "run";

      if (Math.random() < 0.45) {
        this.spawnSplash(b.x - Math.sign(b.vx) * 28, layout.waterY, 2, "#dff8ff");
      }
      if (Math.abs(dx) <= 12) {
        b.x = b.targetX;
        b.vx = 0;
        b.moveState = "WATER_HOLD";
        b.sideTimer = b.phase === 1 ? 4.4 + Math.random() * 1.2 : b.phase === 2 ? 3.4 + Math.random() * 1.0 : 2.6 + Math.random() * 0.8;
        b.patrolTimer = 0.8;
        b.anim = "idle";
        this.spawnSplash(b.x, layout.waterY, 10, "#e6a4ff");
      }
    } else if (b.moveState === "LEAP_TELEGRAPH") {
      b.telegraphTimer -= dt;
      b.vx = 0;
      b.y = b.baseY + 26 + Math.sin(this.time * 32) * 3;
      if (b.telegraphTimer <= 0) {
        b.moveState = "LEAP_ARC";
        b.leap = {
          sx: b.x,
          sy: b.baseY,
          ex: b.pendingDestX,
          ey: b.baseY,
          apexY: Math.max(198, layout.waterY - 195),
          t: 0,
          dur: b.phase === 3 ? 1.0 : 1.18,
          midShotDone: false,
        };
        b.side = b.pendingSide;
        b.anim = "run";
        SFX.bossRoar();
        this.spawnSplash(b.x, layout.waterY, 18, "#c2f2ff");
      }
    } else if (b.moveState === "LEAP_ARC" && b.leap) {
      const lp = b.leap;
      lp.t += dt / lp.dur;
      const u = clamp(lp.t, 0, 1);
      const prevX = b.x;
      b.x = lerp(lp.sx, lp.ex, u);
      b.y = (1 - u) * (1 - u) * lp.sy + 2 * (1 - u) * u * lp.apexY + u * u * lp.ey;
      b.vx = (b.x - prevX) / Math.max(dt, 0.016);

      if (!lp.midShotDone && u >= 0.45) {
        lp.midShotDone = true;
        // No projectiles during leap slam attack!
      }
      if (lp.t >= 1) {
        b.x = lp.ex;
        b.y = b.baseY;
        b.vx = 0;
        b.leap = null;
        b.moveState = "WATER_HOLD";
        b.jumpCooldown = b.phase === 3 ? 5.6 : 6.5;
        b.sideTimer = b.phase === 1 ? 4.4 : b.phase === 2 ? 3.5 : 2.8;
        b.patrolTimer = 1.0;
        b.attackCd = 1.5;
        b.anim = "idle";
        this.shake = Math.max(this.shake, 9);
        SFX.bossSplashDrop();
        this.spawnSplash(b.x, layout.waterY, 26, "#e0b3ff");
        b.bursts.push({ x: b.x, y: layout.waterY - 4, kind: "ink", t: 0, dur: 0.44, size: 92 });
        if (Math.abs(boatCx - b.x) < b.size * 0.34 + b.boatW * 0.24) {
          this.damagePlayer(layout);
        }
      }
    }

    // Boss attack scheduler (while in water)
    if (b.pendingWave) {
      b.pendingWave.delay -= dt;
      if (b.pendingWave.delay <= 0) {
        const pw = b.pendingWave;
        pw.xs.forEach((x) => this.spawnHazard(x, pw.kind, pw.dur, 128));
        b.pendingWave = null;
      }
    }
    if (b.moveState === "WATER_HOLD") {
      b.attackCd -= dt;
      if (b.attackCd <= 0) {
        this.spawnBossPattern(layout);
      }
    }

    // Update water-gun shots
    for (let i = b.playerShots.length - 1; i >= 0; i--) {
      const s = b.playerShots[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
      s.frame += dt * 16;
      const dist = Math.hypot(s.x - b.x, s.y - (b.y + b.size * 0.04));
      if (dist <= b.size * 0.36) {
        b.playerShots.splice(i, 1);
        this.damageBoss(s.x, s.y);
        continue;
      }
      if (s.life <= 0 || s.x < -40 || s.x > layout.w + 40 || s.y < -40 || s.y > layout.h + 40) {
        b.playerShots.splice(i, 1);
      }
    }

    // Update falling splash hazards
    for (let i = b.hazards.length - 1; i >= 0; i--) {
      const h = b.hazards[i];
      h.t += dt / h.dur;
      const u = clamp(h.t, 0, 1);
      const hx = lerp(h.sx, h.tx, u);
      const hy = (1 - u) * (1 - u) * h.sy + 2 * (1 - u) * u * h.apexY + u * u * h.ty;

      if (!h.hitDone && u > 0.78 && hy >= layout.waterY - 56 && hy <= layout.waterY + 18) {
        if (Math.abs(hx - boatCx) < b.boatW * 0.22 + h.radius * 0.40) {
          h.hitDone = true;
          this.damagePlayer(layout);
        }
      }

      if (h.t >= 1) {
        b.bursts.push({ x: h.tx, y: layout.waterY - 8, kind: h.kind === "orb" ? "bubble" : "ink", t: 0, dur: 0.36, size: h.radius * 1.9 });
        this.spawnSplash(h.tx, layout.waterY, 8, h.kind === "orb" ? "#8bf7ff" : "#e08aff");
        SFX.bossSplashDrop();
        b.hazards.splice(i, 1);
      }
    }

    if (b.phase === 3 && Math.random() < 0.008) {
      b.lightning = 0.25;
    }
    this.emitState();
  };

  proto.drawStripFrame = function (imgKey, frameW, frameH, totalFrames, frameIdx, cx, cy, size, flip) {
    if (!this.assetsLoaded[imgKey]) return;
    const ctx = this.ctx;
    const idx = Math.max(0, Math.min(totalFrames - 1, Math.floor(frameIdx) % totalFrames));
    ctx.save();
    ctx.translate(Math.round(cx), Math.round(cy));
    if (flip) ctx.scale(-1, 1);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(this.assets[imgKey], idx * frameW, 0, frameW, frameH, -size / 2, -size / 2, size, size);
    ctx.restore();
  };

  proto.renderBossSky = function (layout) {
    const ctx = this.ctx;
    const b = this.boss;
    const phase = b ? b.phase : 1;
    const grad = ctx.createLinearGradient(0, 0, 0, layout.waterY);
    if (phase === 1) {
      grad.addColorStop(0, "#1c2647");
      grad.addColorStop(1, "#4e3c6b");
    } else if (phase === 2) {
      grad.addColorStop(0, "#1a1438");
      grad.addColorStop(1, "#5c2f63");
    } else {
      grad.addColorStop(0, "#240e24");
      grad.addColorStop(1, "#702438");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, layout.w, layout.waterY);

    if (b && b.lightning > 0) {
      ctx.fillStyle = `rgba(235, 244, 255, ${b.lightning})`;
      ctx.fillRect(0, 0, layout.w, layout.waterY);
    }

    for (const st of this.stars) {
      const tw = 0.5 + 0.5 * Math.sin(this.time * 3 + st.tw);
      ctx.fillStyle = `rgba(255,244,210,${0.65 * tw})`;
      ctx.fillRect(Math.round(st.x * layout.w), Math.round(st.y * layout.h), st.s, st.s);
    }
  };

  proto.renderBossArena = function (layout) {
    const ctx = this.ctx;
    const b = this.boss;
    if (!b) return;

    // Danger target rings on water surface for falling splashes + Leap Slam landing zone!
    if (this.state !== "BOSS_RESULT" && this.state !== "BOSS_PLAYER_DROWNING") {
      if (b.moveState === "LEAP_TELEGRAPH" || b.moveState === "LEAP_ARC") {
        const landX = b.leap ? b.leap.ex : b.pendingDestX;
        if (typeof landX === "number") {
          const pulse = 0.5 + 0.5 * Math.sin(this.time * 14);
          const prog = b.leap ? clamp(b.leap.t, 0, 1) : 0;
          const slamR = b.size * 0.44;
          ctx.save();
          ctx.fillStyle = `rgba(255, 72, 110, ${0.18 + pulse * 0.22})`;
          ctx.beginPath();
          ctx.ellipse(landX, layout.waterY + 4, slamR, 12, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#ff789e";
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.strokeStyle = "#fff5d8";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(landX, layout.waterY + 4, Math.max(8, slamR * (1 - prog)), Math.max(3, 12 * (1 - prog)), 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.font = '16px "Jersey 10", "Courier New", monospace';
          ctx.fillStyle = "#F2E3BC";
          ctx.textAlign = "center";
          ctx.fillText("SLAM!", landX, layout.waterY - 12);
          ctx.textAlign = "left";
          ctx.restore();
        }
      }
      for (const h of b.hazards) {
        const u = clamp(h.t, 0, 1);
        const isOrb = h.kind === "orb";
        ctx.save();
        ctx.fillStyle = isOrb ? `rgba(110, 245, 255, ${0.18 + u * 0.25})` : `rgba(255, 86, 130, ${0.16 + u * 0.30})`;
        ctx.beginPath();
        ctx.ellipse(h.tx, layout.waterY + 4, h.radius, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = isOrb ? "#7ff6ff" : "#ff82b8";
        ctx.lineWidth = 2.5;
        ctx.stroke();

        ctx.strokeStyle = "#fff5d8";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(h.tx, layout.waterY + 4, Math.max(4, h.radius * (1 - u)), Math.max(2, 9 * (1 - u)), 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Draw Kraken-with-Ship Boss using all 5 animated strips (clipped cleanly at waterline when in water!)
    const boatCx = b.boatX + b.boatW * 0.5;
    const krakenFlip = b.x > boatCx;
    if (this.state !== "BOSS_RESULT") {
      ctx.save();
      if (b.moveState !== "LEAP_ARC") {
        ctx.beginPath();
        ctx.rect(0, 0, layout.w, layout.waterY + 6);
        ctx.clip();
      }
      if (this.state === "BOSS_DEATH") {
        this.drawStripFrame("krakenHurt", 128, 128, 5, this.time * 10, b.x, b.y, b.size, krakenFlip);
      } else if (b.hurtTimer > 0) {
        this.drawStripFrame("krakenHurt", 128, 128, 5, this.time * 14, b.x, b.y, b.size, krakenFlip);
      } else if (b.anim === "throw") {
        this.drawStripFrame("krakenThrow", 128, 128, 7, b.throwFrame, b.x, b.y, b.size, krakenFlip);
      } else if (b.anim === "run") {
        this.drawStripFrame("krakenRun", 128, 128, 7, this.time * 10, b.x, b.y, b.size, b.vx < -5);
      } else if (b.anim === "walk") {
        this.drawStripFrame("krakenWalk", 128, 128, 7, this.time * 7, b.x, b.y, b.size, krakenFlip);
      } else {
        this.drawStripFrame("krakenIdle", 128, 128, 4, this.time * 5, b.x, b.y, b.size, krakenFlip);
      }
      ctx.restore();
    }

    // Emotes clamped cleanly below #boss-hud (hidden on result modal)
    if (this.state !== "BOSS_RESULT") {
      if (this.state === "BOSS_INTRO" || (this.state === "BOSS_FIGHT" && b.moveState === "LEAP_TELEGRAPH")) {
        const ey = Math.max(142, b.y - b.size * 0.56);
        this.drawStripFrame("emoteAlert", 8, 8, 4, this.time * 10, b.x, ey, 30, false);
      } else if (b.phase === 3 && this.state === "BOSS_FIGHT") {
        const ey = Math.max(142, b.y - b.size * 0.42);
        this.drawStripFrame("emoteSweat", 8, 8, 4, this.time * 9, b.x + b.size * 0.36, ey, 26, false);
      }
    }

    // Fisherman Boat with Water Gun Sprite (tilts vertical & submerges on defeat!)
    const nz = this.getBossNozzle(layout);
    if (this.assetsLoaded.watergun) {
      if (this.state === "BOSS_PLAYER_DROWNING") {
        const u = clamp(1 - b.drownTimer / Math.max(0.1, b.drownMax), 0, 1);
        const eased = u * u * (3 - 2 * u);
        const tiltAngle = (b.facingRight ? -1 : 1) * eased * (Math.PI * 0.47);
        const sinkY = Math.pow(u, 1.55) * (b.boatH * 1.18);
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, layout.w, layout.waterY + 6);
        ctx.clip();
        ctx.translate(nz.cx, nz.cy + sinkY);
        if (!b.facingRight) ctx.scale(-1, 1);
        ctx.rotate(tiltAngle * (b.facingRight ? 1 : -1));
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(this.assets.watergun, -b.boatW * 0.5, -b.boatH * 0.5, b.boatW, b.boatH);
        ctx.restore();
      } else if (this.state !== "BOSS_RESULT" || b.victory) {
        const blink = b.playerInvuln > 0 && Math.floor(b.playerInvuln * 14) % 2 === 0;
        ctx.save();
        ctx.globalAlpha = blink ? 0.4 : 1;
        ctx.translate(nz.cx, nz.cy);
        if (!b.facingRight) ctx.scale(-1, 1);
        ctx.rotate(clamp(b.boatVx * 0.00018, -0.08, 0.08) * (b.facingRight ? 1 : -1));
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(this.assets.watergun, -b.boatW * 0.5 - b.boatRecoil * 8, -b.boatH * 0.5, b.boatW, b.boatH);
        ctx.restore();
      }
    }

    if (this.state !== "BOSS_RESULT") {
      // Water-gun projectiles (bubble_shot)
      for (const s of b.playerShots) {
        this.drawStripFrame("bubbleShot", 8, 8, 4, s.frame, s.x, s.y, 20, false);
      }

      // Boss falling splash projectiles (rotated kraken_orb / biolume_orb)
      for (const h of b.hazards) {
        const u = clamp(h.t, 0, 1);
        const hx = lerp(h.sx, h.tx, u);
        const hy = (1 - u) * (1 - u) * h.sy + 2 * (1 - u) * u * h.apexY + u * u * h.ty;
        if (h.kind === "orb") {
          this.drawStripFrame("biolumeOrb", 8, 8, 4, this.time * 12, hx, hy, 28, false);
        } else if (this.assetsLoaded.krakenOrb) {
          const u2 = Math.min(1, u + 0.02);
          const hx2 = lerp(h.sx, h.tx, u2);
          const hy2 = (1 - u2) * (1 - u2) * h.sy + 2 * (1 - u2) * u2 * h.apexY + u2 * u2 * h.ty;
          const angle = Math.atan2(hy2 - hy, hx2 - hx);
          ctx.save();
          ctx.translate(hx, hy);
          ctx.rotate(angle);
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(this.assets.krakenOrb, -22, -22, 44, 44);
          ctx.restore();
        }
      }

      // Impact burst VFX (ink_cloud / bubble_burst)
      for (const br of b.bursts) {
        if (br.kind === "ink") {
          this.drawStripFrame("inkCloud", 16, 16, 5, br.t * 4.99, br.x, br.y, br.size, false);
        } else {
          this.drawStripFrame("bubbleBurst", 16, 16, 4, br.t * 3.99, br.x, br.y, br.size, false);
        }
      }
    }
  };
})();
