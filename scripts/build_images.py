#!/usr/bin/env python3
"""Genera los recortes de cada gorra y las tarjetas que WhatsApp muestra en el chat.

    pip install "rembg[cpu]" pillow scipy pymatting
    python3 scripts/build_images.py            # todo
    python3 scripts/build_images.py cards      # solo tarjetas (cambio de precio o nombre)

Entradas: src/data/*.json y public/images/caps/<photo>.jpg
Salidas:  public/images/cutouts/<photo>.webp y public/images/share/<tipo>-<slug>.jpg
"""
import json
import os
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
PHOTOS = ROOT / "public/images/caps"
CUTOUTS = ROOT / "public/images/cutouts"
GLOWS = ROOT / "public/images/glows"
SHARE = ROOT / "public/images/share"
FONT = ROOT / "scripts/fonts/Archivo.ttf"
# Carpeta opcional con mascaras ya calculadas (<modelo>/<photo>.png)
MASKS = os.environ.get("CAP_MASKS")

PRODUCTS = json.loads((ROOT / "src/data/products.json").read_text())
COMBOS = json.loads((ROOT / "src/data/combos.json").read_text())

# Donde el pulgar tapaba la visera: contorno real de la visera y desplazamiento
# desde el que se clona la tela vecina.
REPAIRS = {
    "cap_hurley_black": ([(100, 725), (91, 765), (89, 790), (93, 815), (105, 836), (126, 849), (160, 857), (185, 800), (170, 725)], (75, 0)),
    "cap_ripcurl_california": ([(76, 725), (62, 755), (54, 785), (51, 815), (53, 845), (60, 868), (75, 888), (120, 880), (135, 800), (135, 740)], (75, 0)),
    "cap_ripcurl_surfing": ([(118, 670), (109, 700), (107, 728), (111, 750), (122, 767), (138, 778), (165, 788), (180, 740), (180, 680)], (75, 0)),
    "cap_volcom_black": ([(140, 705), (128, 722), (116, 748), (107, 780), (103, 810), (104, 838), (113, 862), (130, 874), (150, 840), (150, 740)], (70, 0)),
    "cap_supreme_ny": ([(26, 780), (28, 815), (33, 850), (42, 885), (56, 915), (78, 942), (105, 962), (120, 900), (115, 800), (80, 780)], (80, 0)),
    "cap_am_tan": ([(33, 820), (31, 838), (31, 860), (36, 887), (50, 913), (70, 930), (75, 870), (65, 820)], (40, 0)),
    "cap_am_white": ([(85, 805), (83, 825), (83, 850), (90, 878), (108, 906), (130, 919), (130, 870), (120, 805)], (40, 0)),
    "cap_amiri_jazz": ([(111, 860), (109, 880), (109, 908), (114, 937), (126, 961), (146, 977), (170, 981), (170, 900), (150, 860)], (45, 0)),
}
# Restos de otras gorras del estante que el modelo deja pegados
ERASE = {"cap_am_white": [(120, 0), (300, 0), (285, 118), (190, 170), (120, 213)]}
SOURCES = {"cap_amiri_jazz": ["isnet-general-use"], "cap_hurley_black": ["u2net", "isnet-general-use"]}

_sessions = {}


def raw_mask(photo, img, model):
    if MASKS:
        cached = Path(MASKS) / model / f"{photo}.png"
        if cached.exists():
            return np.asarray(Image.open(cached).getchannel("A"), dtype=np.float32) / 255
    from rembg import new_session, remove
    if model not in _sessions:
        _sessions[model] = new_session(model)
    return np.asarray(remove(img, session=_sessions[model], only_mask=True), dtype=np.float32) / 255


def polygon(size, points, blur=1.2):
    big = Image.new("L", (size[0] * 2, size[1] * 2), 0)
    ImageDraw.Draw(big).polygon([(x * 2, y * 2) for x, y in points], fill=255)
    return np.asarray(big.resize(size, Image.LANCZOS).filter(ImageFilter.GaussianBlur(blur)), dtype=np.float32) / 255


