(function () {
  window.FG = window.FG || {};
  const D = window.FG.DATA;
  const SFX = window.FG.SFX;

  const SAVE_KEY = "tide_quota_save_v1";
  const ROD_TIP_NORM = { x: 0.9972, y: 0.0136 };

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function lerpColor(c1, c2, t) {
    t = clamp(t, 0, 1);
    const r = Math.round(lerp(c1[0], c2[0], t));
    const g = Math.round(lerp(c1[1], c2[1], t));
    const b = Math.round(lerp(c1[2], c2[2], t));
    return `rgb(${r},${g},${b})`;
  }

  class FishingEngine {
    constructor(canvas, callbacks) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.cb = callbacks || {};

      this.width = 1280;
      this.height = 720;
      this.dpr = 1;

      this.assets = {
        boat: new Image(),
        watergun: new Image(),
        bobber: new Image(),
        baseFish: new Image(),
        mythicFish: new Image(),
        shadows: new Image(),
        squidIdle: new Image(),
        squidAttack: new Image(),
        squidSpecial: new Image(),
        squidHurt: new Image(),
        squidDeath: new Image(),
        inkShot: new Image(),
        inkCloud: new Image(),
        bubbleShot: new Image(),
        bubbleBurst: new Image(),
        biolumeOrb: new Image(),
        emoteAlert: new Image(),
        emoteSweat: new Image(),
        krakenIdle: new Image(),
        krakenWalk: new Image(),
        krakenRun: new Image(),
        krakenThrow: new Image(),
        krakenHurt: new Image(),
        krakenOrb: new Image(),
      };
      this.assetsLoaded = {};
      this.boss = null;
      this.loadAssets();

      this.state = "TITLE";
      this.prevState = "SETUP";
      this.time = 0;
      this.rafId = null;
      this.lastFrame = 0;
      this.hitstop = 0;
      this.shake = 0;

      this.keys = new Set();
      this.pointerDown = false;
      this.draggingCanvas = false;

      this.particles = [];
      this.floaters = [];
      this.ripples = [];
      this.clouds = this.makeClouds();
      this.bubbles = this.makeBubbles();
      this.ambientFish = this.makeAmbientFish();
      this.windStreaks = this.makeWindStreaks();
      this.stars = this.makeStars();

      this.persistent = this.loadPersistent();
      this.resetRunState(false);

      this.setupCanvas();
      this.bindEvents();
      this.startLoop();
    }

    loadAssets() {
      const bind = (key, src) => {
        const img = this.assets[key];
        img.onload = () => {
          this.assetsLoaded[key] = true;
        };
        img.src = src;
      };
      bind("boat", "assets/fisherman_boat.png");
      bind("watergun", "assets/fisherman_watergun.png");
      bind("bobber", "assets/bobber.png");
      bind("baseFish", "assets/free_fish.png");
      bind("mythicFish", "assets/fish_mythic.png");
      bind("shadows", "assets/fish_shadows.png");
      bind("squidIdle", "assets/boss/squid_idle.png");
      bind("squidAttack", "assets/boss/squid_attack.png");
      bind("squidSpecial", "assets/boss/squid_special.png");
      bind("squidHurt", "assets/boss/squid_hurt.png");
      bind("squidDeath", "assets/boss/squid_death.png");
      bind("inkShot", "assets/boss/ink_shot.png");
      bind("inkCloud", "assets/boss/ink_cloud.png");
      bind("bubbleShot", "assets/boss/bubble_shot.png");
      bind("bubbleBurst", "assets/boss/bubble_burst.png");
      bind("biolumeOrb", "assets/boss/biolume_orb.png");
      bind("emoteAlert", "assets/boss/emote_alert.png");
      bind("emoteSweat", "assets/boss/emote_sweat.png");
      bind("krakenIdle", "assets/boss/kraken_idle.png");
      bind("krakenWalk", "assets/boss/kraken_walk.png");
      bind("krakenRun", "assets/boss/kraken_run.png");
      bind("krakenThrow", "assets/boss/kraken_throw.png");
      bind("krakenHurt", "assets/boss/kraken_hurt.png");
      bind("krakenOrb", "assets/boss/kraken_orb.png");
    }

    loadPersistent() {
      const defaults = {
        muted: false,
        bestDay: 1,
        bestCatch: null,
        log: {},
        run: null,
        castsPerDay: 8,
        bossDefeated: false,
        bestBossTime: null,
      };
      try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (!raw) return defaults;
        const parsed = JSON.parse(raw);
        return Object.assign(defaults, parsed);
      } catch {
        return defaults;
      }
    }

    savePersistent() {
      try {
        const payload = {
          muted: this.persistent.muted,
          bestDay: this.persistent.bestDay,
          bestCatch: this.persistent.bestCatch,
          log: this.persistent.log,
          castsPerDay: this.persistent.castsPerDay || 8,
          bossDefeated: Boolean(this.persistent.bossDefeated),
          bestBossTime: this.persistent.bestBossTime || null,
          run: this.state === "GAMEOVER" ? null : this.exportRun(),
        };
        localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
      } catch {
        // Ignore storage errors in restricted environments
      }
    }

    hasSavedRun() {
      return Boolean(this.persistent.run && this.persistent.run.day >= 1);
    }

    exportRun() {
      return {
        day: this.day,
        wallet: this.wallet,
        todayEarned: this.todayEarned,
        carryIn: this.carryIn,
        castsLeft: this.castsLeft,
        castsMax: this.castsMax,
        castsPerDay: this.persistent.castsPerDay || 8,
        rodLv: this.rodLv,
        baitLv: this.baitLv,
        sonarLv: this.sonarLv,
        reelLv: this.reelLv,
        streak: this.streak,
        dayCatches: this.dayCatches,
        totalCatches: this.totalCatches,
        dayBestCatch: this.dayBestCatch,
      };
    }

    resetRunState(startPlaying) {
      this.day = 1;
      this.wallet = 0;
      this.todayEarned = 0;
      this.carryIn = 0;
      const castsLimit = clamp(Math.round(this.persistent.castsPerDay || 8), 3, 25);
      const cfg = D.getDayConfig(1, castsLimit);
      this.dayQuota = cfg.quota;
      this.castsMax = cfg.casts;
      this.castsLeft = cfg.casts;
      this.rodLv = 1;
      this.baitLv = 1;
      this.sonarLv = 1;
      this.reelLv = 1;
      this.streak = 0;
      this.dayCatches = 0;
      this.totalCatches = 0;
      this.dayBestCatch = null;

      this.aimDist = 0.30;
      this.depth = 8.0;
      this.lure = "drift";
      this.chargePower = 0;
      this.chargeDir = 1;
      this.drag = 3;

      this.rollEncounter();
      this.clearCastObjects();

      if (startPlaying) {
        this.state = "SETUP";
        this.savePersistent();
      } else {
        this.state = "TITLE";
      }
      this.emitState();
    }

    continueSavedRun() {
      const r = this.persistent.run;
      if (!r) {
        this.resetRunState(true);
        return;
      }
      this.day = r.day || 1;
      this.wallet = r.wallet || 0;
      this.todayEarned = r.todayEarned || 0;
      this.carryIn = r.carryIn || 0;
      const castsLimit = clamp(Math.round(r.castsPerDay || this.persistent.castsPerDay || r.castsMax || 8), 3, 25);
      this.persistent.castsPerDay = castsLimit;
      const cfg = D.getDayConfig(this.day, castsLimit);
      this.dayQuota = cfg.quota;
      this.castsMax = r.castsMax || cfg.casts;
      this.castsLeft = typeof r.castsLeft === "number" ? r.castsLeft : cfg.casts;
      this.rodLv = clamp(r.rodLv || 1, 1, D.RODS.length);
      this.baitLv = clamp(r.baitLv || 1, 1, D.BAITS.length);
      this.sonarLv = clamp(r.sonarLv || 1, 1, D.SONAR_UPGRADES.length);
      this.reelLv = clamp(r.reelLv || 1, 1, D.REEL_UPGRADES.length);
      this.streak = r.streak || 0;
      this.dayCatches = r.dayCatches || 0;
      this.totalCatches = r.totalCatches || 0;
      this.dayBestCatch = r.dayBestCatch || null;

      this.rollEncounter();
      this.clearCastObjects();
      if (this.castsLeft <= 0) {
        this.finishDay();
      } else {
        this.state = "SETUP";
      }
      this.emitState();
    }

    startNextDay() {
      const total = this.carryIn + this.todayEarned;
      this.carryIn = Math.max(0, total - this.dayQuota);
      this.day += 1;
      if (this.day > this.persistent.bestDay) {
        this.persistent.bestDay = this.day;
      }
      const castsLimit = clamp(Math.round(this.persistent.castsPerDay || 8), 3, 25);
      const cfg = D.getDayConfig(this.day, castsLimit);
      this.dayQuota = cfg.quota;
      this.castsMax = cfg.casts;
      this.castsLeft = cfg.casts;
      this.todayEarned = 0;
      this.dayCatches = 0;
      this.dayBestCatch = null;

      this.rollEncounter();
      this.clearCastObjects();
      this.state = "SETUP";
      this.showBanner(`DAY ${this.day} BEGINS — QUOTA ${this.dayQuota} cr`, 2.2);
      this.savePersistent();
      this.emitState();
    }

    clearCastObjects() {
      this.castFlight = null;
      this.bobber = null;
      this.hookDepthNow = 0;
      this.biteTimer = 0;
      this.strikeTimer = 0;
      this.castEval = null;
      this.hookedFish = null;
      this.fight = null;
      this.catchJump = null;
      this.shadowApproach = 0;
      this.missTimer = 0;
      this.missReason = "";
    }

    getRod() {
      return D.RODS[this.rodLv - 1];
    }

    getBait() {
      return D.BAITS[this.baitLv - 1];
    }

    getSonar() {
      return D.SONAR_UPGRADES[this.sonarLv - 1];
    }

    getReel() {
      return D.REEL_UPGRADES[this.reelLv - 1];
    }

    rollEncounter() {
      const rod = this.getRod();
      const sonar = this.getSonar();
      const dayScale = Math.min(1, (this.day - 1) / 5);

      const minDist = 0.19;
      const maxDist = Math.max(minDist + 0.08, rod.maxDistance - 0.03);
      this.targetDist = minDist + Math.random() * (maxDist - minDist);

      const windMag = Math.round(lerp(2, 16, Math.random() * (0.62 + 0.38 * dayScale)));
      this.windDir = Math.random() < 0.5 ? -1 : 1;
      this.windSpeed = windMag;
      this.windShift = this.windDir * (windMag / 18) * 0.14;

      const currents = [
        { id: "calm", label: "Calm", lure: "slow", speed: 0.45 },
        { id: "moderate", label: "Moderate", lure: "drift", speed: 1.0 },
        { id: "rapid", label: "Rapid", lure: "twitch", speed: 1.75 },
      ];
      this.current = currents[Math.floor(Math.random() * currents.length)];
      this.targetLure = this.current.lure;

      const dMin = 3.0;
      const dMax = rod.maxDepth - 1.2;
      this.targetDepth = Math.round((dMin + Math.random() * (dMax - dMin)) * 2) / 2;

      const jitter = (Math.random() - 0.5) * sonar.bandSize * 0.6;
      this.sonarCenter = clamp(this.targetDepth + jitter, 2.5, rod.maxDepth - 0.5);
      this.targetShadowIdx = this.targetDepth > rod.maxDepth * 0.6
        ? (Math.random() < 0.55 ? 2 : 0)
        : (Math.random() < 0.5 ? 1 : 3);

      this.aimDist = clamp(this.aimDist, 0.14, rod.maxDistance);
      this.depth = clamp(this.depth, 2.0, rod.maxDepth);

      this.targetPower = this.computeTargetPower(this.aimDist);
    }

    computeTargetPower(aim) {
      const rod = this.getRod();
      const span = Math.max(0.1, rod.maxDistance - 0.14);
      return clamp(0.28 + 0.62 * ((aim - 0.14) / span), 0.24, 0.90);
    }

    getLockStatus() {
      const sonar = this.getSonar();
      const predictedDist = this.aimDist + this.windShift;
      const aimDiff = Math.abs(predictedDist - this.targetDist);
      const aimState = aimDiff <= 0.055 ? "ok" : aimDiff <= 0.105 ? "warn" : "off";

      const depthDiff = Math.abs(this.depth - this.targetDepth);
      const depthBand = sonar.bandSize * 0.62;
      const depthState = depthDiff <= depthBand ? "ok" : depthDiff <= depthBand + 2.5 ? "warn" : "off";

      const lureState = this.lure === this.targetLure ? "ok" : "off";
      return { aimState, depthState, lureState, predictedDist };
    }

    setAim(val) {
      if (this.state !== "SETUP") return;
      const rod = this.getRod();
      const next = clamp(Number(val), 0.14, rod.maxDistance);
      if (Math.abs(next - this.aimDist) > 0.001) {
        this.aimDist = next;
        this.targetPower = this.computeTargetPower(this.aimDist);
        SFX.adjustTick((next - 0.14) / 0.86);
        this.emitState();
      }
    }

    setDepth(val) {
      if (this.state !== "SETUP") return;
      const rod = this.getRod();
      const next = clamp(Number(val), 2.0, rod.maxDepth);
      if (Math.abs(next - this.depth) > 0.01) {
        this.depth = next;
        SFX.adjustTick(1 - (next - 2) / 28);
        this.emitState();
      }
    }

    setLure(lureId) {
      if (this.state !== "SETUP") return;
      if (this.lure !== lureId) {
        this.lure = lureId;
        SFX.uiClick();
        this.emitState();
      }
    }

    setDrag(level) {
      const next = clamp(Math.round(Number(level)), 1, 5);
      if (next !== this.drag) {
        this.drag = next;
        SFX.adjustTick(next / 5);
        this.emitState();
      }
    }

    beginCharge() {
      SFX.unlock();
      if (this.state !== "SETUP") return;
      this.state = "CHARGING";
      this.chargePower = 0.08;
      this.chargeDir = 1;
      this.targetPower = this.computeTargetPower(this.aimDist);
      this.emitState();
    }

    releaseCharge() {
      if (this.state !== "CHARGING") return;
      const rod = this.getRod();
      const powerOffset = (this.chargePower - this.targetPower) * 0.28;
      const landingDist = clamp(this.aimDist + this.windShift + powerOffset, 0.08, 1.0);

      const aimErr = Math.abs(landingDist - this.targetDist);
      const aimScore = clamp(1 - aimErr / 0.20, 0, 1);

      const depthErr = Math.abs(this.depth - this.targetDepth);
      const depthScore = clamp(1 - Math.max(0, depthErr - 0.9) / 6.5, 0, 1);

      const powerErr = Math.abs(this.chargePower - this.targetPower);
      const powerScore = clamp(1 - Math.max(0, powerErr - 0.055) / 0.34, 0, 1);

      let lureScore = 0.25;
      if (this.lure === this.targetLure) {
        lureScore = 1.0;
      } else {
        const order = ["slow", "drift", "twitch"];
        if (Math.abs(order.indexOf(this.lure) - order.indexOf(this.targetLure)) === 1) {
          lureScore = 0.48;
        }
      }

      const alignment =
        0.30 * aimScore +
        0.30 * depthScore +
        0.22 * lureScore +
        0.18 * powerScore;

      this.castEval = {
        landingDist,
        aimScore,
        depthScore,
        lureScore,
        powerScore,
        alignment,
        windShift: this.windShift,
        powerOffset,
        aimErr,
        depthErr,
        powerErr,
      };

      const layout = this.getLayout();
      const tip = this.getRodTip(layout);
      const endX = this.distToX(landingDist, layout);
      const startDist = this.xToDist(tip.x, layout);

      this.castFlight = {
        t: 0,
        dur: clamp(0.45 + Math.abs(landingDist - startDist) * 0.55, 0.42, 0.85),
        sx: tip.x,
        sy: tip.y,
        ex: endX,
        ey: layout.waterY + 2,
        apex: Math.min(tip.y - 40, layout.waterY - 120 - this.chargePower * 115),
      };

      this.state = "CASTING";
      SFX.castWhoosh(this.chargePower);
      if (alignment >= 0.82) {
        SFX.perfectChime();
      }
      this.emitState();
    }

    handleActionDown() {
      SFX.unlock();
      if (this.state === "SETUP") {
        this.beginCharge();
      } else if (this.state === "STRIKE") {
        this.setHook();
      } else if (this.state === "CATCH_VIEW") {
        if (this.cb.onDismissCatch) this.cb.onDismissCatch();
      }
    }

    handleActionUp() {
      if (this.state === "CHARGING") {
        this.releaseCharge();
      }
    }

    setHook() {
      if (this.state !== "STRIKE") return;
      SFX.hookSet();
      this.hitstop = 0.06;
      this.shake = 7;

      const fish = D.rollFish(this.rodLv, this.baitLv, this.castEval.alignment);
      const weight = Number(lerp(fish.minWeight, fish.maxWeight, Math.pow(Math.random(), 0.72)).toFixed(2));
      this.hookedFish = { data: fish, weight };

      const rod = this.getRod();
      const alignBoost = Math.max(0, (this.castEval.alignment - 0.45) * 0.06);
      const barSize = clamp(rod.barSize + alignBoost, 0.22, 0.38);

      this.fight = {
        barPos: 0.40,
        barVel: 0,
        barSize,
        fishPos: 0.45,
        fishTarget: 0.55,
        fishVel: 0,
        fishTimer: 0.6,
        progress: 0.34,
        tension: 0.22,
        mode: "cruise",
        modeTimer: 2.2,
        telegraph: false,
      };

      this.spawnSplash(this.bobber.x, this.getLayout().waterY, 18, "#c2f2ff");
      this.addFloater(this.bobber.x, this.getLayout().waterY - 26, "HOOKED!", "#ffe46b", 1.25);
      this.state = "REELING";
      this.emitState();
    }

    setCastsPerDay(n) {
      const next = clamp(Math.round(Number(n) || 8), 3, 25);
      this.persistent.castsPerDay = next;
      if (["TITLE", "SETUP", "PAUSED"].includes(this.state)) {
        const used = Math.max(0, this.castsMax - this.castsLeft);
        const cfg = D.getDayConfig(this.day, next);
        this.castsMax = cfg.casts;
        this.castsLeft = Math.max(this.state === "TITLE" ? cfg.casts : 1, cfg.casts - used);
        this.dayQuota = cfg.quota;
      }
      this.savePersistent();
      this.emitState();
    }

    afterCatchDismiss() {
      if (this.castsLeft <= 0) {
        this.finishDay();
      } else {
        this.clearCastObjects();
        this.rollEncounter();
        this.state = "SETUP";
        if (this.castsLeft === 1) {
          this.showBanner("FINAL CAST OF THE DAY!", 2.2);
        }
        this.savePersistent();
        this.emitState();
      }
    }

    endDayEarly() {
      if (this.state === "TITLE" || this.state === "DAYEND" || this.state === "GAMEOVER") return;
      this.finishDay();
    }

    finishDay() {
      this.clearCastObjects();
      const totalTowardQuota = this.carryIn + this.todayEarned;
      const cleared = totalTowardQuota >= this.dayQuota;
      const carryOut = Math.max(0, totalTowardQuota - this.dayQuota);

      this.lastDaySummary = {
        day: this.day,
        quota: this.dayQuota,
        carryIn: this.carryIn,
        todayEarned: this.todayEarned,
        totalTowardQuota,
        cleared,
        carryOut,
        wallet: this.wallet,
        catches: this.dayCatches,
        bestCatch: this.dayBestCatch,
        nextQuota: D.getDayConfig(this.day + 1, this.persistent.castsPerDay || 8).quota,
        castsMax: this.castsMax,
      };

      if (cleared) {
        this.state = "DAYEND";
        SFX.dayClear();
        this.savePersistent();
      } else {
        this.state = "GAMEOVER";
        SFX.dayFail();
        this.savePersistent();
      }
      this.emitState();
      if (this.cb.onDayEnd) this.cb.onDayEnd(this.lastDaySummary);
    }

    buyUpgrade(kind) {
      const wasMaxed = this.isAllUpgradesMaxed ? this.isAllUpgradesMaxed() : false;
      let bought = false;
      if (kind === "rod") {
        if (this.rodLv >= D.RODS.length) return false;
        const next = D.RODS[this.rodLv];
        if (this.wallet < next.cost) return false;
        this.wallet -= next.cost;
        this.rodLv += 1;
        this.rollEncounter();
        bought = true;
      } else if (kind === "bait") {
        if (this.baitLv >= D.BAITS.length) return false;
        const next = D.BAITS[this.baitLv];
        if (this.wallet < next.cost) return false;
        this.wallet -= next.cost;
        this.baitLv += 1;
        bought = true;
      } else if (kind === "sonar") {
        if (this.sonarLv >= D.SONAR_UPGRADES.length) return false;
        const next = D.SONAR_UPGRADES[this.sonarLv];
        if (this.wallet < next.cost) return false;
        this.wallet -= next.cost;
        this.sonarLv += 1;
        this.rollEncounter();
        bought = true;
      } else if (kind === "reel") {
        if (this.reelLv >= D.REEL_UPGRADES.length) return false;
        const next = D.REEL_UPGRADES[this.reelLv];
        if (this.wallet < next.cost) return false;
        this.wallet -= next.cost;
        this.reelLv += 1;
        bought = true;
      }
      if (!bought) return false;
      SFX.upgrade();
      this.savePersistent();
      const nowMaxed = this.isAllUpgradesMaxed ? this.isAllUpgradesMaxed() : false;
      if (!wasMaxed && nowMaxed) {
        this.showBanner("ALL UPGRADES MAXED! OCTO KRAKEN BOSS UNLOCKED!", 3.2);
        if (this.cb.onAllMaxed) this.cb.onAllMaxed();
      }
      this.emitState();
      return true;
    }

    setPaused(paused) {
      if (paused && ["SETUP", "CHARGING", "CASTING", "SINKING", "WAITING", "STRIKE", "REELING", "MISSED", "BOSS_INTRO", "BOSS_FIGHT"].includes(this.state)) {
        this.prevState = this.state;
        this.state = "PAUSED";
        this.pointerDown = false;
        this.emitState();
      } else if (!paused && this.state === "PAUSED") {
        this.state = this.prevState === "CHARGING" ? "SETUP" : this.prevState;
        this.lastFrame = performance.now();
        this.emitState();
      }
    }

    toggleMute() {
      this.persistent.muted = !this.persistent.muted;
      SFX.setMuted(this.persistent.muted);
      this.savePersistent();
      this.emitState();
    }

    showBanner(text, duration = 2.0) {
      if (this.cb.onBanner) this.cb.onBanner(text, duration);
    }

    emitState() {
      if (this.cb.onState) this.cb.onState(this.getSnapshot());
    }

    getSnapshot() {
      return {
        state: this.state,
        day: this.day,
        wallet: this.wallet,
        todayEarned: this.todayEarned,
        carryIn: this.carryIn,
        dayQuota: this.dayQuota,
        castsLeft: this.castsLeft,
        castsMax: this.castsMax,
        castsPerDay: this.persistent.castsPerDay || 8,
        rodLv: this.rodLv,
        baitLv: this.baitLv,
        sonarLv: this.sonarLv,
        reelLv: this.reelLv,
        rod: this.getRod(),
        bait: this.getBait(),
        sonar: this.getSonar(),
        reel: this.getReel(),
        aimDist: this.aimDist,
        depth: this.depth,
        lure: this.lure,
        drag: this.drag,
        windDir: this.windDir,
        windSpeed: this.windSpeed,
        current: this.current,
        targetLure: this.targetLure,
        lock: this.getLockStatus(),
        streak: this.streak,
        muted: this.persistent.muted,
        log: this.persistent.log,
        bestDay: this.persistent.bestDay,
        fightMode: this.fight ? (this.fight.telegraph ? "surge" : this.fight.mode) : "cruise",
        hasSavedRun: this.hasSavedRun(),
        savedDay: this.persistent.run ? this.persistent.run.day : null,
        allMaxed: this.isAllUpgradesMaxed ? this.isAllUpgradesMaxed() : false,
        bossDefeated: Boolean(this.persistent.bossDefeated),
        bestBossTime: this.persistent.bestBossTime || null,
        boss: this.boss ? {
          hp: this.boss.hp,
          maxHp: this.boss.maxHp,
          phase: this.boss.phase,
          playerHp: this.boss.playerHp,
          playerMaxHp: this.boss.playerMaxHp,
          elapsed: this.boss.elapsed,
        } : null,
      };
    }

    getLayout() {
      const w = this.width;
      const h = this.height;
      const waterY = Math.round(h * 0.44);
      const seabedY = h - 22;
      const isCompact = w < 980;
      const deckClear = this.state === "TITLE"
        ? 44
        : this.isBossState && this.isBossState()
          ? 70
          : isCompact
            ? 156
            : 108;
      const playBottomY = Math.max(waterY + 120, h - deckClear);
      const boatW = Math.round(clamp(w * 0.165, 160, 235));
      const boatH = Math.round(boatW * (220 / 358));
      const boatX = Math.round(clamp(w * 0.055, 28, 86));
      const boatY = waterY - boatH + Math.round(boatH * 0.18);
      const zoneStartX = Math.max(boatX + boatW + 24, Math.round(w * 0.25));
      const zoneEndX = Math.round(w * 0.875);
      return { w, h, waterY, seabedY, playBottomY, boatW, boatH, boatX, boatY, zoneStartX, zoneEndX };
    }

    getBoatMotion(layout) {
      const bob = Math.sin(this.time * 2.0) * 3.5;
      let tug = 0;
      if (this.state === "REELING" && this.fight) {
        tug = (this.fight.mode === "surge" ? 5 : 2) * Math.sin(this.time * 18) * this.fight.tension;
      }
      const pitch = Math.sin(this.time * 1.45) * 0.025 + (tug * 0.008);
      return { bob: bob + tug * 0.4, pitch };
    }

    getRodTip(layout) {
      const motion = this.getBoatMotion(layout);
      const cx = layout.boatX + layout.boatW * 0.5;
      const cy = layout.boatY + layout.boatH * 0.5 + motion.bob;
      const lx = (ROD_TIP_NORM.x - 0.5) * layout.boatW;
      const ly = (ROD_TIP_NORM.y - 0.5) * layout.boatH;
      const cos = Math.cos(motion.pitch);
      const sin = Math.sin(motion.pitch);
      const bendY = this.state === "REELING" ? (this.fight ? this.fight.tension * 18 : 6) : 0;
      return {
        x: cx + lx * cos - ly * sin,
        y: cy + lx * sin + ly * cos + bendY,
      };
    }

    distToX(dist, layout) {
      return lerp(layout.zoneStartX, layout.zoneEndX, clamp(dist, 0, 1));
    }

    xToDist(x, layout) {
      return clamp((x - layout.zoneStartX) / Math.max(1, layout.zoneEndX - layout.zoneStartX), 0, 1);
    }

    depthToY(depth, layout) {
      const bottom = typeof layout.playBottomY === "number" ? layout.playBottomY : layout.seabedY - 12;
      return lerp(layout.waterY + 24, bottom - 12, clamp((depth - 1) / 29, 0, 1));
    }

    setupCanvas() {
      const resize = () => {
        this.dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.canvas.width = Math.round(this.width * this.dpr);
        this.canvas.height = Math.round(this.height * this.dpr);
        this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
        this.ctx.imageSmoothingEnabled = false;
      };
      resize();
      window.addEventListener("resize", resize);
    }

    bindEvents() {
      window.addEventListener("keydown", (e) => {
        if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(e.code)) {
          if (this.state !== "TITLE") e.preventDefault();
        }
        if (e.repeat && e.code === "Space") return;
        this.keys.add(e.code);

        if (e.code === "Escape") {
          if (this.cb.onEscape) this.cb.onEscape();
          return;
        }
        if (e.code === "Digit1") this.setLure("slow");
        if (e.code === "Digit2") this.setLure("drift");
        if (e.code === "Digit3") this.setLure("twitch");

        if (e.code === "KeyQ" || (this.state === "REELING" && (e.code === "KeyA" || e.code === "ArrowLeft"))) {
          if (this.state === "REELING") this.setDrag(this.drag - 1);
        }
        if (e.code === "KeyE" || (this.state === "REELING" && (e.code === "KeyD" || e.code === "ArrowRight"))) {
          if (this.state === "REELING") this.setDrag(this.drag + 1);
        }

        if (e.code === "Space") {
          this.handleActionDown();
        }
      });

      window.addEventListener("keyup", (e) => {
        this.keys.delete(e.code);
        if (e.code === "Space") {
          this.handleActionUp();
        }
      });

      this.canvas.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        SFX.unlock();
        if (this.state === "SETUP") {
          const layout = this.getLayout();
          const rect = this.canvas.getBoundingClientRect();
          const px = e.clientX - rect.left;
          const py = e.clientY - rect.top;
          if (py >= layout.waterY - 26 && py <= layout.seabedY && px >= layout.zoneStartX - 20) {
            this.draggingCanvas = true;
            this.setAim(this.xToDist(px, layout));
            const depthVal = 1 + clamp((py - (layout.waterY + 24)) / Math.max(1, layout.playBottomY - layout.waterY - 36), 0, 1) * 29;
            if (py > layout.waterY + 24) {
              this.setDepth(Math.round(depthVal * 2) / 2);
            }
          } else {
            this.pointerDown = true;
            this.beginCharge();
          }
        } else if (this.state === "STRIKE") {
          this.setHook();
        } else if (this.state === "REELING" || this.state === "BOSS_FIGHT") {
          this.pointerDown = true;
        }
      });

      window.addEventListener("pointermove", (e) => {
        if (!this.draggingCanvas || this.state !== "SETUP") return;
        const layout = this.getLayout();
        const rect = this.canvas.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        this.setAim(this.xToDist(px, layout));
        if (py > layout.waterY + 12) {
          const depthVal = 1 + clamp((py - (layout.waterY + 24)) / Math.max(1, layout.playBottomY - layout.waterY - 36), 0, 1) * 29;
          this.setDepth(Math.round(depthVal * 2) / 2);
        }
      });

      window.addEventListener("pointerup", () => {
        this.draggingCanvas = false;
        this.pointerDown = false;
        if (this.state === "CHARGING") {
          this.releaseCharge();
        }
      });

      this.canvas.addEventListener("wheel", (e) => {
        if (this.state === "SETUP") {
          e.preventDefault();
          this.setDepth(this.depth + (e.deltaY > 0 ? 1 : -1));
        } else if (this.state === "REELING") {
          e.preventDefault();
          this.setDrag(this.drag + (e.deltaY < 0 ? 1 : -1));
        }
      }, { passive: false });

      document.addEventListener("visibilitychange", () => {
        if (document.hidden && ["REELING", "CHARGING", "STRIKE"].includes(this.state)) {
          this.setPaused(true);
          if (this.cb.onPauseToggle) this.cb.onPauseToggle(true);
        }
      });
    }

    makeClouds() {
      return [
        { x: 92, y: 0.14, w: 92, h: 24, puffs: [0, 16, 48], speed: 5.5, variant: 0 },
        { x: 340, y: 0.25, w: 56, h: 16, puffs: [0, 14], speed: 8.2, variant: 1 },
        { x: 650, y: 0.10, w: 128, h: 28, puffs: [0, 20, 62, 92], speed: 4.8, variant: 2 },
        { x: 985, y: 0.21, w: 84, h: 20, puffs: [0, 18, 46], speed: 7.4, variant: 0 },
        { x: 1210, y: 0.13, w: 64, h: 18, puffs: [0, 12], speed: 6.1, variant: 1 },
        { x: 1520, y: 0.18, w: 108, h: 26, puffs: [0, 22, 58], speed: 5.2, variant: 2 },
      ];
    }

    makeStars() {
      const coords = [
        [0.04, 0.08, 2], [0.09, 0.19, 3], [0.14, 0.06, 2], [0.18, 0.27, 2],
        [0.23, 0.13, 2], [0.27, 0.05, 3], [0.31, 0.22, 2], [0.36, 0.11, 2],
        [0.41, 0.30, 2], [0.45, 0.07, 2], [0.49, 0.18, 3], [0.54, 0.09, 2],
        [0.58, 0.25, 2], [0.63, 0.14, 2], [0.67, 0.06, 3], [0.71, 0.29, 2],
        [0.76, 0.12, 2], [0.80, 0.21, 2], [0.84, 0.08, 3], [0.88, 0.17, 2],
        [0.92, 0.05, 2], [0.95, 0.26, 2], [0.07, 0.33, 2], [0.34, 0.34, 2],
        [0.52, 0.32, 2], [0.74, 0.33, 2], [0.90, 0.31, 2], [0.61, 0.20, 2],
      ];
      return coords.map(([x, y, s], i) => ({ x, y, s, tw: i * 0.71 }));
    }

    makeBubbles() {
      const list = [];
      for (let i = 0; i < 32; i++) {
        list.push({
          x: Math.random(),
          y: Math.random(),
          r: 2 + Math.floor(Math.random() * 3),
          spd: 0.04 + Math.random() * 0.08,
        });
      }
      return list;
    }

    makeWindStreaks() {
      const list = [];
      for (let i = 0; i < 16; i++) {
        list.push({
          x: Math.random(),
          y: 0.08 + Math.random() * 0.32,
          len: 22 + Math.random() * 34,
          spd: 0.14 + Math.random() * 0.12,
        });
      }
      return list;
    }

    makeAmbientFish() {
      const list = [];
      for (let i = 0; i < 9; i++) {
        const shadowIdx = i % 4;
        const depth = (shadowIdx === 0 || shadowIdx === 2)
          ? 12 + Math.random() * 16
          : 4 + Math.random() * 18;
        list.push({
          x: Math.random(),
          depth,
          spd: (0.014 + Math.random() * 0.026) * (Math.random() < 0.5 ? 1 : -1),
          size: 38 + Math.random() * 24,
          shadowIdx,
          phase: Math.random() * 6.28,
        });
      }
      return list;
    }

    spawnSplash(x, y, count = 12, color = "#b9efff") {
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI * (0.15 + Math.random() * 0.7);
        const spd = 65 + Math.random() * 145;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd,
          size: 3 + Math.floor(Math.random() * 4),
          color,
          life: 0.35 + Math.random() * 0.45,
          maxLife: 0.8,
          grav: 360,
        });
      }
      this.ripples.push({ x, y, r: 8, maxR: 48, alpha: 0.9 });
    }

    spawnSparkles(x, y, color, count = 16) {
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count + Math.random() * 0.3;
        const spd = 50 + Math.random() * 130;
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 35,
          size: 4 + Math.floor(Math.random() * 3),
          color,
          life: 0.5 + Math.random() * 0.45,
          maxLife: 0.95,
          grav: 130,
        });
      }
    }

    addFloater(x, y, text, color = "#ffe47a", scale = 1) {
      this.floaters.push({ x, y, text, color, scale, life: 1.25, maxLife: 1.25 });
    }

    startLoop() {
      this.lastFrame = performance.now();
      const tick = (now) => {
        const rawDt = (now - this.lastFrame) / 1000;
        this.lastFrame = now;
        const dt = Math.min(rawDt, 0.05);
        this.update(dt);
        this.render();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    update(dt) {
      if (this.state === "PAUSED") return;

      this.time += dt;
      if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 24);
      if (this.hitstop > 0) {
        this.hitstop -= dt;
        return;
      }

      if (this.isBossState && this.isBossState()) {
        this.updateBoss(dt);
        return;
      }

      const windMul = this.windDir * (0.35 + (this.windSpeed / 18) * 1.45);
      for (const c of this.clouds) {
        c.x += (c.speed + windMul * 14) * dt;
        if (c.x > this.width + 140) c.x = -c.w - 40;
        if (c.x < -c.w - 60) c.x = this.width + 120;
      }
      for (const ws of this.windStreaks) {
        ws.x += ws.spd * windMul * dt;
        if (ws.x > 1.15) ws.x = -0.15;
        if (ws.x < -0.15) ws.x = 1.15;
      }
      for (const b of this.bubbles) {
        b.y -= b.spd * dt;
        b.x += (this.current ? this.current.speed : 0.7) * 0.032 * dt;
        if (b.y < 0) {
          b.y = 1;
          b.x = Math.random();
        }
        if (b.x > 1.05) b.x = -0.05;
      }
      for (const f of this.ambientFish) {
        f.x += f.spd * dt;
        if (f.x > 1.1) f.x = -0.1;
        if (f.x < -0.1) f.x = 1.1;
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
        r.r += 48 * dt;
        r.alpha -= 1.05 * dt;
        if (r.alpha <= 0) this.ripples.splice(i, 1);
      }
      for (let i = this.floaters.length - 1; i >= 0; i--) {
        const f = this.floaters[i];
        f.life -= dt;
        f.y -= 32 * dt;
        if (f.life <= 0) this.floaters.splice(i, 1);
      }

      if (this.state === "SETUP") {
        let changed = false;
        const rod = this.getRod();
        if (this.keys.has("KeyA") || this.keys.has("ArrowLeft")) {
          this.aimDist = clamp(this.aimDist - 0.36 * dt, 0.14, rod.maxDistance);
          changed = true;
        }
        if (this.keys.has("KeyD") || this.keys.has("ArrowRight")) {
          this.aimDist = clamp(this.aimDist + 0.36 * dt, 0.14, rod.maxDistance);
          changed = true;
        }
        if (this.keys.has("KeyW") || this.keys.has("ArrowUp")) {
          this.depth = clamp(this.depth - 11 * dt, 2.0, rod.maxDepth);
          changed = true;
        }
        if (this.keys.has("KeyS") || this.keys.has("ArrowDown")) {
          this.depth = clamp(this.depth + 11 * dt, 2.0, rod.maxDepth);
          changed = true;
        }
        if (changed) {
          this.targetPower = this.computeTargetPower(this.aimDist);
          SFX.adjustTick(this.aimDist);
          this.emitState();
        }
      } else if (this.state === "CHARGING") {
        const speed = 1.08;
        this.chargePower += this.chargeDir * speed * dt;
        if (this.chargePower >= 1.0) {
          this.chargePower = 1.0;
          this.chargeDir = -1;
        } else if (this.chargePower <= 0.05) {
          this.chargePower = 0.05;
          this.chargeDir = 1;
        }
      } else if (this.state === "CASTING") {
        this.castFlight.t += dt / this.castFlight.dur;
        if (this.castFlight.t >= 1) {
          const layout = this.getLayout();
          const ex = this.castFlight.ex;
          this.bobber = { x: ex, y: layout.waterY };
          this.hookDepthNow = 1.5;
          this.castFlight = null;
          SFX.splash(this.castEval.alignment >= 0.72);
          this.spawnSplash(ex, layout.waterY, 14);

          const pct = Math.round(this.castEval.alignment * 100);
          if (pct >= 84) {
            this.addFloater(ex, layout.waterY - 38, `MASTER ${pct}%!`, "#ffd859", 1.2);
          } else if (pct >= 62) {
            this.addFloater(ex, layout.waterY - 36, `GOOD ${pct}%`, "#7ff0b6", 1.05);
          } else if (pct >= 35) {
            this.addFloater(ex, layout.waterY - 36, `OK ${pct}%`, "#d4e8f2", 0.95);
          } else {
            this.addFloater(ex, layout.waterY - 36, `OFF ${pct}%`, "#ff8d78", 1.0);
          }
          this.state = "SINKING";
          this.emitState();
        }
      } else if (this.state === "SINKING") {
        this.hookDepthNow = Math.min(this.depth, this.hookDepthNow + 12.5 * dt);
        if (this.hookDepthNow >= this.depth) {
          const bait = this.getBait();
          const align = this.castEval.alignment;
          if (align < 0.34) {
            this.missTimer = 1.9;
            this.missReason = this.getMissHint();
            this.state = "MISSED";
            this.showBanner(this.missReason, 2.4);
          } else {
            this.biteTimer = clamp((2.7 - align * 1.35) / bait.biteSpeed + Math.random() * 0.55, 0.75, 2.6);
            this.shadowApproach = 0;
            this.state = "WAITING";
          }
          this.emitState();
        }
      } else if (this.state === "WAITING") {
        this.biteTimer -= dt;
        this.shadowApproach = clamp(this.shadowApproach + dt * 0.55, 0, 1);
        if (this.biteTimer <= 0) {
          this.state = "STRIKE";
          this.strikeTimer = 1.6;
          this.shake = 5;
          SFX.biteAlert();
          this.spawnSplash(this.bobber.x, this.getLayout().waterY, 10, "#ffe89e");
          this.emitState();
        }
      } else if (this.state === "STRIKE") {
        this.strikeTimer -= dt;
        if (this.strikeTimer <= 0) {
          this.streak = 0;
          this.castsLeft = Math.max(0, this.castsLeft - 1);
          this.missTimer = 1.6;
          this.missReason = "Missed strike! Tap SPACE or click right on !";
          SFX.escape();
          this.addFloater(this.bobber.x, this.getLayout().waterY - 34, "MISSED!", "#ff8975", 1.15);
          this.showBanner(this.missReason, 2.2);
          this.state = "MISSED";
          this.emitState();
        }
      } else if (this.state === "MISSED") {
        this.missTimer -= dt;
        if (this.missTimer <= 0) {
          if (this.castEval && this.castEval.alignment < 0.34) {
            this.streak = 0;
            this.castsLeft = Math.max(0, this.castsLeft - 1);
          }
          if (this.castsLeft <= 0) {
            this.finishDay();
          } else {
            this.clearCastObjects();
            this.rollEncounter();
            this.state = "SETUP";
            if (this.castsLeft === 1) {
              this.showBanner("FINAL CAST OF THE DAY!", 2.2);
            }
            this.savePersistent();
            this.emitState();
          }
        }
      } else if (this.state === "DAY_WRAP") {
        this.missTimer -= dt;
        if (this.missTimer <= 0) {
          this.finishDay();
        }
      } else if (this.state === "REELING") {
        this.updateFight(dt);
      } else if (this.state === "CATCH_JUMP") {
        this.catchJump.t += dt / 0.72;
        if (this.catchJump.t >= 1) {
          this.finishCatch();
        }
      }
    }

    getMissHint() {
      const e = this.castEval;
      if (!e) return "Adjust aim, depth, and lure to match the water!";
      const pairs = [
        { k: "depth", s: e.depthScore, msg: this.depth < this.targetDepth ? "Too shallow! Lower depth with S to match sonar." : "Too deep! Raise depth with W to match sonar." },
        { k: "aim", s: e.aimScore, msg: e.landingDist > this.targetDist ? "Overshot ring! Aim farther left / compensate for wind." : "Fell short of ring! Aim farther right / counter wind." },
        { k: "lure", s: e.lureScore, msg: `Wrong lure action! Current is ${this.current.label} — try ${D.LURE_ACTIONS.find(l => l.id === this.targetLure).label}.` },
        { k: "power", s: e.powerScore, msg: "Cast power missed gold zone! Hold & release inside gold." },
      ].sort((a, b) => a.s - b.s);
      return pairs[0].msg;
    }

    updateFight(dt) {
      const f = this.fight;
      const spec = this.hookedFish.data.fight;
      const rod = this.getRod();
      const reel = this.getReel();
      const holding = this.keys.has("Space") || this.pointerDown;

      const accel = holding ? 1.72 * reel.controlSmooth : -1.52;
      f.barVel += accel * dt;
      f.barVel *= Math.pow(0.28, dt);
      f.barPos += f.barVel * dt;

      const maxBarPos = 1 - f.barSize;
      if (f.barPos < 0) {
        f.barPos = 0;
        f.barVel = -f.barVel * 0.42;
      } else if (f.barPos > maxBarPos) {
        f.barPos = maxBarPos;
        f.barVel = -f.barVel * 0.35;
      }

      f.modeTimer -= dt;
      if (f.mode === "cruise" && f.modeTimer <= 0.45 && f.modeTimer > 0 && !f.telegraph && spec.surgeChance > 0.1) {
        if (Math.random() < spec.surgeChance * 0.55) {
          f.telegraph = true;
          SFX.surgeWarn();
          this.emitState();
        }
      }
      if (f.modeTimer <= 0) {
        if (f.telegraph) {
          f.telegraph = false;
          f.mode = "surge";
          f.modeTimer = 1.1 + Math.random() * 0.9;
          this.shake = Math.max(this.shake, 4.5);
          this.emitState();
        } else if (f.mode === "surge") {
          f.mode = "tired";
          f.modeTimer = 1.35 + Math.random() * 0.95;
          this.emitState();
        } else if (f.mode === "tired") {
          f.mode = "cruise";
          f.modeTimer = 1.8 + Math.random() * 1.4;
          this.emitState();
        } else {
          if (Math.random() < spec.surgeChance) {
            f.telegraph = true;
            f.modeTimer = 0.48;
            SFX.surgeWarn();
          } else {
            f.modeTimer = 1.4 + Math.random() * 1.2;
          }
          this.emitState();
        }
      }

      f.fishTimer -= dt;
      if (f.fishTimer <= 0) {
        const range = f.mode === "surge" ? 0.85 : f.mode === "tired" ? 0.25 : 0.6;
        const rawTarget = 0.08 + Math.random() * 0.84;
        f.fishTarget = clamp(lerp(f.fishPos, rawTarget, range), 0.06, 0.94);
        f.fishTimer = clamp((f.mode === "surge" ? 0.34 : f.mode === "tired" ? 0.95 : 0.62) / (0.8 + spec.erratic * 0.5), 0.22, 1.2);
      }

      const modeSpeed = f.mode === "surge" ? 1.55 : f.mode === "tired" ? 0.45 : 1.0;
      const moveForce = (f.fishTarget - f.fishPos) * (3.6 + spec.speed * 2.8) * modeSpeed;
      f.fishVel += moveForce * dt;
      f.fishVel *= Math.pow(0.08, dt);
      f.fishPos = clamp(f.fishPos + f.fishVel * dt, 0.05, 0.95);

      const inside = f.fishPos >= f.barPos && f.fishPos <= f.barPos + f.barSize;
      const dragNorm = this.drag / 5;

      if (inside) {
        const gainRate = (0.20 + 0.20 * dragNorm) * reel.dragGain / Math.pow(spec.stamina, 0.44);
        f.progress = clamp(f.progress + gainRate * dt, 0, 1);
        if (holding || dragNorm >= 0.6) SFX.reelTick(f.tension);
      } else {
        const drainRate = (0.11 + (f.mode === "surge" ? 0.09 : 0)) * (1.0 - 0.14 * (this.rodLv - 1) * 0.4);
        f.progress = clamp(f.progress - Math.max(0.07, drainRate) * dt, 0, 1);
      }

      if (f.mode === "surge") {
        const spike = (dragNorm * 0.62 * spec.surgePower) / rod.lineStrength;
        const relief = (1 - dragNorm) * 0.30 * reel.coolBonus;
        const holdingPenalty = holding ? 0.09 * dragNorm : -0.05;
        f.tension = clamp(f.tension + (spike - relief + holdingPenalty) * dt, 0, 1);
        if (f.tension > 0.72) {
          SFX.tensionCreak();
          this.shake = Math.max(this.shake, 3.2);
        }
      } else if (f.mode === "tired") {
        f.tension = clamp(f.tension - (0.34 * reel.coolBonus - 0.08 * dragNorm) * dt, 0, 1);
      } else {
        const drift = (dragNorm * 0.22 * spec.surgePower) / rod.lineStrength - 0.24 * reel.coolBonus;
        f.tension = clamp(f.tension + drift * dt, 0, 1);
      }

      if (f.tension >= 1) {
        this.streak = 0;
        this.castsLeft = Math.max(0, this.castsLeft - 1);
        SFX.snap();
        this.shake = 10;
        this.addFloater(this.bobber.x, this.getLayout().waterY - 34, "LINE SNAPPED!", "#ff6652", 1.25);
        this.showBanner("Line snapped! Lower drag [Q/A] during red surges.", 2.6);
        this.missTimer = 1.65;
        this.state = "MISSED";
        this.emitState();
        return;
      }

      if (f.progress <= 0) {
        this.streak = 0;
        this.castsLeft = Math.max(0, this.castsLeft - 1);
        SFX.escape();
        this.addFloater(this.bobber.x, this.getLayout().waterY - 34, "ESCAPED!", "#ff8f73", 1.2);
        this.showBanner("Fish got away! Keep it inside the green bar.", 2.2);
        this.missTimer = 1.5;
        this.state = "MISSED";
        this.emitState();
        return;
      }

      if (f.progress >= 1) {
        const layout = this.getLayout();
        const tip = this.getRodTip(layout);
        this.catchJump = {
          t: 0,
          sx: this.bobber.x,
          sy: layout.waterY,
          ex: layout.boatX + layout.boatW * 0.5,
          ey: layout.boatY + layout.boatH * 0.35,
          apex: Math.min(tip.y - 25, layout.waterY - 125),
        };
        this.spawnSplash(this.bobber.x, layout.waterY, 22, "#d8f6ff");
        this.spawnSparkles(this.bobber.x, layout.waterY - 24, D.TIER_COLORS[this.hookedFish.data.tier], 20);
        SFX.catchFanfare(this.hookedFish.data.tier);
        this.state = "CATCH_JUMP";
        this.emitState();
      }
    }

    finishCatch() {
      const fish = this.hookedFish.data;
      const weight = this.hookedFish.weight;
      const align = this.castEval.alignment;

      if (align >= 0.62) {
        this.streak += 1;
      } else {
        this.streak = 0;
      }

      const alignMult = 1 + Math.max(0, align - 0.35) * 0.92;
      const weightRatio = (weight - fish.minWeight) / Math.max(0.1, fish.maxWeight - fish.minWeight);
      const weightMult = 0.88 + weightRatio * 0.42;
      const streakMult = 1 + Math.min(this.streak, 5) * 0.05;
      const earned = Math.round(fish.baseValue * alignMult * weightMult * streakMult);

      const prevLog = this.persistent.log[fish.id];
      const isNewSpecies = !prevLog;
      const isRecordWeight = !prevLog || weight > prevLog.bestWeight;
      const firstPrize = isNewSpecies ? (fish.firstCatchPrize || 0) : 0;
      const totalEarned = earned + firstPrize;

      this.wallet += totalEarned;
      this.todayEarned += totalEarned;
      this.dayCatches += 1;
      this.totalCatches += 1;
      this.castsLeft = Math.max(0, this.castsLeft - 1);

      this.persistent.log[fish.id] = {
        count: (prevLog ? prevLog.count : 0) + 1,
        bestWeight: Math.max(prevLog ? prevLog.bestWeight : 0, weight),
        firstPrizeClaimed: true,
      };

      const summary = {
        fish,
        weight,
        earned,
        firstPrize,
        totalEarned,
        isNewSpecies,
        isRecordWeight,
        alignPct: Math.round(align * 100),
        aimPct: Math.round(this.castEval.aimScore * 100),
        depthPct: Math.round(this.castEval.depthScore * 100),
        lureOk: this.castEval.lureScore >= 0.9,
        powerPct: Math.round(this.castEval.powerScore * 100),
        alignMult,
        streak: this.streak,
        streakMult,
      };

      if (!this.dayBestCatch || totalEarned > this.dayBestCatch.earned) {
        this.dayBestCatch = { name: fish.name, weight, earned: totalEarned };
      }
      if (!this.persistent.bestCatch || totalEarned > this.persistent.bestCatch.earned) {
        this.persistent.bestCatch = { name: fish.name, weight, earned: totalEarned };
      }

      if (isNewSpecies) {
        this.state = "CATCH_VIEW";
        this.savePersistent();
        this.emitState();
        if (this.cb.onCatch) this.cb.onCatch(summary);
      } else {
        const layout = this.getLayout();
        const boatCx = layout.boatX + layout.boatW * 0.52;
        this.addFloater(boatCx, layout.boatY - 12, `+${earned} cr${isRecordWeight ? " ★" : ""}`, isRecordWeight ? "#ffe46b" : "#9ff75c", 1.15);
        if (this.cb.onRepeatCatch) this.cb.onRepeatCatch(summary);
        if (this.castsLeft <= 0) {
          this.clearCastObjects();
          this.missTimer = 1.35;
          this.state = "DAY_WRAP";
          this.showBanner(`Day ${this.day} cast limit (${this.castsMax}/${this.castsMax}) reached!`, 1.4);
        } else {
          this.clearCastObjects();
          this.rollEncounter();
          this.state = "SETUP";
          if (this.castsLeft === 1) {
            this.showBanner("FINAL CAST OF THE DAY!", 2.2);
          }
        }
        this.savePersistent();
        this.emitState();
      }
    }

    drawFishSprite(fish, cx, cy, size, flip = false) {
      const img = fish.sheet === "mythic" ? this.assets.mythicFish : this.assets.baseFish;
      const loaded = fish.sheet === "mythic" ? this.assetsLoaded.mythicFish : this.assetsLoaded.baseFish;
      if (!loaded) return;
      const ctx = this.ctx;
      ctx.save();
      ctx.translate(cx, cy);
      if (flip) ctx.scale(-1, 1);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, fish.col * 16, fish.row * 16, 16, 16, -size / 2, -size / 2, size, size);
      ctx.restore();
    }

    drawFishShadow(idx, cx, cy, size, flip = false, alpha = 0.42) {
      if (!this.assetsLoaded.shadows) return;
      const ctx = this.ctx;
      ctx.save();
      ctx.translate(cx, cy);
      if (flip) ctx.scale(-1, 1);
      ctx.globalAlpha = alpha;
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(this.assets.shadows, (idx % 4) * 128, 0, 128, 128, -size / 2, -size / 2, size, size);
      ctx.restore();
    }

    render() {
      const ctx = this.ctx;
      const layout = this.getLayout();
      ctx.save();
      if (this.shake > 0.2) {
        ctx.translate((Math.random() - 0.5) * this.shake * 2, (Math.random() - 0.5) * this.shake * 2);
      }

      if (this.isBossState && this.isBossState()) {
        this.renderBossSky(layout);
        this.renderCloudsAndWind(layout);
        this.renderHorizon(layout);
        this.renderWaterColumn(layout);
        this.renderBossArena(layout);
        this.renderParticlesAndFloaters();
        ctx.restore();
        return;
      }

      this.renderSky(layout);
      this.renderCloudsAndWind(layout);
      this.renderHorizon(layout);
      this.renderWaterColumn(layout);
      this.renderBoatAndLine(layout);
      this.renderParticlesAndFloaters();

      if (this.state === "CHARGING") {
        this.renderPowerArc(layout);
      }
      if (this.state === "STRIKE" && this.bobber) {
        this.renderStrikeAlert(layout);
      }
      if (this.state === "REELING" && this.fight) {
        this.renderFightPanel(layout);
      }

      ctx.restore();
    }

    renderSky(layout) {
      const ctx = this.ctx;
      const progress = 1 - this.castsLeft / Math.max(1, this.castsMax);
      const dayT = this.state === "TITLE" ? 0.35 + Math.sin(this.time * 0.12) * 0.18 : clamp(progress, 0, 1);

      const topStops = [
        { p: 0.0, c: [64, 125, 178] },
        { p: 0.45, c: [58, 152, 212] },
        { p: 0.78, c: [112, 86, 134] },
        { p: 1.0, c: [26, 36, 72] },
      ];
      const botStops = [
        { p: 0.0, c: [252, 206, 158] },
        { p: 0.45, c: [178, 224, 240] },
        { p: 0.78, c: [246, 146, 98] },
        { p: 1.0, c: [120, 74, 108] },
      ];

      const sample = (stops, t) => {
        for (let i = 0; i < stops.length - 1; i++) {
          if (t >= stops[i].p && t <= stops[i + 1].p) {
            const k = (t - stops[i].p) / (stops[i + 1].p - stops[i].p);
            return lerpColor(stops[i].c, stops[i + 1].c, k);
          }
        }
        return lerpColor(stops[stops.length - 1].c, stops[stops.length - 1].c, 0);
      };

      const grad = ctx.createLinearGradient(0, 0, 0, layout.waterY);
      grad.addColorStop(0, sample(topStops, dayT));
      grad.addColorStop(1, sample(botStops, dayT));
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, layout.w, layout.waterY);

      if (dayT > 0.65) {
        const starAlpha = clamp((dayT - 0.65) / 0.35, 0, 0.9);
        for (const st of this.stars) {
          const tw = 0.55 + 0.45 * Math.sin(this.time * 2.5 + st.tw);
          ctx.fillStyle = `rgba(255,248,214,${starAlpha * tw})`;
          ctx.fillRect(Math.round(st.x * layout.w), Math.round(st.y * layout.h), st.s, st.s);
        }
      }

      const sunX = lerp(layout.w * 0.16, layout.w * 0.86, dayT);
      const sunArc = Math.sin(dayT * Math.PI);
      const sunY = lerp(layout.waterY - 22, 86, sunArc);
      const sunR = dayT > 0.72 ? 26 : 30;
      ctx.fillStyle = dayT > 0.7 ? "rgba(255, 160, 92, 0.25)" : "rgba(255, 240, 175, 0.28)";
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR * 1.9, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = dayT > 0.74 ? "#ffae62" : "#fff1a8";
      const s = Math.round(sunR);
      ctx.fillRect(Math.round(sunX - s * 0.75), Math.round(sunY - s * 0.75), s * 1.5, s * 1.5);
      ctx.fillRect(Math.round(sunX - s * 0.55), Math.round(sunY - s * 0.92), s * 1.1, s * 1.84);
      ctx.fillRect(Math.round(sunX - s * 0.92), Math.round(sunY - s * 0.55), s * 1.84, s * 1.1);
    }

    renderCloudsAndWind(layout) {
      const ctx = this.ctx;
      for (const c of this.clouds) {
        const y = Math.round(c.y * layout.h);
        const x = Math.round(c.x);
        const w = Math.round(c.w);
        const h = Math.round(c.h);
        ctx.fillStyle = "#F5EBD0";
        ctx.fillRect(x, y + Math.round(h * 0.45), w, Math.round(h * 0.55));
        if (c.variant === 0) {
          ctx.fillRect(x + 12, y + 4, w - 32, Math.round(h * 0.5));
          ctx.fillRect(x + 28, y, Math.round(w * 0.34), Math.round(h * 0.45));
        } else if (c.variant === 1) {
          ctx.fillRect(x + 10, y + 2, w - 20, Math.round(h * 0.5));
        } else {
          ctx.fillRect(x + 12, y + 6, w - 28, Math.round(h * 0.45));
          ctx.fillRect(x + 24, y, Math.round(w * 0.28), Math.round(h * 0.45));
          ctx.fillRect(x + Math.round(w * 0.56), y + 2, Math.round(w * 0.24), Math.round(h * 0.38));
        }
        ctx.fillStyle = "#C7D7DC";
        ctx.fillRect(x + 4, y + h - 4, w - 8, 4);
      }

      if (this.state !== "TITLE" && this.windSpeed >= 2) {
        const alpha = clamp(0.14 + (this.windSpeed / 18) * 0.34, 0.14, 0.48);
        ctx.fillStyle = `rgba(235, 249, 255, ${alpha})`;
        for (const ws of this.windStreaks) {
          ctx.fillRect(Math.round(ws.x * layout.w), Math.round(ws.y * layout.h), Math.round(ws.len), 2);
        }
      }
    }

    renderHorizon(layout) {
      const ctx = this.ctx;
      const wy = layout.waterY;
      ctx.fillStyle = "#2b4d63";
      ctx.beginPath();
      ctx.moveTo(0, wy);
      ctx.lineTo(0, wy - 28);
      ctx.lineTo(layout.w * 0.12, wy - 58);
      ctx.lineTo(layout.w * 0.28, wy - 26);
      ctx.lineTo(layout.w * 0.46, wy - 44);
      ctx.lineTo(layout.w * 0.68, wy - 18);
      ctx.lineTo(layout.w * 0.88, wy - 36);
      ctx.lineTo(layout.w, wy - 20);
      ctx.lineTo(layout.w, wy);
      ctx.closePath();
      ctx.fill();

      const lhX = Math.round(layout.w * 0.13);
      ctx.fillStyle = "#e8d7b9";
      ctx.fillRect(lhX, wy - 62, 10, 26);
      ctx.fillStyle = "#c9493b";
      ctx.fillRect(lhX, wy - 54, 10, 6);
      ctx.fillStyle = "#1c2d3b";
      ctx.fillRect(lhX - 2, wy - 66, 14, 4);
      const glow = 0.45 + 0.55 * Math.sin(this.time * 3.1);
      ctx.fillStyle = `rgba(255,235,140,${glow})`;
      ctx.fillRect(lhX + 2, wy - 62, 6, 4);
    }

    renderWaterColumn(layout) {
      const ctx = this.ctx;
      const wy = layout.waterY;
      const grad = ctx.createLinearGradient(0, wy, 0, layout.h);
      grad.addColorStop(0.0, "#1d7ea3");
      grad.addColorStop(0.28, "#155a7e");
      grad.addColorStop(0.65, "#0d3552");
      grad.addColorStop(1.0, "#071a2b");
      ctx.fillStyle = grad;
      ctx.fillRect(0, wy, layout.w, layout.h - wy);

      for (let i = 0; i < 6; i++) {
        const rx = ((i * 220 + Math.sin(this.time * 0.5 + i) * 35) % (layout.w + 180)) - 90;
        const rg = ctx.createLinearGradient(rx, wy, rx + 50, layout.seabedY);
        rg.addColorStop(0, "rgba(130, 230, 250, 0.11)");
        rg.addColorStop(1, "rgba(130, 230, 250, 0.0)");
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(rx, wy);
        ctx.lineTo(rx + 62, wy);
        ctx.lineTo(rx + 125, layout.seabedY);
        ctx.lineTo(rx + 25, layout.seabedY);
        ctx.closePath();
        ctx.fill();
      }

      ctx.font = '700 13px "Pixelify Sans", "Courier New", monospace';
      ctx.textBaseline = "middle";
      const safeLabelBottom = (layout.playBottomY || layout.seabedY - 12) - 8;
      for (const d of [5, 10, 15, 20, 25, 30]) {
        const rawY = Math.round(this.depthToY(d, layout));
        const y = Math.min(rawY, safeLabelBottom);
        const lbl = `${d}m`;
        ctx.fillStyle = "rgba(20, 42, 54, 0.72)";
        ctx.fillRect(8, y - 9, 36, 18);
        ctx.fillStyle = "#F2E3BC";
        ctx.fillText(lbl, 12, y + 1);
      }
      ctx.textBaseline = "alphabetic";

      const curSpeed = this.current ? this.current.speed : 0.7;
      for (const b of this.bubbles) {
        const bx = Math.round(b.x * layout.w);
        const by = Math.round(wy + 16 + b.y * (layout.seabedY - wy - 20));
        ctx.fillStyle = "rgba(180, 240, 255, 0.28)";
        ctx.fillRect(bx, by, b.r, b.r);
      }

      if (this.state !== "TITLE") {
        const arrowColor = this.current.id === "rapid" ? "rgba(255,190,110,0.28)" : "rgba(140,235,245,0.22)";
        ctx.fillStyle = arrowColor;
        const rows = 3;
        for (let r = 0; r < rows; r++) {
          const ay = Math.round(lerp(wy + 45, layout.seabedY - 55, r / (rows - 1)));
          for (let i = 0; i < 6; i++) {
            const ax = Math.round((((i * 220 + this.time * 42 * curSpeed) % (layout.w + 80)) - 40));
            ctx.fillRect(ax, ay, 18, 2);
            ctx.fillRect(ax + 14, ay - 3, 4, 2);
            ctx.fillRect(ax + 14, ay + 3, 4, 2);
          }
        }
      }

      for (const af of this.ambientFish) {
        const x = Math.round(af.x * layout.w);
        const y = Math.round(this.depthToY(af.depth, layout) + Math.sin(this.time * 1.8 + af.phase) * 3);
        const flip = af.spd < 0;
        if (this.assetsLoaded.shadows) {
          this.drawFishShadow(af.shadowIdx, x, y, af.size, flip, 0.28 + (af.depth / 30) * 0.14);
        } else {
          const dir = af.spd >= 0 ? 1 : -1;
          ctx.fillStyle = "rgba(9, 26, 42, 0.35)";
          ctx.fillRect(x - af.size / 4, y - 4, af.size / 2, 8);
          ctx.fillRect(x - dir * (af.size / 4 + 5), y - 7, 5, 14);
        }
      }

      const floorY = layout.seabedY;
      ctx.fillStyle = "#142624";
      ctx.fillRect(0, floorY, layout.w, layout.h - floorY);
      ctx.fillStyle = "#29392F";
      ctx.fillRect(0, floorY, layout.w, 6);

      const rocks = [
        [0.01, 68, 18], [0.06, 44, 10], [0.11, 88, 24], [0.17, 52, 12],
        [0.24, 36, 8], [0.29, 76, 20], [0.36, 58, 14], [0.43, 94, 26],
        [0.50, 42, 10], [0.56, 82, 16], [0.64, 48, 22], [0.70, 96, 14],
        [0.78, 60, 24], [0.85, 74, 12], [0.91, 86, 20], [0.97, 56, 14],
      ];
      for (const [fx, rw, rh] of rocks) {
        const rx = Math.round(fx * layout.w);
        ctx.fillStyle = "#193033";
        ctx.fillRect(rx, floorY - rh, rw, rh + 8);
        ctx.fillStyle = "#2B4646";
        ctx.fillRect(rx + 4, floorY - rh, Math.max(8, rw - 12), 4);
        if (rh >= 18) {
          ctx.fillStyle = "#142624";
          ctx.fillRect(rx + Math.round(rw * 0.55), floorY - rh + 4, Math.round(rw * 0.35), rh);
        }
      }

      const kelp = [
        { fx: 0.04, segs: 9, kind: "tall", lean: 1.0, phase: 0.2 },
        { fx: 0.09, segs: 4, kind: "tuft", lean: 0.6, phase: 1.4 },
        { fx: 0.16, segs: 11, kind: "fork", lean: 1.2, phase: 2.1 },
        { fx: 0.26, segs: 6, kind: "leaf", lean: 0.8, phase: 0.8 },
        { fx: 0.34, segs: 3, kind: "tuft", lean: 0.5, phase: 3.1 },
        { fx: 0.41, segs: 10, kind: "tall", lean: 1.1, phase: 4.0 },
        { fx: 0.48, segs: 5, kind: "leaf", lean: 0.7, phase: 1.9 },
        { fx: 0.59, segs: 8, kind: "fork", lean: 1.0, phase: 2.8 },
        { fx: 0.68, segs: 4, kind: "tuft", lean: 0.6, phase: 0.5 },
        { fx: 0.74, segs: 12, kind: "tall", lean: 1.25, phase: 3.7 },
        { fx: 0.82, segs: 7, kind: "leaf", lean: 0.9, phase: 5.1 },
        { fx: 0.90, segs: 5, kind: "tuft", lean: 0.7, phase: 1.1 },
        { fx: 0.96, segs: 9, kind: "fork", lean: 1.05, phase: 4.4 },
      ];
      for (const k of kelp) {
        const kx = Math.round(k.fx * layout.w);
        const swayBase = Math.sin(this.time * 1.9 + k.phase) * 5 * k.lean;
        for (let seg = 0; seg < k.segs; seg++) {
          const sx = Math.round(kx + swayBase * (seg / k.segs));
          const sy = floorY - seg * 8 - 8;
          ctx.fillStyle = seg === k.segs - 1 ? "#3F7D5B" : seg % 2 === 0 ? "#1D5648" : "#276B58";
          ctx.fillRect(sx, sy, 4, 9);
          if (k.kind === "leaf" && seg > 1 && seg % 2 === 0) {
            ctx.fillStyle = "#2E755F";
            ctx.fillRect(sx + (seg % 4 === 0 ? 4 : -6), sy + 2, 6, 4);
          }
          if (k.kind === "fork" && seg >= Math.floor(k.segs * 0.55)) {
            const fx2 = Math.round(sx + 6 + (seg - k.segs * 0.5) * 1.5);
            ctx.fillStyle = seg === k.segs - 1 ? "#3F7D5B" : "#1B4E42";
            ctx.fillRect(fx2, sy - 2, 4, 8);
          }
          if (k.kind === "tuft" && seg === k.segs - 1) {
            ctx.fillStyle = "#337254";
            ctx.fillRect(sx - 5, sy + 2, 4, 8);
            ctx.fillRect(sx + 5, sy + 3, 4, 7);
          }
        }
      }

      if (this.state === "SETUP" || this.state === "CHARGING") {
        const rod = this.getRod();
        if (rod.maxDepth < 30) {
          const maxDY = Math.round(this.depthToY(rod.maxDepth, layout));
          ctx.fillStyle = "rgba(242, 227, 188, 0.55)";
          ctx.fillRect(48, maxDY, 16, 2);
          ctx.fillStyle = "#2A1A14";
          ctx.fillRect(66, maxDY - 9, 64, 18);
          ctx.font = '700 12px "Pixelify Sans", "Courier New", monospace';
          ctx.fillStyle = "#F2E3BC";
          ctx.textBaseline = "middle";
          ctx.fillText(`Max ${rod.maxDepth}m`, 70, maxDY + 1);
          ctx.textBaseline = "alphabetic";
        }

        const sonar = this.getSonar();
        const tx = Math.round(this.distToX(this.targetDist, layout));
        const bandTop = this.depthToY(clamp(this.sonarCenter - sonar.bandSize * 0.5, 1.5, 30), layout);
        const bandBot = this.depthToY(clamp(this.sonarCenter + sonar.bandSize * 0.5, 1.5, 30), layout);
        const pulse = 0.5 + 0.5 * Math.sin(this.time * 4.2);

        const gradS = ctx.createLinearGradient(0, bandTop, 0, bandBot);
        gradS.addColorStop(0, `rgba(73, 224, 178, ${0.06 + pulse * 0.08})`);
        gradS.addColorStop(0.5, `rgba(73, 224, 178, ${0.22 + pulse * 0.14})`);
        gradS.addColorStop(1, `rgba(73, 224, 178, ${0.06 + pulse * 0.08})`);
        ctx.fillStyle = gradS;
        ctx.fillRect(tx - 64, bandTop, 128, Math.max(14, bandBot - bandTop));

        ctx.strokeStyle = `rgba(116, 245, 200, ${0.42 + pulse * 0.42})`;
        ctx.lineWidth = 2;
        ctx.strokeRect(tx - 64, bandTop, 128, Math.max(14, bandBot - bandTop));

        const swimDir = Math.cos(this.time * 1.9);
        const shadowX = Math.round(tx + Math.sin(this.time * 1.9) * 26);
        const shadowY = Math.round(this.depthToY(this.targetDepth, layout) + Math.sin(this.time * 3.1) * 4);
        const shIdx = typeof this.targetShadowIdx === "number" ? this.targetShadowIdx : 3;
        if (this.assetsLoaded.shadows) {
          this.drawFishShadow(shIdx, shadowX, shadowY, 58, swimDir < 0, 0.62);
          ctx.fillStyle = "#9ef7d2";
          ctx.beginPath();
          ctx.arc(shadowX + (swimDir < 0 ? -12 : 12), shadowY - 4, 2.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = "rgba(8, 28, 36, 0.72)";
          ctx.fillRect(shadowX - 16, shadowY - 6, 32, 12);
          ctx.fillRect(shadowX - 24, shadowY - 10, 8, 20);
        }

        const ry = Math.round(wy + 3);
        const ringW = 46 + pulse * 10;
        ctx.strokeStyle = "#ffd966";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(tx, ry, ringW, 8, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.font = '700 11px "Fredoka", "Nunito", sans-serif';
        ctx.fillStyle = "#fff2a6";
        ctx.textAlign = "center";
        ctx.fillText("TARGET", tx, ry - 14);
        ctx.textAlign = "left";

        const lock = this.getLockStatus();
        const aimX = Math.round(this.distToX(this.aimDist, layout));
        const depthY = Math.round(this.depthToY(this.depth, layout));
        const tip = this.getRodTip(layout);
        const apexY = Math.min(tip.y - 35, wy - 100 - this.aimDist * 65);

        ctx.strokeStyle = lock.aimState === "ok" ? "rgba(116, 245, 178, 0.78)" : "rgba(255, 224, 122, 0.72)";
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(tip.x, tip.y);
        ctx.quadraticCurveTo((tip.x + aimX) * 0.5, apexY, aimX, wy);
        ctx.stroke();
        ctx.setLineDash([]);

        if (this.windSpeed >= 2) {
          const midX = (tip.x + aimX) * 0.5;
          const midY = (tip.y + wy) * 0.5 * 0.5 + apexY * 0.5 + 14;
          const len = this.windDir * (14 + (this.windSpeed / 18) * 32);
          ctx.strokeStyle = "#ffd073";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(midX, midY);
          ctx.lineTo(midX + len, midY);
          ctx.lineTo(midX + len - this.windDir * 7, midY - 6);
          ctx.moveTo(midX + len, midY);
          ctx.lineTo(midX + len - this.windDir * 7, midY + 6);
          ctx.stroke();
        }

        if (sonar.windHint) {
          const predX = Math.round(this.distToX(lock.predictedDist, layout));
          ctx.strokeStyle = "rgba(125, 226, 255, 0.85)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(predX, wy + 2, 10, 0, Math.PI * 2);
          ctx.stroke();
        }

        const lureBob = this.lure === "slow" ? Math.sin(this.time * 2.2) * 3 : this.lure === "drift" ? Math.sin(this.time * 4.5) * 2 : Math.sin(this.time * 11) * 4;
        const lureDrift = this.lure === "drift" ? Math.sin(this.time * 2.8) * 8 : this.lure === "twitch" ? Math.cos(this.time * 9) * 5 : 0;
        const lx = aimX + lureDrift;
        const ly = depthY + lureBob;
        const baitTopY = ly - 13;

        ctx.strokeStyle = lock.depthState === "ok" ? "rgba(116, 245, 178, 0.85)" : "rgba(255, 232, 160, 0.68)";
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(aimX, wy);
        ctx.quadraticCurveTo((aimX + lx) * 0.5, (wy + baitTopY) * 0.5, lx, baitTopY);
        ctx.stroke();
        ctx.setLineDash([]);

        if (lock.depthState === "ok") {
          ctx.strokeStyle = "rgba(140, 245, 168, 0.85)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(Math.round(lx), Math.round(ly), 16, 0, Math.PI * 2);
          ctx.stroke();
        }
        this.drawBobber(lx, ly, 26, lock.depthState === "ok" ? 0.92 : 0.7);

        ctx.font = '700 12px "Fredoka", "Nunito", sans-serif';
        ctx.fillStyle = lock.depthState === "ok" ? "#b7ff69" : "#fff1c2";
        ctx.fillText(`${this.depth.toFixed(1)}m`, Math.round(lx + 14), Math.round(ly + 4));
      }

      ctx.fillStyle = "#5ad4f2";
      for (let x = 0; x < layout.w; x += 12) {
        const wave = Math.round(Math.sin(this.time * 3.1 + x * 0.045) * 3);
        ctx.fillRect(x, wy + wave - 2, 12, 4);
        if ((Math.floor(x / 12) + Math.floor(this.time * 4)) % 5 === 0) {
          ctx.fillStyle = "#dffaff";
          ctx.fillRect(x, wy + wave - 3, 10, 2);
          ctx.fillStyle = "#5ad4f2";
        }
      }
    }

    renderBoatAndLine(layout) {
      const ctx = this.ctx;
      const motion = this.getBoatMotion(layout);
      const cx = layout.boatX + layout.boatW * 0.5;
      const cy = layout.boatY + layout.boatH * 0.5 + motion.bob;

      if (this.assetsLoaded.boat) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(motion.pitch);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(this.assets.boat, -layout.boatW * 0.5, -layout.boatH * 0.5, layout.boatW, layout.boatH);
        const flagX = -layout.boatW * 0.34;
        const flagY = layout.boatH * 0.06;
        ctx.fillStyle = "#3a2515";
        ctx.fillRect(flagX, flagY - 22, 3, 24);
        ctx.fillStyle = "#e05545";
        const fLen = (12 + (this.windSpeed / 18) * 14) * this.windDir;
        const flutter = Math.sin(this.time * (5 + this.windSpeed * 0.5)) * 3;
        ctx.beginPath();
        ctx.moveTo(flagX + (this.windDir > 0 ? 3 : 0), flagY - 22);
        ctx.lineTo(flagX + fLen, flagY - 17 + flutter);
        ctx.lineTo(flagX + (this.windDir > 0 ? 3 : 0), flagY - 12);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      const tip = this.getRodTip(layout);

      if (this.state === "TITLE") {
        const dropX = tip.x + 28;
        const dropY = layout.waterY + Math.sin(this.time * 2.6) * 2;
        this.drawLine(tip.x, tip.y, dropX, dropY, 10, "#e6eef2");
        this.drawBobber(dropX, dropY);
      } else if (this.state === "SETUP" || this.state === "CHARGING") {
        this.drawLine(tip.x, tip.y, tip.x + 6, tip.y + 42, 4, "#e6eef2");
        this.drawBobber(tip.x + 6, tip.y + 42);
      } else if (this.state === "CASTING" && this.castFlight) {
        const f = this.castFlight;
        const u = clamp(f.t, 0, 1);
        const bx = lerp(f.sx, f.ex, u);
        const by = (1 - u) * (1 - u) * f.sy + 2 * (1 - u) * u * f.apex + u * u * f.ey;
        this.drawLine(tip.x, tip.y, bx, by, 18, "#f0f5f7");
        this.drawBobber(bx, by);
      } else if (["SINKING", "WAITING", "STRIKE", "MISSED", "REELING"].includes(this.state) && this.bobber) {
        const bx = this.bobber.x + (this.state === "REELING" && this.fight ? (this.fight.mode === "surge" ? Math.sin(this.time * 32) * 8 : Math.sin(this.time * 8) * 3) : 0);
        const bobDip = this.state === "STRIKE" ? 7 : Math.sin(this.time * 4) * 2;
        const by = layout.waterY + bobDip;

        if (this.state === "REELING") {
          const lineColor = this.fight
            ? lerpColor([232, 245, 250], [255, 86, 68], this.fight.tension)
            : "#e6eef2";
          this.drawLine(tip.x, tip.y, bx, by - 13, 2, lineColor);
          this.drawBobber(bx, by);

          const hookY = this.fight
            ? lerp(layout.waterY + 34, layout.seabedY - 26, 1 - this.fight.fishPos)
            : this.depthToY(this.hookDepthNow, layout);

          ctx.strokeStyle = "rgba(220, 244, 255, 0.72)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(bx, by + 13);
          ctx.lineTo(bx, hookY);
          ctx.stroke();

          if (this.hookedFish) {
            this.drawFishSprite(this.hookedFish.data, bx, hookY, 44, Boolean(this.fight && this.fight.fishVel > 0.15));
          }
        } else {
          const baseHookY = this.depthToY(this.hookDepthNow, layout);
          const baitY = Math.min(layout.seabedY - 14, Math.max(by + 13, baseHookY + bobDip));
          const baitTopY = baitY - 13;

          if (baitTopY > by + 1) {
            this.drawLine(tip.x, tip.y, bx, by, 24, "#e6eef2");
            ctx.strokeStyle = "rgba(220, 244, 255, 0.72)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(bx, by);
            ctx.lineTo(bx, baitTopY);
            ctx.stroke();
          } else {
            this.drawLine(tip.x, tip.y, bx, baitTopY, 24, "#e6eef2");
          }

          this.drawBobber(bx, baitY, 26, 0.95);

          if (this.state === "WAITING") {
            const sx = lerp(this.distToX(this.targetDist, layout) + 28, bx + 12, this.shadowApproach);
            const sy = lerp(this.depthToY(this.targetDepth, layout), baitY, this.shadowApproach);
            const shIdx = typeof this.targetShadowIdx === "number" ? this.targetShadowIdx : 3;
            if (this.assetsLoaded.shadows) {
              this.drawFishShadow(shIdx, sx, sy, 54, sx > bx, 0.68);
            } else {
              ctx.fillStyle = "rgba(5, 20, 30, 0.75)";
              ctx.fillRect(Math.round(sx - 15), Math.round(sy - 5), 30, 10);
              ctx.fillRect(Math.round(sx + 12), Math.round(sy - 9), 7, 18);
            }
          }
        }
      } else if (this.state === "CATCH_JUMP" && this.catchJump && this.hookedFish) {
        const j = this.catchJump;
        const u = clamp(j.t, 0, 1);
        const fx = lerp(j.sx, j.ex, u);
        const fy = (1 - u) * (1 - u) * j.sy + 2 * (1 - u) * u * j.apex + u * u * j.ey;
        this.drawLine(tip.x, tip.y, fx, fy, 8, "#fff2a6");
        this.drawFishSprite(this.hookedFish.data, fx, fy, 56, false);
      }
    }

    drawLine(x1, y1, x2, y2, sag, color) {
      const ctx = this.ctx;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo((x1 + x2) * 0.5, Math.max(y1, y2) * 0.5 + (y1 + y2) * 0.25 + sag, x2, y2);
      ctx.stroke();
    }

    drawBobber(x, y, h = 28, alpha = 1) {
      const ctx = this.ctx;
      if (this.assetsLoaded.bobber) {
        const w = Math.max(8, Math.round(h * (23 / 48)));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(this.assets.bobber, Math.round(x - w / 2), Math.round(y - h / 2), w, h);
        ctx.restore();
        return;
      }
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#16202a";
      ctx.fillRect(Math.round(x - 6), Math.round(y - 6), 12, 12);
      ctx.fillStyle = "#e84f3f";
      ctx.fillRect(Math.round(x - 4), Math.round(y - 4), 8, 4);
      ctx.fillStyle = "#fff8eb";
      ctx.fillRect(Math.round(x - 4), Math.round(y), 8, 4);
      ctx.restore();
    }

    drawRoundRect(x, y, w, h, r) {
      const ctx = this.ctx;
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }

    renderPowerArc(layout) {
      const ctx = this.ctx;
      const cx = layout.boatX + layout.boatW * 0.52;
      const cy = layout.boatY - 8;
      const w = 166;
      const h = 22;
      const x = Math.round(cx - w / 2);
      const y = Math.round(cy - 26);

      ctx.fillStyle = "#175e6b";
      this.drawRoundRect(x, y, w, h, 10);
      ctx.fill();

      const zoneHalf = 0.085;
      const z1 = clamp(this.targetPower - zoneHalf, 0, 1);
      const z2 = clamp(this.targetPower + zoneHalf, 0, 1);
      ctx.fillStyle = "#f2b82e";
      ctx.fillRect(Math.round(x + z1 * w), y + 2, Math.round((z2 - z1) * w), h - 4);
      ctx.fillStyle = "#fff5b8";
      ctx.fillRect(Math.round(x + this.targetPower * w - 2), y + 1, 4, h - 2);

      ctx.strokeStyle = "#f0f7e8";
      ctx.lineWidth = 2.5;
      this.drawRoundRect(x, y, w, h, 10);
      ctx.stroke();

      const inSweet = Math.abs(this.chargePower - this.targetPower) <= zoneHalf;
      ctx.fillStyle = inSweet ? "#9af75c" : "#ffffff";
      const px = Math.round(x + this.chargePower * w);
      this.drawRoundRect(px - 4, y - 5, 8, h + 10, 4);
      ctx.fill();
      ctx.strokeStyle = "#1b3310";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.font = '700 12px "Fredoka", "Nunito", sans-serif';
      ctx.fillStyle = inSweet ? "#b7ff6b" : "#fff2a6";
      ctx.textAlign = "center";
      ctx.fillText(inSweet ? "RELEASE!" : "CAST POWER", cx, y - 12);
      ctx.textAlign = "left";
    }

    renderStrikeAlert(layout) {
      const ctx = this.ctx;
      const x = this.bobber.x;
      const y = layout.waterY - 48 + Math.sin(this.time * 24) * 3;
      const frac = clamp(this.strikeTimer / 1.6, 0, 1);

      const mg = ctx.createRadialGradient(x - 6, y - 8, 2, x, y, 22);
      mg.addColorStop(0, "#fff8be");
      mg.addColorStop(0.45, "#f5be2c");
      mg.addColorStop(1, "#b5740c");
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(x, y, 21, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#f6faf0";
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.font = '700 24px "Fredoka", "Nunito", sans-serif';
      ctx.fillStyle = "#fffdf5";
      ctx.textAlign = "center";
      ctx.fillText("!", x, y + 8);

      ctx.fillStyle = "#1b3312";
      this.drawRoundRect(Math.round(x - 26), Math.round(y + 24), 52, 9, 5);
      ctx.fill();
      ctx.fillStyle = frac < 0.35 ? "#ff6854" : "#8cf054";
      if (frac > 0.04) {
        this.drawRoundRect(Math.round(x - 24), Math.round(y + 26), Math.round(48 * frac), 5, 3);
        ctx.fill();
      }
      ctx.strokeStyle = "#eef6e6";
      ctx.lineWidth = 1.5;
      this.drawRoundRect(Math.round(x - 26), Math.round(y + 24), 52, 9, 5);
      ctx.stroke();
      ctx.textAlign = "left";
    }

    renderFightPanel(layout) {
      const ctx = this.ctx;
      const f = this.fight;
      const panelW = 142;
      const panelH = clamp(layout.h - 210, 280, 395);
      const px = layout.w - panelW - 22;
      const py = Math.round((layout.h - panelH) * 0.45);

      const bg = ctx.createLinearGradient(px, py, px, py + panelH);
      bg.addColorStop(0, "#4b7b2d");
      bg.addColorStop(0.16, "#31541d");
      bg.addColorStop(1, "#223d15");
      ctx.fillStyle = bg;
      this.drawRoundRect(px, py, panelW, panelH, 16);
      ctx.fill();
      ctx.strokeStyle = f.mode === "surge" ? "#ff7763" : f.telegraph ? "#ffe066" : "#d9e7cb";
      ctx.lineWidth = 2.5;
      ctx.stroke();

      const trackX = px + 18;
      const trackY = py + 34;
      const trackW = 42;
      const trackH = panelH - 64;

      ctx.fillStyle = "rgba(18, 38, 14, 0.28)";
      this.drawRoundRect(trackX, trackY, trackW, trackH, 9);
      ctx.fill();
      ctx.strokeStyle = "rgba(217, 231, 203, 0.55)";
      ctx.lineWidth = 2;
      ctx.stroke();

      const barH = Math.round(f.barSize * trackH);
      const barY = Math.round(trackY + (1 - f.barPos - f.barSize) * trackH);
      const inside = f.fishPos >= f.barPos && f.fishPos <= f.barPos + f.barSize;
      const barGrad = ctx.createLinearGradient(trackX, barY, trackX + trackW, barY);
      if (inside) {
        barGrad.addColorStop(0, "#b5f25c");
        barGrad.addColorStop(1, "#4ba31f");
      } else {
        barGrad.addColorStop(0, "#759663");
        barGrad.addColorStop(1, "#4b633c");
      }
      ctx.fillStyle = barGrad;
      this.drawRoundRect(trackX + 4, barY, trackW - 8, barH, 6);
      ctx.fill();
      ctx.strokeStyle = inside ? "#f0ffe0" : "#b8cf9f";
      ctx.lineWidth = 1.8;
      ctx.stroke();

      const fishY = Math.round(trackY + (1 - f.fishPos) * trackH);
      this.drawFishSprite(this.hookedFish.data, trackX + trackW / 2, fishY, 30, false);

      const progX = trackX + trackW + 14;
      const progW = 20;
      ctx.fillStyle = "#144852";
      this.drawRoundRect(progX, trackY, progW, trackH, 9);
      ctx.fill();
      const progH = Math.max(0, Math.round((trackH - 4) * f.progress));
      if (progH > 4) {
        ctx.fillStyle = lerpColor([66, 200, 175], [150, 240, 88], f.progress);
        this.drawRoundRect(progX + 2, trackY + trackH - 2 - progH, progW - 4, progH, 7);
        ctx.fill();
      }
      ctx.strokeStyle = "#eef7e6";
      ctx.lineWidth = 2;
      this.drawRoundRect(progX, trackY, progW, trackH, 9);
      ctx.stroke();

      const tensX = progX + progW + 12;
      const tensW = 20;
      ctx.fillStyle = "#192d11";
      this.drawRoundRect(tensX, trackY, tensW, trackH, 9);
      ctx.fill();
      const tensH = Math.max(0, Math.round((trackH - 4) * f.tension));
      if (tensH > 4) {
        ctx.fillStyle = lerpColor([102, 224, 238], [242, 72, 54], Math.pow(f.tension, 0.85));
        this.drawRoundRect(tensX + 2, trackY + trackH - 2 - tensH, tensW - 4, tensH, 7);
        ctx.fill();
      }
      ctx.strokeStyle = f.tension > 0.78 ? "#ff7763" : "#eef7e6";
      ctx.lineWidth = 2;
      this.drawRoundRect(tensX, trackY, tensW, trackH, 9);
      ctx.stroke();

      ctx.font = '700 10px "Fredoka", "Nunito", sans-serif';
      ctx.textAlign = "center";
      ctx.fillStyle = "#e6f5d5";
      ctx.fillText("REEL", trackX + trackW / 2, trackY - 8);
      ctx.fillStyle = "#aef5ff";
      ctx.fillText("CATCH", progX + progW / 2, trackY - 8);
      ctx.fillStyle = f.tension > 0.75 ? "#ff907c" : "#ffe896";
      ctx.fillText("TNS", tensX + tensW / 2, trackY - 8);

      const pillColor = f.mode === "surge" ? "#d93d27" : f.telegraph ? "#e5a31e" : f.mode === "tired" ? "#5cb828" : "#228b9c";
      ctx.fillStyle = pillColor;
      this.drawRoundRect(px + 20, py + panelH - 26, panelW - 40, 18, 9);
      ctx.fill();
      ctx.strokeStyle = "#f2fae8";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.font = '700 10px "Fredoka", "Nunito", sans-serif';
      ctx.fillStyle = "#fff";
      const label = f.telegraph ? "! SURGE !" : f.mode === "surge" ? "SURGING!" : f.mode === "tired" ? "TIRED" : `DRAG ${this.drag}`;
      ctx.fillText(label, px + panelW / 2, py + panelH - 13);
      ctx.textAlign = "left";
    }

    renderParticlesAndFloaters() {
      const ctx = this.ctx;
      for (const r of this.ripples) {
        ctx.strokeStyle = `rgba(218, 248, 255, ${clamp(r.alpha, 0, 1)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(r.x, r.y, r.r, r.r * 0.22, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (const p of this.particles) {
        ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x - p.size / 2), Math.round(p.y - p.size / 2), p.size, p.size);
      }
      ctx.globalAlpha = 1;

      ctx.textAlign = "center";
      for (const f of this.floaters) {
        ctx.globalAlpha = clamp(f.life / (f.maxLife * 0.6), 0, 1);
        const size = Math.round(18 * f.scale);
        ctx.font = `700 ${size}px "Fredoka", "Nunito", sans-serif`;
        ctx.strokeStyle = "rgba(18, 34, 10, 0.9)";
        ctx.lineWidth = 4;
        ctx.strokeText(f.text, f.x, f.y);
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, f.x, f.y);
      }
      ctx.globalAlpha = 1;
      ctx.textAlign = "left";
    }
  }

  window.FG.FishingEngine = FishingEngine;
})();
