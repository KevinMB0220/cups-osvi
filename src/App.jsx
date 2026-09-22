import React, { useState } from 'react'

const PRODUCTS = [
  {
    id: 1,
    name: "Amiri Jazz Hollywood",
    price: "₡12,000",
    badge: "EXCLUSIVA",
    description: "Negro con bordado blanco 'Amiri Jazz Café and Music' y parche lateral. Estilo urbano de alta gama.",
    image: "/images/caps/cap_amiri_jazz.jpg"
  },
  {
    id: 2,
    name: "AM Monogram Blanca",
    price: "₡12,000",
    badge: "NEW ARRIVAL",
    description: "Blanco con logo AM bordado en negro y malla trasera transpirable. Diseño trucker minimalista.",
    image: "/images/caps/cap_am_white.jpg"
  },
  {
    id: 3,
    name: "AM Monogram Beige",
    price: "₡12,000",
    badge: "NEW ARRIVAL",
    description: "Beige con logo AM bordado en blanco y malla café. Combinación en tonos tierra elegante.",
    image: "/images/caps/cap_am_tan.jpg"
  },
  {
    id: 4,
    name: "LA Dodgers Pink Sky",
    price: "₡14,000",
    badge: "FITTED",
    description: "New Era 59FIFTY ajuste cerrado. Rosa con visera celeste y logo LA bordado en relieve. Talla 7 1/8.",
    image: "/images/caps/cap_dodgers_pink.jpg"
  },
  {
    id: 5,
    name: "NY Yankees Pink Panther",
    price: "₡14,000",
    badge: "FITTED",
    description: "New Era 59FIFTY ajuste cerrado. Rosa con visera negra y logo NY bordado en negro. Talla 7 1/8.",
    image: "/images/caps/cap_yankees_pink.jpg"
  },
  {
    id: 6,
    name: "Diamondbacks Chrome Flame",
    price: "₡13,000",
    badge: "LIMITED",
    description: "9FORTY ajustable en caqui y verde con visera de flamas y cruces bordadas estilo Chrome Hearts.",
    image: "/images/caps/cap_diamondbacks_chrome.jpg"
  },
  {
    id: 7,
    name: "Clemont Rose Gótico",
    price: "₡12,000",
    badge: "NEW ARRIVAL",
    description: "Gorra tonal rosa con tipografía gótica bordada y grabado floral en relieve sobre la copa.",
    image: "/images/caps/cap_clemont_rose.jpg"
  },
  {
    id: 8,
    name: "Versace Medallion Black",
    price: "₡15,000",
    badge: "PREMIUM",
    description: "Negro con placa dorada Medusa y estampado jacquard de greca griega. Acabado de lujo.",
    image: "/images/caps/cap_versace_black.jpg"
  },
  {
    id: 9,
    name: "Versace Medusa Red",
    price: "₡15,000",
    badge: "PREMIUM",
    description: "Roja con parche de cuero y cabeza de Medusa dorada en relieve. Grecas grabadas en la visera.",
    image: "/images/caps/cap_versace_red.jpg"
  },
  {
    id: 10,
    name: "Versace Medallion Tan",
    price: "₡15,000",
    badge: "PREMIUM",
    description: "Beige con medallón circular dorado y estampado de greca griega en jacquard tono sobre tono.",
    image: "/images/caps/cap_versace_tan.jpg"
  },
  {
    id: 11,
    name: "Volcom Stone Black",
    price: "₡12,000",
    badge: "SNAPBACK",
    description: "Snapback negro clásico con parche circular Volcom Stone bordado. Ajuste universal.",
    image: "/images/caps/cap_volcom_black.jpg"
  },
  {
    id: 12,
    name: "Rip Curl California",
    price: "₡12,000",
    badge: "SNAPBACK",
    description: "Snapback negro con parche 'California, A Product of the Search' y oso icónico bordado.",
    image: "/images/caps/cap_ripcurl_california.jpg"
  },
  {
    id: 13,
    name: "Rip Curl Surfing Co",
    price: "₡12,000",
    badge: "SNAPBACK",
    description: "Snapback negro con parche rectangular 'Ripcurl Surfing Co' bordado en tono arena.",
    image: "/images/caps/cap_ripcurl_surfing.jpg"
  },
  {
    id: 14,
    name: "Hurley Classic Black",
    price: "₡12,000",
    badge: "SNAPBACK",
    description: "Trucker negro con parche rectangular Hurley y malla trasera transpirable.",
    image: "/images/caps/cap_hurley_black.jpg"
  },
  {
    id: 15,
    name: "Ferrari Puma White 44",
    price: "₡13,000",
    badge: "RACING",
    description: "Blanca con escudo Ferrari y número 44 bordado en rojo. Edición Puma Motorsport.",
    image: "/images/caps/cap_ferrari_white.jpg"
  },
  {
    id: 16,
    name: "Ferrari Puma Racing Red",
    price: "₡13,000",
    badge: "RACING",
    description: "Roja con costuras en relieve, escudo Ferrari y logo Puma bordado. Edición Motorsport.",
    image: "/images/caps/cap_ferrari_red.jpg"
  },
  {
    id: 17,
    name: "Supreme Box Logo NY",
    price: "₡14,000",
    badge: "LIMITED",
    description: "New Era 9FORTY roja con box logo Supreme y bordado NY Yankees en blanco.",
    image: "/images/caps/cap_supreme_ny.jpg"
  }
]

