# Caps Osvi

Tienda de gorras con pedidos por WhatsApp. React + Vite, publicada en https://osvi-cups.com.

```bash
npm install
npm run dev
npm run build
```

## Agregar o cambiar una gorra

1. Guardá la foto en `public/images/caps/<photo>.jpg`.
2. Agregá o editá la gorra en `src/data/products.json`.
3. Generá las imágenes:

```bash
pip install "rembg[cpu]" pillow scipy pymatting
python3 scripts/build_images.py          # foto nueva
python3 scripts/build_images.py cards    # solo cambió el precio o el nombre
```

El precio va escrito dentro de la tarjeta, así que hay que correr `cards` cada vez que cambie.

## Cómo llega la foto a WhatsApp

Un enlace `wa.me` solo puede llevar texto. El mensaje termina con la dirección de la gorra (`/gorra/<slug>` o `/combo/<slug>`), y WhatsApp muestra la imagen de esa página como tarjeta. El build genera un HTML por gorra con esas etiquetas (ver `vite.config.js`).
