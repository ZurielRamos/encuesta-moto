import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { PRIVACY_PATH, SECTIONS, SURVEY_TITLE } from './data/survey'
import DataPolicy from './components/DataPolicy'
import { buildMonthOptions, fetchTecnomecanica, sendToSheet } from './lib/api'
import { fieldErrors, getVisibleSteps, serialize, toSheetRow, validateStep } from './lib/survey-logic'
import { Backdrop, Button, Logo, ProgressBar, Screen, SectionRail } from './components/Chrome'
import { GroupForm, Info, Matrix, MultiChoice, Rank, Scale, SingleChoice, TextField } from './components/inputs'

const AUTO_ADVANCE_MS = 420

const stepVariants = {
  enter: (dir) => ({ opacity: 0, x: dir * 70, filter: 'blur(8px)' }),
  center: { opacity: 1, x: 0, filter: 'blur(0px)' },
  exit: (dir) => ({ opacity: 0, x: dir * -70, filter: 'blur(8px)' }),
}

/** Ruta mínima por hash (funciona en cualquier hosting, sin configuración). */
const useHash = () => {
  const [hash, setHash] = useState(window.location.hash)
  useEffect(() => {
    const h = () => setHash(window.location.hash)
    window.addEventListener('hashchange', h)
    return () => window.removeEventListener('hashchange', h)
  }, [])
  return hash
}

export default function App() {
  return useHash() === PRIVACY_PATH ? <DataPolicy /> : <Survey />
}