const COMBOS = [
  {
    id: 1,
    name: "Combo Luxury Elite",
    priceOriginal: "₡30,000",
    priceCombo: "₡26,000",
    description: "Une el lujo total: Versace Medallion Black con placa Medusa dorada y Versace Medusa Red con parche de cuero. Estatus puro.",
    caps: [8, 9],
    discount: "Ahorra ₡4,000"
  },
  {
    id: 2,
    name: "Combo Racing Pack",
    priceOriginal: "₡26,000",
    priceCombo: "₡22,000",
    description: "Para los fanáticos de la velocidad. Combina Ferrari Puma White 44 y Ferrari Puma Racing Red, edición Motorsport.",
    caps: [15, 16],
    discount: "Ahorra ₡4,000"
  },
  {
    id: 3,
    name: "Triple Pack Street Classics",
    priceOriginal: "₡36,000",
    priceCombo: "₡29,900",
    description: "La rotación perfecta para el streetwear diario. Combina Volcom Stone Black, Rip Curl California y Hurley Classic Black.",
    caps: [11, 12, 14],
    discount: "Ahorra ₡6,100"
  }
]

function App() {
  const whatsappNumber = "50671764417"

  // Carousel States
  const [capIndex, setCapIndex] = useState(0)

  // Combo Selection State (Default to first combo)
  const [selectedComboId, setSelectedComboId] = useState(COMBOS[0].id)

  const handleConsult = (productName) => {
    const message = encodeURIComponent(`Hola! Me interesa consultar por el producto: ${productName}`)
    window.open(`https://wa.me/${whatsappNumber}?text=${message}`, '_blank')
  }

  const handleConsultCombo = (combo) => {
    const message = encodeURIComponent(
      `Hola! Me interesa ordenar el *${combo.name}* (Precio especial: ${combo.priceCombo}, antes ${combo.priceOriginal}).`
    )
    window.open(`https://wa.me/${whatsappNumber}?text=${message}`, '_blank')
  }

  // Carousel controls
  const nextCap = () => {
    setCapIndex((prev) => (prev === PRODUCTS.length - 1 ? 0 : prev + 1))
  }
  const prevCap = () => {
    setCapIndex((prev) => (prev === 0 ? PRODUCTS.length - 1 : prev - 1))
  }

  // Get active combo object
  const activeCombo = COMBOS.find(c => c.id === selectedComboId)

  return (
    <div className="app">
      <header>
        <div className="container">
          <div className="logo">Caps <span>Osvi</span></div>
        </div>
      </header>

      <main>
        {/* HERO SECTION */}
        <section className="hero">
          <div className="container">
            <div className="badge-hero">STREETWEAR & ACCESSORIES ELITE</div>
            <h1>THE STYLE <br/>YOU DESERVE</h1>
            <p>No es solo ropa, es tu identidad. Elevamos el estándar del estilo urbano con gorras exclusivas de las mejores marcas, diseñadas para destacar.</p>
          </div>
        </section>

        {/* CAPS CAROUSEL SECTION */}
        <section className="products-section">
          <div className="container">
            <h2 className="section-title">GORRAS EXCLUSIVAS</h2>
            <p className="section-subtitle">Explora nuestra colección de gorras premium</p>
            
            <div className="carousel-container">
              <button className="carousel-btn prev" onClick={prevCap} aria-label="Anterior">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
              </button>
              
              <div className="carousel-viewport">
                <div className="carousel-track" style={{ transform: `translateX(-${capIndex * 100}%)` }}>
                  {PRODUCTS.map(product => (
                    <div key={product.id} className="carousel-slide">
                      <div className="card">
                        <div className={`exclusive-badge badge-${product.badge.toLowerCase().replace(/\s+/g, '-')}`}>{product.badge}</div>
                        <div className="card-img-wrapper">
                          <img src={product.image} alt={product.name} className="card-img" />
                        </div>
                        <h3>{product.name}</h3>
                        <p>{product.description}</p>
                        <div className="card-footer">
                          <span className="price">{product.price}</span>
                          <button 
                            className="btn" 
                            onClick={() => handleConsult(product.name)}
                          >
                            Consultar
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button className="carousel-btn next" onClick={nextCap} aria-label="Siguiente">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
              </button>
            </div>

            <div className="carousel-dots">
              {PRODUCTS.map((_, idx) => (
                <button 
                  key={idx} 
                  className={`dot ${idx === capIndex ? 'active' : ''}`}
                  onClick={() => setCapIndex(idx)}
                  aria-label={`Ir a diapositiva ${idx + 1}`}
                />
              ))}
            </div>
          </div>
        </section>

        {/* COMBOS SECTION */}
        <section className="combos-section">
          <div className="container">
            <h2 className="section-title">COMBOS PROMOCIONALES</h2>
            <p className="section-subtitle">Selecciona un combo para ver los detalles y el ahorro</p>

            <div className="combos-layout">
              {/* Left Column: Combo List Selector */}
              <div className="combos-list">
                {COMBOS.map((combo) => (
                  <div 
                    key={combo.id} 
                    className={`combo-item ${combo.id === selectedComboId ? 'active' : ''}`}
                    onClick={() => setSelectedComboId(combo.id)}
                  >
                    <div className="combo-item-header">
                      <h3>{combo.name}</h3>
                      <span className="combo-badge">{combo.discount}</span>
                    </div>
                    <p className="combo-item-desc">{combo.description.substring(0, 70)}...</p>
                    <div className="combo-item-pricing">
                      <span className="original-price">{combo.priceOriginal}</span>
                      <span className="combo-price">{combo.priceCombo}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Right Column: Interactive Sample/Preview */}
              <div className="combo-preview-container">
                {activeCombo && (
                  <div className="combo-preview-card">
                    <div className="combo-preview-badge">MUESTRA DE COMBO</div>
                    
                    <div className="combo-preview-header">
                      <h3>{activeCombo.name}</h3>
                      <span className="combo-save-pill">{activeCombo.discount}</span>
                    </div>
                    <p className="combo-preview-desc">{activeCombo.description}</p>
                    
                    {/* Visual representation of included caps */}
                    <div className="combo-caps-row">
                      {activeCombo.caps.map((capId, idx) => {
                        const cap = PRODUCTS.find(p => p.id === capId)
                        if (!cap) return null
                        return (
                          <div key={cap.id} className="combo-cap-mini">
                            <div className="mini-image-wrapper">
                              <img src={cap.image} alt={cap.name} />
                              <span className="mini-number">#{idx + 1}</span>
                            </div>
                            <h4>{cap.name}</h4>
                            <span className="mini-price">{cap.price}</span>
                          </div>
                        )
                      })}
                    </div>

                    <div className="combo-preview-footer">
                      <div className="combo-final-price-wrapper">
                        <span className="label">Precio Total Combo:</span>
                        <div className="price-tag-row">
                          <span className="old-price">{activeCombo.priceOriginal}</span>
                          <span className="new-price">{activeCombo.priceCombo}</span>
                        </div>
                      </div>
                      <button 
                        className="btn btn-glowing"
                        onClick={() => handleConsultCombo(activeCombo)}
                      >
                        Ordenar Combo por WhatsApp
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

      </main>

      <footer>
        <div className="container">
          <div className="footer-info">
            <p>© 2026 Caps Osvi. Todos los derechos reservados.</p>
            <p>Cartago, Costa Rica</p>
          </div>
          <p>
            ¿Tienes dudas? Escríbenos al <a href={`https://wa.me/${whatsappNumber}`} className="whatsapp-link">+506 7176 4417</a>
          </p>
        </div>
      </footer>
    </div>
  )
}

export default App

