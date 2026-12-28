(function () {
  window.FG = window.FG || {};

  const TIER_NAMES = {
    1: "Common",
    2: "Uncommon",
    3: "Rare",
    4: "Epic",
    5: "Mythic",
  };

  const TIER_COLORS = {
    1: "#7fb8c9",
    2: "#63c77a",
    3: "#4ea8f5",
    4: "#f2a93b",
    5: "#c96cf5",
  };

  const LURE_ACTIONS = [
    { id: "slow", label: "Slow Jig", key: "1", matchCurrent: "Calm", icon: "~" },
    { id: "drift", label: "Steady Drift", key: "2", matchCurrent: "Moderate", icon: "≈" },
    { id: "twitch", label: "Fast Twitch", key: "3", matchCurrent: "Rapid", icon: "»" },
  ];

  const RODS = [
    {
      level: 1,
      name: "Pine Cane Rod",
      cost: 0,
      maxTier: 1,
      maxDistance: 0.45,
      maxDepth: 16,
      lineStrength: 1.0,
      barSize: 0.27,
      desc: "Unlocks Tier 1 (Common). Light line, shallow range.",
    },
    {
      level: 2,
      name: "Bamboo Caster",
      cost: 95,
      maxTier: 2,
      maxDistance: 0.62,
      maxDepth: 20,
      lineStrength: 1.25,
      barSize: 0.29,
      desc: "Unlocks Tier 2 (Uncommon). +25% line strength & deeper reach.",
    },
    {
      level: 3,
      name: "Fiberglass Rig",
      cost: 240,
      maxTier: 3,
      maxDistance: 0.78,
      maxDepth: 24,
      lineStrength: 1.5,
      barSize: 0.30,
      desc: "Unlocks Tier 3 (Rare). Strong flex for mid-deep surges.",
    },
    {
      level: 4,
      name: "Carbon Deep-Sea",
      cost: 540,
      maxTier: 4,
      maxDistance: 0.90,
      maxDepth: 27,
      lineStrength: 1.8,
      barSize: 0.31,
      desc: "Unlocks Tier 4 (Epic). Handles trench monsters & strong snaps.",
    },
    {
      level: 5,
      name: "Abyssal Sovereign",
      cost: 1050,
      maxTier: 5,
      maxDistance: 1.0,
      maxDepth: 30,
      lineStrength: 2.15,
      barSize: 0.32,
      desc: "Unlocks Tier 5 (Mythic). Full abyss reach & max line durability.",
    },
  ];

  const BAITS = [
    {
      level: 1,
      name: "Earthworm",
      cost: 0,
      tierSkew: 0.0,
      biteSpeed: 1.0,
      topTierBoost: 0.0,
      desc: "Basic bait. Entry odds for fish inside your current tier.",
    },
    {
      level: 2,
      name: "Salted Shrimp",
      cost: 60,
      tierSkew: 0.28,
      biteSpeed: 1.15,
      topTierBoost: 0.12,
      desc: "Shifts odds noticeably toward higher-value fish in your tier.",
    },
    {
      level: 3,
      name: "Glow Grub",
      cost: 170,
      tierSkew: 0.56,
      biteSpeed: 1.3,
      topTierBoost: 0.24,
      desc: "Strong attraction to top-tier fish. Faster strikes.",
    },
    {
      level: 4,
      name: "Silver Spinner",
      cost: 380,
      tierSkew: 0.80,
      biteSpeed: 1.48,
      topTierBoost: 0.36,
      desc: "Heavily favors prized catches inside your current tier.",
    },
    {
      level: 5,
      name: "Golden Chum",
      cost: 760,
      tierSkew: 1.0,
      biteSpeed: 1.65,
      topTierBoost: 0.5,
      desc: "Peak lure blend. Maximum rate for top fish in every tier.",
    },
  ];

  const SONAR_UPGRADES = [
    { level: 1, name: "Ripple Float", cost: 0, bandSize: 5.2, showLureHint: false, windHint: false, desc: "Wide depth echo (~5m uncertainty)." },
    { level: 2, name: "Echo Ping", cost: 130, bandSize: 3.0, showLureHint: true, windHint: false, desc: "Tighter depth echo + reveals preferred lure action." },
    { level: 3, name: "Deep-Scan Sonar", cost: 340, bandSize: 1.5, showLureHint: true, windHint: true, desc: "Sharp depth lock + faint wind-adjusted drop marker." },
  ];

  const REEL_UPGRADES = [
    { level: 1, name: "Wood Spool", cost: 0, coolBonus: 1.0, dragGain: 1.0, controlSmooth: 1.0, desc: "Standard line cooling and drag torque." },
    { level: 2, name: "Brass Bearing", cost: 150, coolBonus: 1.25, dragGain: 1.15, controlSmooth: 1.12, desc: "Faster tension relief + steadier reel speed." },
    { level: 3, name: "Hydro-Servo", cost: 390, coolBonus: 1.55, dragGain: 1.32, controlSmooth: 1.24, desc: "Cool-running drag for Mythic bosses." },
  ];

  const FISH = [
    {
      id: "sea_snail",
      name: "Mossy Sea Snail",
      tier: 1,
      sheet: "base",
      col: 2,
      row: 0,
      baseValue: 15,
      firstCatchPrize: 25,
      minWeight: 0.3,
      maxWeight: 1.1,
      depthMin: 7,
      depthMax: 15,
      zoneMin: 0.16,
      zoneMax: 0.44,
      lure: "slow",
      fight: { speed: 0.28, surgeChance: 0.16, surgePower: 0.55, erratic: 0.18, stamina: 0.85 },
      note: "Clings gently to rocks near the lower shallows.",
    },
    {
      id: "sunset_scallop",
      name: "Sunset Scallop",
      tier: 1,
      sheet: "base",
      col: 1,
      row: 1,
      baseValue: 22,
      firstCatchPrize: 35,
      minWeight: 0.4,
      maxWeight: 1.4,
      depthMin: 4,
      depthMax: 10,
      zoneMin: 0.18,
      zoneMax: 0.46,
      lure: "slow",
      fight: { speed: 0.36, surgeChance: 0.2, surgePower: 0.65, erratic: 0.25, stamina: 0.9 },
      note: "Flutters upward in short bursts when startled.",
    },
    {
      id: "harbor_minnow",
      name: "Harbor Minnow",
      tier: 1,
      sheet: "base",
      col: 0,
      row: 1,
      baseValue: 30,
      firstCatchPrize: 45,
      minWeight: 0.5,
      maxWeight: 1.8,
      depthMin: 2,
      depthMax: 8,
      zoneMin: 0.20,
      zoneMax: 0.45,
      lure: "drift",
      fight: { speed: 0.50, surgeChance: 0.24, surgePower: 0.72, erratic: 0.36, stamina: 1.0 },
      note: "Top Tier-1 catch. Quick darts near the surface.",
    },
    {
      id: "gilded_perch",
      name: "Gilded Perch",
      tier: 2,
      sheet: "base",
      col: 1,
      row: 0,
      baseValue: 52,
      firstCatchPrize: 70,
      minWeight: 1.1,
      maxWeight: 3.4,
      depthMin: 4,
      depthMax: 11,
      zoneMin: 0.30,
      zoneMax: 0.60,
      lure: "drift",
      fight: { speed: 0.58, surgeChance: 0.28, surgePower: 0.85, erratic: 0.40, stamina: 1.12 },
      note: "Flashes gold fins along mid-range currents.",
    },
    {
      id: "kelp_bass",
      name: "Speckled Kelp Bass",
      tier: 2,
      sheet: "base",
      col: 1,
      row: 2,
      baseValue: 74,
      firstCatchPrize: 95,
      minWeight: 2.0,
      maxWeight: 5.5,
      depthMin: 9,
      depthMax: 18,
      zoneMin: 0.32,
      zoneMax: 0.62,
      lure: "twitch",
      fight: { speed: 0.68, surgeChance: 0.34, surgePower: 0.98, erratic: 0.46, stamina: 1.24 },
      note: "Heavy-bodied ambusher that dives hard on strike.",
    },
    {
      id: "storm_steelhead",
      name: "Storm Steelhead",
      tier: 3,
      sheet: "base",
      col: 2,
      row: 2,
      baseValue: 115,
      firstCatchPrize: 145,
      minWeight: 3.2,
      maxWeight: 8.6,
      depthMin: 10,
      depthMax: 19,
      zoneMin: 0.44,
      zoneMax: 0.76,
      lure: "twitch",
      fight: { speed: 0.80, surgeChance: 0.40, surgePower: 1.14, erratic: 0.54, stamina: 1.38 },
      note: "Slices through strong currents with relentless surges.",
    },
    {
      id: "prism_trout",
      name: "Prism Brook Trout",
      tier: 3,
      sheet: "base",
      col: 0,
      row: 0,
      baseValue: 158,
      firstCatchPrize: 190,
      minWeight: 3.8,
      maxWeight: 9.8,
      depthMin: 6,
      depthMax: 15,
      zoneMin: 0.46,
      zoneMax: 0.78,
      lure: "drift",
      fight: { speed: 0.88, surgeChance: 0.42, surgePower: 1.22, erratic: 0.65, stamina: 1.46 },
      note: "Iridescent prize runner known for sudden reversals.",
    },
    {
      id: "king_crab",
      name: "Crimson King Crab",
      tier: 4,
      sheet: "base",
      col: 2,
      row: 1,
      baseValue: 235,
      firstCatchPrize: 290,
      minWeight: 5.0,
      maxWeight: 12.5,
      depthMin: 16,
      depthMax: 25,
      zoneMin: 0.56,
      zoneMax: 0.89,
      lure: "slow",
      fight: { speed: 0.82, surgeChance: 0.48, surgePower: 1.38, erratic: 0.52, stamina: 1.62 },
      note: "Snaps fiercely—keep drag low whenever it surges!",
    },
    {
      id: "ember_sunfish",
      name: "Ember Sunfish",
      tier: 4,
      sheet: "base",
      col: 0,
      row: 2,
      baseValue: 325,
      firstCatchPrize: 390,
      minWeight: 7.0,
      maxWeight: 16.0,
      depthMin: 15,
      depthMax: 26,
      zoneMin: 0.60,
      zoneMax: 0.90,
      lure: "twitch",
      fight: { speed: 0.96, surgeChance: 0.52, surgePower: 1.48, erratic: 0.70, stamina: 1.72 },
      note: "A glowing trench titan that fights with blistering speed.",
    },
    {
      id: "void_lanternfish",
      name: "Void Lanternfish",
      tier: 5,
      sheet: "mythic",
      col: 0,
      row: 0,
      baseValue: 470,
      firstCatchPrize: 560,
      minWeight: 9.0,
      maxWeight: 20.0,
      depthMin: 21,
      depthMax: 30,
      zoneMin: 0.70,
      zoneMax: 0.98,
      lure: "slow",
      fight: { speed: 1.02, surgeChance: 0.55, surgePower: 1.56, erratic: 0.72, stamina: 1.85 },
      note: "Drifts silently through the deepest twilight trench.",
    },
    {
      id: "aurora_sovereign",
      name: "Aurora Sovereign",
      tier: 5,
      sheet: "mythic",
      col: 1,
      row: 0,
      baseValue: 640,
      firstCatchPrize: 740,
      minWeight: 12.0,
      maxWeight: 26.0,
      depthMin: 17,
      depthMax: 28,
      zoneMin: 0.72,
      zoneMax: 0.99,
      lure: "drift",
      fight: { speed: 1.12, surgeChance: 0.58, surgePower: 1.66, erratic: 0.80, stamina: 1.98 },
      note: "Shimmering myth of the outer current. Master drag control.",
    },
    {
      id: "solara_crownfish",
      name: "Solara Crownfish",
      tier: 5,
      sheet: "mythic",
      col: 2,
      row: 0,
      baseValue: 880,
      firstCatchPrize: 980,
      minWeight: 15.0,
      maxWeight: 32.0,
      depthMin: 22,
      depthMax: 30,
      zoneMin: 0.75,
      zoneMax: 1.0,
      lure: "twitch",
      fight: { speed: 1.22, surgeChance: 0.62, surgePower: 1.78, erratic: 0.86, stamina: 2.15 },
      note: "The apex jewel of the abyss. Unmatched value and fury.",
    },
  ];

  const DAY_SCHEDULE = [
    { quota: 110, casts: 8 },
    { quota: 210, casts: 8 },
    { quota: 380, casts: 9 },
    { quota: 640, casts: 9 },
    { quota: 1020, casts: 10 },
    { quota: 1560, casts: 10 },
    { quota: 2250, casts: 10 },
  ];

  function getDayConfig(day, customCasts) {
    let baseCfg;
    if (day <= DAY_SCHEDULE.length) {
      baseCfg = DAY_SCHEDULE[day - 1];
    } else {
      const extra = day - DAY_SCHEDULE.length;
      const last = DAY_SCHEDULE[DAY_SCHEDULE.length - 1];
      baseCfg = {
        quota: Math.round((last.quota * Math.pow(1.36, extra)) / 10) * 10,
        casts: Math.min(12, last.casts + Math.floor(extra / 3)),
      };
    }
    if (customCasts && customCasts >= 3) {
      const scaledQuota = Math.max(40, Math.round((baseCfg.quota * (customCasts / baseCfg.casts)) / 10) * 10);
      return { quota: scaledQuota, casts: customCasts };
    }
    return baseCfg;
  }

  function getWithinTierWeights(count, baitLevel, alignmentBonus) {
    const bait = BAITS[Math.min(BAITS.length - 1, Math.max(0, baitLevel - 1))];
    const skew = Math.min(1.0, bait.tierSkew + (alignmentBonus || 0) * 0.22);
    if (count === 1) return [1];
    if (count === 2) {
      const low = 0.68 - 0.50 * skew;
      const high = 1 - low;
      return [low, high];
    }
    const low = 0.56 - 0.50 * skew;
    const mid = 0.31 - 0.14 * skew;
    const high = Math.max(0.05, 1 - low - mid);
    return [low, mid, high];
  }

  function getTierWeights(maxTier, baitLevel) {
    const bait = BAITS[Math.min(BAITS.length - 1, Math.max(0, baitLevel - 1))];
    const weights = {};
    let total = 0;
    for (let t = 1; t <= maxTier; t++) {
      const dist = maxTier - t;
      let w = Math.pow(0.45, dist);
      if (t === maxTier) {
        w *= 1.35 + bait.topTierBoost;
      } else if (t === maxTier - 1) {
        w *= 1.0 + bait.topTierBoost * 0.25;
      }
      weights[t] = w;
      total += w;
    }
    for (const k of Object.keys(weights)) weights[k] /= total;
    return weights;
  }

  function getCurrentTierOdds(rodLevel, baitLevel, alignmentBonus) {
    const rod = RODS[rodLevel - 1];
    const inTier = FISH.filter((f) => f.tier === rod.maxTier).sort((a, b) => a.baseValue - b.baseValue);
    const w = getWithinTierWeights(inTier.length, baitLevel, alignmentBonus || 0);
    return inTier.map((fish, i) => ({
      fish,
      chance: w[i],
    }));
  }

  function getAllFishOdds(rodLevel, baitLevel, alignmentBonus) {
    const rod = RODS[rodLevel - 1];
    const tierW = getTierWeights(rod.maxTier, baitLevel);
    const results = [];
    for (let t = 1; t <= rod.maxTier; t++) {
      const group = FISH.filter((f) => f.tier === t).sort((a, b) => a.baseValue - b.baseValue);
      const w = getWithinTierWeights(group.length, baitLevel, alignmentBonus || 0);
      group.forEach((fish, i) => {
        results.push({ fish, chance: tierW[t] * w[i] });
      });
    }
    return results;
  }

  function rollFish(rodLevel, baitLevel, alignmentScore) {
    const alignBonus = Math.max(0, (alignmentScore - 0.5) * 1.4);
    if (alignmentScore < 0.34) {
      const lowPool = FISH.filter((f) => f.tier <= Math.max(1, Math.min(2, rodLevel)));
      return lowPool[Math.floor(Math.random() * Math.min(2, lowPool.length))];
    }
    const odds = getAllFishOdds(rodLevel, baitLevel, alignBonus);
    let r = Math.random();
    for (const entry of odds) {
      r -= entry.chance;
      if (r <= 0) return entry.fish;
    }
    return odds[odds.length - 1].fish;
  }

  window.FG.DATA = {
    TIER_NAMES,
    TIER_COLORS,
    LURE_ACTIONS,
    RODS,
    BAITS,
    SONAR_UPGRADES,
    REEL_UPGRADES,
    FISH,
    getDayConfig,
    getCurrentTierOdds,
    getAllFishOdds,
    getTierWeights,
    rollFish,
  };
})();
