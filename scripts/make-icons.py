"""The app's icons and its link-preview card: Nayrouz Studio's Coptic cross outlined in gold on the navy, the same mark as the shop's
Etsy icon and the Facebook/Instagram profile picture (nayrouz-studio-shop's printables/brand.py), so the app's
home-screen icon, the browser tab and the shop read as one studio.

    ~/dev_personal/nayrouz-studio-shop/.venv/bin/python scripts/make-icons.py   # renders at 1024 with Chrome
    python3 scripts/make-icons.py --resize                                        # PIL: every size from the 1024s

Two steps because the shop's venv has no PIL and the system python has no printables. Writes public/icon-192,
icon-512, apple-touch-icon, public/share/og.png and assets/images/icon, favicon, splash-icon. The cross is 64% of the square, inside
Android's maskable safe circle (radius 40%), so one file serves as both the "any" and the "maskable" icon. The
favicon drops the inner detail and thickens the line: at 16-48 px the outline otherwise fills in. After
replacing them, bump the ?v= on the icon URLs in public/manifest.json and +html.tsx.

og.png (1200x630) is what WhatsApp, Facebook and Messages show for any shared link (PageMeta.tsx): the cross, the
name, and one real line of the Library as the app sets it, the Coptic in ivory with its reading in gold beneath
(the app's own transliteration of Shere ne Maria's first words). Under public/share, so a replacement bumps
ASSET_VERSION (src/lib/assets.ts), which its URL carries.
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
    Image.open(TMP / "og.png").convert("RGB").save(APP / "public/share/og.png", optimize=True)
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
# Android's splash image: the cross alone, over the splash's own indigo (app.json)
splash = brand.page(centred(cross(S, 5.5)), S, S).replace("<style>", "<style>html,body{background:transparent!important}", 1)
render.png(splash, TMP / "splash-1024.png", S, S, transparent=True)

# The link-preview card. WhatsApp's small preview crops to a centred square, so the cross sits left and the
# words right, and neither needs the other to read.
SAMPLE = (("Ⲭⲉⲣⲉ", "shere"), ("ⲛⲉ", "ne"), ("Ⲙⲁⲣⲓⲁ", "maria"))
words = "".join(f'<div style="text-align:center"><div style="font-family:Coptic;font-size:56px;color:{brand.IVORY};line-height:1.1">{c}</div>'
                f'<div style="font-family:Cormorant;font-style:italic;font-size:40px;color:{brand.GOLD};margin-top:4px">{r}</div></div>'
                for c, r in SAMPLE)
og = brand.page(f"""<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:64px">
  {cross(330, 5.5)}
  <div>
    <div class="name" style="font-size:60px">COPTIC</div>
    <div class="name" style="font-size:60px;margin-top:12px">TRANSLITERATOR</div>
    <div class="rule" style="width:110px;margin:30px 0 26px"></div>
    <div style="display:flex;gap:34px">{words}</div>
    <div class="tag" style="font-size:34px;margin-top:26px">Free, no account, works offline</div>
    <div style="font-family:Cinzel,serif;font-weight:700;font-size:20px;letter-spacing:.3em;color:{brand.GOLD};margin-top:18px">NAYROUZ STUDIO</div>
  </div>
</div>""", 1200, 630).replace("<style>", f"<style>@font-face {{ font-family: Coptic; src: url('{(APP / 'public/fonts/NotoSansCoptic.woff2').as_uri()}'); }}", 1)
render.png(og, TMP / "og.png", 1200, 630)
