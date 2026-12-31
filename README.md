# Tide and Quota

Tide and Quota is a pixel art fishing game that runs directly in a web browser. You play as a fisherman in a small wooden boat trying to meet a daily credit quota before you run out of casts. Every cast asks you to match the wind and depth and current before you reel in the fish and keep the line from snapping. Credits you earn pay for better gear that unlocks deeper water and stronger fish. When every upgrade reaches max level a giant Octo Kraken boss fight opens up.

## Screenshots

Title screen with a saved run and discovered fish silhouettes:

![Tide and Quota title screen](screenshots/title.png)

Fishing setup with wind arrow and sonar depth box and lure selection:

![Tide and Quota fishing gameplay](screenshots/gameplay.png)

Fish Index showing discovered species and first catch prizes:

![Tide and Quota Fish Index](screenshots/fish-index.png)

Octo Kraken boss battle unlocked after maxing every upgrade:

![Tide and Quota Octo Kraken boss battle](screenshots/boss-battle.png)

## How to run the game

You can open index.html directly in a modern browser. You can also serve the folder locally with Python so fonts and images load smoothly.

Run this command from the project folder.

python -m http.server 8123 --bind 127.0.0.1

Then open http://localhost:8123 in your browser.

No build step or package install is needed. The game uses plain HTML and CSS and JavaScript with Canvas 2D rendering and Web Audio sound effects.

## Controls

During setup before casting:
A and D or Left and Right arrows aim where your line lands.
W and S or Up and Down arrows set your hook depth.
You can also drag directly on the water with the mouse to aim and set depth.
The scroll wheel changes hook depth during setup.
1 picks Slow Jig lure for calm current.
2 picks Steady Drift lure for moderate current.
3 picks Fast Twitch lure for rapid current.
Hold Space or hold the Cast button to charge cast power and release inside the gold zone.

When a fish bites:
Tap Space or click when the red exclamation box pops up above the water.

During the reel fight:
Hold Space or hold the mouse button to lift the reel bar over the fish.
Q lowers drag and E raises drag between levels 1 and 5.
A and D or the scroll wheel can also adjust drag during a fight.

During the Octo Kraken boss fight:
A and D or Left and Right arrows move your boat left and right to dodge.
W and S are disabled during the boss fight.
Hold Space or hold the mouse button to fire your water gun.

General controls:
Escape pauses the game or closes the open menu or cancels a confirmation prompt.
The top bar buttons let you open the Tackle Box and Fish Index and toggle audio and view the Field Guide and pause.

On your very first cast a short guide strip at the top left walks through each control one step at a time. You can open the full Field Guide anytime with the question mark button.

## How fishing works

Each cast rolls a new wind speed and direction and a new water current and a hidden target spot and depth.

Aim and wind:
A yellow target ring appears on the water surface. The wind arrow above your red aiming arc pushes your cast left or right. Aim into the wind so your bobber drops inside the yellow ring.

Depth:
A red sonar box marks the approximate depth range of the fish. Move your bobber into that box. Upgrading your sonar shrinks this box so depth matching gets sharper.

Lure action:
The conditions bar shows whether the current is Calm or Moderate or Rapid. Match Slow to Calm and Drift to Moderate and Twitch to Rapid for full alignment.

Cast power:
Holding Space fills the cast power bar above the boat. Releasing inside the gold zone gives the highest power score and keeps your cast accurate.

Alignment score:
Your final cast alignment blends aim and depth and lure and cast power. Better alignment brings faster bites and raises your cash payout and helps roll higher fish inside your unlocked tiers.

Bite and reeling:
While waiting for a bite your bobber sits at the end of the line underwater. A fish shadow swims up to it. When it bites a red exclamation marker rises above the water with a shrinking timer bar. Set the hook before the timer runs out.

Once hooked the bobber moves up to the waterline and connects down to the fish. On the right side a wooden fight panel tracks three bars. The Reel bar shows where the fish is and the moving bar you control with Space. The Catch bar fills while the fish stays inside your bar. The Tension bar climbs when the fish pulls hard and shows a red danger line near the top.

Fish cycle between cruising and surging and tired states. Lower your drag with Q during red surges so tension drops and the line does not snap. Raise drag with E when the fish is cruising or tired to pull it in faster. Filling the Catch bar lands the fish.

## Day quota and casts per day

Every day has a target credit quota and a fixed number of casts. Day 1 starts at 110 credits across 8 casts. Later days raise the quota steadily.

Any credits earned beyond today's quota carry forward to count toward the next day's quota. Your wallet keeps your spendable credits separately so buying upgrades does not reduce your quota progress.

If you finish a day short of the quota the run ends and shows your shortfall and options to retry or open the Fish Index or return to the title screen.

You can pick 5 or 8 or 10 or 12 or 15 casts per day. Choosing a different number scales each day's quota to match. On the title screen with an existing save that setting sits inside the New voyage confirmation step because it applies to a new voyage. Inside the Pause menu it updates the current day immediately.

## Upgrades

Open the Tackle Box from the top bar or between days to spend credits across four gear paths.