def cutout(photo):
    from pymatting import estimate_foreground_ml
    from scipy import ndimage

    img = Image.open(PHOTOS / f"{photo}.jpg").convert("RGB")
    rgb = np.asarray(img, dtype=np.float32) / 255
    alpha = np.max([raw_mask(photo, img, m) for m in SOURCES.get(photo, ["u2net"])], axis=0)
    if photo in ERASE:
        alpha = alpha * (1 - polygon(img.size, ERASE[photo]))
    t = np.clip((alpha - 0.55) / 0.4, 0, 1)
    alpha = t * t * (3 - 2 * t)

    labels, n = ndimage.label(alpha > 0.3)
    if n > 1:
        areas = ndimage.sum_labels(np.ones_like(alpha), labels, range(1, n + 1))
        keep = [i + 1 for i, a in enumerate(areas) if a > areas.max() * 0.1]
        alpha = alpha * ndimage.binary_dilation(np.isin(labels, keep), iterations=2)

    # Quita el halo del estante en el borde
    rgb = estimate_foreground_ml(rgb.astype(np.float64), alpha.astype(np.float64)).astype(np.float32)

    if photo in REPAIRS:
        points, (dx, dy) = REPAIRS[photo]
        area = polygon(img.size, points)
        solid = ndimage.gaussian_filter(ndimage.binary_erosion(alpha > 0.95, iterations=5).astype(np.float32), 1.5)
        cloned = np.roll(rgb, (-dy, -dx), axis=(0, 1))
        mix = (area * (1 - solid))[..., None]
        rgb = rgb * (1 - mix) + cloned * mix
        alpha = np.maximum(alpha, area)

    out = Image.fromarray((np.dstack([rgb, alpha]).clip(0, 1) * 255).astype(np.uint8), "RGBA")
    out = out.crop(Image.fromarray((alpha > 0.1).astype(np.uint8) * 255).getbbox())
    out.save(CUTOUTS / f"{photo}.webp", quality=86, method=5)


