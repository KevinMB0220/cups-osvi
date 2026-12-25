import { useCallback, useEffect, useMemo, useState } from 'react'

const WHATSAPP_NUMBER = '50671764417'
const WHATSAPP_DISPLAY = '+506 7176 4417'

const PRODUCTS = [
  { id: 1, name: 'Amiri Jazz Hollywood', price: 12000, badge: 'Exclusiva', description: "Negro con bordado blanco 'Amiri Jazz Café and Music' y parche lateral. Estilo urbano de alta gama.", image: '/images/caps/cap_amiri_jazz.jpg' },
  { id: 2, name: 'AM Monogram Blanca', price: 12000, badge: 'New Arrival', description: 'Blanco con logo AM bordado en negro y malla trasera transpirable. Diseño trucker minimalista.', image: '/images/caps/cap_am_white.jpg' },
  { id: 3, name: 'AM Monogram Beige', price: 12000, badge: 'New Arrival', description: 'Beige con logo AM bordado en blanco y malla café. Combinación en tonos tierra elegante.', image: '/images/caps/cap_am_tan.jpg' },
  { id: 4, name: 'LA Dodgers Pink Sky', price: 14000, badge: 'Fitted', description: 'New Era 59FIFTY ajuste cerrado. Rosa con visera celeste y logo LA bordado en relieve. Talla 7 1/8.', image: '/images/caps/cap_dodgers_pink.jpg' },
  { id: 5, name: 'NY Yankees Pink Panther', price: 14000, badge: 'Fitted', description: 'New Era 59FIFTY ajuste cerrado. Rosa con visera negra y logo NY bordado en negro. Talla 7 1/8.', image: '/images/caps/cap_yankees_pink.jpg' },
  { id: 6, name: 'Diamondbacks Chrome Flame', price: 13000, badge: 'Limited', description: '9FORTY ajustable en caqui y verde con visera de flamas y cruces bordadas estilo Chrome Hearts.', image: '/images/caps/cap_diamondbacks_chrome.jpg' },
  { id: 7, name: 'Clemont Rose Gótico', price: 12000, badge: 'New Arrival', description: 'Gorra tonal rosa con tipografía gótica bordada y grabado floral en relieve sobre la copa.', image: '/images/caps/cap_clemont_rose.jpg' },
  { id: 8, name: 'Versace Medallion Black', price: 15000, badge: 'Premium', description: 'Negro con placa dorada Medusa y estampado jacquard de greca griega. Acabado de lujo.', image: '/images/caps/cap_versace_black.jpg' },
  { id: 9, name: 'Versace Medusa Red', price: 15000, badge: 'Premium', description: 'Roja con parche de cuero y cabeza de Medusa dorada en relieve. Grecas grabadas en la visera.', image: '/images/caps/cap_versace_red.jpg' },
  { id: 10, name: 'Versace Medallion Tan', price: 15000, badge: 'Premium', description: 'Beige con medallón circular dorado y estampado de greca griega en jacquard tono sobre tono.', image: '/images/caps/cap_versace_tan.jpg' },
  { id: 11, name: 'Volcom Stone Black', price: 12000, badge: 'Snapback', description: 'Snapback negro clásico con parche circular Volcom Stone bordado. Ajuste universal.', image: '/images/caps/cap_volcom_black.jpg' },
  { id: 12, name: 'Rip Curl California', price: 12000, badge: 'Snapback', description: "Snapback negro con parche 'California, A Product of the Search' y oso icónico bordado.", image: '/images/caps/cap_ripcurl_california.jpg' },
  { id: 13, name: 'Rip Curl Surfing Co', price: 12000, badge: 'Snapback', description: "Snapback negro con parche rectangular 'Ripcurl Surfing Co' bordado en tono arena.", image: '/images/caps/cap_ripcurl_surfing.jpg' },
  { id: 14, name: 'Hurley Classic Black', price: 12000, badge: 'Snapback', description: 'Trucker negro con parche rectangular Hurley y malla trasera transpirable.', image: '/images/caps/cap_hurley_black.jpg' },
  { id: 15, name: 'Ferrari Puma White 44', price: 13000, badge: 'Racing', description: 'Blanca con escudo Ferrari y número 44 bordado en rojo. Edición Puma Motorsport.', image: '/images/caps/cap_ferrari_white.jpg' },
  { id: 16, name: 'Ferrari Puma Racing Red', price: 13000, badge: 'Racing', description: 'Roja con costuras en relieve, escudo Ferrari y logo Puma bordado. Edición Motorsport.', image: '/images/caps/cap_ferrari_red.jpg' },
  { id: 17, name: 'Supreme Box Logo NY', price: 14000, badge: 'Limited', description: 'New Era 9FORTY roja con box logo Supreme y bordado NY Yankees en blanco.', image: '/images/caps/cap_supreme_ny.jpg' },
]

