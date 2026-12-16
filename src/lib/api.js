// Simulación de una API que devuelve el vencimiento de la tecnomecánica por placa.
// Para conectar la API real, reemplaza el cuerpo de `fetchTecnomecanica`.

// false: la verificación del mes nunca corta la encuesta (para poder recorrerla completa).
// true: la encuesta termina si el mes elegido no coincide con la placa.
export const STRICT_PLATE_CHECK = false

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

const SHEETS_URL =
  'https://script.google.com/macros/s/AKfycbwULI6GRDQK5oqqEi1EnRH91mIkuO50jZUeutbhiWkTfESTKZpNPtsF7zVBuLTpOSdG/exec'

/**
 * Envía una fila al Apps Script que la agrega a la hoja de Drive.
 * Usa text/plain y no-cors: Apps Script no responde cabeceras CORS, y así se evita el preflight.
 * Devuelve false si falla la red.
 */
export async function sendToSheet(row) {
  try {
    await fetch(SHEETS_URL, {
      method: 'POST',
      mode: 'no-cors',
      keepalive: true,
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ row }),
    })
    return true
  } catch {
    return false
  }
}
