"""Fondo de la portada: callejón de faroles en Sendai, Japón.

Foto: "Sendai Nights - Sendai6161", Wikimedia Commons, licencia CC0.
https://commons.wikimedia.org/wiki/File:Sendai_Nights_-_Sendai6161.jpg

Uso: python3 scripts/build_street.py ruta/a/la/foto.jpg
"""
import sys
from pathlib import Path
from PIL import Image, ImageEnhance, ImageFilter

OUT = Path(__file__).resolve().parent.parent / 'public/images/street'
photo = Image.open(sys.argv[1]).convert('RGB')
W, H = photo.size


def save(name, box, width, blur):
    img = photo.crop(tuple(round(v) for v in box))
    img = img.resize((width, round(width * img.height / img.width)), Image.LANCZOS)
    img = img.filter(ImageFilter.GaussianBlur(blur))  # fuera de foco: la gorra queda al frente
    img = ImageEnhance.Color(img).enhance(1.05)
    img.save(OUT / f'{name}.webp', quality=74, method=6)


save('wide', (0, H * 0.215, W, H * 0.215 + W * 0.56), 2000, 2.2)
save('tall', (0, H * 0.19, W, H), 1000, 1.6)
# Más difuminada: acompaña el resto de la página sin competir con las gorras
save('soft', (0, H * 0.215, W, H * 0.215 + W * 0.56), 1200, 11)
save('soft-tall', (0, H * 0.19, W, H), 800, 8)
