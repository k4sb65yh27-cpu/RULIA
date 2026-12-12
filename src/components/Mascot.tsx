import { useEffect, useRef, useState } from "react"
import { motion, useAnimationControls, useReducedMotion, type TargetAndTransition, type Transition } from "motion/react"

/**
 * Mascotte Rulia : une règle graduée dessinée au trait (direction « monoligne », choisie le 07/12/2026).
 * Contour encre, graduations, zone basse graduée en sarcelle ; l'expression tient en deux yeux et un trait.
 * idle : respire et cligne ; happy : saute ; sad : penche, sourcils et yeux baissés ; cheer : saut et balancement ;
 * worried : dernière vie, yeux agrandis et léger tremblement ; focus : une réponse est choisie, la règle se penche
 * et regarde vers les propositions.
 *
 * Réactions ponctuelles (couche extérieure, indépendante de l'humeur) :
 * greet : petit salut incliné à l'arrivée ; nudge : hochement à chaque changement de valeur (nouvelle question,
 * nouvel écran) ; interactive : un toucher fait plier la règle et elle fait un clin d'œil.
 * Sous prefers-reduced-motion, seules les expressions du visage changent, rien ne bouge.
 */
export type Mood = "idle" | "happy" | "sad" | "cheer" | "worried" | "focus"

const INK = "#1d2327"
const TEAL = "#0f8f7e"
const TEAL_SOFT = "#e9f6f3"

/** Graduations verticales : une longue toutes les cinq. */
function Ticks({ y0, n, color, w, short, long }: { y0: number; n: number; color: string; w: number; short: number; long: number }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <path key={i} d={`M76 ${y0 + i * 18} h${i % 5 === 0 ? long : short}`} stroke={color} strokeWidth={w} strokeLinecap="round" />
      ))}
    </>
  )
}

type Props = {
  mood?: Mood
  size?: number
  className?: string
  still?: boolean
  greet?: boolean
  nudge?: number | string
  interactive?: boolean
}

