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

const SHEETS_URL = import.meta.env?.VITE_SHEETS_URL
const SHEETS_TOKEN = import.meta.env?.VITE_SHEETS_TOKEN

/**
 * Envía una fila al Apps Script que la agrega a la hoja de Drive.
 * Usa text/plain y no-cors: Apps Script no responde cabeceras CORS, y así se evita el preflight.
 * Devuelve false si no hay URL configurada o si falla la red.
 */
export async function sendToSheet(row) {
  if (!SHEETS_URL) return false
  try {
    await fetch(SHEETS_URL, {
      method: 'POST',
      mode: 'no-cors',
      keepalive: true,
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ token: SHEETS_TOKEN, row }),
    })
    return true
  } catch {
    return false
  }
}
