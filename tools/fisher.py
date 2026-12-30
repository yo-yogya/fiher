import ctypes
import sys
import time

import base64

import cv2
import numpy as np

RELEASE_LEAD = 0.050
RELEASE_AT = 0.15
CLICKS_PER_SECOND = 20
PERFECT_WAIT = 3
BITE_TIMEOUT = 25
AFTER_CATCH = 3.0

CLICK_FAST = "iVBORw0KGgoAAAANSUhEUgAAASwAAABACAAAAACFVxU8AAAE/klEQVR4Ae3BUYLjuBEFwcz7H/oZoMQC1AK49Iz8sXJHyK/b5Ndt8us2+XWb/KVwkP8D8nfCSb6e/JUwyLeTvxEm8u3kvxGKNGEmN4Qi/zKyEg7yQyjShJncEIr8y8hP4YVMQpEmzOSGUORfIAzyIizIKRRpwkTuCEVuC1fkfycMMgtL8hSKNGEid4Qit4Ur8gFhkBIGGcKWHEKRLhS5JRS5LVyRDwiDlDBICRekC0UO4UnuCUVuC1fkA8IgJQxyCpekCUVOAeSuUOS2cEU+IAxSwiBP4R8IhCJ/JhS5LVyRDwiDlDDIQ/gH0oQifyYUuS1ckQ8Ig5QwyEO4Jl0o8mdCkdvCFfmAMEgJgxzCK+nCkzyEIl0o8ioUGUKRpzCTd+GKnMJEVsJEShikhEEOYSan0MlTKNKFIpPwSk6hyEOYyUIYZCO8kVfhnRBWpAtFujCTIYCcQpEuFCnhnTyEIocwk5UwyFJYkiEsSViRLhTpwkRmQUoo0oUip7Aih1CkCzNZCoOshA05hSUhrEgXijRhInuhSBeKPIQN6UKRJsxkLQyyFDbkIawJYUW6UKQJE9kLRbpQ5CHsSBOKQJjJRhhkKWzIQ1gSCCvShSJNGORCKNKFIoewJxCKEGayEwZZCxvShTWBsCJdKNKEQS6EIl0o0oULAqFImMlWmMhS2JAurAmEFelCkSYMciEU6UKRLlwQCDuyF/bkKTTShBfShCJPAWnCinThpDRhkAuhSBeKNGEmTXiQQ9iQC2FPnoKcwkSacJKfwop04aQ0YZALoUgXijRhkIfQyFNYkythT1bCIE0Y5F0YZAgnpQmDXAhFulCkCYM8BSlhSS6FPXkVfpIm/CSzMMgkPClNGORCKNKFIk0oshRW5FrYk1NYkyasyCkMMglPShMmsheKdKEIhEGWwpJcCnvyEHakC0vyEAaZhCelCRPZC0W6UATCIEthTa6EPTmELenCmhzCIEvShUFeRUoo0oUiEAZZCmtyJexJF/bkENakC4MsSRcmMgvIKRTpQpEmFFkKG3Ih7EkTLshTWJEuDLIkXZjJEBp5CkW6UKQJgzwFKWFH9sIgC2GQLhSZhDfShEFehEaQQ3ghD+FBHkKRLhRpwiAPoZGnsCVbYZCFUOQQirwLgzRhkEl4Ug7hJwmDHEKRLhRpwkya8CCHsCVbYZCFUOQQihwik1CkCYMMochDuCZdKNKFIl24IBAmhpnshEEWQpEuDHIIIKdQpAsTiXRhkKdwTZpQpAtFunBBIAxCmMlGGGQhFGnCRLpQDDPpwg/ShEGewjVpQpEuFDmEPYFQpAkzWQuDLIQL0oUNOYQfpAmDnMIV6UKRLhR5CDvShCJdmMlSGGQhXJAm7Mgh/CBNGKSEPTmEIl0o8hA2pAtFujCTpTDIStiTJmzIU/hBIAwyCRvyEIp0ocgprMghFDmEmayEQVbCnjRhTUp4JRAGmYUleQpFulCkhHfyEIo8hJkshEGWwgsJJ4GwJpPwQppQ5FV4IyUU6UKRSXglp1DkKczkXRhkLUyEcJJDeCOvwky68KS8CROZhSJdKPIqFBlCkVOYyZswyFZ4kCac5BQmshIOMoRGkF+3ya/b5Ndt8us2+XWb/LpNft0mXyVIE5DPky8S5BTk0+R7RF5EPku+RpBXQT5JvkbkTZDPkW8RWYl8jHyLyFKQD5EvEWQj8hnyJSJbQT7hPyb8pDd+o95eAAAAAElFTkSuQmCC"
PERFECT = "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"
HOLD_TO_CAST = "iVBORw0KGgoAAAANSUhEUgAAAPUAAAAiCAAAAACi4cAuAAADOklEQVRoBeXBUU4kwRUEwMj7HzpdU6+A7h5YCcsfloiIvyj+oviL4i+K/1pt8VQj/l/FUiOOGvEPtcVTjfhfqQ/xvxBLjThqxD/UFk814qZG/FJdxa/ViCOWGnHUiH+oLZ5qxE2N+JV6il+qEUcsNeKoEf9QWzzViJsa8Rv1Ln6nRhyx1IijRvxDbfFUI25qxC/Ud+JXasQRS404asSXWuJLbfGpCDXipkbc1BLfq+/Eh1riqV7iqBFHLDXiqBGjvsRRW4w6UiMu6ipGfYl39SGWeomtLuJDXYW6iiWWGnHUiK1uYqsttnoTF3UVL3UTT/UhRomXuotRN6GuYomlRhw14qUe4qW2eKl3cVFXsdRDPNQRHxpbPcRL3YW6iiWW+kEs9SaW2mKpb8RFXQX1Ju5qxLt6COouqKtYYqkfBPUultqC+k5c1FVQ7+KqjnhXD0GNoAjqKpZY6gdBHaGOoLagjlAf4qKuQh2hjriqEd9pbDWC2uKirmKJpX4QasRLjaC2oEYsdcRNjdhqxEuNuKgR/1Qj1IirGnHEUj8INeKlRlBbUFtsNeKmRmy1xVYjLmrE9+om1FWMGnHEUj8INWKrLagt1IitRtzUiK222GrERR3xrp6CuomXGnHEUj8INWKrLagt1IitRtzUiK222GrEVY14U29iqZtYasQRS404aoQa8VIjqC2oLbYacVMjttpiqxFXdcRDvYutroIaccRSI44aoUa81AhqC2rEUkfc1IitRrzUiKs64iix1AhqxJc6ghpxxFIjjhpBHaGOoLagjlAf4q5GvNQR6oi7+hBLvQS1xVIjrmoLasQRS404agT1LpbagvpO3NWnoN7FXX0n1BbUEdQS1AjqSyyx1IijRiz1JpbaYqlvxF19CupNPNV3ot4F9RBLfYollhpx1IiXeoiX2uKl3sVDfQrqId7Vu1DvQj3ES32KJZYacdSIrW5iqy22ehMP9SmWuonv1FMs9Sm1hbqLUZ+CWGrEUSNGfYmjthh1pEa8qSO2+hI/qJvY6ojagrqKD/UhiKVGHDXiSy3xpbb4VIQa8Y1a4kst8U/1IS6KoLYY9RIPtcRL/EXxF8VfFH/RfwD56iIyH4nyogAAAABJRU5ErkJggg=="


