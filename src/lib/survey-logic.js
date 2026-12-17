import { STEPS } from '../data/survey'
import { monthName } from './api'

export const OTHER = '__other__'
export const NA = 'N/A'
export const otherKey = (id) => `${id}__other`

/** Pasos con los campos de los grupos expandidos (cada campo es una "pregunta" con su propio id). */
export const flatSteps = (steps) =>
  steps.flatMap((s) => (s.type === 'group' ? s.fields.map((f) => ({ ...f, title: f.label, section: s.section })) : [s]))

export const getVisibleSteps = (answers) =>
  STEPS.filter((s) => !s.showIf || s.showIf(answers))

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** Devuelve un mensaje de error o null si el paso es válido. */
export function validateStep(step, answers) {
  const v = answers[step.id]
  const empty = 'Esta pregunta es obligatoria'

  switch (step.type) {
    case 'group':
      return step.fields.map((f) => validateStep(f, answers)).find(Boolean) ?? null
    case 'info':
      return null
    case 'single':
      if (!v) return empty
      if (v === OTHER && !answers[otherKey(step.id)]?.trim()) return 'Escribe tu respuesta'
      return null
    case 'multi':
      if (!v?.length) return empty
      if (v.includes(OTHER) && !answers[otherKey(step.id)]?.trim()) return 'Escribe tu respuesta'
      return null
    case 'text':
      if (step.required && !v?.trim()) return empty
      if (step.pattern && v?.trim() && !step.pattern.test(v.trim())) return step.patternMsg
      return null
    case 'email':
      if (!v?.trim()) return empty
      if (!EMAIL_RE.test(v.trim())) return 'Escribe una dirección de correo válida'
      return null
    case 'scale':
      return typeof v === 'number' ? null : empty
    case 'matrix': {
      const done = step.rows.every((_, i) => v?.[i] !== undefined)
      return done ? null : 'Califica todas las opciones para continuar'
    }
    case 'rank':
      return v?.length === step.max ? null : `Elige ${step.max} atributos (${v?.length ?? 0}/${step.max})`
    default:
      return null
  }
}

/** Errores por campo de un paso con grupo: { [idCampo]: mensaje }. */
export function fieldErrors(step, answers) {
  const out = {}
  for (const f of step.fields ?? []) {
    const e = validateStep(f, answers)
    if (e) out[f.id] = e
  }
  return out
}

/** ¿El paso ya tiene respuesta válida? (para la barra lateral) */
export const isStepDone = (step, answers) => validateStep(step, answers) === null

/** Respuestas legibles para guardar/enviar. */
export function serialize(answers) {
  const visible = flatSteps(getVisibleSteps(answers))
  const out = {}
  for (const s of visible) {
    if (s.type === 'info') continue
    let v = answers[s.id]
    if (v === undefined) continue
    if (s.type === 'matrix') v = Object.fromEntries(s.rows.map((r, i) => [r, v[i]]))
    else if (s.type === 'rank') v = v.map((o, i) => ({ posicion: i + 1, atributo: o }))
    const extra = answers[otherKey(s.id)]
    out[s.id] = extra ? { respuesta: v, otro: extra } : v
  }
  if (answers.__techno) {
    const t = answers.__techno
    out.tecnomecanica = {
      placa: t.placa,
      vencimiento: t.vencimiento,
      mesElegido: answers.placa_verif ?? null,
      verificada: answers.placa_verif === monthName(t.vencimiento),
    }
  }
  return out
}

const short = (t, n = 90) => (t.length > n ? t.slice(0, n - 1) + '…' : t)
const text = (v, extra) =>
  Array.isArray(v)
    ? v.map((x) => (x === OTHER ? `Otro: ${extra ?? ''}` : x)).join('; ')
    : v === OTHER
      ? `Otro: ${extra ?? ''}`
      : (v ?? '')

/**
 * Una fila plana para Google Sheets. Incluye todas las preguntas (también las
 * condicionales) para que las columnas sean siempre las mismas.
 */
export function toSheetRow(answers, estado) {
  const row = { Fecha: new Date().toISOString(), Estado: estado }
  for (const s of flatSteps(STEPS)) {
    if (s.type === 'info') continue
    const label = `${s.id} · ${short(s.title)}`
    const v = answers[s.id]
    const extra = answers[otherKey(s.id)]
    if (s.type === 'matrix') {
      s.rows.forEach((r, i) => {
        row[`${s.id}.${i + 1} · ${short(r, 60)} (${short(s.title, 40)})`] = v?.[i] ?? ''
      })
    } else if (s.type === 'rank') {
      s.rankLabels.forEach((l, i) => {
        row[`${s.id}.${i + 1} · Atributo en posición ${i + 1} (${l.toLowerCase()})`] = v?.[i] ?? ''
      })
    } else {
      row[label] = text(v, extra)
    }
  }
  const t = answers.__techno
  row['Tecnomecánica · vencimiento (simulado)'] = t?.vencimiento ?? ''
  row['Tecnomecánica · verificada'] = t ? (answers.placa_verif === monthName(t.vencimiento) ? 'Si' : 'No') : ''
  return row
}