const COMBOS = [
  { id: 1, name: 'Luxury Elite', price: 26000, caps: [8, 9], description: 'El lujo total: Versace Medallion Black con placa Medusa dorada y Versace Medusa Red con parche de cuero. Estatus puro.' },
  { id: 2, name: 'Racing Pack', price: 22000, caps: [15, 16], description: 'Para los fanáticos de la velocidad: Ferrari Puma White 44 y Ferrari Puma Racing Red, edición Motorsport.' },
  { id: 3, name: 'Street Classics ×3', price: 29900, caps: [11, 12, 14], description: 'La rotación perfecta para el día a día: Volcom Stone Black, Rip Curl California y Hurley Classic Black.' },
]

const BRANDS = ['Amiri', 'Versace', 'New Era', 'Supreme', 'Ferrari × Puma', 'Rip Curl', 'Volcom', 'Hurley']

const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]))
const fmt = (n) => '₡' + n.toLocaleString('en-US')
const slug = (s) => s.toLowerCase().replace(/\s+/g, '-')
const waLink = (text) => `https://wa.me/${WHATSAPP_NUMBER}${text ? `?text=${encodeURIComponent(text)}` : ''}`

const CATEGORIES = ['Todas', ...new Set(PRODUCTS.map((p) => p.badge))]

function WhatsAppIcon({ size = 20 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
      <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.32l-.34-.2-3.57.94.95-3.48-.22-.36a9.4 9.4 0 0 1-1.44-5.02c0-5.2 4.24-9.44 9.45-9.44a9.4 9.4 0 0 1 9.44 9.45c0 5.2-4.24 9.44-9.46 9.44M20.08 3.9A11.3 11.3 0 0 0 12.05.6C5.8.6.7 5.7.7 11.95c0 2 .52 3.95 1.52 5.67L.6 23.4l5.9-1.55a11.3 11.3 0 0 0 5.54 1.41h.01c6.26 0 11.35-5.09 11.35-11.35 0-3.03-1.18-5.88-3.32-8.02" />
    </svg>
  )
}

const HERO_ITEMS = [8, 4, 17, 1, 9, 6, 15].map((id) => byId[id])
const HERO_INTERVAL = 3200