def perfect_mask(img):
    a = img.astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return ((g > 215) & (r > 150) & (g >= r) & (g - b > 40)).astype(np.uint8) * 255


def white_mask(img):
    return (img.min(axis=2) > 200).astype(np.uint8) * 255


class Words:
    def __init__(self, data, mask=white_mask, taken_at=1.0):
        raw = np.frombuffer(base64.b64decode(data), np.uint8)
        self.tpl = cv2.imdecode(raw, cv2.IMREAD_GRAYSCALE)
        self.mask = mask
        self.taken_at = taken_at
        self.factor = None

    def score(self, mask, scale, part=1.0):
        t = cv2.resize(self.tpl, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)
        t = t[:max(1, int(t.shape[0] * part))]
        if t.shape[0] > mask.shape[0] or t.shape[1] > mask.shape[1]:
            return 0.0, 0, 0
        _, best, _, at = cv2.minMaxLoc(cv2.matchTemplate(mask, t, cv2.TM_CCOEFF_NORMED))
        return best, at[0] + t.shape[1] // 2, at[1] + t.shape[0] // 2

    def visible(self, img, win):
        return self.find(img, win) is not None

    def find(self, img, win, part=1.0):
        mask = self.mask(img)
        if mask.mean() < 1:
            return None
        base = min(win[2] / 2560, win[3] / 1600) / self.taken_at
        if self.factor:
            tries = [self.factor]
        else:
            self.looks = getattr(self, "looks", 0) + 1
            unusual = (0.88, 1.16, 0.84, 1.22, 0.78, 1.3, 0.72, 1.4)
            tries = [1.0, 1.04, 0.96, 1.08, 0.92, 1.12, unusual[self.looks % len(unusual)]]
        for factor in tries:
            score, x, y = self.score(mask, base * factor, part)
            if score > (0.6 if part == 1.0 else 0.68):
                self.factor = factor
                return x, y
        return None


