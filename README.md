# Tide and Quota

I made Tide and Quota as a pixel art fishing game that runs right in the browser. You play from a small wooden boat and try to hit a credit quota each day before your casts run out. Every cast makes you line up wind, depth, and lure action before you fight the fish and keep tension from snapping your line. Once you max out all upgrades you unlock an Octo Kraken boss fight with a water gun.

Play it here: https://fiher.vercel.app

## Screenshots

Title screen with a saved run and the fish silhouette row.

![Tide and Quota title screen](screenshots/title.png)

Fishing setup with wind arrow, aiming arc, target ring, sonar depth box, and lure picker.

![Tide and Quota fishing gameplay](screenshots/gameplay.png)

Fish Index tracking caught species, best weights, and first catch prizes.

![Tide and Quota Fish Index](screenshots/fish-index.png)

Octo Kraken boss battle after maxing every upgrade.(Its an inspiration from roblox fishing quest)

![Tide and Quota Octo Kraken boss battle](screenshots/boss-battle.png)

## Running it

The easiest way is just opening https://fiher.vercel.app in your browser.

If you want to run it locally instead you do not need any build step or installs. Just serve the folder with Python so fonts and sprites load cleanly.

```bash
python -m http.server 8123 --bind 127.0.0.1
```

Then open http://localhost:8123. Opening `index.html` directly works too.

## Controls

| Phase | Keys | What it does |
| --- | --- | --- |
| Setup | `A` / `D` or arrows | Aim left or right |
| Setup | `W` / `S` or arrows or scroll | Change hook depth |
| Setup | Drag on water | Aim and set depth with mouse |
| Setup | `1` / `2` / `3` | Pick Slow Jig, Steady Drift, or Fast Twitch |
| Setup | Hold `Space` or Cast button | Charge cast power and let go in the gold zone |
| Bite | Tap `Space` or click | Set the hook when the red `!` pops up |
| Reel fight | Hold `Space` or mouse | Lift the reel bar over the fish |
| Reel fight | `Q` / `E`, `A` / `D`, or scroll | Lower or raise drag (`1` to `5`) |
| Boss fight | `A` / `D` or arrows | Move the boat to dodge (`W` / `S` are off) |
| Boss fight | Hold `Space` or mouse | Shoot the water gun |
| General | `Esc` | Pause, close open panel, or cancel |

On your very first cast a small strip walks you through the steps. You can also hit the `?` button anytime for the full Field Guide.

## How fishing works

Each cast rolls new wind, current, target spot, and depth.

- Aim into the wind so the red arc lands inside the yellow ring on the surface.
- Put your hook inside the red sonar depth box. Better sonar makes this box narrower.
- Match your lure to the current shown at the top. Slow Jig for Calm, Steady Drift for Moderate, and Fast Twitch for Rapid.
- Hold `Space` to fill the power bar above the boat and release in the gold zone.

All four add up to your alignment score. Higher alignment gets faster bites, better payouts, and stronger odds for higher value fish in your tier.

When a fish bites a red `!` pops up above the water with a shrinking timer bar. Hook it in time and the bobber jumps up to the surface while a side panel opens with three bars: Reel, Catch, and Tension. Keep the fish inside your Reel bar to fill Catch. Watch Tension near the red tick at the top. Drop drag with `Q` during red surges so the line does not snap and raise drag with `E` when the fish calms down.

## Daily quota and casts

Each day gives you a target quota and a fixed number of casts. Extra credits past the quota carry over to the next day. Your wallet is separate so spending credits on gear does not hurt your quota progress.

If you finish a day short of the quota the run ends and lets you retry, check the Fish Index, or go back to the title screen.

| Day | Quota | Default casts |
| --- | --- | --- |
| 1 | 110 cr | 8 |
| 2 | 210 cr | 8 |
| 3 | 380 cr | 9 |
| 4 | 640 cr | 9 |
| 5 | 1,020 cr | 10 |
| 6 | 1,560 cr | 10 |
| 7 | 2,250 cr | 10 |

After Day 7 the quota grows by `1.36x` each day (rounded to the nearest 10). You can switch casts per day between `5`, `8`, `10`, `12`, and `15` and quotas scale with it. On the title screen when you already have a save that option sits inside the New voyage confirmation because it applies to a new run. In Pause it updates your current day right away.

## Upgrades

Open the Tackle Box from the top bar or between days. Bait, Rods, and Overview show live catch odds for your current tier. Hover an unowned rod or bait to see how odds shift.

### Rods (max tier and depth)

| Lv | Name | Cost | Max tier | Max depth |
| --- | --- | --- | --- | --- |
| 1 | Pine Cane Rod | Free | Tier 1 Common | 16m |
| 2 | Bamboo Caster | 95 cr | Tier 2 Uncommon | 20m |
| 3 | Fiberglass Rig | 240 cr | Tier 3 Rare | 24m |
| 4 | Carbon Deep-Sea | 540 cr | Tier 4 Epic | 27m |
| 5 | Abyssal Sovereign | 1,050 cr | Tier 5 Mythic | 30m |

### Bait (better odds inside your tier and faster bites)

| Lv | Name | Cost | Bite speed |
| --- | --- | --- | --- |
| 1 | Earthworm | Free | 1.00x |
| 2 | Salted Shrimp | 60 cr | 1.15x |
| 3 | Glow Grub | 170 cr | 1.30x |
| 4 | Silver Spinner | 380 cr | 1.48x |
| 5 | Golden Chum | 760 cr | 1.65x |

