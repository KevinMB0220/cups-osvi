import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import PRODUCTS from './data/products.json'
import COMBOS from './data/combos.json'
import { WHATSAPP_DISPLAY, capMessage, comboMessage, fmt, waLink } from './lib/order.js'

const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]))
const HERO_CAPS = [9, 8, 4, 10, 6, 17].map((id) => byId[id])
const CATEGORIES = ['Todas', ...new Set(PRODUCTS.map((p) => p.badge))]

// La foto de la Dodgers es ancha: ocupa dos columnas cuando se ve la colección completa
const WIDE_ID = 4

const cutout = (p) => `/images/cutouts/${p.photo}.webp`
const photo = (p) => `/images/caps/${p.photo}.jpg`
// Resplandor: la misma gorra difuminada, para que la luz tenga sus propios colores
const glow = (p) => ({ '--glow': `url(/images/glows/${p.photo}.webp)` })
const capFromPath = () => {
  const m = window.location.pathname.match(/^\/gorra\/([^/]+)/)
  return (m && PRODUCTS.find((p) => p.slug === m[1])) || null
}

function Logo() {
  const id = useId()
  return (
    <span className="logo">
      <svg viewBox="6 7 52 47" aria-hidden="true" fill="currentColor">
        <mask id={id}>
          <rect width="64" height="64" fill="#fff" />
          <path d="M32 12v24M31 12c-7 5-10.500 13-11 25M33 12c7 5 10.500 13 11 25" fill="none" stroke="#000" strokeWidth="2" />
        </mask>
        <path mask={`url(#${id})`} d="M11 38.500C10.500 21.500 19 12.500 32 12.500s21.500 9 21 26C46.500 35.500 39.500 34.200 32 34.200s-14.500 1.300-21 4.300Z" />
        <rect x="28.500" y="8" width="7" height="3.600" rx="1.800" />
        <path d="M9.500 42.500C16 38.700 23.500 37 32 37s16 1.700 22.500 5.500c3.300 2 4.300 6.500 2.700 9.300-.5.900-1.500 1-2.400.5C48 48.700 40.500 47 32 47s-16 1.700-22.800 5.300c-.9.500-1.900.4-2.400-.5-1.600-2.800-.6-7.300 2.700-9.300Z" />
      </svg>
      Caps Osvi
    </span>
  )
}

function WhatsAppIcon({ size = 20 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
      <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.32l-.34-.2-3.57.94.95-3.48-.22-.36a9.4 9.4 0 0 1-1.44-5.02c0-5.2 4.24-9.44 9.45-9.44a9.4 9.4 0 0 1 9.44 9.45c0 5.2-4.24 9.44-9.46 9.44M20.08 3.9A11.3 11.3 0 0 0 12.05.6C5.8.6.7 5.7.7 11.95c0 2 .52 3.95 1.52 5.67L.6 23.4l5.9-1.55a11.3 11.3 0 0 0 5.54 1.41h.01c6.26 0 11.35-5.09 11.35-11.35 0-3.03-1.18-5.88-3.32-8.02" />
    </svg>
  )
}

function Chevron({ flip }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" transform={flip ? 'rotate(180)' : undefined}>
      <path d="m9 5 7 7-7 7" />
    </svg>
  )
}

function OrderLink({ message, label, className = 'btn', children }) {
  return (
    <a className={className} href={waLink(message)} target="_blank" rel="noopener noreferrer" aria-label={label}>
      <WhatsAppIcon size={18} /> {children}
    </a>
  )
}

const heroNeighbor = (cap, dir) =>
  HERO_CAPS[(HERO_CAPS.indexOf(cap) + dir + HERO_CAPS.length) % HERO_CAPS.length]

const loadCutout = (cap) => {
  const img = new Image()
  img.src = cutout(cap)
  return img.decode().catch(() => {})
}