function HeroDeck({ onOpen }) {
  const n = HERO_ITEMS.length
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [touchX, setTouchX] = useState(null)

  useEffect(() => {
    if (paused) return
    const t = setInterval(() => setActive((v) => (v + 1) % n), HERO_INTERVAL)
    return () => clearInterval(t)
  }, [paused, active, n])

  const go = (dir) => setActive((v) => (v + dir + n) % n)
  const current = HERO_ITEMS[active]

  const posOf = (k) => {
    const d = (k - active + n) % n
    if (d === 0) return 'center'
    if (d === 1) return 'right'
    if (d === n - 1) return 'left'
    if (d === 2) return 'back-r'
    if (d === n - 2) return 'back-l'
    return 'hidden'
  }

  return (
    <div
      className="hero-visual"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        className="deck"
        onTouchStart={(e) => { setTouchX(e.touches[0].clientX); setPaused(true) }}
        onTouchEnd={(e) => {
          if (touchX !== null) {
            const dx = e.changedTouches[0].clientX - touchX
            if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1)
          }
          setTouchX(null)
          setPaused(false)
        }}
      >
        <div className="hero-glow" aria-hidden="true" />
        {HERO_ITEMS.map((p, k) => {
          const pos = posOf(k)
          return (
            <button
              key={p.id}
              className={`deck-card pos-${pos}`}
              onClick={() => (pos === 'center' ? onOpen(p) : setActive(k))}
              tabIndex={pos === 'center' || pos === 'left' || pos === 'right' ? 0 : -1}
              aria-hidden={pos === 'hidden' || pos.startsWith('back')}
              aria-label={pos === 'center' ? `Ver detalles de ${p.name}` : `Mostrar ${p.name}`}
            >
              <span className="deck-inner">
                <img src={p.image} alt="" draggable="false" />
              </span>
            </button>
          )
        })}
      </div>

      <div className="deck-caption" key={current.id}>
        <div className="deck-caption-info">
          <span className="deck-caption-no">N°{String(current.id).padStart(2, '0')} · {current.badge}</span>
          <strong>{current.name}</strong>
        </div>
        <span className="deck-caption-price">{fmt(current.price)}</span>
        <a
          className="btn-icon"
          href={waLink(`¡Hola! Me interesa la gorra *${current.name}* (${fmt(current.price)}). ¿Está disponible?`)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Pedir ${current.name} por WhatsApp`}
        >
          <WhatsAppIcon size={16} /> Pedir
        </a>
        <span
          className={`deck-progress ${paused ? 'is-paused' : ''}`}
          style={{ animationDuration: `${HERO_INTERVAL}ms` }}
          aria-hidden="true"
        />
      </div>
    </div>
  )
}

function ProductModal({ product, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="modal-close" onClick={onClose} aria-label="Cerrar" autoFocus>×</button>
        <div className="modal-img">
          <img src={product.image} alt={product.name} />
        </div>
        <div className="modal-body">
          <span className={`tag tag-${slug(product.badge)}`}>{product.badge}</span>
          <h3 id="modal-title">{product.name}</h3>
          <p>{product.description}</p>
          <div className="modal-price">{fmt(product.price)}</div>
          <a
            className="btn btn-accent"
            href={waLink(`¡Hola! Me interesa la gorra *${product.name}* (${fmt(product.price)}). ¿Está disponible?`)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <WhatsAppIcon /> Pedir por WhatsApp
          </a>
          <small>Respondemos rápido · Coordinamos pago y entrega por chat</small>
        </div>
      </div>
    </div>
  )
}

function ProductCard({ product, onOpen }) {
  return (
    <article className="card">
      <button className="card-media" onClick={() => onOpen(product)} aria-label={`Ver detalles de ${product.name}`}>
        <img src={product.image} alt={product.name} loading="lazy" />
      </button>
      <span className={`tag tag-${slug(product.badge)}`}>{product.badge}</span>
      <span className="card-no" aria-hidden="true">N°{String(product.id).padStart(2, '0')}</span>
      <span className="card-quick" aria-hidden="true">Ver detalles</span>
      <div className="card-body">
        <h3>{product.name}</h3>
        <div className="card-row">
          <span className="price">{fmt(product.price)}</span>
          <a
            className="btn-icon"
            href={waLink(`¡Hola! Me interesa la gorra *${product.name}* (${fmt(product.price)}). ¿Está disponible?`)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Pedir ${product.name} por WhatsApp`}
          >
            <WhatsAppIcon size={16} /> Pedir
          </a>
        </div>
      </div>
    </article>
  )
}

