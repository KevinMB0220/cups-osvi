export const SITE_URL = 'https://osvi-cups.com'
export const WHATSAPP_NUMBER = '50671764417'
export const WHATSAPP_DISPLAY = '+506 7176 4417'

export const fmt = (n) => '₡' + n.toLocaleString('en-US')

export const waLink = (text) =>
  `https://wa.me/${WHATSAPP_NUMBER}${text ? `?text=${encodeURIComponent(text)}` : ''}`

// El enlace va de último y es el único del mensaje: WhatsApp lo convierte en la
// tarjeta con la foto de la gorra.
export const capMessage = (cap) => `¡Hola, Osvi! Vi esta gorra en la página y la quiero para mí:

*${cap.name}*${cap.size ? `, talla ${cap.size}` : ''}
${fmt(cap.price)}

¿La tenés disponible? Me gustaría coordinar el pago y la entrega. ¡Muchas gracias!

${SITE_URL}/gorra/${cap.slug}`

export const comboMessage = (combo, caps) => `¡Hola, Osvi! Me gustó este combo de la página y lo quiero:

*Combo ${combo.name}*
${caps.map((c) => `- ${c.name}`).join('\n')}
${fmt(combo.price)} por las ${caps.length} gorras

¿Lo tenés disponible? Me gustaría coordinar el pago y la entrega. ¡Muchas gracias!

${SITE_URL}/combo/${combo.slug}`
