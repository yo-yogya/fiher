# fiher

Windows Python screen-reading and mouse-automation scripts for two fishing games, plus a standalone auto-clicker.

> **Disclaimer:** Automating gameplay in Roblox can violate platform or game rules and risk a ban. In Hack Club Voyage, *"Catch a fish"* can be a campaign step with rewards—do not use automation to earn rewards without checking with the organizers first.

## Files

| File | Description |
| --- | --- |
| `fisher.py` + `run.bat` | Auto-fisher for Roblox |
| `voyage_fisher.py` + `run_voyage.bat` | Auto-fisher for the Hack Club Voyage web game |
| `autoclicker.py` | Standalone 20 CPS auto-clicker (`F6` start/stop, `F9` quit) |
| `debug.png` | Debug screenshot saved by `fisher.py` when a cast release or bite is missed |

## Quick Start (Windows)

Run `run.bat` (Roblox) or `run_voyage.bat` (Voyage). Each launcher installs `mss`, `numpy`, and `opencv-python` if needed and starts the corresponding script.

- **Hotkeys (`fisher.py` / `voyage_fisher.py`):** `F8` to start/pause, `F9` to quit.
- **Foreground requirement:** Both bots move/click the real Windows cursor (`ctypes` / `user32`), so the game window must stay active in front.

---

## How It Works

### 1. Roblox Auto-Fisher (`fisher.py`)

1. **Aim & Cast:** Searches the lower half of the Roblox window for the `"Hold to Cast"` prompt via template matching, moves the cursor over it, and holds left click. If no charge bar appears, it presses `3` to re-equip the rod in slot 3. *(Keep the Roblox window large so the button is not clipped or overlapping the hotbar.)*
2. **Timed Release:** Locates the yellow zone on the charge bar (`find_gold`), tracks the rising fill underneath it (`fill_top`), estimates fill velocity with a linear fit (`release_time`), and releases early (`RELEASE_LEAD`) to land at `RELEASE_AT` inside the yellow zone.
3. **Bite & Reel:** Watches up to `PERFECT_WAIT` for `"PERFECT!"` and up to `BITE_TIMEOUT` for `"Click Fast!"`. When `"Click Fast!"` appears, it clicks at `CLICKS_PER_SECOND` (with a 1 px nudge so Roblox registers clicks) until the prompt disappears, then waits `AFTER_CATCH` before casting again.

**Tunable settings (`fisher.py`):**

| Setting | Default | Purpose |
| --- | --- | --- |
| `RELEASE_LEAD` | `0.050` | Timing offset in seconds (raise if releasing past yellow; lower if early) |
| `RELEASE_AT` | `0.15` | Target inside the yellow zone (`0` = far/top end, `1` = start/bottom) |
| `CLICKS_PER_SECOND` | `20` | Reeling click speed |
| `PERFECT_WAIT` | `3` | Seconds to watch for `"PERFECT!"` after release |
| `BITE_TIMEOUT` | `25` | Seconds to wait for a bite before recasting |
| `AFTER_CATCH` | `3.0` | Pause in seconds before the next cast |

### 2. Voyage Auto-Fisher (`voyage_fisher.py`)

1. **Cast & Hook:** With the cursor placed over open water, holds left click for `CAST_HOLD` (`0.97` s; full charge is at `1.00` s), then watches the pond region up to `BITE_TIMEOUT` (`17` s) for a newly appearing pale-gold `"!"` alert (`find_alert`) and clicks to hook.
2. **Physics-Based Tapping Reel:** Detects the wooden reel widget (`find_reel`), tracks the fish outline and green bar (`read_track`), and adjusts tap duty cycle in `Pilot` using a physics model (`move_bar`) with gravity, tap lift, end bounces, braking (`BRAKING`), and screen-delay compensation (`LEAD`). A separate thread (`tapper`) sends rapid mouse taps (`TAP` duration with at least `MIN_GAP` between taps) until the reel frame closes, then waits `AFTER_REEL` before recasting.

**Tunable settings (`voyage_fisher.py`):**

| Setting | Default | Purpose |
| --- | --- | --- |
| `CAST_HOLD` | `0.97` | Cast hold duration in seconds |
| `BITE_TIMEOUT` | `17` | Seconds to wait for a bite |
| `AFTER_REEL` | `1.8` | Pause in seconds before recasting |
| `TAP` | `0.018` | Duration of each mouse tap in seconds |
| `MIN_GAP` | `0.001` | Minimum gap between taps in seconds |
| `BRAKING` | `500.0` | Assumed braking power (lower to ~`350` if hitting ends hard) |
| `BAND` | `60.0` | Tap-rate smoothing band (raise to ~`100` if the bar twitches) |
| `LEAD` | `0.05` | Screen-delay compensation in seconds |

---

## Status

- **Roblox (`fisher.py`):** `"PERFECT!"` release timing was verified on screenshots; the `"Hold to Cast"` aiming update was checked against screenshots only and not yet live in-game.
- **Voyage (`voyage_fisher.py`):** Screen detection was verified on screenshots and the tapping controller won ~97–100% of reels in simulation, but it has not yet been tested live in-game (at 60 Hz polling, a 1 ms gap at full duty acts nearly like a hold).