export function Mascot({ mood = "idle", size = 96, className = "", still = false, greet = false, nudge, interactive = false }: Props) {
  const reduce = useReducedMotion() || still
  const react = useAnimationControls()
  const [wink, setWink] = useState(false)
  const busy = useRef(false)
  const lastNudge = useRef(nudge)

  /* Salut d'arrivée : une inclinaison de chaque côté, une seule fois. */
  useEffect(() => {
    if (!greet || reduce) return
    const t = setTimeout(() => {
      react.start({ rotate: [0, -7, 5, -2, 0], y: [0, -4, -2, 0, 0], transition: { duration: 0.8, ease: "easeInOut" } })
    }, 250)
    return () => clearTimeout(t)
  }, [greet, reduce, react])

  /* Hochement bref quand l'écran ou la question change (pas au premier rendu). */
  useEffect(() => {
    if (nudge === lastNudge.current) return
    lastNudge.current = nudge
    if (reduce) return
    react.start({ rotate: [0, 4, 0], y: [0, 3, 0], transition: { duration: 0.3, ease: "easeOut" } })
  }, [nudge, reduce, react])

  const poke = () => {
    if (busy.current) return
    busy.current = true
    setWink(true)
    if (!reduce) react.start({ scaleY: [1, 0.88, 1.05, 1], scaleX: [1, 1.07, 0.97, 1], transition: { duration: 0.4, ease: "easeOut" } })
    setTimeout(() => {
      setWink(false)
      busy.current = false
    }, 700)
  }

  const body: Record<Mood, TargetAndTransition> = {
    idle: { y: [0, -3, 0], rotate: 0, scaleY: 1 },
    happy: { y: [0, -16, 0, -6, 0], scaleY: [1, 1.05, 0.95, 1.02, 1], rotate: 0 },
    sad: { y: 4, rotate: -6, scaleY: 0.98 },
    cheer: { y: [0, -24, 0, -10, 0], scaleY: [1, 1.06, 0.94, 1.02, 1], rotate: [0, -8, 8, -4, 0] },
    worried: { x: [0, -2, 2, -1, 0], y: 0, rotate: 0, scaleY: 1 },
    focus: { y: 2, rotate: 4, scaleY: 1 },
  }
  const bodyT: Record<Mood, Transition> = {
    idle: { duration: 2.6, repeat: Infinity, ease: "easeInOut" },
    happy: { duration: 0.7, ease: "easeOut" },
    sad: { type: "spring", bounce: 0.3, duration: 0.6 },
    cheer: { duration: 0.9, ease: "easeOut", repeat: 1, repeatDelay: 0.6 },
    worried: { duration: 0.5, repeat: Infinity, repeatDelay: 2.2 },
    focus: { type: "spring", bounce: 0, duration: 0.3 },
  }
  const joyful = mood === "happy" || mood === "cheer"
  /* Regard : coup d'œil de côté de temps en temps au repos, vers le bas quand une réponse est choisie. */
  const gaze: TargetAndTransition =
    mood === "focus" ? { x: 3, y: 4 } : mood === "idle" && !reduce ? { x: [0, 0, -3, -3, 0, 0], y: 0 } : { x: 0, y: 0 }
  const gazeT: Transition =
    mood === "idle" && !reduce
      ? { duration: 7, times: [0, 0.55, 0.6, 0.72, 0.77, 1], repeat: Infinity, ease: "easeInOut" }
      : reduce
        ? { duration: 0 }
        : { type: "spring", bounce: 0, duration: 0.3 }
  const eyeY = mood === "sad" ? 78 : 74
  const eyeR = mood === "worried" ? 8 : 5.5
  return (
    <motion.div
      aria-hidden="true"
      className={`relative shrink-0 ${interactive ? "pointer-events-auto cursor-pointer touch-manipulation" : ""} ${className}`}
      /* Boîte recadrée sur la règle (136 x 255) : même hauteur qu'avant, sans marge vide sur les côtés. */
      style={{ width: size * (136 / 236), height: size * (255 / 236), originY: 1 }}
      animate={react}
      onPointerDown={interactive ? poke : undefined}
    >
    <motion.div
      className="absolute inset-0"
      style={{ originY: 1 }}
      animate={reduce ? undefined : body[mood]}
      transition={reduce ? undefined : bodyT[mood]}
    >
      <svg viewBox="50 0 136 255" className="absolute inset-0 size-full overflow-visible">
        <rect x="72" y="8" width="92" height="240" rx="16" fill="#fff" stroke={INK} strokeWidth="7" />
        <rect x="76" y="150" width="84" height="94" rx="10" fill={TEAL_SOFT} />
        <Ticks y0={30} n={6} color={INK} w={4} short={10} long={18} />
        <Ticks y0={162} n={5} color={TEAL} w={5} short={14} long={26} />
        {/* Yeux. Origine du clignement au centre du groupe (50 %) : avec transform-box fill-box,
            une origine en px se lit depuis le coin du groupe et fait glisser les yeux.
            Hors clignement, scaleY revient explicitement à 1 pour ne jamais rester à demi fermé. */}
        <motion.g
          animate={reduce || joyful ? { scaleY: 1 } : { scaleY: [1, 1, 0.1, 1, 1] }}
          transition={reduce || joyful ? { duration: 0.1 } : { duration: 4, times: [0, 0.9, 0.93, 0.96, 1], repeat: Infinity }}
          style={{ originX: "50%", originY: "50%" }}
        >
          {joyful ? (
            <>
              <path d="M98 78 q9 -11 18 0" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
              <path d="M132 78 q9 -11 18 0" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
            </>
          ) : wink ? (
            <>
              <circle cx="107" cy={eyeY} r={eyeR} fill={INK} />
              <path d="M132 76 q9 6 18 0" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
            </>
          ) : (
            <motion.g animate={gaze} transition={gazeT}>
              <circle cx="107" cy={eyeY} r={eyeR} fill={INK} />
              <circle cx="141" cy={eyeY} r={eyeR} fill={INK} />
            </motion.g>
          )}
        </motion.g>
        {mood === "sad" && <path d="M97 62 l16 -5 M151 62 l-16 -5" stroke={INK} strokeWidth="4" strokeLinecap="round" />}
        {joyful || wink ? (
          <path d="M114 100 q10 9 20 0" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        ) : mood === "sad" ? (
          <path d="M116 108 q8 -6 16 0" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        ) : mood === "worried" ? (
          <path d="M118 106 h12" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        ) : null}
      </svg>
    </motion.div>
    </motion.div>
  )
}
