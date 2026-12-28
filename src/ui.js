(function () {
  const D = window.FG.DATA;
  const SFX = window.FG.SFX;

  const $ = (id) => document.getElementById(id);
  const TAB_ORDER = ["bait", "rod", "gear", "all", "log"];

  const els = {
    canvas: $("game-canvas"),
    hudTop: $("hud-top"),
    hudDay: $("hud-day"),
    hudQuotaText: $("hud-quota-text"),
    hudQuotaCarry: $("hud-quota-carry"),
    hudQuotaEarned: $("hud-quota-earned"),
    hudCarryNote: $("hud-carry-note"),
    hudWallet: $("hud-wallet"),
    hudCastsText: $("hud-casts-text"),
    hudCastsPips: $("hud-casts-pips"),
    hudRodLv: $("hud-rod-lv"),
    hudBaitLv: $("hud-bait-lv"),

    condBar: $("conditions-bar"),
    condWind: $("cond-wind"),
    condCurrent: $("cond-current"),
    condTier: $("cond-tier"),
    lockAim: $("lock-aim"),
    lockDepth: $("lock-depth"),
    lockLure: $("lock-lure"),
    condStreak: $("cond-streak"),
    condStreakVal: $("cond-streak-val"),

    adjustDeck: $("adjust-deck"),
    sliderAim: $("slider-aim"),
    valAim: $("val-aim"),
    sliderDepth: $("slider-depth"),
    valDepth: $("val-depth"),
    valLure: $("val-lure"),
    lureBtns: Array.from(document.querySelectorAll(".lure-btn")),
    btnCast: $("btn-cast"),
    castBtnMain: $("cast-btn-main"),
    castBtnSub: $("cast-btn-sub"),

    fightDeck: $("fight-deck"),
    dragBtns: Array.from(document.querySelectorAll(".drag-pip")),
    fightStatePill: $("fight-state-pill"),

    phaseBanner: $("phase-banner"),
    firstCastHint: $("first-cast-hint"),

    overlayTitle: $("overlay-title"),
    titleActions: $("title-actions"),
    titleSaveMeta: $("title-save-meta"),
    titleConfirm: $("title-confirm"),
    titleConfirmMsg: $("title-confirm-msg"),
    titleConfirmSlot: $("title-confirm-slot"),
    titleCastHome: $("title-cast-home"),
    titleCastWrap: $("title-cast-wrap"),
    titleParade: $("title-parade"),
    titleFishCaption: $("title-fish-caption"),
    btnTitleHelp: $("btn-title-help"),
    btnPlay: $("btn-play"),
    btnContinue: $("btn-continue"),
    btnConfirmNew: $("btn-confirm-new"),
    btnConfirmCancel: $("btn-confirm-cancel"),

    overlayCatch: $("overlay-catch"),
    catchBadges: $("catch-badges"),
    catchAura: $("catch-aura"),
    catchSprite: $("catch-sprite"),
    catchTier: $("catch-tier"),
    catchName: $("catch-name"),
    catchWeight: $("catch-weight"),
    catchBreakdown: $("catch-breakdown"),
    catchPrizeRow: $("catch-prize-row"),
    catchPrizeVal: $("catch-prize-val"),
    catchEarned: $("catch-earned"),
    catchEarnedDetail: $("catch-earned-detail"),
    btnNextCast: $("btn-next-cast"),
    btnCatchShop: $("btn-catch-shop"),
    btnCatchClose: $("btn-catch-close"),

    catchToast: $("catch-toast"),
    toastSprite: $("toast-sprite"),
    toastName: $("toast-name"),
    toastRecord: $("toast-record"),
    toastMeta: $("toast-meta"),
    toastEarned: $("toast-earned"),

    overlayShop: $("overlay-shop"),
    shopDay: $("shop-day"),
    shopQuotaCarry: $("shop-quota-carry"),
    shopQuotaEarned: $("shop-quota-earned"),
    shopQuotaText: $("shop-quota-text"),
    shopWallet: $("shop-wallet"),
    shopLogCount: $("shop-log-count"),
    shopTabTitle: $("shop-tab-title"),
    shopTabSub: $("shop-tab-sub"),
    indexToolbar: $("index-toolbar"),
    indexProgressLabel: $("index-progress-label"),
    indexProgressFill: $("index-progress-fill"),
    indexPrizesText: $("index-prizes-text"),
    indexFilterBtns: Array.from(document.querySelectorAll(".tier-filter-btn")),
    castLimitBtns: Array.from(document.querySelectorAll(".cast-limit-btn")),
    shopGrid: $("shop-grid"),
    oddsPanel: $("odds-panel"),
    oddsTitle: $("odds-title"),
    oddsSub: $("odds-sub"),
    oddsBars: $("odds-bars"),
    lidTabs: Array.from(document.querySelectorAll(".lid-tab")),
    btnTabPrev: $("btn-tab-prev"),
    btnTabNext: $("btn-tab-next"),
    btnCloseShop: $("btn-close-shop"),
    btnShopHelp: $("btn-shop-help"),

    overlayDayEnd: $("overlay-dayend"),
    dayendKicker: $("dayend-kicker"),
    dayendTitle: $("dayend-title"),
    dayendStats: $("dayend-stats"),
    dayendNextNote: $("dayend-next-note"),
    btnDayendShop: $("btn-dayend-shop"),
    btnDayendNext: $("btn-dayend-next"),
    btnDayendRetry: $("btn-dayend-retry"),
    btnDayendIndex: $("btn-dayend-index"),
    btnDayendTitle: $("btn-dayend-title"),

    overlayPause: $("overlay-pause"),
    pauseActions: $("pause-actions"),
    pauseConfirm: $("pause-confirm"),
    pauseConfirmMsg: $("pause-confirm-msg"),
    btnResume: $("btn-resume"),
    btnResumeX: $("btn-resume-x"),
    btnPauseShop: $("btn-pause-shop"),
    btnEndDayEarly: $("btn-end-day-early"),
    btnRestart: $("btn-restart"),
    btnPauseConfirmNew: $("btn-pause-confirm-new"),
    btnPauseConfirmCancel: $("btn-pause-confirm-cancel"),

    overlayHelp: $("overlay-help"),
    btnCloseHelp: $("btn-close-help"),
    btnHelpOk: $("btn-help-ok"),

    btnShop: $("btn-shop"),
    btnLog: $("btn-log"),
    btnMute: $("btn-mute"),
    icoMuteSvg: $("ico-mute-svg"),
    btnHelp: $("btn-help"),
    btnPause: $("btn-pause"),

    btnBossHud: $("btn-boss-hud"),
    shopBossCallout: $("shop-boss-callout"),
    btnShopBoss: $("btn-shop-boss"),
    bossHud: $("boss-hud"),
    bossPhasePill: $("boss-phase-pill"),
    bossHpText: $("boss-hp-text"),
    bossHpFill: $("boss-hp-fill"),
    bossPlayerHearts: $("boss-player-hearts"),
    bossPlayerHpText: $("boss-player-hp-text"),
    bossDeck: $("boss-deck"),
    bossTimer: $("boss-timer"),
    overlayBossResult: $("overlay-boss-result"),
    bossResKicker: $("boss-res-kicker"),
    bossResTitle: $("boss-res-title"),
    bossResStats: $("boss-res-stats"),
    bossResNote: $("boss-res-note"),
    btnBossRetry: $("btn-boss-retry"),
    btnBossReturn: $("btn-boss-return"),
  };

  let bannerTimer = null;
  let toastTimer = null;
  let shopReturnTo = null;
  let helpReturnTo = null;
  let activeTab = "bait";
  let indexTierFilter = "all";
  let previewBait = null;
  let previewRod = null;
  let lastSnap = null;
  let lastPipsKey = "";
  let lastHeartKey = "";
  let justMaxedBoss = false;

  function applySpriteStyle(el, fish, size) {
    if (fish.sheet === "mythic") {
      el.style.backgroundImage = 'url("assets/fish_mythic.png")';
      el.style.backgroundSize = `${size * 3}px ${size}px`;
      el.style.backgroundPosition = `-${fish.col * size}px 0px`;
    } else {
      el.style.backgroundImage = 'url("assets/free_fish.png")';
      el.style.backgroundSize = `${size * 3}px ${size * 3}px`;
      el.style.backgroundPosition = `-${fish.col * size}px -${fish.row * size}px`;
    }
  }

  function coinPricePill(cost, canBuy, dataBuy) {
    return `
      <button type="button" class="price-pill-btn ${canBuy ? "" : "cant-afford"}" ${dataBuy ? `data-buy="${dataBuy}"` : ""} ${canBuy ? "" : "disabled"}>
        <svg class="coin-stack"><use href="#ico-coins" /></svg>
        <span class="price-pill-body">${cost}</span>
      </button>
    `;
  }

  let lastParadeKey = "";

  function buildTitleParade(log) {
    const safeLog = log || {};
    const key = D.FISH.map((f) => safeLog[f.id] ? safeLog[f.id].count : 0).join(",");
    if (key === lastParadeKey && els.titleParade.childElementCount === D.FISH.length) return;
    lastParadeKey = key;

    const discovered = D.FISH.filter((f) => safeLog[f.id]).length;
    const defaultText = `${discovered} / ${D.FISH.length} species caught — hover or focus a fish`;
    els.titleFishCaption.textContent = defaultText;
    els.titleParade.innerHTML = "";

    for (const fish of D.FISH) {
      const entry = safeLog[fish.id];
      const tierLabel = `T${fish.tier} ${D.TIER_NAMES[fish.tier]}`;
      const label = entry
        ? `${fish.name} (${tierLabel}) — ${entry.count} caught`
        : `Uncaught species (${tierLabel})`;

      const li = document.createElement("li");
      const box = document.createElement("button");
      box.type = "button";
      box.className = "pix-sprite" + (entry ? "" : " uncaught");
      box.setAttribute("aria-label", label);
      box.title = label;
      applySpriteStyle(box, fish, 32);

      const show = () => { els.titleFishCaption.textContent = label; };
      const reset = () => { els.titleFishCaption.textContent = defaultText; };
      box.addEventListener("mouseenter", show);
      box.addEventListener("focus", show);
      box.addEventListener("mouseleave", reset);
      box.addEventListener("blur", reset);
      li.appendChild(box);
      els.titleParade.appendChild(li);
    }
  }

  function showBanner(text, duration) {
    els.phaseBanner.textContent = text;
    els.phaseBanner.classList.remove("hidden");
    if (bannerTimer) clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => {
      els.phaseBanner.classList.add("hidden");
    }, (duration || 2) * 1000);
  }

  function setLockPill(el, state, base) {
    el.classList.remove("ok", "warn");
    if (state === "ok") {
      el.classList.add("ok");
      el.textContent = `${base} OK`;
    } else if (state === "warn") {
      el.classList.add("warn");
      el.textContent = `${base} ~`;
    } else {
      el.textContent = base;
    }
  }

  function renderUI(snap) {
    lastSnap = snap;
    const isTitle = snap.state === "TITLE";
    els.overlayTitle.classList.toggle("hidden", !isTitle);
    if (isTitle) {
      buildTitleParade(snap.log);
      const hasSave = Boolean(snap.hasSavedRun && snap.savedDay);
      if (hasSave) {
        els.btnContinue.textContent = `Continue day ${snap.savedDay}`;
        els.btnContinue.className = "buoy-btn big";
        els.btnPlay.className = "wood-btn";
        const r = snap.savedRun;
        if (r) {
          els.titleSaveMeta.textContent = `Saved: ${Number(r.wallet || 0).toLocaleString()} cr · ${r.castsLeft ?? 0}/${r.castsMax ?? 8} casts left · Rod Lv.${r.rodLv || 1}`;
          els.titleSaveMeta.classList.remove("hidden");
        }
        if (els.titleCastWrap.parentElement !== els.titleConfirmSlot) {
          els.titleConfirmSlot.appendChild(els.titleCastWrap);
        }
      } else {
        els.btnContinue.classList.add("hidden");
        els.titleSaveMeta.classList.add("hidden");
        els.btnPlay.className = "buoy-btn big";
        els.titleConfirm.classList.add("hidden");
        els.titleActions.classList.remove("hidden");
        if (els.titleCastWrap.parentElement !== els.titleCastHome) {
          els.titleCastHome.appendChild(els.titleCastWrap);
        }
      }
    }

    const isBoss = ["BOSS_INTRO", "BOSS_FIGHT", "BOSS_DEATH", "BOSS_PLAYER_DROWNING", "BOSS_RESULT"].includes(snap.state);
    els.hudTop.classList.toggle("hidden", isTitle);
    const hudLeft = els.hudTop.querySelector(".hud-left");
    const hudCenter = els.hudTop.querySelector(".hud-center");
    if (hudLeft) hudLeft.classList.toggle("hidden", isBoss);
    if (hudCenter) hudCenter.classList.toggle("hidden", isBoss);
    if (isBoss) {
      els.overlayShop.classList.add("hidden");
    }
    els.condBar.classList.toggle("hidden", isTitle || isBoss || ["DAYEND", "GAMEOVER"].includes(snap.state));
    els.btnBossHud.classList.toggle("hidden", isTitle || isBoss || !snap.allMaxed);
    els.btnBossHud.textContent = snap.bossDefeated ? "BOSS (DONE)" : "BOSS";

    const showAdjust = ["SETUP", "CHARGING"].includes(snap.state);
    const showFight = snap.state === "REELING";
    els.adjustDeck.classList.toggle("hidden", !showAdjust);
    els.fightDeck.classList.toggle("hidden", !showFight);
    els.bossHud.classList.toggle("hidden", !isBoss || snap.state === "BOSS_RESULT");
    els.bossDeck.classList.toggle("hidden", !isBoss || snap.state === "BOSS_RESULT");
    if (snap.state !== "BOSS_RESULT") {
      els.overlayBossResult.classList.add("hidden");
    }

    if (isBoss && snap.boss) {
      const b = snap.boss;
      els.bossHpText.textContent = `${b.hp} / ${b.maxHp}`;
      els.bossHpFill.style.width = `${Math.max(0, (b.hp / b.maxHp) * 100)}%`;
      els.bossPhasePill.className = "boss-phase-pill" + (b.phase === 2 ? " p2" : b.phase === 3 ? " p3" : "");
      els.bossPhasePill.textContent = b.phase === 1 ? "PHASE 1" : b.phase === 2 ? "PHASE 2" : "PHASE 3";
      els.bossPlayerHpText.textContent = `${b.playerHp}/${b.playerMaxHp}`;
      els.bossTimer.textContent = `${b.elapsed.toFixed(1)}s`;
      const hk = `${b.playerHp}/${b.playerMaxHp}`;
      if (hk !== lastHeartKey) {
        lastHeartKey = hk;
        els.bossPlayerHearts.innerHTML = "";
        for (let i = 0; i < b.playerMaxHp; i++) {
          const h = document.createElement("span");
          h.className = "hp-heart" + (i >= b.playerHp ? " lost" : "");
          els.bossPlayerHearts.appendChild(h);
        }
      }
    }

    els.hudDay.textContent = snap.day;
    const total = snap.carryIn + snap.todayEarned;
    els.hudQuotaText.textContent = `${total} / ${snap.dayQuota} cr`;
    const carryPct = Math.min(100, (snap.carryIn / Math.max(1, snap.dayQuota)) * 100);
    const earnedPct = Math.min(100 - carryPct, (snap.todayEarned / Math.max(1, snap.dayQuota)) * 100);
    els.hudQuotaCarry.style.width = `${carryPct}%`;
    els.hudQuotaEarned.style.width = `${earnedPct}%`;

    if (total > snap.dayQuota) {
      els.hudCarryNote.textContent = `+${total - snap.dayQuota} carry`;
      els.hudCarryNote.classList.remove("hidden");
    } else if (snap.carryIn > 0) {
      els.hudCarryNote.textContent = `+${snap.carryIn} in`;
      els.hudCarryNote.classList.remove("hidden");
    } else {
      els.hudCarryNote.classList.add("hidden");
    }

    els.hudWallet.textContent = `${snap.wallet}`;
    els.hudCastsText.textContent = `${snap.castsLeft}/${snap.castsMax}`;
    const pipsKey = `${snap.castsLeft}/${snap.castsMax}`;
    if (pipsKey !== lastPipsKey) {
      lastPipsKey = pipsKey;
      els.hudCastsPips.innerHTML = "";
      const showCount = Math.min(snap.castsMax, 15);
      for (let i = 0; i < showCount; i++) {
        const pip = document.createElement("span");
        pip.className = "cast-pip" + (i < snap.castsLeft ? " full" : "");
        els.hudCastsPips.appendChild(pip);
      }
    }
    for (const btn of els.castLimitBtns) {
      const active = Number(btn.dataset.casts) === snap.castsPerDay;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    }

    els.hudRodLv.textContent = `Lv.${snap.rodLv}`;
    els.hudBaitLv.textContent = `Lv.${snap.baitLv}`;
    els.icoMuteSvg.innerHTML = `<use href="${snap.muted ? "#ico-mute" : "#ico-sound"}" />`;

    const dirArrow = snap.windDir > 0 ? "→" : "←";
    els.condWind.textContent = `${dirArrow} ${snap.windSpeed} kt`;
    els.condCurrent.textContent = snap.current.label;
    els.condTier.textContent = `T${snap.rod.maxTier} ${D.TIER_NAMES[snap.rod.maxTier]}`;
    els.condTier.style.color = D.TIER_COLORS[snap.rod.maxTier];

    setLockPill(els.lockAim, snap.lock.aimState, "AIM");
    setLockPill(els.lockDepth, snap.lock.depthState, "DEPTH");
    setLockPill(els.lockLure, snap.lock.lureState, "LURE");

    if (snap.streak >= 2) {
      els.condStreak.classList.remove("hidden");
      els.condStreakVal.textContent = `×${snap.streak}`;
    } else {
      els.condStreak.classList.add("hidden");
    }

    els.sliderAim.max = Math.round(snap.rod.maxDistance * 100);
    els.sliderAim.value = (snap.aimDist * 100).toFixed(1);
    els.valAim.textContent = `${Math.round(snap.aimDist * 100)}%`;

    els.sliderDepth.max = snap.rod.maxDepth;
    els.sliderDepth.value = snap.depth;
    els.valDepth.textContent = `${snap.depth.toFixed(1)}m`;

    const lureObj = D.LURE_ACTIONS.find((l) => l.id === snap.lure);
    els.valLure.textContent = lureObj ? lureObj.label : snap.lure;
    for (const btn of els.lureBtns) {
      const id = btn.dataset.lure;
      btn.classList.toggle("active", id === snap.lure);
      btn.classList.toggle("hinted", Boolean(snap.sonar.showLureHint && id === snap.targetLure));
    }

    const isCharging = snap.state === "CHARGING";
    els.btnCast.classList.toggle("charging", isCharging);
    els.castBtnMain.textContent = isCharging ? "RELEASE IN GOLD!" : "HOLD TO CAST";
    els.castBtnSub.textContent = isCharging ? "LET GO OF SPACE / CLICK" : "SPACE OR HOLD CLICK";

    if (showFight) {
      for (const btn of els.dragBtns) {
        const d = Number(btn.dataset.drag);
        btn.classList.toggle("active", d === snap.drag);
        btn.classList.toggle("danger", d >= 4 && snap.fightMode === "surge");
      }
      els.fightStatePill.className = "state-pill";
      if (snap.fightMode === "surge") {
        els.fightStatePill.classList.add("surge");
        els.fightStatePill.textContent = "SURGING!";
      } else if (snap.fightMode === "tired") {
        els.fightStatePill.classList.add("tired");
        els.fightStatePill.textContent = "TIRED";
      } else {
        els.fightStatePill.textContent = "CRUISING";
      }
    }

    const isFirstCast = snap.day === 1 && snap.castsLeft === snap.castsMax && !isTitle && !isBoss && !["PAUSED", "DAYEND", "GAMEOVER", "CATCH_VIEW"].includes(snap.state);
    if (isFirstCast) {
      let msg = "";
      if (snap.state === "SETUP") {
        if (snap.lock.aimState !== "ok") msg = "First cast: press A / D to aim the dashed drop into the yellow ring.";
        else if (snap.lock.depthState !== "ok") msg = "First cast: press W / S to move your bobber into the sonar box.";
        else if (snap.lock.lureState !== "ok") msg = `First cast: current is ${snap.current.label} — press 1 (Slow), 2 (Drift), or 3 (Twitch).`;
        else msg = "First cast: hold SPACE (or Cast) and release inside the gold zone.";
      } else if (snap.state === "CHARGING") {
        msg = "Release SPACE when the marker crosses the gold zone.";
      } else if (snap.state === "SINKING" || snap.state === "WAITING") {
        msg = "Wait for the bite mark (!) above the line.";
      } else if (snap.state === "STRIKE") {
        msg = "Bite! Tap SPACE or click right now to set the hook.";
      } else if (snap.state === "REELING") {
        msg = snap.fightMode === "surge"
          ? "Surge! Press Q to lower drag so the line stays intact."
          : "Hold SPACE to keep the green bar on the fish. Use Q / E for drag.";
      }
      if (msg) {
        els.firstCastHint.textContent = msg;
        els.firstCastHint.classList.remove("hidden");
      } else {
        els.firstCastHint.classList.add("hidden");
      }
    } else {
      els.firstCastHint.classList.add("hidden");
    }

    if (!els.overlayShop.classList.contains("hidden")) {
      renderShop(snap);
    }
  }

  function showCatch(summary) {
    const f = summary.fish;
    els.catchBadges.innerHTML = "";
    if (summary.isNewSpecies) {
      const b = document.createElement("span");
      b.className = "mini-badge new";
      b.textContent = "NEW IN INDEX!";
      els.catchBadges.appendChild(b);
    }
    if (summary.isRecordWeight) {
      const b = document.createElement("span");
      b.className = "mini-badge";
      b.textContent = "RECORD WEIGHT!";
      els.catchBadges.appendChild(b);
    }

    applySpriteStyle(els.catchSprite, f, 96);
    const tc = D.TIER_COLORS[f.tier];
    els.catchAura.style.background = "none";
    els.catchTier.textContent = `TIER ${f.tier} • ${D.TIER_NAMES[f.tier].toUpperCase()}`;
    els.catchTier.style.background = tc;
    els.catchTier.style.color = "#111b0c";
    els.catchName.textContent = f.name;
    els.catchWeight.textContent = `${summary.weight.toFixed(2)} kg • Alignment ${summary.alignPct}%`;

    els.catchBreakdown.innerHTML = `
      <div class="bd-cell ${summary.aimPct < 55 ? "bad" : ""}"><span>Aim + Wind</span><strong>${summary.aimPct}%</strong></div>
      <div class="bd-cell ${summary.depthPct < 55 ? "bad" : ""}"><span>Depth Match</span><strong>${summary.depthPct}%</strong></div>
      <div class="bd-cell ${summary.lureOk ? "" : "bad"}"><span>Lure Action</span><strong>${summary.lureOk ? "MATCH!" : "MISS"}</strong></div>
      <div class="bd-cell ${summary.powerPct < 55 ? "bad" : ""}"><span>Cast Power</span><strong>${summary.powerPct}%</strong></div>
    `;
    if (summary.firstPrize > 0) {
      els.catchPrizeVal.textContent = `+${summary.firstPrize} cr`;
      els.catchPrizeRow.classList.remove("hidden");
    } else {
      els.catchPrizeRow.classList.add("hidden");
    }
    const multText = `×${summary.alignMult.toFixed(2)}` + (summary.streak >= 2 ? ` · Streak ×${summary.streakMult.toFixed(2)}` : "");
    els.catchEarned.textContent = `+${summary.totalEarned} cr`;
    els.catchEarnedDetail.textContent = summary.firstPrize > 0
      ? `Fish +${summary.earned} (${multText}) + First-catch bonus +${summary.firstPrize}`
      : `Fish payout (${multText})`;
    els.btnNextCast.textContent = engine.castsLeft <= 0 ? "FINISH DAY [SPACE]" : "NEXT CAST [SPACE]";
    els.overlayCatch.classList.remove("hidden");
  }

  function showRepeatCatchToast(summary) {
    applySpriteStyle(els.toastSprite, summary.fish, 40);
    els.toastName.textContent = summary.fish.name;
    els.toastRecord.classList.toggle("hidden", !summary.isRecordWeight);
    els.toastMeta.textContent = `${summary.weight.toFixed(2)} kg • Align ${summary.alignPct}%`;
    els.toastEarned.textContent = `+${summary.earned} cr`;
    els.catchToast.classList.remove("hidden");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.catchToast.classList.add("hidden");
    }, 3400);
  }

  function dismissCatch() {
    if (els.overlayCatch.classList.contains("hidden")) return;
    SFX.uiClick();
    els.overlayCatch.classList.add("hidden");
    engine.afterCatchDismiss();
  }

  function bindBuyHandler(container) {
    container.querySelectorAll("[data-buy]").forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const kind = btn.dataset.buy;
        if (engine.buyUpgrade(kind)) {
          previewBait = null;
          previewRod = null;
          renderShop(engine.getSnapshot());
        }
      };
    });
  }

  function renderLadderCompartments(list, curLv, wallet, kind, iconId, iconColor) {
    els.shopGrid.className = "tackle-grid";
    els.shopGrid.innerHTML = "";
    list.forEach((item, idx) => {
      const owned = item.level <= curLv;
      const isNext = item.level === curLv + 1;
      const canBuy = isNext && wallet >= item.cost;
      const cell = document.createElement("div");
      cell.className = "comp-cell" + (owned ? " equipped" : "") + (!owned && !isNext ? " locked" : "") + (canBuy ? " clickable" : "");

      let footer = "";
      if (item.level === curLv) {
        footer = `<span class="status-pill owned">EQUIPPED</span>`;
      } else if (owned) {
        footer = `<span class="status-pill">OWNED</span>`;
      } else if (isNext) {
        footer = coinPricePill(item.cost, canBuy, kind);
      } else {
        footer = `<span class="status-pill lock">LV.${item.level - 1} FIRST</span>`;
      }

      const tierPalette = kind === "bait"
        ? ["#A8603A", "#D95D48", "#358E5A", "#4A7894", "#C98D1E"]
        : ["#7A4E32", "#4E8242", "#2F7EA6", "#5E4F7D", "#C98D1E"];
      const swatch = tierPalette[idx % tierPalette.length] || iconColor;
      cell.innerHTML = `
        <div class="comp-title">LV.${item.level} · ${item.name.toUpperCase()}</div>
        <div class="comp-visual">
          <svg style="color:${swatch};"><use href="#${iconId}" /></svg>
        </div>
        <div class="comp-desc">${item.desc}</div>
        ${footer}
      `;

      if (kind === "bait" && !owned) {
        cell.onmouseenter = () => {
          previewBait = item.level;
          previewRod = null;
          if (lastSnap) renderOdds(lastSnap);
        };
        cell.onmouseleave = () => {
          previewBait = null;
          if (lastSnap) renderOdds(lastSnap);
        };
      } else if (kind === "rod" && !owned) {
        cell.onmouseenter = () => {
          previewRod = item.level;
          previewBait = null;
          if (lastSnap) renderOdds(lastSnap);
        };
        cell.onmouseleave = () => {
          previewRod = null;
          if (lastSnap) renderOdds(lastSnap);
        };
      }

      if (canBuy) {
        cell.onclick = () => {
          if (engine.buyUpgrade(kind)) {
            previewBait = null;
            previewRod = null;
            renderShop(engine.getSnapshot());
          }
        };
      }
      els.shopGrid.appendChild(cell);
    });
    bindBuyHandler(els.shopGrid);
  }

  function renderGearTab(snap) {
    els.shopGrid.className = "tackle-grid";
    els.shopGrid.innerHTML = "";
    const addGroup = (items, curLv, kind, label, colors) => {
      items.forEach((item, idx) => {
        const owned = item.level <= curLv;
        const isNext = item.level === curLv + 1;
        const canBuy = isNext && snap.wallet >= item.cost;
        const cell = document.createElement("div");
        cell.className = "comp-cell" + (owned ? " equipped" : "") + (!owned && !isNext ? " locked" : "") + (canBuy ? " clickable" : "");
        const footer = item.level === curLv
          ? `<span class="status-pill owned">EQUIPPED</span>`
          : owned
            ? `<span class="status-pill">OWNED</span>`
            : isNext
              ? coinPricePill(item.cost, canBuy, kind)
              : `<span class="status-pill lock">LV.${item.level - 1} FIRST</span>`;
        const col = colors[idx % colors.length];
        cell.innerHTML = `
          <div class="comp-title">${label} LV.${item.level}</div>
          <div class="comp-visual"><svg style="color:${col};"><use href="#${kind === "sonar" ? "ico-sonar" : "ico-hat"}" /></svg></div>
          <div class="comp-desc"><strong>${item.name}:</strong> ${item.desc}</div>
          ${footer}
        `;
        if (canBuy) {
          cell.onclick = () => {
            if (engine.buyUpgrade(kind)) renderShop(engine.getSnapshot());
          };
        }
        els.shopGrid.appendChild(cell);
      });
    };
    addGroup(D.SONAR_UPGRADES, snap.sonarLv, "sonar", "SONAR", ["#4A7894", "#1F8A70", "#2F7EA6"]);
    addGroup(D.REEL_UPGRADES, snap.reelLv, "reel", "REEL", ["#A8603A", "#C98D1E", "#14587A"]);
    bindBuyHandler(els.shopGrid);
  }

  function renderAllTab(snap) {
    els.shopGrid.className = "tackle-grid cols-2";
    els.shopGrid.innerHTML = "";
    const rows = [
      { kind: "rod", title: "FISHING ROD (MAX TIER)", list: D.RODS, lv: snap.rodLv, ico: "ico-rod", col: "#f7d165" },
      { kind: "bait", title: "BAIT (HIGHER-FISH RATE)", list: D.BAITS, lv: snap.baitLv, ico: "ico-lure", col: "#9df060" },
      { kind: "sonar", title: "SONAR LENS", list: D.SONAR_UPGRADES, lv: snap.sonarLv, ico: "ico-sonar", col: "#2F7EA6" },
      { kind: "reel", title: "REEL & DRAG", list: D.REEL_UPGRADES, lv: snap.reelLv, ico: "ico-hat", col: "#f5c26b" },
    ];
    rows.forEach((r) => {
      const cur = r.list[r.lv - 1];
      const next = r.lv < r.list.length ? r.list[r.lv] : null;
      const canBuy = next && snap.wallet >= next.cost;
      const cell = document.createElement("div");
      cell.className = "comp-cell" + (canBuy ? " clickable" : "");
      cell.innerHTML = `
        <div class="comp-title">${r.title} • LV.${r.lv}/${r.list.length}</div>
        <div class="comp-visual"><svg style="color:${r.col};"><use href="#${r.ico}" /></svg></div>
        <div class="comp-desc"><strong>${cur.name}</strong>${next ? `<br/>Next: ${next.desc}` : " (MAXED)"}</div>
        ${next ? coinPricePill(next.cost, canBuy, r.kind) : `<span class="status-pill owned">MAXED</span>`}
      `;
      if (r.kind === "bait" && next) {
        cell.onmouseenter = () => { previewBait = r.lv + 1; previewRod = null; renderOdds(snap); };
        cell.onmouseleave = () => { previewBait = null; renderOdds(snap); };
      } else if (r.kind === "rod" && next) {
        cell.onmouseenter = () => { previewRod = r.lv + 1; previewBait = null; renderOdds(snap); };
        cell.onmouseleave = () => { previewRod = null; renderOdds(snap); };
      }
      if (canBuy) {
        cell.onclick = () => {
          if (engine.buyUpgrade(r.kind)) {
            previewBait = null;
            previewRod = null;
            renderShop(engine.getSnapshot());
          }
        };
      }
      els.shopGrid.appendChild(cell);
    });
    bindBuyHandler(els.shopGrid);
  }

  function renderLogTab(snap) {
    const log = snap.log || {};
    const totalSpecies = D.FISH.length;
    const discovered = D.FISH.filter((f) => log[f.id]).length;
    const totalPrizes = D.FISH.reduce((s, f) => s + (f.firstCatchPrize || 0), 0);
    const claimedPrizes = D.FISH.reduce((s, f) => s + (log[f.id] ? (f.firstCatchPrize || 0) : 0), 0);

    els.indexProgressLabel.textContent = `${discovered} / ${totalSpecies} Discovered`;
    els.indexProgressFill.style.width = `${Math.round((discovered / Math.max(1, totalSpecies)) * 100)}%`;
    els.indexPrizesText.textContent = `First-Catch Prizes: ${claimedPrizes.toLocaleString()} / ${totalPrizes.toLocaleString()} cr`;
    for (const btn of els.indexFilterBtns) {
      btn.classList.toggle("active", btn.dataset.tier === indexTierFilter);
    }

    const filtered = indexTierFilter === "all"
      ? D.FISH
      : D.FISH.filter((f) => String(f.tier) === indexTierFilter);

    els.shopGrid.className = filtered.length <= 3 ? "tackle-grid" : "tackle-grid cols-4";
    els.shopGrid.innerHTML = "";
    for (const f of filtered) {
      const entry = log[f.id];
      const lureObj = D.LURE_ACTIONS.find((l) => l.id === f.lure);
      const cell = document.createElement("div");
      cell.className = "comp-cell" + (entry ? " caught equipped" : " locked");
      const prizeVal = f.firstCatchPrize || 0;
      const prizeHtml = entry
        ? `<span class="idx-prize-badge claimed">1ST +${prizeVal} cr DONE</span>`
        : `<span class="idx-prize-badge">1ST PRIZE: +${prizeVal} cr</span>`;
      cell.innerHTML = `
        <div class="comp-title">${entry ? f.name.toUpperCase() : "???"}</div>
        <div class="log-sprite"></div>
        <span class="tier-pill" style="background:${D.TIER_COLORS[f.tier]}; color:#111b0c;">T${f.tier} ${D.TIER_NAMES[f.tier]}</span>
        <div class="comp-desc">${entry
          ? `${entry.count} caught • Best ${entry.bestWeight.toFixed(2)} kg<br/>Base ${f.baseValue} cr • ${f.depthMin}-${f.depthMax}m • ${lureObj.label}`
          : `${f.depthMin}-${f.depthMax}m • ${lureObj.label}<br/>Needs Rod Lv.${f.tier}+`}</div>
        ${entry ? `<div class="idx-note">${f.note}</div>` : ""}
        ${prizeHtml}
      `;
      applySpriteStyle(cell.querySelector(".log-sprite"), f, 48);
      els.shopGrid.appendChild(cell);
    }
  }

  function renderOdds(snap) {
    const rodLv = previewRod || snap.rodLv;
    const baitLv = previewBait || snap.baitLv;
    const curOdds = D.getCurrentTierOdds(snap.rodLv, snap.baitLv, 0);
    const viewOdds = D.getCurrentTierOdds(rodLv, baitLv, 0);
    const tier = D.RODS[rodLv - 1].maxTier;

    els.oddsTitle.textContent = `TIER ${tier} CATCH RATES (${D.TIER_NAMES[tier].toUpperCase()})`;
    els.oddsSub.textContent = previewBait
      ? `Previewing Bait Lv.${previewBait}`
      : previewRod
        ? `Previewing Rod Lv.${previewRod} (Tier ${tier})`
        : `Active: Rod Lv.${snap.rodLv} • Bait Lv.${snap.baitLv}`;

    els.oddsBars.innerHTML = "";
    viewOdds.forEach((entry, i) => {
      const pct = Math.round(entry.chance * 100);
      const basePct = !previewRod && curOdds[i] ? Math.round(curOdds[i].chance * 100) : pct;
      const diff = pct - basePct;
      const diffHtml = previewBait && diff !== 0
        ? ` <span class="odds-delta">(${diff > 0 ? "+" : ""}${diff}%)</span>`
        : "";
      const caught = Boolean((snap.log || {})[entry.fish.id]);
      const row = document.createElement("div");
      row.className = "odds-row";
      row.innerHTML = `
        <div class="odds-sprite${caught ? "" : " uncaught"}"></div>
        <span>${caught ? entry.fish.name : `??? (Tier ${entry.fish.tier})`}</span>
        <div class="odds-track"><div class="odds-fill" style="width:${pct}%;"></div></div>
        <span class="odds-val">${pct}%${diffHtml}</span>
      `;
      applySpriteStyle(row.querySelector(".odds-sprite"), entry.fish, 32);
      els.oddsBars.appendChild(row);
    });
  }

  function renderShop(snap) {
    const total = snap.carryIn + snap.todayEarned;
    els.shopDay.textContent = snap.day;
    els.shopQuotaText.textContent = `${total} / ${snap.dayQuota} cr`;
    const carryPct = Math.min(100, (snap.carryIn / Math.max(1, snap.dayQuota)) * 100);
    const earnedPct = Math.min(100 - carryPct, (snap.todayEarned / Math.max(1, snap.dayQuota)) * 100);
    els.shopQuotaCarry.style.width = `${carryPct}%`;
    els.shopQuotaEarned.style.width = `${earnedPct}%`;
    els.shopWallet.textContent = `${snap.wallet}`;

    const discovered = D.FISH.filter((f) => (snap.log || {})[f.id]).length;
    els.shopLogCount.textContent = `${discovered}/${D.FISH.length}`;

    els.lidTabs.forEach((t) => {
      const sel = t.dataset.tab === activeTab;
      t.classList.toggle("active", sel);
      t.setAttribute("aria-selected", sel ? "true" : "false");
    });

    els.shopBossCallout.classList.toggle("hidden", !snap.allMaxed);
    els.indexToolbar.classList.toggle("hidden", activeTab !== "log");
    if (activeTab === "bait") {
      els.shopTabTitle.textContent = "BAIT BOX — HIGHER FISH RATES";
      els.shopTabSub.textContent = "Higher bait boosts drop odds of top fish inside your current unlocked tier";
      renderLadderCompartments(D.BAITS, snap.baitLv, snap.wallet, "bait", "ico-lure", "#9cf261");
      els.oddsPanel.classList.remove("hidden");
      renderOdds(snap);
    } else if (activeTab === "rod") {
      els.shopTabTitle.textContent = "FISHING RODS — MAX FISH TIER";
      els.shopTabSub.textContent = "Upgrade rods to unlock higher tiers, deeper water, longer casts, and stronger line";
      renderLadderCompartments(D.RODS, snap.rodLv, snap.wallet, "rod", "ico-rod", "#f7d165");
      els.oddsPanel.classList.remove("hidden");
      renderOdds(snap);
    } else if (activeTab === "gear") {
      els.shopTabTitle.textContent = "TACKLE GEAR — SONAR & REEL";
      els.shopTabSub.textContent = "Sharper depth echoes, wind drop cues, and cooler drag control";
      renderGearTab(snap);
      els.oddsPanel.classList.add("hidden");
    } else if (activeTab === "all") {
      els.shopTabTitle.textContent = "QUICK UPGRADE OVERVIEW";
      els.shopTabSub.textContent = "Your next upgrade for every slot in one tray";
      renderAllTab(snap);
      els.oddsPanel.classList.remove("hidden");
      renderOdds(snap);
    } else {
      els.shopTabTitle.textContent = `FISH INDEX — ${discovered} / ${D.FISH.length} SPECIES`;
      els.shopTabSub.textContent = "New species open the discovery popup and award a one-time First-Catch Prize";
      renderLogTab(snap);
      els.oddsPanel.classList.add("hidden");
    }
  }

  function setTab(tabName) {
    SFX.uiClick();
    activeTab = tabName;
    previewBait = null;
    previewRod = null;
    if (lastSnap) renderShop(lastSnap);
  }

  function cycleTab(dir) {
    const idx = TAB_ORDER.indexOf(activeTab);
    const next = TAB_ORDER[(idx + dir + TAB_ORDER.length) % TAB_ORDER.length];
    setTab(next);
  }

  function openShop(fromModal, tab) {
    SFX.uiClick();
    if (tab) activeTab = tab;
    if (!fromModal) {
      if (!els.overlayCatch.classList.contains("hidden")) fromModal = "catch";
      else if (!els.overlayDayEnd.classList.contains("hidden")) fromModal = "dayend";
      else if (!els.overlayPause.classList.contains("hidden")) fromModal = "pause";
    }
    shopReturnTo = fromModal || null;
    previewBait = null;
    previewRod = null;
    els.overlayHelp.classList.add("hidden");
    if (fromModal === "pause") els.overlayPause.classList.add("hidden");
    if (fromModal === "catch") els.overlayCatch.classList.add("hidden");
    if (fromModal === "dayend") els.overlayDayEnd.classList.add("hidden");
    if (!fromModal && engine.state !== "DAYEND" && engine.state !== "GAMEOVER") {
      engine.setPaused(true);
    }
    renderShop(engine.getSnapshot());
    els.overlayShop.classList.remove("hidden");
  }

  function closeShop() {
    SFX.uiClick();
    els.overlayShop.classList.add("hidden");
    if (justMaxedBoss && engine.isAllUpgradesMaxed()) {
      justMaxedBoss = false;
      shopReturnTo = null;
      els.overlayCatch.classList.add("hidden");
      els.overlayDayEnd.classList.add("hidden");
      els.overlayPause.classList.add("hidden");
      engine.startBossBattle();
      return;
    }
    if (shopReturnTo === "catch") {
      els.overlayCatch.classList.remove("hidden");
    } else if (shopReturnTo === "dayend") {
      if (engine.lastDaySummary) {
        engine.lastDaySummary.wallet = engine.wallet;
        showDayEnd(engine.lastDaySummary);
      } else {
        els.overlayDayEnd.classList.remove("hidden");
      }
    } else if (shopReturnTo === "pause") {
      els.overlayPause.classList.remove("hidden");
    } else if (engine.state === "PAUSED") {
      engine.setPaused(false);
    }
    shopReturnTo = null;
  }

  function openHelp(fromModal) {
    SFX.uiClick();
    helpReturnTo = fromModal || null;
    if (fromModal === "shop") els.overlayShop.classList.add("hidden");
    if (!fromModal && engine.state !== "TITLE" && engine.state !== "DAYEND" && engine.state !== "GAMEOVER") {
      engine.setPaused(true);
    }
    els.overlayHelp.classList.remove("hidden");
    els.btnHelpOk.focus();
  }

  function closeHelp() {
    SFX.uiClick();
    els.overlayHelp.classList.add("hidden");
    if (helpReturnTo === "shop") {
      els.overlayShop.classList.remove("hidden");
    } else if (helpReturnTo === "title") {
      els.btnTitleHelp.focus();
    } else if (engine.state === "PAUSED" && els.overlayPause.classList.contains("hidden") && els.overlayShop.classList.contains("hidden")) {
      engine.setPaused(false);
    }
    helpReturnTo = null;
  }

  function showDayEnd(summary) {
    els.overlayCatch.classList.add("hidden");
    els.overlayPause.classList.add("hidden");
    els.overlayShop.classList.add("hidden");
    els.overlayHelp.classList.add("hidden");

    if (summary.cleared) {
      els.dayendKicker.textContent = `DAY ${summary.day} COMPLETE`;
      els.dayendKicker.style.background = "#355E3B";
      els.dayendKicker.style.color = "#F2E3BC";
      els.dayendTitle.textContent = "QUOTA CLEARED";
      els.btnDayendShop.classList.remove("hidden");
      els.btnDayendNext.classList.remove("hidden");
      els.btnDayendNext.textContent = `Start day ${summary.day + 1}`;
      els.btnDayendRetry.classList.add("hidden");
      els.btnDayendIndex.classList.add("hidden");
      els.btnDayendTitle.classList.add("hidden");
      els.dayendNextNote.textContent = summary.carryOut > 0
        ? `+${summary.carryOut} extra cr carries forward to Day ${summary.day + 1}'s ${summary.nextQuota} cr quota.`
        : `Exact quota hit. Day ${summary.day + 1} quota is ${summary.nextQuota} cr.`;
    } else {
      els.dayendKicker.textContent = `DAY ${summary.day} FAILED`;
      els.dayendKicker.style.background = "#C43522";
      els.dayendKicker.style.color = "#FFFFFF";
      els.dayendTitle.textContent = "SHORT OF QUOTA";
      els.btnDayendShop.classList.add("hidden");
      els.btnDayendNext.classList.add("hidden");
      els.btnDayendRetry.classList.remove("hidden");
      els.btnDayendIndex.classList.remove("hidden");
      els.btnDayendTitle.classList.remove("hidden");
      els.dayendNextNote.textContent = `Missed by ${summary.quota - summary.totalTowardQuota} cr. Best Day Reached: Day ${engine.persistent.bestDay}.`;
    }

    const bestLine = summary.bestCatch
      ? `${summary.bestCatch.name} (${summary.bestCatch.weight.toFixed(2)} kg)`
      : "None";

    els.dayendStats.innerHTML = `
      <div class="sum-row"><span>Day ${summary.day} Quota</span><strong>${summary.quota} cr</strong></div>
      <div class="sum-row carry"><span>Carry-Forward In</span><strong>+${summary.carryIn} cr</strong></div>
      <div class="sum-row"><span>Today's Haul (${summary.catches} fish)</span><strong>+${summary.todayEarned} cr</strong></div>
      <div class="sum-row ${summary.cleared ? "carry" : "fail"}"><span>${summary.cleared ? "Carry-Forward to Next Day" : "Shortfall"}</span><strong>${summary.cleared ? "+" + summary.carryOut : "-" + (summary.quota - summary.totalTowardQuota)} cr</strong></div>
      <div class="sum-row"><span>Wallet Credits</span><strong>${summary.wallet} cr</strong></div>
      <div class="sum-row"><span>Best Catch Today</span><strong>${bestLine}</strong></div>
    `;
    els.overlayDayEnd.classList.remove("hidden");
  }

  function showBossResult(res) {
    els.overlayShop.classList.add("hidden");
    els.overlayPause.classList.add("hidden");
    if (res.victory) {
      els.bossResKicker.textContent = res.isBestTime ? "NEW BEST TIME" : "VICTORY";
      els.bossResKicker.style.background = "#355E3B";
      els.bossResKicker.style.color = "#F2E3BC";
      els.bossResTitle.textContent = "OCTO KRAKEN DEFEATED";
      const bestTime = res.bestBossTime ?? res.clearTime;
      els.bossResNote.textContent = `Prize +${res.prize} cr added to your wallet. Best clear: ${bestTime.toFixed(1)}s.`;
    } else {
      els.bossResKicker.textContent = "BOAT FLOODED";
      els.bossResKicker.style.background = "#C43522";
      els.bossResKicker.style.color = "#FFFFFF";
      els.bossResTitle.textContent = "DEFEATED BY KRAKEN";
      els.bossResNote.textContent = res.bossHpLeft === res.bossMaxHp
        ? "The Octo Kraken overwhelmed your boat! Watch the splash rings and dodge with A/D."
        : `You had the boss down to ${res.bossHpLeft} / ${res.bossMaxHp} HP! Watch the splash rings and dodge with A/D.`;
    }
    els.bossResStats.innerHTML = `
      <div class="sum-row"><span>Boss HP Remaining</span><strong>${res.bossHpLeft} / ${res.bossMaxHp}</strong></div>
      <div class="sum-row"><span>Boat HP Remaining</span><strong>${res.playerHp} / ${res.playerMaxHp}</strong></div>
      <div class="sum-row"><span>Water-Gun Shots Fired</span><strong>${res.shotsFired}</strong></div>
      <div class="sum-row"><span>Time Elapsed</span><strong>${res.clearTime.toFixed(1)}s</strong></div>
      <div class="sum-row ${res.victory ? "carry" : "fail"}"><span>Trophy Prize</span><strong>${res.victory ? "+" + res.prize + " cr" : "0 cr"}</strong></div>
    `;
    els.overlayBossResult.classList.remove("hidden");
  }

  function handleEscape() {
    if (!els.titleConfirm.classList.contains("hidden")) {
      els.titleConfirm.classList.add("hidden");
      els.titleActions.classList.remove("hidden");
      els.btnPlay.focus();
      return;
    } else if (!els.pauseConfirm.classList.contains("hidden")) {
      els.pauseConfirm.classList.add("hidden");
      els.pauseActions.classList.remove("hidden");
      els.btnRestart.focus();
      return;
    } else if (!els.overlayBossResult.classList.contains("hidden")) {
      return;
    } else if (!els.overlayHelp.classList.contains("hidden")) {
      closeHelp();
    } else if (!els.overlayShop.classList.contains("hidden")) {
      closeShop();
    } else if (!els.overlayCatch.classList.contains("hidden")) {
      dismissCatch();
    } else if (engine.state === "PAUSED") {
      els.overlayPause.classList.add("hidden");
      engine.setPaused(false);
    } else if (!["TITLE", "DAYEND", "GAMEOVER"].includes(engine.state)) {
      els.pauseConfirm.classList.add("hidden");
      els.pauseActions.classList.remove("hidden");
      engine.setPaused(true);
      els.overlayPause.classList.remove("hidden");
    }
  }

  const engine = new window.FG.FishingEngine(els.canvas, {
    onState: renderUI,
    onBanner: showBanner,
    onCatch: showCatch,
    onRepeatCatch: showRepeatCatchToast,
    onDismissCatch: dismissCatch,
    onDayEnd: showDayEnd,
    onAllMaxed: () => { justMaxedBoss = true; },
    onBossResult: showBossResult,
    onEscape: handleEscape,
    onPauseToggle: (p) => els.overlayPause.classList.toggle("hidden", !p),
  });

  SFX.setMuted(Boolean(engine.persistent.muted));
  window.FG.ENGINE = engine;

  buildTitleParade(engine.persistent.log);
  renderUI(engine.getSnapshot());

  function startNewVoyage() {
    SFX.unlock();
    SFX.uiClick();
    els.titleConfirm.classList.add("hidden");
    els.titleActions.classList.remove("hidden");
    els.pauseConfirm.classList.add("hidden");
    els.pauseActions.classList.remove("hidden");
    els.overlayDayEnd.classList.add("hidden");
    els.overlayPause.classList.add("hidden");
    engine.resetRunState(true);
  }

  els.btnPlay.onclick = () => {
    SFX.unlock();
    SFX.uiClick();
    if (engine.hasSavedRun()) {
      const savedDay = engine.persistent.run ? engine.persistent.run.day : 1;
      els.titleConfirmMsg.textContent = savedDay === 1
        ? "Reset your saved Day 1 run and start over?"
        : `Replace your saved Day ${savedDay} run and start Day 1?`;
      els.titleActions.classList.add("hidden");
      els.titleConfirm.classList.remove("hidden");
      els.btnConfirmCancel.focus();
      return;
    }
    startNewVoyage();
  };

  els.btnConfirmNew.onclick = startNewVoyage;
  els.btnConfirmCancel.onclick = () => {
    SFX.uiClick();
    els.titleConfirm.classList.add("hidden");
    els.titleActions.classList.remove("hidden");
    els.btnPlay.focus();
  };

  els.btnContinue.onclick = () => {
    SFX.unlock();
    SFX.uiClick();
    engine.continueSavedRun();
  };

  els.sliderAim.addEventListener("input", (e) => {
    engine.setAim(Number(e.target.value) / 100);
  });
  els.sliderAim.addEventListener("change", (e) => e.target.blur());

  els.sliderDepth.addEventListener("input", (e) => {
    engine.setDepth(Number(e.target.value));
  });
  els.sliderDepth.addEventListener("change", (e) => e.target.blur());

  for (const btn of els.lureBtns) {
    btn.onclick = () => {
      engine.setLure(btn.dataset.lure);
      btn.blur();
    };
  }

  els.btnCast.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    SFX.unlock();
    engine.beginCharge();
    els.btnCast.blur();
  });

  for (const btn of els.dragBtns) {
    btn.onclick = () => {
      engine.setDrag(Number(btn.dataset.drag));
      btn.blur();
    };
  }

  els.btnNextCast.onclick = dismissCatch;
  els.btnCatchClose.onclick = dismissCatch;
  els.btnCatchShop.onclick = () => openShop("catch", "log");

  for (const btn of els.indexFilterBtns) {
    btn.onclick = () => {
      SFX.uiClick();
      indexTierFilter = btn.dataset.tier;
      if (lastSnap && activeTab === "log") renderLogTab(lastSnap);
    };
  }

  for (const btn of els.castLimitBtns) {
    btn.onclick = () => {
      SFX.uiClick();
      engine.setCastsPerDay(Number(btn.dataset.casts));
      btn.blur();
    };
  }

  els.btnShop.onclick = () => openShop(null, "bait");
  els.btnLog.onclick = () => openShop(null, "log");
  els.btnCloseShop.onclick = closeShop;
  els.btnShopHelp.onclick = () => openHelp("shop");

  for (const tab of els.lidTabs) {
    tab.onclick = () => setTab(tab.dataset.tab);
  }
  els.btnTabPrev.onclick = () => cycleTab(-1);
  els.btnTabNext.onclick = () => cycleTab(1);

  els.btnMute.onclick = () => {
    engine.toggleMute();
    els.btnMute.blur();
  };

  els.btnHelp.onclick = () => openHelp(null);
  els.btnTitleHelp.onclick = () => openHelp("title");
  els.btnCloseHelp.onclick = closeHelp;
  els.btnHelpOk.onclick = closeHelp;

  els.btnPause.onclick = () => {
    SFX.uiClick();
    engine.setPaused(true);
    els.overlayPause.classList.remove("hidden");
  };

  els.btnResume.onclick = () => {
    SFX.uiClick();
    els.overlayPause.classList.add("hidden");
    engine.setPaused(false);
  };
  els.btnResumeX.onclick = () => {
    SFX.uiClick();
    els.overlayPause.classList.add("hidden");
    engine.setPaused(false);
  };

  els.btnPauseShop.onclick = () => openShop("pause", "all");

  els.btnEndDayEarly.onclick = () => {
    SFX.uiClick();
    els.overlayPause.classList.add("hidden");
    engine.endDayEarly();
  };

  els.btnRestart.onclick = () => {
    SFX.uiClick();
    els.pauseConfirmMsg.textContent = engine.day === 1
      ? "Reset your Day 1 voyage and start over?"
      : `Replace your Day ${engine.day} voyage and start Day 1?`;
    els.pauseActions.classList.add("hidden");
    els.pauseConfirm.classList.remove("hidden");
    els.btnPauseConfirmCancel.focus();
  };

  els.btnPauseConfirmNew.onclick = startNewVoyage;
  els.btnPauseConfirmCancel.onclick = () => {
    SFX.uiClick();
    els.pauseConfirm.classList.add("hidden");
    els.pauseActions.classList.remove("hidden");
    els.btnRestart.focus();
  };

  els.btnDayendShop.onclick = () => openShop("dayend", "all");

  els.btnDayendNext.onclick = () => {
    SFX.uiClick();
    els.overlayDayEnd.classList.add("hidden");
    engine.startNextDay();
  };

  els.btnDayendRetry.onclick = () => {
    SFX.uiClick();
    els.overlayDayEnd.classList.add("hidden");
    engine.resetRunState(true);
  };

  els.btnDayendIndex.onclick = () => openShop("dayend", "log");

  els.btnDayendTitle.onclick = () => {
    SFX.uiClick();
    els.overlayDayEnd.classList.add("hidden");
    engine.resetRunState(false);
  };

  els.btnBossHud.onclick = () => {
    SFX.uiClick();
    els.overlayShop.classList.add("hidden");
    els.overlayPause.classList.add("hidden");
    engine.startBossBattle();
  };

  els.btnShopBoss.onclick = () => {
    SFX.uiClick();
    justMaxedBoss = false;
    shopReturnTo = null;
    els.overlayShop.classList.add("hidden");
    els.overlayCatch.classList.add("hidden");
    els.overlayDayEnd.classList.add("hidden");
    els.overlayPause.classList.add("hidden");
    engine.startBossBattle();
  };

  els.btnBossRetry.onclick = () => {
    SFX.uiClick();
    els.overlayBossResult.classList.add("hidden");
    engine.startBossBattle();
  };

  els.btnBossReturn.onclick = () => {
    SFX.uiClick();
    els.overlayBossResult.classList.add("hidden");
    engine.exitBossBattle();
  };
})();
