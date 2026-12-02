"""The app's icons: Nayrouz Studio's Coptic cross outlined in gold on the navy, the same mark as the shop's
Etsy icon and the Facebook/Instagram profile picture (nayrouz-studio-shop's printables/brand.py), so the app's
home-screen icon, the browser tab and the shop read as one studio.

    ~/dev_personal/nayrouz-studio-shop/.venv/bin/python scripts/make-icons.py   # renders at 1024 with Chrome
    python3 scripts/make-icons.py --resize                                        # PIL: every size from the 1024s

Two steps because the shop's venv has no PIL and the system python has no printables. Writes public/icon-192,
icon-512, apple-touch-icon and assets/images/icon, favicon, splash-icon. The cross is 64% of the square, inside
Android's maskable safe circle (radius 40%), so one file serves as both the "any" and the "maskable" icon. The
favicon drops the inner detail and thickens the line: at 16-48 px the outline otherwise fills in. After
replacing them, bump the ?v= on the icon URLs in public/manifest.json and +html.tsx.
"""
import sys
from pathlib import Path

APP = Path(__file__).resolve().parent.parent
TMP = APP / "scripts" / ".icons"

if "--resize" in sys.argv:
    from PIL import Image

    icon = Image.open(TMP / "icon-1024.png").convert("RGB")
    fav = Image.open(TMP / "favicon-1024.png").convert("RGB")
    for path, size in (("public/icon-192.png", 192), ("public/icon-512.png", 512), ("public/apple-touch-icon.png", 180)):
        icon.resize((size, size), Image.LANCZOS).save(APP / path, optimize=True)
    icon.save(APP / "assets/images/icon.png", optimize=True)
    fav.resize((48, 48), Image.LANCZOS).save(APP / "assets/images/favicon.png", optimize=True)
    Image.open(TMP / "splash-1024.png").resize((512, 512), Image.LANCZOS).save(APP / "assets/images/splash-icon.png", optimize=True)
    sys.exit(0)

sys.path.insert(0, str(APP.parent / "nayrouz-studio-shop"))
from printables import art, brand, render  # noqa: E402


def cross(px: int, stroke: float, detail: bool = True) -> str:
    c = art.coptic_cross(100, 100, 92, detail=detail).replace(
        'class="o"', f'fill="{brand.NAVY}" stroke="{brand.GOLD}" stroke-width="{stroke}" stroke-linejoin="round"')
    return art.svg("0 0 200 200", c, f"{px}px", f"{px}px")


def centred(c: str) -> str:
    return f'<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center">{c}</div>'


S = 1024
TMP.mkdir(exist_ok=True)
render.png(brand.page(centred(cross(round(S * .64), 5.5)), S, S), TMP / "icon-1024.png", S, S)
render.png(brand.page(centred(cross(round(S * .90), 9, detail=False)), S, S), TMP / "favicon-1024.png", S, S)
# Android's splash image: the cross alone, over the splash's own navy (app.json)
splash = brand.page(centred(cross(S, 5.5)), S, S).replace("<style>", "<style>html,body{background:transparent!important}", 1)
render.png(splash, TMP / "splash-1024.png", S, S, transparent=True)