/* La portada pasa sola, como un mazo: la gorra de encima se aparta y la siguiente ya está debajo. */
function Hero({ cap, onPick, onOpen, paused }) {
  const section = useRef(null)
  const [turn, setTurn] = useState({ prev: null, dir: 1, manual: false })
  const [held, setHeld] = useState(false)
  const [inView, setInView] = useState(true)

  const step = useCallback((dir, manual) => {
    setTurn({ prev: cap, dir, manual })
    onPick(heroNeighbor(cap, dir))
  }, [cap, onPick])

  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.4 })
    seen.observe(section.current)
    return () => seen.disconnect()
  }, [])

  useEffect(() => {
    const ready = loadCutout(heroNeighbor(cap, 1))
    if (paused || held || !inView) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let live = true
    // Si la persona usó las flechas, le damos más tiempo con la gorra que escogió
    const timer = setInterval(async () => {
      if (document.hidden) return
      await ready
      if (live) step(1, false)
    }, turn.manual ? 10000 : 5000)
    return () => { live = false; clearInterval(timer) }
  }, [cap, paused, held, inView, turn.manual, step])

  const { prev, dir } = turn
  const layers = prev ? [prev, cap] : [cap]
  const motion = (c) => {
    if (!prev) return 'is-first'
    if (c === cap) return dir > 0 ? 'from-under' : 'from-side'
    return dir > 0 ? 'is-leaving to-side' : 'is-leaving to-under'
  }

  return (
    <section className="hero" ref={section}>
      <div className="hero-lights" aria-hidden="true">
        {layers.map((c) => (
          <div className={`hero-light ${c === cap ? '' : 'is-leaving'}`} key={c.id} style={glow(c)} />
        ))}
      </div>
      <div className="wrap hero-stage">
        <div className="hero-copy">
          <h1 lang="en">The style you&nbsp;deserve.</h1>
          <p>Versace, Amiri, New Era, Ferrari y más. Elegí la tuya y te la coordinamos por WhatsApp desde Cartago.</p>
        </div>

        <div className="hero-show">
          <button className="hero-cap" onClick={() => onOpen(cap)} aria-label={`Ver detalles de ${cap.name}`}>
            {layers.map((c) => (
              <img key={c.id} className={motion(c)} src={cutout(c)} alt="" fetchPriority="high" />
            ))}
          </button>
          <div className="hero-nav" onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)}>
            <button className="arrow" onClick={() => step(-1, true)} aria-label="Gorra anterior"><Chevron flip /></button>
            <p aria-live={turn.manual ? 'polite' : 'off'}>
              <span className="hero-label" key={cap.id}><b>{cap.name}</b><span>{fmt(cap.price)}</span></span>
            </p>
            <button className="arrow" onClick={() => step(1, true)} aria-label="Gorra siguiente"><Chevron /></button>
          </div>
        </div>

        {/* Se detiene mientras se apunta al botón, para no cambiar la gorra justo al pedirla */}
        <div
          className="hero-actions"
          onPointerEnter={() => setHeld(true)}
          onPointerLeave={() => setHeld(false)}
          onFocus={(e) => e.target.matches(':focus-visible') && setHeld(true)}
          onBlur={() => setHeld(false)}
        >
          <OrderLink message={capMessage(cap)} label={`Pedir ${cap.name} por WhatsApp`}>Pedir esta gorra</OrderLink>
          <a className="btn btn-quiet" href="#catalogo">Ver todas</a>
        </div>
      </div>
    </section>
  )
}

function ProductTile({ product, wide, onOpen }) {
  return (
    <li className={`tile ${product.flush ? 'is-flush' : ''} ${wide ? 'is-wide' : ''}`} style={glow(product)}>
      <button className="stage" onClick={() => onOpen(product)} aria-label={`Ver detalles de ${product.name}`}>
        <img src={cutout(product)} alt="" loading="lazy" />
      </button>
      <div className="tile-info">
        <div>
          <h3>{product.name}</h3>
          <p>{fmt(product.price)}{product.size && <span>Talla {product.size.replace(' ', '\u00a0')}</span>}</p>
        </div>
        <OrderLink className="btn btn-small" message={capMessage(product)} label={`Pedir ${product.name} por WhatsApp`}>Pedir</OrderLink>
      </div>
    </li>
  )
}