### Sonar (tighter depth box and extra hints)

| Lv | Name | Cost | Depth band | Extra cue |
| --- | --- | --- | --- | --- |
| 1 | Ripple Float | Free | ~5.2m | Wide depth echo |
| 2 | Echo Ping | 130 cr | ~3.0m | Shows preferred lure |
| 3 | Deep-Scan Sonar | 340 cr | ~1.5m | Faint wind drop marker |

### Reels (line cooling, drag speed, and bar feel)

| Lv | Name | Cost | Cooling bonus | Drag gain |
| --- | --- | --- | --- | --- |
| 1 | Wood Spool | Free | 1.00x | 1.00x |
| 2 | Brass Bearing | 150 cr | 1.25x | 1.15x |
| 3 | Hydro-Servo | 390 cr | 1.55x | 1.32x |

## Fish Index

There are 12 species across 5 tiers. Catching a new fish opens a reveal card and gives a one time bonus (`3,565 cr` total across all 12). Repeat catches only show a quick corner toast so you can keep casting. Uncaught fish stay silhouettes until you land them. Best catches are ranked by weight.

| Tier | Fish | Base | First catch | Weight | Depth | Lure |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | Mossy Sea Snail | 15 cr | 25 cr | 0.3-1.1 kg | 7-15m | Slow Jig |
| T1 | Sunset Scallop | 22 cr | 35 cr | 0.4-1.4 kg | 4-10m | Slow Jig |
| T1 | Harbor Minnow | 30 cr | 45 cr | 0.5-1.8 kg | 2-8m | Steady Drift |
| T2 | Gilded Perch | 52 cr | 70 cr | 1.1-3.4 kg | 4-11m | Steady Drift |
| T2 | Speckled Kelp Bass | 74 cr | 95 cr | 2.0-5.5 kg | 9-18m | Fast Twitch |
| T3 | Storm Steelhead | 115 cr | 145 cr | 3.2-8.6 kg | 10-19m | Fast Twitch |
| T3 | Prism Brook Trout | 158 cr | 190 cr | 3.8-9.8 kg | 6-15m | Steady Drift |
| T4 | Crimson King Crab | 235 cr | 290 cr | 5.0-12.5 kg | 16-25m | Slow Jig |
| T4 | Ember Sunfish | 325 cr | 390 cr | 7.0-16.0 kg | 15-26m | Fast Twitch |
| T5 | Void Lanternfish | 470 cr | 560 cr | 9.0-20.0 kg | 21-30m | Slow Jig |
| T5 | Aurora Sovereign | 640 cr | 740 cr | 12.0-26.0 kg | 17-28m | Steady Drift |
| T5 | Solara Crownfish | 880 cr | 980 cr | 15.0-32.0 kg | 22-30m | Fast Twitch |

## Octo Kraken boss fight

Once you max Rod 5, Bait 5, Sonar 3, and Reel 3 a Boss button shows up.

Your fisherman swaps to a water gun and the sky turns dark. You lose `W` and `S` and only move left and right with `A` and `D` while dodging falling splash shots marked with rings on the water. The Kraken has 50 HP and your boat has 5 HP. It speeds up and changes patterns at 33 HP (Riptide Fury) and 16 HP (Abyssal Wrath), and sometimes clears projectiles to leap across the water for a slam.

Beating it pays 2,500 cr straight to your wallet (it does not count toward daily quota) and saves your best clear time. Losing plays a drowning animation where the boat tips vertically and sinks before letting you rematch or go back to fishing.

## Saves

Progress saves automatically in `localStorage` under `tide_quota_save_v1`. It keeps your mute toggle, best day, best catch, Fish Index, casts per day, boss clear time, and current run. If a save exists the title screen puts `Continue day N` first and asks before overwriting it on a new voyage.

## Project structure

- `index.html` holds the layout, overlays, and flat pixel SVG icons.
- `style.css` holds the old fishing boat palette and responsive UI styling.
- `src/data.js` has all fish, upgrades, quota scaling, and catch odds math.
- `src/audio.js` makes the sound effects with Web Audio.
- `src/engine.js` runs the loop, physics, fishing flow, and canvas drawing.
- `src/boss.js` handles the Octo Kraken fight, phases, shots, and animations.
- `src/ui.js` wires buttons, tabs, modals, and keyboard shortcuts.
- `assets/` holds the sprites for the boat, bobber, fish, shadows, and boss.
- `screenshots/` holds the images shown in this README.
- `tools/` has separate standalone Python fishing automation scripts.

## AI usage

I used an AI coding assistant (Antigravity) while building this game. It helped write and update the HTML, CSS, and JavaScript code (`index.html`, `style.css`, `src/data.js`, `src/audio.js`, `src/engine.js`, `src/boss.js`, `src/ui.js`), including the fishing mechanics, daily quota, upgrades, Fish Index, Web Audio SFX, and the Octo Kraken boss fight. It also helped with earlier UI changes, bug fixes, comment and unused sprite cleanup, browser testing, taking these README screenshots, git commits, and giving pointers for structuring this README. I came up with the game ideas and direction, supplied the art assets and reference images, tested and gave feedback on changes, and uploaded a replacement `style.css` that the assistant previewed, applied, and cleaned of comments.