def glow(photo):
    """La gorra convertida en luz: diminuta y difuminada, el navegador la agranda gratis."""
    cap = Image.open(CUTOUTS / f"{photo}.webp").convert("RGBA")
    cap.thumbnail((74, 74))
    n = 128
    canvas = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    canvas.paste(cap, ((n - cap.width) // 2, (n - cap.height) // 2))
    arr = np.asarray(canvas, dtype=np.float32) / 255
    from scipy.ndimage import gaussian_filter
    alpha = arr[..., 3]
    # Los detalles con color pesan mas que la tela negra: la placa dorada da luz dorada
    sat = arr[..., :3].max(axis=2) - arr[..., :3].min(axis=2)
    weight = alpha * (0.02 + sat**2) + 1e-5 * alpha
    total = gaussian_filter(weight, 15)[..., None] + 1e-9
    rgb = np.dstack([gaussian_filter(arr[..., i] * weight, 15) for i in range(3)]) / total
    grey = rgb.mean(axis=2, keepdims=True)
    rgb = (grey + (rgb - grey) * 1.35).clip(0, 1)
    # Nunca mas oscuro que el fondo medio: es luz, no humo
    lum = rgb.mean(axis=2, keepdims=True)
    lift = ((0.62 - lum) / (1 - lum)).clip(0, 1)
    rgb = rgb + (1 - rgb) * lift
    out = np.dstack([rgb, gaussian_filter(alpha, 13)])
    Image.fromarray((out * 255).astype(np.uint8), "RGBA").save(GLOWS / f"{photo}.webp", quality=80)


def grain():
    """Grano fino de película: evita que los degradados se vean plásticos."""
    n = 256
    d = np.random.default_rng(7).normal(size=(n, n)) * 0.014
    rgba = np.zeros((n, n, 4), np.uint8)
    rgba[..., :3] = np.where(d > 0, 255, 0)[..., None]
    rgba[..., 3] = (np.abs(d).clip(0, 0.1) * 255).astype(np.uint8)
    Image.fromarray(rgba, "RGBA").save(ROOT / "public/images/grain.webp", quality=30, alpha_quality=30, method=6)


def font(size, weight, width):
    f = ImageFont.truetype(str(FONT), size)
    f.set_variation_by_axes([weight, width])
    return f


def display(size):
    return font(size, 800, 125)


def wrap(draw, text, f, limit):
    lines = [""]
    for word in text.split():
        trial = f"{lines[-1]} {word}".strip()
        if draw.textlength(trial, font=f) <= limit or not lines[-1]:
            lines[-1] = trial
        else:
            lines.append(word)
    return lines


def place(card, photo, box, flush=None):
    """Coloca una gorra dentro de box=(cx, cy, w, h) con sombra de contacto."""
    cap = Image.open(CUTOUTS / f"{photo}.webp").convert("RGBA")
    cx, cy, w, h = box
    k = min(w / cap.width, h / cap.height)
    cap = cap.resize((round(cap.width * k), round(cap.height * k)), Image.LANCZOS)
    x = card.width - cap.width if flush == "right" else round(cx - cap.width / 2)
    y = round(cy - cap.height / 2)
    light = Image.open(GLOWS / f"{photo}.webp").convert("RGBA")
    side = round(max(cap.size) * 128 / 74 * 1.12)
    light = light.resize((side, side), Image.BICUBIC)
    light.putalpha(light.getchannel("A").point(lambda v: round(v * 0.75)))
    layer = Image.new("RGBA", card.size, (0, 0, 0, 0))
    layer.paste(light, (x + cap.width // 2 - side // 2, y + cap.height // 2 - side // 2))
    card.alpha_composite(layer)
    shadow = Image.new("RGBA", card.size, (0, 0, 0, 0))
    shadow.paste((0, 0, 0, 60), (x + 10, y + 24), cap.getchannel("A"))
    card.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(20)))
    card.alpha_composite(cap, (x, y))


def card(item, caps, note, out):
    W, H = 1200, 630
    img = Image.new("RGBA", (W, H), "#EFEFEC")
    if len(caps) == 1:
        place(img, caps[0]["photo"], (850, H / 2, 620, 570), caps[0].get("flush"))
    elif len(caps) == 2:
        right = next((c for c in caps if c.get("flush")), caps[1])
        left = next(c for c in caps if c is not right)
        place(img, right["photo"], (965, 335, 400, 480), right.get("flush"))
        place(img, left["photo"], (690, 310, 410, 490))
    else:
        place(img, caps[1]["photo"], (985, 185, 390, 330))
        place(img, caps[2]["photo"], (970, 455, 390, 330))
        place(img, caps[0]["photo"], (700, 320, 440, 380))

    d = ImageDraw.Draw(img)
    ink = "#17181A"
    mark = Image.open(ROOT / "public/icon-192.png").convert("RGBA").resize((52, 52), Image.LANCZOS)
    img.alpha_composite(mark, (56, 48))
    d.text((122, 74), "Caps Osvi", font=display(28), fill=ink, anchor="lm")
    size = 54
    while True:
        f = display(size)
        lines = wrap(d, item["name"], f, 410)
        if len(lines) <= 3 and max(d.textlength(t, font=f) for t in lines) <= 420:
            break
        size -= 3
    y = 150
    for t in lines:
        d.text((56, y), t, font=f, fill=ink)
        y += size * 1.1
    d.text((56, H - 56 - 58), note, font=font(28, 500, 100), fill=ink, anchor="ls")
    d.text((56, H - 56), f"₡{item['price']:,}", font=font(48, 800, 100), fill=ink, anchor="ls")
    img.convert("RGB").save(out, quality=86, optimize=True, progressive=True)


def main():
    CUTOUTS.mkdir(parents=True, exist_ok=True)
    GLOWS.mkdir(parents=True, exist_ok=True)
    SHARE.mkdir(parents=True, exist_ok=True)
    if "cards" not in sys.argv[1:]:
        with ProcessPoolExecutor(4) as pool:
            list(pool.map(cutout, [p["photo"] for p in PRODUCTS]))
    for p in PRODUCTS:
        glow(p["photo"])
    grain()
    by_id = {p["id"]: p for p in PRODUCTS}
    for p in PRODUCTS:
        note = p["badge"] + (f", talla {p['size']}" if p.get("size") else "")
        card(p, [p], note, SHARE / f"gorra-{p['slug']}.jpg")
    for c in COMBOS:
        card(c, [by_id[i] for i in c["caps"]], f"{len(c['caps'])} gorras", SHARE / f"combo-{c['slug']}.jpg")


if __name__ == "__main__":
    main()
