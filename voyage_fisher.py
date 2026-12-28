import ctypes
import sys
import threading
import time

import cv2
import numpy as np

CAST_HOLD = 0.97
BITE_TIMEOUT = 17
AFTER_REEL = 1.8
TAP = 0.018
MIN_GAP = 0.001
BRAKING = 500.0
BAND = 60.0
LEAD = 0.05


def near(img, rgb, tol):
    return (np.abs(img.astype(np.int16) - rgb).max(axis=2) <= tol).astype(np.uint8)


def alert_mask(img):
    a = img.astype(np.int16)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return ((r > 190) & (g > 180) & (b > 90) & (b < 170) & (r - b > 55)
            & (np.abs(r - g) < 28)).astype(np.uint8)


def find_alert(img, before):
    h = img.shape[0]
    mask = alert_mask(img) & (1 - before)
    n, _, stats, _ = cv2.connectedComponentsWithStats(mask)
    for x, y, w, bh, area in stats[1:n].tolist():
        if h * 0.04 < w < h * 0.16 and 0.8 < w / bh < 1.25 and area > 0.55 * w * bh:
            return True
    return False


def find_reel(img):
    h = img.shape[0]
    mask = near(img, (224, 146, 58), 28)
    n, _, stats, _ = cv2.connectedComponentsWithStats(mask)
    for x, y, w, bh, area in stats[1:n].tolist():
        if bh > h * 0.25 and 4.5 < bh / w < 7.5:
            u = bh / 149.6
            return x - 13.7 * u, y - 3.7 * u, u
    return None


