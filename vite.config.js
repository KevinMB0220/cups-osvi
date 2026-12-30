import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import products from './src/data/products.json' with { type: 'json' }
import combos from './src/data/combos.json' with { type: 'json' }
import { SITE_URL, fmt } from './src/lib/order.js'

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

// WhatsApp no ejecuta JavaScript: lee las etiquetas og: del HTML. Por eso cada
// gorra y cada combo necesita su propio archivo con su propia imagen.
function sharePages() {
  let outDir
  return {
    name: 'share-pages',
    apply: 'build',
    configResolved(config) { outDir = path.resolve(config.root, config.build.outDir) },
    closeBundle() {
      const template = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8')
      const pages = [
        ...products.map((item) => ({ item, type: 'gorra' })),
        ...combos.map((item) => ({ item, type: 'combo' })),
      ]
      for (const { item, type } of pages) {
        const image = `/images/share/${type}-${item.slug}.jpg`
        if (!fs.existsSync(path.join(outDir, image))) {
          throw new Error(`Falta ${image}. Corré: python3 scripts/build_images.py`)
        }
        const url = `${SITE_URL}/${type}/${item.slug}`
        const title = `${type === 'combo' ? 'Combo ' : ''}${item.name}, ${fmt(item.price)}`
        const head = `<!-- share:start -->
    <title>${esc(title)} | Caps Osvi</title>
    <meta name="description" content="${esc(item.description)}" />
    <link rel="canonical" href="${url}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Caps Osvi" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(item.description)}" />
    <meta property="og:image" content="${SITE_URL}${image}" />
    <meta property="og:image:type" content="image/jpeg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <!-- share:end -->`
        const html = template.replace(/<!-- share:start -->[\s\S]*<!-- share:end -->/, () => head)
        if (html === template) throw new Error('index.html perdió los marcadores share:start / share:end')
        const dir = path.join(outDir, type, item.slug)
        fs.mkdirSync(dir, { recursive: true })
        fs.writeFileSync(path.join(dir, 'index.html'), html)
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), sharePages()],
})
