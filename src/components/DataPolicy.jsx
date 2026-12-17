import { motion } from 'motion/react'
import { CONSENT_TEXT, PRIVACY_EMAIL, SURVEY_TITLE } from '../data/survey'
import { Backdrop, Button, Logo } from './Chrome'

/** Página con el texto completo del tratamiento de datos personales (#/tratamiento-de-datos). */
export default function DataPolicy() {
  const close = () => {
    // Si se abrió en una pestaña nueva, se cierra; si no, vuelve a la encuesta.
    window.close()
    window.location.hash = ''
  }
  const [intro, ...body] = CONSENT_TEXT

  return (
    <div className="relative min-h-svh">
      <Backdrop />
      <header className="mx-auto flex w-[min(100%-2rem,1285px)] items-center justify-between py-6 sm:py-8">
        <Logo />
      </header>

      <main className="mx-auto w-[min(100%-2rem,52rem)] pb-24">
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 flex items-center gap-3 font-body text-xs font-semibold uppercase tracking-[0.2em] text-coral"
        >
          <span className="h-px w-8 bg-coral" />
          {SURVEY_TITLE}
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.06 }}
          className="text-[clamp(1.8rem,4vw,2.8rem)] font-light leading-tight"
        >
          Autorización para el tratamiento de datos personales
        </motion.h1>

        <motion.article
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.14, duration: 0.5 }}
          className="mt-8 space-y-4 rounded-[10px] border border-line bg-white/[0.02] p-6 font-body text-[0.95rem] leading-relaxed text-white/75 sm:p-8"
        >
          <p className="text-white">{intro}</p>
          {body.map((p, i) => (
            <p key={i}>
              {p.includes(PRIVACY_EMAIL) ? (
                <>
                  {p.split(PRIVACY_EMAIL)[0]}
                  <a href={`mailto:${PRIVACY_EMAIL}`} className="text-coral underline-offset-4 hover:underline">
                    {PRIVACY_EMAIL}
                  </a>
                  {p.split(PRIVACY_EMAIL)[1]}
                </>
              ) : (
                p
              )}
            </p>
          ))}
        </motion.article>

        <div className="mt-8">
          <Button onClick={close}>← Volver a la encuesta</Button>
        </div>
      </main>
    </div>
  )
}
