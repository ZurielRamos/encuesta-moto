// Simulación de una API que devuelve el vencimiento de la tecnomecánica por placa.
// Para conectar la API real, reemplaza el cuerpo de `fetchTecnomecanica`.

// Si es false (por defecto) la verificación del mes nunca corta la encuesta,
// para poder recorrerla completa. Actívala con VITE_STRICT_PLATE_CHECK=true.
export const STRICT_PLATE_CHECK = import.meta.env?.VITE_STRICT_PLATE_CHECK === 'true'

export const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
]

export const monthName = (iso) => MESES[new Date(iso).getUTCMonth()]

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function hash(str) {
  let h = 0
  for (const c of str) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return h
}

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Devuelve { placa, vencimiento (ISO) }. Misma placa => misma fecha. */
export async function fetchTecnomecanica(placa) {
  await sleep(1100 + Math.random() * 700)
  const d = new Date()
  d.setUTCDate(d.getUTCDate() + 1 + (hash(placa) % 365))
  return { placa, vencimiento: d.toISOString().slice(0, 10) }
}

/** 4 meses: el correcto y 3 distintos al azar, en orden aleatorio. */
export function buildMonthOptions(vencimiento) {
  const correct = monthName(vencimiento)
  const others = shuffle(MESES.filter((m) => m !== correct)).slice(0, 3)
  return shuffle([correct, ...others])
}
