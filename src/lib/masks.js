// Máscaras de entrada: cada una recibe el texto escrito y devuelve el texto permitido.

/** Celular colombiano: 10 dígitos con formato "300 123 4567". Quita el +57 si lo pegan. */
function phoneCO(value) {
  let d = value.replace(/\D/g, '')
  if (d.length > 10 && d.startsWith('57')) d = d.slice(2)
  d = d.slice(0, 10)
  return [d.slice(0, 3), d.slice(3, 6), d.slice(6)].filter(Boolean).join(' ')
}

/** Solo letras (con tildes y ñ), espacios, apóstrofo, punto y guion. */
function letters(value) {
  return value
    .replace(/[^\p{L}\s'.-]/gu, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/^\s+/, '')
}

export const MASKS = { phoneCO, letters }

/** Posición del cursor tras aplicar la máscara: conserva cuántos caracteres "útiles" había antes. */
export function caretAfterMask(raw, caret, masked, mask) {
  if (mask !== 'phoneCO') return null
  const digitsBefore = raw.slice(0, caret).replace(/\D/g, '').length
  let count = 0
  for (let i = 0; i < masked.length; i++) {
    if (count === digitsBefore) return i
    if (/\d/.test(masked[i])) count++
  }
  return masked.length
}