function Survey() {
  const [phase, setPhase] = useState('welcome') // welcome | survey | done | ended
  const [answers, setAnswers] = useState({})
  const [stepId, setStepId] = useState(null)
  const [dir, setDir] = useState(1)
  const [error, setError] = useState(null)
  const [shake, setShake] = useState(0)
  const [loading, setLoading] = useState(false)
  const [endInfo, setEndInfo] = useState(null)
  const timer = useRef(null)

  const steps = useMemo(() => getVisibleSteps(answers), [answers])
  const index = Math.max(0, steps.findIndex((s) => s.id === stepId))
  const step = steps[index]
  const progress = phase === 'done' ? 1 : phase === 'survey' ? index / steps.length : 0

  const clearTimer = () => clearTimeout(timer.current)

  const record = useCallback((final, estado) => {
    const payload = { enviadoEn: new Date().toISOString(), estado, respuestas: serialize(final) }
    // Sin backend: se guarda localmente y se muestra en consola.
    const prev = JSON.parse(localStorage.getItem('sillines-2026') ?? '[]')
    localStorage.setItem('sillines-2026', JSON.stringify([...prev, payload]))
    console.info('Respuesta registrada', payload)
    sendToSheet(toSheetRow(final, estado))
  }, [])

  const finish = useCallback(
    (final) => {
      record(final, 'completa')
      setPhase('done')
    },
    [record],
  )

  const goNext = useCallback(
    async (current = answers) => {
      if (loading) return
      clearTimer()
      const list = getVisibleSteps(current)
      const i = list.findIndex((s) => s.id === stepId)
      const s = list[i]
      const err = validateStep(s, current)
      if (err) {
        setError(s.type === 'group' ? 'Revisa los campos marcados' : err)
        setShake((n) => n + 1)
        return
      }
      setError(null)

      // Consulta simulada a la API al ingresar la placa (se repite solo si cambia la placa).
      if (s.lookup) {
        const plate = current[s.id].trim()
        if (current.__techno?.placa !== plate) {
          setLoading(true)
          try {
            const data = await fetchTecnomecanica(plate)
            const techno = { ...data, options: buildMonthOptions() }
            const { placa_verif, ...rest } = current
            current = { ...rest, __techno: techno }
            setAnswers(current)
          } catch {
            setLoading(false)
            setError('No pudimos consultar la placa. Inténtalo de nuevo.')
            return
          }
          setLoading(false)
        }
      }

      if (s.endWhen?.(current)) {
        record(current, 'terminada')
        setEndInfo({ title: s.endTitle, text: s.endText })
        return setPhase('ended')
      }
      if (i === list.length - 1) return finish(current)
      setDir(1)
      setStepId(list[i + 1].id)
    },
    [answers, stepId, finish, record, loading],
  )

  const goBack = useCallback(() => {
    clearTimer()
    setError(null)
    if (index === 0) return setPhase('welcome')
    setDir(-1)
    setStepId(steps[index - 1].id)
  }, [index, steps])

  const setValue = (id, value, { auto = false, keepError = false } = {}) => {
    clearTimer()
    if (!keepError) setError(null)
    const next = { ...answers, [id]: value }
    setAnswers(next)
    if (auto) timer.current = setTimeout(() => goNext(next), AUTO_ADVANCE_MS)
  }
  const setExtra = (key, value) => setAnswers((a) => ({ ...a, [key]: value }))

  const start = () => {
    setStepId(steps[0].id)
    setDir(1)
    setPhase('survey')
  }

  const restart = () => {
    setAnswers({})
    setEndInfo(null)
    setStepId(null)
    setError(null)
    setPhase('welcome')
  }

  // Enter avanza, salvo en textareas o sobre botones.
  useEffect(() => {
    if (phase !== 'survey') return
    const h = (e) => {
      if (e.key !== 'Enter' || e.shiftKey) return
      if (['TEXTAREA', 'BUTTON'].includes(e.target.tagName)) return
      e.preventDefault()
      goNext()
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [phase, goNext])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [stepId, phase])

  useEffect(() => clearTimer, [])

  return (
    <div className="relative min-h-svh">
      <Backdrop />
      <ProgressBar value={progress} />

      <div className="sticky top-0 z-20 bg-bg/70 backdrop-blur-md">
      <header className="mx-auto flex w-[min(100%-2rem,1285px)] items-center justify-between py-4 sm:py-5">
        <Logo />
        <div className="flex items-center gap-4 sm:gap-6">
          <a
            href={PRIVACY_PATH}
            target="_blank"
            rel="noreferrer"
            className="font-body text-xs text-muted underline decoration-line underline-offset-4 transition-colors hover:text-coral hover:decoration-coral"
          >
            Tratamiento de datos
          </a>
          {phase === 'survey' && (
            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-body text-sm tabular-nums text-muted">
              <span className="text-white">{index + 1}</span> / {steps.length}
            </motion.span>
          )}
        </div>
      </header>
      </div>

      <main className="mx-auto w-[min(100%-2rem,1285px)] pb-32 pt-6 sm:pt-10">
        {phase === 'welcome' && (
          <Screen id="welcome">
            <Welcome onStart={start} />
          </Screen>
        )}

        {phase === 'survey' && step && (
          <div className="grid gap-12 lg:grid-cols-[17rem_1fr] xl:gap-20">
            <aside className="sticky top-32 hidden self-start lg:block">
              <SectionRail steps={steps} index={index} />
            </aside>

            <div className="mx-auto w-full max-w-3xl">
              <AnimatePresence mode="wait" custom={dir} initial={false}>
                <motion.section
                  key={step.id}
                  custom={dir}
                  variants={stepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                >
                  <StepBody
                    step={step}
                    answers={answers}
                    setValue={setValue}
                    setExtra={setExtra}
                    error={error}
                    loading={loading}
                    shake={shake}
                    index={index}
                  />
                </motion.section>
              </AnimatePresence>
            </div>
          </div>
        )}

        {phase === 'done' && (
          <Screen id="done">
            <Closing
              title="¡Muchas Gracias!"
              text="Se ha enviado tu respuesta. Tu opinión es importante para nosotros."
              note="Nos estaremos comunicando contigo para validar la encuesta y concretar el pago de tu bono de gasolina."
              ok
            />
          </Screen>
        )}

        {phase === 'ended' && (
          <Screen id="ended">
            <Closing
              title={endInfo?.title ?? 'Gracias por tu tiempo'}
              text={endInfo?.text ?? ''}
              button="Volver al inicio"
              onClick={restart}
            />
          </Screen>
        )}
      </main>

      {phase === 'survey' && (
        <footer className="fixed inset-x-0 bottom-0 z-20 border-t border-line/60 bg-bg/80 backdrop-blur-xl">
          <div className="mx-auto flex w-[min(100%-2rem,1285px)] items-center justify-between py-4 lg:pl-[calc(17rem+5rem)]">
            <div className="mx-auto flex w-full max-w-3xl items-center justify-between">
              <Button variant="ghost" onClick={goBack}>
                ← Atrás
              </Button>
              <div className="flex items-center gap-4">
                <span className="hidden font-body text-xs text-muted sm:block">
                  Presiona <kbd className="rounded border border-line px-1.5 py-0.5 text-white/70">Enter ↵</kbd>
                </span>
                <Button onClick={() => goNext()} disabled={loading}>
                  {loading ? 'Consultando…' : `${index === steps.length - 1 ? 'Enviar' : step?.type === 'info' ? 'Continuar' : 'Siguiente'} →`}
                </Button>
              </div>
            </div>
          </div>
        </footer>
      )}
    </div>
  )
}

function Welcome({ onStart }) {
  const items = [
    ['≈ 10 min', 'de duración'],
    [String(SECTIONS.length), 'secciones'],
    ['100%', 'confidencial'],
  ]
  return (
    <div className="grid min-h-[60svh] items-center py-8">
      <div className="max-w-3xl">
        <motion.p
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-5 font-body text-sm font-semibold uppercase tracking-[0.25em] text-coral"
        >
          {SURVEY_TITLE}
        </motion.p>
        <h1 className="text-[clamp(2.4rem,6vw,4.5rem)] font-light leading-[1.1]">
          {'¡Su opinión es importante para nosotros!'.split(' ').map((w, i) => (
            <motion.span
              key={i}
              className="mr-[0.25em] inline-block"
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.07, type: 'spring', stiffness: 120, damping: 18 }}
            >
              {w}
            </motion.span>
          ))}
        </h1>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="mt-6 max-w-xl text-lg font-light text-white/75 sm:text-xl"
        >
          Estamos realizando un estudio sobre el uso de motocicletas y algunos de sus componentes.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.95 }}
          className="relative mt-8 inline-flex items-center gap-3.5 overflow-hidden rounded-full border border-coral/30 bg-coral/[0.06] py-2 pl-2 pr-6"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-coral/15 text-coral">
            <svg viewBox="0 0 24 24" className="size-[1.15rem]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 20V5a2 2 0 012-2h6a2 2 0 012 2v15M3 20h12M14 9h2a2 2 0 012 2v5a1.5 1.5 0 003 0V8l-3-3M7 7h4" />
            </svg>
          </span>
          <p className="font-body text-sm text-white/75">
            Cuando verifiquemos tu encuesta recibirás un <span className="font-semibold text-white">bono de gasolina de $10.000</span>
          </p>
          <span className="animate-sheen pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1 }} className="mt-10 flex flex-wrap items-center gap-6">
          <Button onClick={onStart} className="!px-10 !py-4 uppercase tracking-wide">
            Participar en encuesta
          </Button>
          <div className="flex gap-6 font-body">
            {items.map(([a, b]) => (
              <div key={b} className="border-l border-line pl-4">
                <p className="text-lg font-semibold">{a}</p>
                <p className="text-xs text-muted">{b}</p>
              </div>
            ))}
          </div>
        </motion.div>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }} className="mt-8 font-body text-xs text-muted">
          Conoce cómo{' '}
          <a href={PRIVACY_PATH} target="_blank" rel="noreferrer" className="underline decoration-line underline-offset-4 transition-colors hover:text-coral hover:decoration-coral">
            tratamos tus datos personales
          </a>
          .
        </motion.p>
      </div>
    </div>
  )
}

