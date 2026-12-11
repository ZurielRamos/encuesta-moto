import { motion, AnimatePresence } from 'motion/react'
import { SECTIONS, SURVEY_TITLE } from '../data/survey'

export function Logo() {
  return (
    <div className="inline-flex items-center gap-3">
      <svg viewBox="0 0 40 40" className="size-9 sm:size-11" fill="none">
        <circle cx="20" cy="20" r="15" stroke="#fd6262" strokeWidth="2.5" />
        <circle cx="20" cy="20" r="6" fill="#fd6262" />
        <path d="M20 2v6M20 32v6M2 20h6M32 20h6" stroke="#fd6262" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <span className="font-logo text-xl font-medium leading-none sm:text-2xl">{SURVEY_TITLE}</span>
    </div>
  )
}

/** Fondo: glow coral que flota + retícula fina. */
export function Backdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="animate-drift absolute -left-40 -top-40 size-[34rem] rounded-full bg-coral/[0.13] blur-[120px]" />
      <div className="animate-drift absolute -bottom-52 -right-40 size-[38rem] rounded-full bg-[#4b5cff]/[0.09] blur-[130px] [animation-delay:-7s]" />
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #3f434922 1px, transparent 1px), linear-gradient(to bottom, #3f434922 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          maskImage: 'radial-gradient(ellipse at center, #000 20%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(ellipse at center, #000 20%, transparent 75%)',
        }}
      />
    </div>
  )
}

export function ProgressBar({ value }) {
  return (
    <div className="fixed inset-x-0 top-0 z-30 h-[3px] bg-line/40">
      <motion.div
        className="h-full bg-coral shadow-[0_0_14px_#fd6262]"
        initial={false}
        animate={{ width: `${value * 100}%` }}
        transition={{ type: 'spring', stiffness: 120, damping: 24 }}
      />
    </div>
  )
}

/** Stepper vertical de secciones (escritorio). */
export function SectionRail({ steps, index }) {
  const current = steps[index]?.section
  const order = SECTIONS.filter((s) => steps.some((st) => st.section === s.id))
  const curPos = order.findIndex((s) => s.id === current)

  return (
    <ol className="relative space-y-1">
      {order.map((s, i) => {
        const done = i < curPos
        const active = i === curPos
        const secSteps = steps.filter((st) => st.section === s.id)
        const first = steps.indexOf(secSteps[0])
        const frac = active ? (index - first) / secSteps.length : done ? 1 : 0
        return (
          <li key={s.id} className="relative flex gap-4 pb-5 last:pb-0">
            {i < order.length - 1 && (
              <span className="absolute left-[13px] top-8 h-[calc(100%-1.75rem)] w-px bg-line">
                <motion.span
                  className="absolute inset-x-0 top-0 bg-coral"
                  initial={false}
                  animate={{ height: done ? '100%' : '0%' }}
                  transition={{ duration: 0.5 }}
                />
              </span>
            )}
            <motion.span
              initial={false}
              animate={{
                backgroundColor: done || active ? '#fd6262' : 'rgba(20,20,22,1)',
                borderColor: done || active ? '#fd6262' : '#3f4349',
                scale: active ? 1.12 : 1,
              }}
              className="relative z-10 grid size-7 shrink-0 place-items-center rounded-full border font-body text-[0.7rem] font-semibold text-black"
            >
              {done ? (
                <motion.svg initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} viewBox="0 0 16 16" className="size-3.5">
                  <motion.path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                </motion.svg>
              ) : (
                <span className={active ? '' : 'text-muted'}>{i + 1}</span>
              )}
              {active && <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-coral/40" />}
            </motion.span>
            <div className="min-w-0 pt-0.5">
              <p className={`font-body text-sm transition-colors ${active ? 'font-semibold text-white' : done ? 'text-white/70' : 'text-muted'}`}>
                {s.label}
              </p>
              <div className="mt-1.5 h-0.5 w-24 overflow-hidden rounded bg-line">
                <motion.div className="h-full bg-coral" initial={false} animate={{ width: `${frac * 100}%` }} transition={{ duration: 0.4 }} />
              </div>
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export function Button({ children, variant = 'primary', className = '', ...p }) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-md font-body font-semibold transition disabled:opacity-40 cursor-pointer'
  const styles =
    variant === 'primary'
      ? 'bg-coral px-8 py-3 text-white hover:brightness-110 active:brightness-95'
      : 'border border-line px-5 py-3 text-white/80 hover:border-white/60 hover:text-white'
  return (
    <motion.button whileTap={{ scale: 0.97 }} className={`${base} ${styles} ${className}`} {...p}>
      {children}
    </motion.button>
  )
}

export function Screen({ children, id }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={id}
        initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        exit={{ opacity: 0, y: -16, filter: 'blur(6px)' }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}
