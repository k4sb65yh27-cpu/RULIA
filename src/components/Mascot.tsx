import { motion, useReducedMotion, type TargetAndTransition, type Transition } from "motion/react"

/**
 * Mascotte Rulia : une règle graduée dessinée au trait (direction « monoligne », choisie le 07/12/2026).
 * Contour encre, graduations, zone basse graduée en sarcelle ; l'expression tient en deux yeux et un trait.
 * idle : respire et cligne ; happy : saute ; sad : penche, sourcils et yeux baissés ; cheer : saut et balancement ;
 * worried : dernière vie, yeux agrandis et léger tremblement.
 */
export type Mood = "idle" | "happy" | "sad" | "cheer" | "worried"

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

export function Mascot({ mood = "idle", size = 96, className = "", still = false }: { mood?: Mood; size?: number; className?: string; still?: boolean }) {
  const reduce = useReducedMotion() || still
  const body: Record<Mood, TargetAndTransition> = {
    idle: { y: [0, -3, 0], rotate: 0, scaleY: 1 },
    happy: { y: [0, -16, 0, -6, 0], scaleY: [1, 1.05, 0.95, 1.02, 1], rotate: 0 },
    sad: { y: 4, rotate: -6, scaleY: 0.98 },
    cheer: { y: [0, -24, 0, -10, 0], scaleY: [1, 1.06, 0.94, 1.02, 1], rotate: [0, -8, 8, -4, 0] },
    worried: { x: [0, -2, 2, -1, 0], y: 0, rotate: 0, scaleY: 1 },
  }
  const bodyT: Record<Mood, Transition> = {
    idle: { duration: 2.6, repeat: Infinity, ease: "easeInOut" },
    happy: { duration: 0.7, ease: "easeOut" },
    sad: { type: "spring", bounce: 0.3, duration: 0.6 },
    cheer: { duration: 0.9, ease: "easeOut", repeat: 1, repeatDelay: 0.6 },
    worried: { duration: 0.5, repeat: Infinity, repeatDelay: 2.2 },
  }
  const joyful = mood === "happy" || mood === "cheer"
  const eyeY = mood === "sad" ? 78 : 74
  const eyeR = mood === "worried" ? 8 : 5.5
  return (
    <motion.div
      aria-hidden="true"
      className={`relative shrink-0 ${className}`}
      /* Boîte recadrée sur la règle (136 x 255) : même hauteur qu'avant, sans marge vide sur les côtés. */
      style={{ width: size * (136 / 236), height: size * (255 / 236), originY: 1 }}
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
          ) : (
            <>
              <circle cx="107" cy={eyeY} r={eyeR} fill={INK} />
              <circle cx="141" cy={eyeY} r={eyeR} fill={INK} />
            </>
          )}
        </motion.g>
        {mood === "sad" && <path d="M97 62 l16 -5 M151 62 l-16 -5" stroke={INK} strokeWidth="4" strokeLinecap="round" />}
        {joyful ? (
          <path d="M114 100 q10 9 20 0" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        ) : mood === "sad" ? (
          <path d="M116 108 q8 -6 16 0" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        ) : mood === "worried" ? (
          <path d="M118 106 h12" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        ) : null}
      </svg>
    </motion.div>
  )
}