function Closing({ title, text, note, button, onClick, ok }) {
  return (
    <div className="grid min-h-[60svh] place-items-center text-center">
      <div className="max-w-xl">
        <svg viewBox="0 0 80 80" className="mx-auto mb-8 size-24" fill="none">
          <motion.circle cx="40" cy="40" r="36" stroke="#fd6262" strokeWidth="2.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8 }} />
          {ok ? (
            <motion.path d="M24 41l11 11 21-23" stroke="#fd6262" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.7, duration: 0.5 }} />
          ) : (
            <motion.path d="M28 28l24 24M52 28L28 52" stroke="#fd6262" strokeWidth="4" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.7, duration: 0.5 }} />
          )}
        </svg>
        <h1 className="text-4xl font-light sm:text-5xl">{title}</h1>
        <p className="mt-4 font-body text-white/70">{text}</p>
        {note && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.3, duration: 0.5 }}
            className="mx-auto mt-8 flex max-w-md items-start gap-3 rounded-[10px] border border-coral/30 bg-coral/[0.06] px-5 py-4 text-left"
          >
            <svg viewBox="0 0 24 24" className="mt-0.5 size-5 shrink-0 text-coral" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 5h16a1 1 0 011 1v12a1 1 0 01-1 1H4a1 1 0 01-1-1V6a1 1 0 011-1zm0 1l8 7 8-7" />
            </svg>
            <p className="font-body text-sm leading-relaxed text-white/80">{note}</p>
          </motion.div>
        )}
        {button && (
          <Button onClick={onClick} className="mt-10 uppercase tracking-wide">
            {button}
          </Button>
        )}
      </div>
    </div>
  )
}

