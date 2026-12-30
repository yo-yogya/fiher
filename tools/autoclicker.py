import ctypes
import sys
import time

CLICKS_PER_SECOND = 20

if sys.platform != "win32":
    sys.exit("This runs on Windows only.")

user32 = ctypes.windll.user32
ctypes.windll.winmm.timeBeginPeriod(1)


def pressed(key):
    return user32.GetAsyncKeyState(key) & 1


clicking = False
next_click = 0.0
print(f"Ready. F6 starts/stops ({CLICKS_PER_SECOND} clicks per second), F9 quits.")

while not pressed(0x78):
    if pressed(0x75):
        clicking = not clicking
        print("CLICKING" if clicking else "STOPPED")

    if clicking and time.perf_counter() >= next_click:
        next_click = time.perf_counter() + 1 / CLICKS_PER_SECOND
        user32.mouse_event(0x0002, 0, 0, 0, 0)
        time.sleep(0.5 / CLICKS_PER_SECOND)
        user32.mouse_event(0x0004, 0, 0, 0, 0)

    time.sleep(0.001)