function Combo({ combo }) {
  const caps = combo.caps.map((id) => byId[id])
  const full = caps.reduce((sum, c) => sum + c.price, 0)
  return (
    <article id={`combo-${combo.slug}`} className="combo">
      <div className={`stage combo-caps count-${caps.length}`}>
        {caps.map((c) => <span key={c.id} style={glow(c)}><img src={cutout(c)} alt={c.name} loading="lazy" /></span>)}
      </div>
      <h3>{combo.name}</h3>
      <p>{caps.map((c) => c.name).join(' + ')}</p>
      <p className="combo-price"><b>{fmt(combo.price)}</b> <s>{fmt(full)}</s> <span>Ahorrás {fmt(full - combo.price)}</span></p>
      <OrderLink message={comboMessage(combo, caps)}>Pedir este combo</OrderLink>
    </article>
  )
}

/* Ejemplo del pedido: sale del mismo texto que se envía, para que siempre sea idéntico. */
const SAMPLE = COMBOS.find((c) => c.slug === 'street-classics-x3')

function ChatPreview() {
  const [intro, order, ask, link] = comboMessage(SAMPLE, SAMPLE.caps.map((id) => byId[id])).split('\n\n')
  const lines = order.split('\n')
  const [title, price] = [lines[0].replaceAll('*', ''), lines.at(-1)]
  return (
    <figure className="chat">
      <div className="chat-window">
        <div className="chat-bar">
          <img src="/icon-192.png" alt="" width="34" height="34" />
          <b>Caps Osvi</b>
        </div>
        <div className="bubble">
          <img src={`/images/share/combo-${SAMPLE.slug}.jpg`} alt={`Tarjeta con las fotos y el precio del ${title}`} width="1200" height="630" loading="lazy" />
          <p>{intro}</p>
          <div className="bubble-order">
            <b>{title}</b>
            <ul>{lines.slice(1, -1).map((l) => <li key={l}>{l.replace('- ', '')}</li>)}</ul>
            {price}
          </div>
          <p>{ask}</p>
          <p className="bubble-link">{link}</p>
        </div>
      </div>
      <figcaption>Así llega tu pedido: con la foto y el mensaje ya escrito.</figcaption>
    </figure>
  )
}

function ProductDialog({ product, onClose }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      dialog.close()
      document.body.style.overflow = ''
    }
  }, [])

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby="dialog-title"
      onCancel={(e) => { e.preventDefault(); onClose() }}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div className="dialog-inner">
        <img className="dialog-photo" src={photo(product)} alt={`Foto real de ${product.name}`} />
        <div className="dialog-copy">
          <button className="dialog-close" onClick={onClose}>Cerrar</button>
          <h2 id="dialog-title">{product.name}</h2>
          <p>{product.description}</p>
          <p className="dialog-price">{fmt(product.price)}</p>
          <OrderLink message={capMessage(product)}>Pedir esta gorra</OrderLink>
          <small>Tu mensaje lleva la foto de la gorra. El pago y la entrega se coordinan por chat.</small>
        </div>
      </div>
    </dialog>
  )
}