def find_gold(img):
    a = img.astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mask = ((r > 150) & (g > 110) & (b < 150) & (r > g)).astype(np.uint8)
    n, _, stats, _ = cv2.connectedComponentsWithStats(mask)
    for x, y, w, h, area in sorted(stats[1:n].tolist(), key=lambda s: -s[4]):
        if h < 8 or not 1.1 < w / h < 2.8 or area < 0.7 * w * h:
            continue
        below = a[y + int(1.4 * h):y + int(2.2 * h), x + w // 4:x + 3 * w // 4]
        if below.size and (below[..., 0] < 90).mean() > 0.6:
            return x + w // 2, y, h
    return None


def fill_top(column):
    a = column.astype(int)
    empty = ((a[..., 0] < 100) & (a[..., 1] < 90) & (a[..., 2] < 170)).mean(axis=1) > 0.5
    filled = np.nonzero(~empty)[0]
    return int(filled[0]) if filled.size else len(empty)


def release_time(samples, target):
    recent = [p for p in samples if p[0] >= samples[-1][0] - 0.15]
    if len(recent) < 3:
        recent = samples[-3:]
    if len(recent) < 3:
        return None
    t = np.array([p[0] for p in recent])
    y = np.array([p[1] for p in recent], dtype=float)
    slope, start = np.polyfit(t - t[-1], y, 1)
    if slope > -20:
        return None
    return t[-1] + (target - start) / slope


def main():
    if sys.platform != "win32":
        sys.exit("This runs on Windows only.")
    import mss
    import mss.tools
    from ctypes import wintypes

    user32 = ctypes.windll.user32
    try:
        ctypes.windll.shcore.SetProcessDpiAwareness(2)
    except Exception:
        user32.SetProcessDPIAware()
    ctypes.windll.winmm.timeBeginPeriod(1)

    held = False
    running = False

    def mouse(down):
        nonlocal held
        user32.mouse_event(0x0002 if down else 0x0004, 0, 0, 0, 0)
        held = down

    def pressed(vk):
        return user32.GetAsyncKeyState(vk) & 1

    def game_window():
        hwnd = user32.GetForegroundWindow()
        title = ctypes.create_unicode_buffer(256)
        user32.GetWindowTextW(hwnd, title, 256)
        if title.value.strip() != "Roblox":
            return None
        rect, pt = wintypes.RECT(), wintypes.POINT(0, 0)
        user32.GetClientRect(hwnd, ctypes.byref(rect))
        user32.ClientToScreen(hwnd, ctypes.byref(pt))
        return (pt.x, pt.y, rect.right, rect.bottom)

    class Paused(Exception):
        pass

    def check():
        nonlocal running
        if pressed(0x78):
            raise SystemExit
        if pressed(0x77):
            running = not running
            print("RUNNING" if running else "PAUSED")
        win = game_window()
        if not running or win is None:
            raise Paused
        return win

    def sleep(seconds):
        end = time.perf_counter() + seconds
        while time.perf_counter() < end:
            check()
            time.sleep(0.01)

    with mss.mss() as sct:
        def grab(win, x1, y1, x2, y2):
            shot = sct.grab({"left": win[0] + x1, "top": win[1] + y1,
                             "width": x2 - x1, "height": y2 - y1})
            return np.ascontiguousarray(np.asarray(shot)[..., 2::-1])

        click_fast, hold_to_cast = Words(CLICK_FAST), Words(HOLD_TO_CAST)
        perfect = Words(PERFECT, perfect_mask, 0.934)

        def bar_visible(win):
            w, h = win[2], win[3]
            return click_fast.visible(grab(win, w // 5, int(h * 0.70), w * 4 // 5, h), win)

        def ensure_rod():
            sleep(1.0)
            win = check()
            w, h = win[2], win[3]
            if hold_to_cast.visible(grab(win, w // 5, h // 2, w * 4 // 5, h), win):
                return
            print("rod not selected, pressing 3")
            user32.keybd_event(0x33, 0x04, 0, 0)
            time.sleep(0.05)
            user32.keybd_event(0x33, 0x04, 0x0002, 0)
            sleep(0.8)

        spot = None

        def move_to(win, x, y):
            user32.SetCursorPos(win[0] + x, win[1] + y)
            user32.mouse_event(0x0001, 1, 0, 0, 0)
            user32.mouse_event(0x0001, -1, 0, 0, 0)
            user32.SetCursorPos(win[0] + x, win[1] + y)

        def aim_at_button():
            nonlocal spot
            for _ in range(8):
                win = check()
                w, h = win[2], win[3]
                lower = grab(win, 0, h // 2, w, h)
                found = (hold_to_cast.find(lower, win)
                         or hold_to_cast.find(lower, win, part=0.55))
                if found:
                    spot = (found[0] / w, (found[1] + h // 2) / h)
                    break
                sleep(0.1)
            win = check()
            if spot is None:
                print('"Hold to Cast" not found, clicking where the cursor is')
                return
            move_to(win, int(spot[0] * win[2]), min(int(spot[1] * win[3]), win[3] - 10))
            sleep(0.15)

        def cast():
            aim_at_button()
            win = check()
            w, h = win[2], win[3]
            left, top = w // 4, h // 10
            mouse(True)
            start = time.perf_counter()
            zone = None
            samples = []
            while time.perf_counter() - start < 6:
                win = check()
                if zone is None:
                    found = find_gold(grab(win, left, top, w * 3 // 4, h * 3 // 4))
                    if found:
                        zone = (found[0] + left, found[1] + top, found[2])
                    elif time.perf_counter() - start > 1.5:
                        break
                    continue
                x, gold_top, gh = zone
                y1 = gold_top + int(gh * 1.3)
                y2 = min(h, gold_top + 7 * gh)
                before = time.perf_counter()
                strip = grab(win, x - gh // 3, y1, x + gh // 3, y2)
                now = (before + time.perf_counter()) / 2
                row = fill_top(strip)
                if row > 0:
                    samples.append((now, y1 + row))
                if not samples or (row and samples[-1][1] > gold_top + gh * 4):
                    continue
                when = release_time(samples, gold_top + gh * RELEASE_AT)
                if when is None:
                    continue
                when -= RELEASE_LEAD
                if row == 0 or when - time.perf_counter() < 0.06:
                    while time.perf_counter() < when:
                        time.sleep(0.001)
                    mouse(False)
                    print(f"cast released ({len(samples)} readings)")
                    return True
            mouse(False)
            if zone:
                print("charge bar seen but never timed the release")
                save_debug(check())
            return False

        def wait_for_perfect():
            end = time.perf_counter() + PERFECT_WAIT
            while time.perf_counter() < end:
                win = check()
                w, h = win[2], win[3]
                if perfect.visible(grab(win, w // 5, h // 4, w * 4 // 5, h * 2 // 3), win):
                    print("PERFECT!")
                    return
                if bar_visible(win):
                    return
            print("no PERFECT! seen, waiting for the fish anyway")

        def wait_for_bite():
            end = time.perf_counter() + BITE_TIMEOUT
            while time.perf_counter() < end:
                if bar_visible(check()):
                    return True
                time.sleep(0.005)
            save_debug(check())
            return False

        def click(anchor):
            user32.mouse_event(0x0001, 1, 0, 0, 0)
            user32.mouse_event(0x0001, -1, 0, 0, 0)
            user32.SetCursorPos(anchor.x, anchor.y)
            mouse(True)
            time.sleep(0.5 / CLICKS_PER_SECOND)
            mouse(False)

        def save_debug(win):
            left, top, w, h = win
            shot = sct.grab({"left": left, "top": top, "width": w, "height": h})
            mss.tools.to_png(shot.rgb, shot.size, output="debug.png")
            print(f"saved debug.png ({w}x{h})")

        def reel():
            print("Click Fast! seen, clicking")
            anchor = wintypes.POINT()
            user32.GetCursorPos(ctypes.byref(anchor))
            clicks = 0
            seen = time.perf_counter()
            next_click = seen
            next_look = seen + 0.1
            while True:
                win = check()
                now = time.perf_counter()
                if now >= next_click:
                    next_click = max(next_click + 1 / CLICKS_PER_SECOND, now)
                    click(anchor)
                    clicks += 1
                elif now >= next_look:
                    next_look = now + 0.1
                    if bar_visible(win):
                        seen = now
                if time.perf_counter() - seen > 0.6:
                    print(f"bar gone after {clicks} clicks")
                    return
                time.sleep(0.001)

        catches = 0
        print("Ready. Stand on the dock, keep the rod in slot 3.")
        print("Click into Roblox, then press F8. F9 quits.")
        try:
            while True:
                try:
                    win = check()
                    if bar_visible(win):
                        reel()
                    elif cast():
                        wait_for_perfect()
                        if wait_for_bite():
                            reel()
                            catches += 1
                            print(f"fishing rounds finished: {catches}")
                            sleep(AFTER_CATCH)
                        else:
                            print("no bite, recasting")
                    else:
                        print("no charge bar, retrying")
                        ensure_rod()
                except Paused:
                    if held:
                        mouse(False)
                    time.sleep(0.05)
        finally:
            if held:
                mouse(False)


if __name__ == "__main__":
    main()