function StepBody({ step: rawStep, answers, setValue, setExtra, error: rawError, shake, loading }) {
  const step = rawStep.dynamic === 'techno' ? { ...rawStep, options: answers.__techno?.options ?? [] } : rawStep
  // En los pasos con varios campos el aviso general solo se muestra mientras quede algún campo con error.
  const error = rawStep.type === 'group' && rawError && !Object.keys(fieldErrors(rawStep, answers)).length ? null : rawError
  const v = answers[step.id]
  const section = SECTIONS.find((s) => s.id === step.section)

  const input = (() => {
    switch (step.type) {
      case 'info':
        return <Info step={step} />
      case 'single':
        return (
          <SingleChoice
            step={step}
            answers={answers}
            onSet={setExtra}
            onChange={(val) => setValue(step.id, val, { auto: !step.other || val !== '__other__' })}
          />
        )
      case 'multi':
        return <MultiChoice step={step} answers={answers} onSet={setExtra} onChange={(val) => setValue(step.id, val)} />
      case 'group':
        return <GroupForm step={step} answers={answers} errors={error ? fieldErrors(step, answers) : {}} onChange={(id, val) => setValue(id, val, { keepError: true })} />
      case 'text':
      case 'email':
        return <TextField step={step} value={v} onChange={(val) => setValue(step.id, val)} />
      case 'scale':
        return <Scale step={step} value={v} onChange={(val) => setValue(step.id, val, { auto: true })} />
      case 'matrix':
        return <Matrix step={step} value={v} onChange={(val) => setValue(step.id, val)} />
      case 'rank':
        return <Rank step={step} value={v} onChange={(val) => setValue(step.id, val)} />
      default:
        return null
    }
  })()

  return (
    <div>
      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="mb-4 flex items-center gap-3 font-body text-xs font-semibold uppercase tracking-[0.2em] text-coral"
      >
        <span className="h-px w-8 bg-coral" />
        {section?.label}
        {step.required && <span className="text-coral/70" title="Obligatoria">*</span>}
      </motion.p>

      <motion.h2
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08, duration: 0.45 }}
        className="text-[clamp(1.4rem,3.2vw,2.1rem)] font-light leading-[1.3]"
      >
        {step.title}
      </motion.h2>

      {step.hint && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15 }}
          className="mt-3 max-w-2xl font-body text-sm leading-relaxed text-muted sm:text-[0.95rem]"
        >
          {step.hint}
        </motion.p>
      )}

      {step.notice && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.45 }}
          className="mt-6 flex max-w-2xl items-start gap-3 rounded-[10px] border border-coral/30 bg-coral/[0.06] px-4 py-3.5"
        >
          <svg viewBox="0 0 24 24" className="mt-0.5 size-5 shrink-0 text-coral" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v5M12 16.5v.01" />
          </svg>
          <p className="font-body text-sm leading-relaxed text-white/80">
            <span className="font-semibold text-white">{step.notice.split('! ')[0]}!</span> {step.notice.split('! ').slice(1).join('! ')}
          </p>
        </motion.div>
      )}

      <div className="mt-8">{input}</div>

      {loading && (
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 flex items-center gap-2.5 font-body text-sm text-white/70">
          <span className="size-4 animate-spin rounded-full border-2 border-coral border-t-transparent" />
          Consultando la placa…
        </motion.p>
      )}

      <div className="mt-4 min-h-6" aria-live="polite">
        <AnimatePresence>
          {error && (
            <motion.p
              key={shake}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="animate-shake font-body text-sm text-coral"
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