function App() {
  const [heroCap, setHeroCap] = useState(HERO_CAPS[0])
  const [category, setCategory] = useState('Todas')
  const [sort, setSort] = useState('default')
  const [selected, setSelected] = useState(capFromPath)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onPop = () => setSelected(capFromPath())
    window.addEventListener('popstate', onPop)
    const combo = window.location.pathname.match(/^\/combo\/([^/]+)/)
    if (combo) document.getElementById(`combo-${combo[1]}`)?.scrollIntoView({ behavior: 'instant' })
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  // Cada gorra tiene su dirección, y el botón "atrás" del teléfono cierra la ficha
  const open = useCallback((cap) => {
    window.history.pushState({ fromSite: true }, '', `/gorra/${cap.slug}`)
    setSelected(cap)
  }, [])
  const close = useCallback(() => {
    if (window.history.state?.fromSite) window.history.back()
    else {
      window.history.replaceState(null, '', '/')
      setSelected(null)
    }
  }, [])

  const visible = useMemo(() => {
    const list = category === 'Todas' ? PRODUCTS : PRODUCTS.filter((p) => p.badge === category)
    if (sort === 'asc') return [...list].sort((a, b) => a.price - b.price)
    if (sort === 'desc') return [...list].sort((a, b) => b.price - a.price)
    return list
  }, [category, sort])

  // Cuántas celdas le sobran a la última fila: las llena el cuadro de "preguntar"
  const showWide = category === 'Todas'
  const cells = visible.length + (showWide ? 1 : 0)
  const askSpan = Object.fromEntries([4, 3, 2].map((cols) => [`--span-${cols}`, cols - (cells % cols)]))

  return (
    <>
      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="wrap header-inner">
          <a href="#top" aria-label="Caps Osvi, inicio"><Logo /></a>
          <nav aria-label="Principal">
            <a href="#catalogo">Catálogo</a>
            <a href="#combos">Combos</a>
            <a href="#como-comprar">Cómo comprar</a>
          </nav>
          <OrderLink className="header-chat" message="¡Hola, Osvi! Quiero información sobre las gorras." label="Escribir por WhatsApp">
            <span>Escribinos</span>
          </OrderLink>
        </div>
      </header>

      <main id="top">
        <Hero paused={Boolean(selected)} cap={heroCap} onPick={setHeroCap} onOpen={open} />

        <section id="catalogo" className="catalog">
          <div className="wrap catalog-head">
            <h2>Las gorras</h2>
            <label className="sort">
              <span>Ordenar</span>
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="default">Destacadas</option>
                <option value="asc">Menor precio</option>
                <option value="desc">Mayor precio</option>
              </select>
            </label>
            <div className="filters" role="group" aria-label="Filtrar por tipo">
              {CATEGORIES.map((c) => (
                <button key={c} aria-pressed={category === c} onClick={() => setCategory(c)}>{c}</button>
              ))}
            </div>
          </div>
          <ul className="wrap wall">
            {visible.map((p) => <ProductTile key={p.id} product={p} wide={showWide && p.id === WIDE_ID} onOpen={open} />)}
            <li className="tile-ask" style={askSpan}>
              <h3>¿Buscás una que no está aquí?</h3>
              <p>Contanos cuál es. Puede que la tengamos o la consigamos.</p>
              <OrderLink message="¡Hola, Osvi! Estoy buscando un modelo de gorra que no vi en la página.">Preguntar</OrderLink>
            </li>
          </ul>
        </section>

        <section id="combos">
          <div className="wrap section-head">
            <h2>Llevá dos o tres y pagá menos</h2>
          </div>
          <div className="wrap combos">
            {COMBOS.map((c) => <Combo key={c.id} combo={c} />)}
          </div>
        </section>

        <section id="como-comprar" className="how">
          <div className="wrap how-inner">
            <div>
              <h2>Cómo comprar</h2>
              <ol>
                <li><h3>Elegí tu gorra</h3><p>Tocá Pedir en la gorra o el combo que te guste.</p></li>
                <li><h3>Enviá el mensaje</h3><p>Se abre WhatsApp con el pedido escrito y la foto. Te confirmamos si está disponible.</p></li>
                <li><h3>Coordinamos</h3><p>El pago y la entrega los acordamos en el mismo chat.</p></li>
              </ol>
            </div>
            <ChatPreview />
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="wrap footer-inner">
          <div className="footer-brand">
            <Logo />
            <p>Gorras exclusivas en Cartago, Costa Rica.</p>
          </div>
          <nav aria-label="Pie de página">
            <a href="#catalogo">Catálogo</a>
            <a href="#combos">Combos</a>
            <a href="#como-comprar">Cómo comprar</a>
          </nav>
          <a className="btn btn-quiet" href={waLink()} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon size={18} /> {WHATSAPP_DISPLAY}
          </a>
          <small>© {new Date().getFullYear()} Caps Osvi</small>
        </div>
      </footer>

      {selected && <ProductDialog key={selected.id} product={selected} onClose={close} />}
    </>
  )
}

export default App