def read_track(track):
    a = track.astype(np.int16)
    rows = a.shape[0]
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    dark = (r < 90) & (g < 80) & (b < 120)
    fish_rows = np.nonzero(dark.sum(axis=1) >= 1)[0]
    water = np.interp(np.linspace(0, 1, rows), [0, 0.6, 1], [-17, -39, -52])
    green = np.median(g - b, axis=1) - water > 18
    n, _, stats, _ = cv2.connectedComponentsWithStats(
        cv2.morphologyEx(green.astype(np.uint8)[:, None], cv2.MORPH_CLOSE,
                         np.ones((max(3, rows // 8), 1), np.uint8)))
    if fish_rows.size == 0 or n < 2:
        return None
    best = max(stats[1:n].tolist(), key=lambda s: s[4])
    top, height = best[1], best[3]
    if height < rows * 0.08:
        return None
    fish = (fish_rows[0] + fish_rows[-1] + 1) / 2 / rows
    return fish, (top + height / 2) / rows, height / rows


BAR_SPAN = 568 - 136
PULL = 900.0
BOUNCE = 2 / 3


def move_bar(pos, vel, duty, seconds):
    step = 1 / 240
    for _ in range(int(round(seconds / step))):
        vel += PULL * (1 - 2 * duty) * step
        pos += vel * step
        if pos > BAR_SPAN:
            pos, vel = BAR_SPAN, -vel * BOUNCE
        elif pos < 0:
            pos, vel = 0.0, -vel * BOUNCE
    return pos, vel


def gap_for(duty):
    return max(MIN_GAP, TAP * (1 - duty) / duty)


class Pilot:
    def __init__(self):
        self.last = None
        self.vfish = self.vbar = 0.0
        self.duty = 0.0

    def update(self, now, fish, bar):
        fish = fish * 568
        top = min(max(bar * 568 - 68, 0.0), BAR_SPAN)
        if self.last:
            t, f, p = self.last
            dt = now - t
            if dt > 0:
                self.vfish += 0.3 * ((fish - f) / dt - self.vfish)
                guess_pos, guess_vel = move_bar(p, self.vbar, self.duty, min(dt, 0.1))
                self.vbar = guess_vel + 0.4 * (top - guess_pos) / max(dt, 0.015)
        self.last = (now, fish, top)

        pos, vel = move_bar(top, self.vbar, self.duty, LEAD)
        want = fish + self.vfish * LEAD - 68
        target = min(max(want, 0.0), BAR_SPAN)
        closing = (self.vfish if target == want else 0.0) - vel
        gap = target - pos
        error = gap + closing * abs(closing) / (2 * BRAKING)
        self.duty = min(max(0.5 - error / BAND, 0.0), 1.0)
        return self.duty


def main():
    if sys.platform != "win32":
        sys.exit("This runs on Windows only.")
    import mss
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
        if down != held:
            user32.mouse_event(0x0002 if down else 0x0004, 0, 0, 0, 0)
            held = down

    def game_window():
        hwnd = user32.GetForegroundWindow()
        title = ctypes.create_unicode_buffer(512)
        user32.GetWindowTextW(hwnd, title, 512)
        if "Voyage" not in title.value:
            return None
        rect, pt = wintypes.RECT(), wintypes.POINT(0, 0)
        user32.GetClientRect(hwnd, ctypes.byref(rect))
        user32.ClientToScreen(hwnd, ctypes.byref(pt))
        return (pt.x, pt.y, rect.right, rect.bottom)

    class Paused(Exception):
        pass

    def check():
        nonlocal running
        if user32.GetAsyncKeyState(0x78) & 1:
            raise SystemExit
        if user32.GetAsyncKeyState(0x77) & 1:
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
        def grab(left, top, width, height):
            shot = sct.grab({"left": left, "top": top, "width": width, "height": height})
            return np.ascontiguousarray(np.asarray(shot)[..., 2::-1])

        def area():
            x, y, w, h = check()
            return x + int(w * 0.30), y + int(h * 0.12), int(w * 0.62), int(h * 0.74)

        def wait_for_bite():
            box = area()
            before = cv2.dilate(alert_mask(grab(*box)), np.ones((5, 5), np.uint8))
            end = time.perf_counter() + BITE_TIMEOUT
            while time.perf_counter() < end:
                check()
                if find_alert(grab(*box), before):
                    mouse(True)
                    time.sleep(0.05)
                    mouse(False)
                    return True
                time.sleep(0.01)
            return False

        def reel():
            box = area()
            end = time.perf_counter() + 2.5
            found = None
            while time.perf_counter() < end:
                check()
                now_found = find_reel(grab(*box))
                if found and now_found and abs(now_found[2] - found[2]) < 0.01:
                    break
                found = now_found
                time.sleep(0.05)
            if not found:
                print("reel bar not found")
                return
            x0, y0, u = found
            track = (int(box[0] + x0 + 15.5 * u), int(box[1] + y0 + 5.5 * u),
                     int(13 * u), int(146 * u))
            frame = (int(box[0] + x0), int(box[1] + y0), int(52 * u), int(157 * u))
            pilot, lost, looks = Pilot(), None, 0
            duty, done = 0.0, threading.Event()

            def tapper():
                while not done.is_set():
                    if duty < 0.05:
                        time.sleep(0.002)
                        continue
                    mouse(True)
                    time.sleep(TAP)
                    mouse(False)
                    released = time.perf_counter()
                    time.sleep(MIN_GAP)
                    while (not done.is_set() and
                           (duty < 0.05 or time.perf_counter() - released < gap_for(duty))):
                        if duty < 0.05:
                            break
                        time.sleep(0.001)

            thread = threading.Thread(target=tapper, daemon=True)
            thread.start()
            try:
                while True:
                    check()
                    now = time.perf_counter()
                    seen = read_track(grab(*track))
                    if seen:
                        duty = pilot.update(now, seen[0], seen[1])
                    looks += 1
                    if looks % 6 == 0 or not seen:
                        if find_reel_frame(grab(*frame)):
                            lost = None
                        else:
                            duty = 0.0
                            lost = lost or now
                            if now - lost > 0.3:
                                break
                    time.sleep(0.004)
            finally:
                done.set()
                thread.join()
                mouse(False)
            print("reel finished")

        def find_reel_frame(img):
            return near(img, (224, 146, 58), 30).mean() > 0.08

        print("Put the cursor on open water, click into the game, then press F8. F9 quits.")
        try:
            while True:
                try:
                    check()
                    mouse(True)
                    sleep(CAST_HOLD)
                    mouse(False)
                    print("cast, waiting for a bite")
                    sleep(0.8)
                    if wait_for_bite():
                        print("hooked")
                        reel()
                        sleep(AFTER_REEL)
                    else:
                        print("no bite seen, casting again")
                except Paused:
                    mouse(False)
                    time.sleep(0.05)
        finally:
            mouse(False)


if __name__ == "__main__":
    main()
