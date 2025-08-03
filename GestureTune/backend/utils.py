import pyautogui
import screen_brightness_control as sbc

# ---- Volume Control using pyautogui ----
def volume_up():
    pyautogui.press("volumeup")

def volume_down():
    pyautogui.press("volumedown")

# ---- Brightness Control using screen-brightness-control ----
def brightness_up():
    try:
        current = sbc.get_brightness(display=0)[0]
        sbc.set_brightness(min(current + 10, 100))
    except Exception as e:
        print("Brightness up error:", e)

def brightness_down():
    try:
        current = sbc.get_brightness(display=0)[0]
        sbc.set_brightness(max(current - 10, 0))
    except Exception as e:
        print("Brightness down error:", e)