Fishing rods unlock higher fish tiers and deeper water and longer casts and stronger line:
Level 1 Pine Cane Rod is free and unlocks Tier 1 up to 16m.
Level 2 Bamboo Caster costs 95 credits and unlocks Tier 2 up to 20m.
Level 3 Fiberglass Rig costs 240 credits and unlocks Tier 3 up to 24m.
Level 4 Carbon Deep-Sea costs 540 credits and unlocks Tier 4 up to 27m.
Level 5 Abyssal Sovereign costs 1050 credits and unlocks Tier 5 up to 30m.

Bait shifts catch odds toward higher value fish inside your current tier and speeds up bites:
Level 1 Earthworm is free.
Level 2 Salted Shrimp costs 60 credits.
Level 3 Glow Grub costs 170 credits.
Level 4 Silver Spinner costs 380 credits.
Level 5 Golden Chum costs 760 credits.

Sonar shrinks the depth uncertainty box and adds helpful cues:
Level 1 Ripple Float is free with a wide depth echo.
Level 2 Echo Ping costs 130 credits with a tighter echo and reveals the preferred lure.
Level 3 Deep-Scan Sonar costs 340 credits with the sharpest lock and a wind drop marker.

Reels improve line cooling and drag speed and bar smoothness:
Level 1 Wood Spool is free.
Level 2 Brass Bearing costs 150 credits.
Level 3 Hydro-Servo costs 390 credits.

The Bait and Rods and Overview tabs show live catch rate bars for your current unlocked tier. Hovering an unowned bait or rod previews how the odds shift. Uncaught species stay hidden as silhouettes until you land them.

## Fish tiers and index

There are 12 species across 5 tiers. Landing a new species for the first time opens the catch reveal card and pays a one time first catch bonus prize. Repeat catches show a short non blocking toast in the corner so you keep fishing right away.

Tier 1 Common:
Mossy Sea Snail base 15 credits and first catch prize 25 credits.
Sunset Scallop base 22 credits and first catch prize 35 credits.
Harbor Minnow base 30 credits and first catch prize 45 credits.

Tier 2 Uncommon:
Gilded Perch base 52 credits and first catch prize 70 credits.
Speckled Kelp Bass base 74 credits and first catch prize 95 credits.

Tier 3 Rare:
Storm Steelhead base 115 credits and first catch prize 145 credits.
Prism Brook Trout base 158 credits and first catch prize 190 credits.

Tier 4 Epic:
Crimson King Crab base 235 credits and first catch prize 290 credits.
Ember Sunfish base 325 credits and first catch prize 390 credits.

Tier 5 Mythic:
Void Lanternfish base 470 credits and first catch prize 560 credits.
Aurora Sovereign base 640 credits and first catch prize 740 credits.
Solara Crownfish base 880 credits and first catch prize 980 credits.

The Fish Index tracks discovered species and catch counts and best weights and claimed first catch prizes totaling 3565 credits. You can filter the index by tier. The title screen also displays all 12 species as a compact silhouette row where hovering or focusing a sprite updates the caption.

Best Catch Today and your all time best catch are ranked by weight.

## Octo Kraken boss battle

The boss button unlocks once all four gear paths are maxed out at Rod 5 and Bait 5 and Sonar 3 and Reel 3.

When the fight begins your boat swaps to a water gun sprite and the sky turns dark. You lose vertical W and S control and only dodge left and right with A and D while firing with Space or mouse clicks.

The boss has 50 health and your boat has 5 health. The fight moves through 3 phases with faster side switching and tougher splash patterns. The Kraken spends most of its time in the water moving between the right and left sides and firing falling projectiles with landing rings on the surface. Occasionally it clears all active projectiles and performs a telegraphed leap slam from one side to the other marked with a SLAM landing zone.

Winning plays a defeat burst and awards 2500 credits to your wallet and records your best clear time. Boss prize credits go to your wallet only and do not inflate your daily quota. Losing triggers a boat drowning animation before showing the result screen with rematch and return options.

## Saving progress

Progress saves automatically in browser localStorage under the key tide_quota_save_v1. It stores your mute setting and best day and best catch and Fish Index log and casts per day and boss defeat record and active run state.

When a saved run exists the title screen puts Continue day N first and shows a short summary of your wallet and casts left and rod level. Starting a new voyage from either the title screen or the Pause menu asks for confirmation before replacing your save.

## Project structure

index.html holds the page markup and flat pixel SVG icons and game overlays.
style.css holds the dock wood and ledger paper theme and responsive layout rules.
src/data.js defines all fish species and upgrade ladders and quota scaling and odds math.
src/audio.js synthesizes sound effects with the Web Audio API.
src/engine.js runs the main game loop and physics and fishing states and canvas drawing.
src/boss.js extends the engine with the Octo Kraken encounter and animations.
src/ui.js connects buttons and menus and keyboard shortcuts and live updates to the engine.
assets contains the boat sprites and bobber and fish sheets and underwater shadows and boss animation strips.
screenshots contains the gameplay and Fish Index and boss battle screenshots shown in this README.

## AI usage

This project used AI assistance for the following parts.

Boss fight coding: AI helped write and tune the Octo Kraken boss encounter including movement phases and projectile patterns and water gun combat and win and drowning animations.

UI designing: AI helped design and update the interface layout and color palette and pixel fonts and responsive screen sizing and contrast checks.

Commit helping: AI helped inspect outgoing diffs and organize git commits and write commit messages and update this README.

The project owner provided the game ideas and feature direction and art assets and testing feedback.
