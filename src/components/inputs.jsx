import { useEffect, useLayoutEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { NA, OTHER, otherKey } from '../lib/survey-logic'
import { MASKS, caretAfterMask } from '../lib/masks'

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const spring = { type: 'spring', stiffness: 500, damping: 32 }

const container = { hidden: {}, show: { transition: { staggerChildren: 0.045, delayChildren: 0.12 } } }
const item = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 260, damping: 24 } },
}

const typingTarget = (e) => ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target?.tagName)

/* ───────────── campo de texto base (estilo de los campos del sitio) */
const fieldClass =
  'w-full rounded-[10px] bg-field px-4 font-body text-[0.95rem] text-[#222] placeholder:text-[#222]/40 ' +
  'outline-none ring-2 ring-transparent transition focus:ring-coral/70'

export function TextField({ step, value = '', onChange }) {
  const ref = useRef(null)
  const caret = useRef(null)

  // Recoloca el cursor después de aplicar la máscara (si no, salta al final).
  useLayoutEffect(() => {
    if (caret.current === null || !ref.current) return
    ref.current.setSelectionRange(caret.current, caret.current)
    caret.current = null
  }, [value])

  const handleChange = (e) => {
    let v = e.target.value
    if (step.uppercase) v = v.toUpperCase().replace(/\s/g, '')
    if (step.mask) {
      const raw = v
      v = MASKS[step.mask](raw)
      caret.current = caretAfterMask(raw, e.target.selectionStart ?? raw.length, v, step.mask)
    }
    onChange(v)
  }
  useEffect(() => {
    const t = setTimeout(() => ref.current?.focus({ preventScroll: true }), 350)
    return () => clearTimeout(t)
  }, [step.id])

  const common = {
    ref,
    value,
    onChange: handleChange,
    maxLength: step.maxLength,
    placeholder: step.placeholder ?? 'Escribe tu respuesta…',
    className: fieldClass,
  }
  return (
    <motion.div variants={item}>
      {step.long ? (
        <textarea {...common} rows={4} className={`${fieldClass} min-h-32 resize-none py-3.5`} />
      ) : (
        <div className="relative">
          {step.prefix && (
            <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center gap-3 font-body text-[0.95rem] font-semibold text-[#222]/70 sm:text-lg">
              {step.prefix}
              <span className="h-6 w-px bg-[#222]/20" />
            </span>
          )}
          <input
            {...common}
            type={step.type === 'email' ? 'email' : step.mask === 'phoneCO' ? 'tel' : 'text'}
            inputMode={step.inputMode ?? (step.type === 'email' ? 'email' : undefined)}
            autoComplete={step.autoComplete ?? 'off'}
            className={`${fieldClass} h-[3.45rem] sm:h-16 sm:text-lg ${step.prefix ? 'pl-[4.6rem] tracking-wider sm:pl-20' : ''} ${step.uppercase ? 'font-semibold uppercase tracking-[0.3em]' : ''}`}
          />
        </div>
      )}
    </motion.div>
  )
}

/* ───────────── campo "Otro (especifique)" */
function OtherField({ show, value, onChange }) {
  const ref = useRef(null)
  useEffect(() => {
    if (show) ref.current?.focus({ preventScroll: true })
  }, [show])
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="overflow-hidden"
        >
          <input
            ref={ref}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Especifica aquí…"
            className={`${fieldClass} mt-3 h-14`}
          />
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ───────────── opción (radio / checkbox) */
function Option({ label, letter, selected, onClick, multi, compact }) {
  return (
    <motion.button
      type="button"
      variants={item}
      whileTap={{ scale: 0.985 }}
      onClick={onClick}
      aria-pressed={selected}
      className={`group relative flex w-full items-center gap-3.5 overflow-hidden rounded-[10px] border text-left transition-colors duration-200 ${
        compact ? 'justify-center px-4 py-4 text-xl' : 'px-4 py-3.5 sm:py-4'
      } ${
        selected
          ? 'border-coral bg-coral/10 text-white'
          : 'border-line bg-white/[0.02] text-white/85 hover:border-coral/60 hover:bg-white/[0.04]'
      }`}
    >
      {selected && (
        <motion.span
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          style={{ originX: 0 }}
          className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-coral"
        />
      )}
      {!compact && (
        <span
          className={`grid size-7 shrink-0 place-items-center border font-body text-xs font-semibold transition-colors ${
            multi ? 'rounded-md' : 'rounded-full'
          } ${selected ? 'border-coral bg-coral text-black' : 'border-line text-muted group-hover:border-coral/60'}`}
        >
          <AnimatePresence mode="wait" initial={false}>
            {selected ? (
              <motion.svg
                key="c"
                viewBox="0 0 16 16"
                className="size-3.5"
                initial={{ scale: 0, rotate: -40 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0 }}
                transition={spring}
              >
                <path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </motion.svg>
            ) : (
              <motion.span key="l" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                {letter}
              </motion.span>
            )}
          </AnimatePresence>
        </span>
      )}
      <span className="font-body text-[0.95rem] leading-snug sm:text-base">{label}</span>
    </motion.button>
  )
}

const gridCols = { 1: 'grid-cols-1', 2: 'grid-cols-1 sm:grid-cols-2', 3: 'grid-cols-3' }

/* ───────────── selección única */
export function SingleChoice({ step, answers, onChange, onSet }) {
  const value = answers[step.id]
  const opts = [...step.options, ...(step.other ? [{ other: true, label: step.other }] : [])]

  useEffect(() => {
    const h = (e) => {
      if (typingTarget(e) || e.metaKey || e.ctrlKey || e.altKey) return
      const i = LETTERS.indexOf(e.key.toUpperCase())
      if (i < 0 || i >= opts.length) return
      const o = opts[i]
      onChange(o.other ? OTHER : o)
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })

  return (
    <motion.div variants={container} initial="hidden" animate="show">
      <div className={`grid gap-2.5 ${gridCols[step.columns ?? 1]}`}>
        {opts.map((o, i) => {
          const val = o.other ? OTHER : o
          return (
            <Option
              key={val}
              letter={LETTERS[i]}
              label={o.other ? o.label : o}
              selected={value === val}
              compact={step.compact}
              onClick={() => onChange(val)}
            />
          )
        })}
      </div>
      <OtherField show={value === OTHER} value={answers[otherKey(step.id)] ?? ''} onChange={(t) => onSet(otherKey(step.id), t)} />
    </motion.div>
  )
}

/* ───────────── selección múltiple */
export function MultiChoice({ step, answers, onChange, onSet }) {
  const value = answers[step.id] ?? []
  const opts = [...step.options, ...(step.other ? [{ other: true, label: step.other }] : [])]
  const exclusive = step.exclusive ?? []

  const toggle = (val) => {
    if (value.includes(val)) return onChange(value.filter((v) => v !== val))
    if (exclusive.includes(val)) return onChange([val])
    onChange([...value.filter((v) => !exclusive.includes(v)), val])
  }

  useEffect(() => {
    const h = (e) => {
      if (typingTarget(e) || e.metaKey || e.ctrlKey || e.altKey) return
      const i = LETTERS.indexOf(e.key.toUpperCase())
      if (i < 0 || i >= opts.length) return
      toggle(opts[i].other ? OTHER : opts[i])
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })

  return (
    <motion.div variants={container} initial="hidden" animate="show">
      <div className={`grid gap-2.5 ${gridCols[step.columns ?? 1]}`}>
        {opts.map((o, i) => {
          const val = o.other ? OTHER : o
          return (
            <Option key={val} multi letter={LETTERS[i]} label={o.other ? o.label : o} selected={value.includes(val)} onClick={() => toggle(val)} />
          )
        })}
      </div>
      <OtherField show={value.includes(OTHER)} value={answers[otherKey(step.id)] ?? ''} onChange={(t) => onSet(otherKey(step.id), t)} />
    </motion.div>
  )
}

/* ───────────── botón numérico de escala */
function ScaleDot({ n, label, selected, onClick }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.9 }}
      aria-label={`${label ?? n}`}
      aria-pressed={selected}
      className={`relative grid h-11 place-items-center rounded-[10px] border font-body text-sm font-semibold transition-colors sm:h-12 ${
        selected ? 'border-coral bg-coral text-black' : 'border-line bg-white/[0.02] text-white/80 hover:border-coral/60'
      }`}
    >
      {selected && (
        <motion.span
          initial={{ scale: 0.6, opacity: 0.7 }}
          animate={{ scale: 1.5, opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="pointer-events-none absolute inset-0 rounded-[10px] bg-coral"
        />
      )}
      <span className="relative">{label ?? n}</span>
    </motion.button>
  )
}

const ten = Array.from({ length: 10 }, (_, i) => i + 1)

/* ───────────── escala 1–10 */
export function Scale({ step, value, onChange }) {
  useEffect(() => {
    const h = (e) => {
      if (typingTarget(e) || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === '0') onChange(10)
      else if (/^[1-9]$/.test(e.key)) onChange(Number(e.key))
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-4">
      <motion.div variants={item} className="grid grid-cols-5 gap-2 sm:grid-cols-10">
        {ten.map((n) => (
          <ScaleDot key={n} n={n} selected={value === n} onClick={() => onChange(n)} />
        ))}
      </motion.div>
      <motion.div variants={item} className="flex justify-between font-body text-xs text-muted sm:text-sm">
        <span>1 · {step.low}</span>
        <span>{step.high} · 10</span>
      </motion.div>
    </motion.div>
  )
}

/* ───────────── matriz de calificación */
export function Matrix({ step, value = {}, onChange }) {
  const answered = step.rows.filter((_, i) => value[i] !== undefined).length
  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-3">
      <motion.div variants={item} className="flex items-center justify-between font-body text-xs text-muted sm:text-sm">
        <span>
          1 · {step.low} &nbsp;—&nbsp; {step.high} · 10
        </span>
        <span className="tabular-nums text-white/70">
          {answered}/{step.rows.length}
        </span>
      </motion.div>
      {step.rows.map((row, i) => (
        <motion.div
          key={row}
          variants={item}
          className={`rounded-[10px] border p-3.5 transition-colors sm:p-4 ${
            value[i] !== undefined ? 'border-coral/40 bg-coral/[0.04]' : 'border-line bg-white/[0.02]'
          }`}
        >
          <p className="mb-3 font-body text-[0.92rem] leading-snug text-white/90 sm:text-[0.95rem]">
            <span className="mr-2 text-muted">{step.allowNA ? LETTERS[i].toLowerCase() + '.' : i + 1 + '.'}</span>
            {row}
          </p>
          <div className={`grid gap-1.5 ${step.allowNA ? 'grid-cols-6 sm:grid-cols-11' : 'grid-cols-5 sm:grid-cols-10'}`}>
            {step.allowNA && (
              <ScaleDot n={NA} label="N/A" selected={value[i] === NA} onClick={() => onChange({ ...value, [i]: NA })} />
            )}
            {ten.map((n) => (
              <ScaleDot key={n} n={n} selected={value[i] === n} onClick={() => onChange({ ...value, [i]: n })} />
            ))}
          </div>
        </motion.div>
      ))}
    </motion.div>
  )
}

/* ───────────── ranking: toca en orden de importancia */
export function Rank({ step, value = [], onChange }) {
  const toggle = (o) => {
    if (value.includes(o)) return onChange(value.filter((v) => v !== o))
    if (value.length < step.max) onChange([...value, o])
  }
  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-4">
      <motion.div variants={item} className="grid grid-cols-5 gap-2">
        {step.rankLabels.map((l, i) => (
          <div key={l} className="space-y-1.5">
            <div className="h-1.5 overflow-hidden rounded-full bg-line">
              <motion.div
                className="h-full bg-coral"
                initial={false}
                animate={{ width: value[i] ? '100%' : '0%' }}
                transition={{ duration: 0.35 }}
              />
            </div>
            <p className={`hidden text-center font-body text-[0.7rem] sm:block ${value[i] ? 'text-coral' : 'text-muted'}`}>
              {step.id === 'q8' ? `8.${i + 1}` : i + 1} {l}
            </p>
          </div>
        ))}
      </motion.div>
      <div className="grid gap-2.5">
        {step.options.map((o) => {
          const pos = value.indexOf(o)
          const sel = pos >= 0
          const locked = !sel && value.length >= step.max
          return (
            <motion.button
              key={o}
              type="button"
              variants={item}
              whileTap={locked ? undefined : { scale: 0.985 }}
              onClick={() => toggle(o)}
              disabled={locked}
              className={`flex items-center gap-3.5 rounded-[10px] border px-4 py-3.5 text-left transition-all duration-200 ${
                sel
                  ? 'border-coral bg-coral/10'
                  : locked
                    ? 'border-line/60 opacity-35'
                    : 'border-line bg-white/[0.02] hover:border-coral/60'
              }`}
            >
              <span
                className={`grid size-7 shrink-0 place-items-center rounded-full border font-body text-xs font-semibold ${
                  sel ? 'border-coral bg-coral text-black' : 'border-line text-muted'
                }`}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  {sel && (
                    <motion.span key={pos} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={spring}>
                      {pos + 1}
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>
              <span className="font-body text-[0.95rem] leading-snug">{o}</span>
            </motion.button>
          )
        })}
      </div>
    </motion.div>
  )
}

/* ───────────── texto informativo (consentimiento) */
export function Info({ step }) {
  return (
    <motion.div
      variants={item}
      initial="hidden"
      animate="show"
      className="max-h-[48vh] space-y-3 overflow-y-auto rounded-[10px] border border-line bg-white/[0.02] p-5 pr-4 font-body text-sm leading-relaxed text-white/75"
    >
      {step.paragraphs.map((p, i) => (
        <p key={i} className={i === 0 ? 'text-white' : ''}>
          {p}
        </p>
      ))}
    </motion.div>
  )
}

/* ───────────── carga de archivo */
export function FileField({ step, value, onChange }) {
  const ref = useRef(null)
  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-5">
      <motion.div variants={item} className="grid grid-cols-2 gap-x-4 gap-y-1.5 font-body text-xs text-white/60 sm:grid-cols-3">
        {step.models.map((m) => (
          <span key={m} className="before:mr-1.5 before:text-coral before:content-['•']">
            {m}
          </span>
        ))}
      </motion.div>
      <motion.button
        variants={item}
        type="button"
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        onClick={() => ref.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          if (e.dataTransfer.files[0]) onChange(e.dataTransfer.files[0])
        }}
        className={`flex w-full flex-col items-center gap-2 rounded-[10px] border border-dashed px-6 py-10 transition-colors ${
          value ? 'border-coral bg-coral/[0.06]' : 'border-line hover:border-coral/60'
        }`}
      >
        <svg viewBox="0 0 24 24" className="size-8 text-coral" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 16V4m0 0l-4 4m4-4l4 4M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
        </svg>
        <span className="font-body text-sm text-white/85">{value ? value.name : 'Escoger archivo o arrastrarlo aquí'}</span>
        <span className="font-body text-xs text-muted">{value ? 'Toca para cambiarlo' : 'Opcional'}</span>
      </motion.button>
      <input ref={ref} type="file" accept="image/*,video/*" className="sr-only" onChange={(e) => onChange(e.target.files[0] ?? null)} />
    </motion.div>
  )
}