function App() {
  const [category, setCategory] = useState('Todas')
  const [sort, setSort] = useState('default')
  const [selected, setSelected] = useState(null)
  const [comboId, setComboId] = useState(COMBOS[0].id)
  const [scrolled, setScrolled] = useState(false)
  const closeModal = useCallback(() => setSelected(null), [])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const visible = useMemo(() => {
    const list = category === 'Todas' ? PRODUCTS : PRODUCTS.filter((p) => p.badge === category)
    if (sort === 'asc') return [...list].sort((a, b) => a.price - b.price)
    if (sort === 'desc') return [...list].sort((a, b) => b.price - a.price)
    return list
  }, [category, sort])

  const combo = COMBOS.find((c) => c.id === comboId)
  const comboCaps = combo.caps.map((id) => byId[id])
  const comboOriginal = comboCaps.reduce((s, c) => s + c.price, 0)
  const comboSave = comboOriginal - combo.price

  return (
    <>
      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="wrap header-inner">
          <a href="#top" className="logo">Caps <span>Osvi</span></a>
          <nav className="nav" aria-label="Principal">
            <a href="#catalogo">Catálogo</a>
            <a href="#combos">Combos</a>
            <a href="#como-comprar">Cómo comprar</a>
          </nav>
          <a className="btn-header" href={waLink('¡Hola! Quiero información sobre las gorras.')} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon size={18} /> <span>Escríbenos</span>
          </a>
        </div>
      </header>

      <main id="top">
        {/* HERO */}
        <section className="hero">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <span className="eyebrow">Streetwear · Cartago, Costa Rica</span>
              <h1>The style<br /><em>you deserve.</em></h1>
              <p>Gorras exclusivas de las marcas que marcan tendencia. Elegí la tuya, escribinos por WhatsApp y la coordinamos al toque.</p>
              <div className="hero-ctas">
                <a href="#catalogo" className="btn btn-light">Ver colección</a>
                <a href="#combos" className="btn btn-ghost">Ver combos</a>
              </div>
              <ul className="hero-stats">
                <li><strong>{PRODUCTS.length}</strong><span>modelos</span></li>
                <li><strong>{fmt(Math.min(...PRODUCTS.map((p) => p.price)))}</strong><span>desde</span></li>
                <li><strong>{COMBOS.length}</strong><span>combos con descuento</span></li>
              </ul>
            </div>
<HeroDeck onOpen={setSelected} />
          </div>
        </section>

        {/* BRANDS MARQUEE */}
        <div className="marquee" aria-label="Marcas disponibles">
          <div className="marquee-track">
            {[...BRANDS, ...BRANDS].map((b, i) => (
              <span key={i} aria-hidden={i >= BRANDS.length}>{b}</span>
            ))}
          </div>
        </div>

        {/* CATALOG */}
        <section id="catalogo" className="section">
          <div className="wrap">
            <div className="section-head">
              <div>
                <span className="eyebrow">Colección</span>
                <h2>Gorras exclusivas</h2>
              </div>
              <label className="sort">
                <span>Ordenar</span>
                <select value={sort} onChange={(e) => setSort(e.target.value)}>
                  <option value="default">Destacadas</option>
                  <option value="asc">Precio: menor a mayor</option>
                  <option value="desc">Precio: mayor a menor</option>
                </select>
              </label>
            </div>

            <div className="chips" role="tablist" aria-label="Filtrar por categoría">
              {CATEGORIES.map((c) => {
                const count = c === 'Todas' ? PRODUCTS.length : PRODUCTS.filter((p) => p.badge === c).length
                return (
                  <button
                    key={c}
                    role="tab"
                    aria-selected={category === c}
                    className={`chip ${category === c ? 'is-active' : ''}`}
                    onClick={() => setCategory(c)}
                  >
                    {c} <span>{count}</span>
                  </button>
                )
              })}
            </div>

            <div className="grid">
              {visible.map((p) => (
                <ProductCard key={p.id} product={p} onOpen={setSelected} />
              ))}
            </div>
          </div>
        </section>

        {/* COMBOS */}
        <section id="combos" className="section section-alt">
          <div className="wrap">
            <div className="section-head">
              <div>
                <span className="eyebrow">Ahorrá más</span>
                <h2>Combos promocionales</h2>
              </div>
            </div>

            <div className="combos">
              <div className="combo-list" role="tablist" aria-label="Combos">
                {COMBOS.map((c) => {
                  const orig = c.caps.reduce((s, id) => s + byId[id].price, 0)
                  return (
                    <button
                      key={c.id}
                      role="tab"
                      aria-selected={c.id === comboId}
                      className={`combo-item ${c.id === comboId ? 'is-active' : ''}`}
                      onClick={() => setComboId(c.id)}
                    >
                      <div className="combo-thumbs">
                        {c.caps.map((id) => <img key={id} src={byId[id].image} alt="" />)}
                      </div>
                      <div className="combo-item-info">
                        <strong>{c.name}</strong>
                        <span>{c.caps.length} gorras</span>
                      </div>
                      <div className="combo-item-price">
                        <s>{fmt(orig)}</s>
                        <b>{fmt(c.price)}</b>
                      </div>
                    </button>
                  )
                })}
              </div>

              <div className="combo-detail" key={combo.id}>
                <div className="combo-detail-head">
                  <h3>Combo {combo.name}</h3>
                  <span className="save-pill">Ahorrás {fmt(comboSave)}</span>
                </div>
                <p>{combo.description}</p>
                <div className={`combo-caps cols-${comboCaps.length}`}>
                  {comboCaps.map((cap) => (
                    <button key={cap.id} className="combo-cap" onClick={() => setSelected(cap)}>
                      <img src={cap.image} alt={cap.name} loading="lazy" />
                      <span className="combo-cap-name">{cap.name}</span>
                      <span className="combo-cap-price">{fmt(cap.price)}</span>
                    </button>
                  ))}
                </div>
                <div className="combo-foot">
                  <div>
                    <span className="label">Precio del combo</span>
                    <div className="combo-total">
                      <s>{fmt(comboOriginal)}</s>
                      <b>{fmt(combo.price)}</b>
                    </div>
                  </div>
                  <a
                    className="btn btn-accent"
                    href={waLink(`¡Hola! Quiero el *Combo ${combo.name}* (${comboCaps.map((c) => c.name).join(' + ')}) por ${fmt(combo.price)}.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <WhatsAppIcon /> Ordenar combo
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* HOW TO BUY */}
        <section id="como-comprar" className="section">
          <div className="wrap">
            <div className="section-head center">
              <div>
                <span className="eyebrow">Fácil y rápido</span>
                <h2>Cómo comprar</h2>
              </div>
            </div>
            <ol className="steps">
              <li>
                <span className="step-n">01</span>
                <h3>Elegí tu gorra</h3>
                <p>Explorá el catálogo o un combo y tocá <b>Pedir</b> en la que te guste.</p>
              </li>
              <li>
                <span className="step-n">02</span>
                <h3>Escribinos</h3>
                <p>Se abre WhatsApp con tu pedido listo. Confirmamos disponibilidad al instante.</p>
              </li>
              <li>
                <span className="step-n">03</span>
                <h3>Coordinamos</h3>
                <p>Acordamos el pago y la entrega por chat. Así de simple.</p>
              </li>
            </ol>

            <div className="cta-band">
              <div>
                <h3>¿Buscás un modelo que no ves aquí?</h3>
                <p>Preguntanos, puede que lo tengamos o lo consigamos.</p>
              </div>
              <a className="btn btn-accent" href={waLink('¡Hola! Estoy buscando un modelo de gorra específico.')} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon /> Preguntar ahora
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="wrap footer-inner">
          <div>
            <a href="#top" className="logo">Caps <span>Osvi</span></a>
            <p>Gorras exclusivas · Cartago, Costa Rica</p>
          </div>
          <div className="footer-links">
            <a href="#catalogo">Catálogo</a>
            <a href="#combos">Combos</a>
            <a href="#como-comprar">Cómo comprar</a>
            <a href={waLink()} target="_blank" rel="noopener noreferrer" className="wa">{WHATSAPP_DISPLAY}</a>
          </div>
        </div>
        <div className="wrap footer-copy">© {new Date().getFullYear()} Caps Osvi. Todos los derechos reservados.</div>
      </footer>

      <a
        className="wa-float"
        href={waLink('¡Hola! Quiero información sobre las gorras.')}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escribir por WhatsApp"
      >
        <WhatsAppIcon size={28} />
      </a>

      {selected && <ProductModal product={selected} onClose={closeModal} />}
    </>
  )
}

export default App
