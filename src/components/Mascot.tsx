import type { ReactNode } from "react"
import { motion, useReducedMotion, type TargetAndTransition, type Transition } from "motion/react"

/**
 * Mascotte : une fiole de laboratoire à lunettes, dessinée en SVG (aucun fichier image), pour la recherche
 * et l'expérimentation. Pistes écartées le 07/12/2026 : bulle de dialogue, graine qui germe.
 * idle : respire et cligne ; happy : saute ; sad : penche et baisse les yeux ; cheer : saut et balancement ;
 * worried : dernière vie, yeux ronds et léger tremblement.
 */
export type Mood = "idle" | "happy" | "sad" | "cheer" | "worried"

const INK = "#1d2327"
const TEAL = "#0f8f7e"
const TEAL_DEEP = "#0a6c5f"
const SUN = "#f2a516"

/** Corps (viewBox 236 x 255), position et échelle du visage. */
const FIOLE: { face: [number, number, number]; glasses: boolean; mouth: string; body: ReactNode } = {
  face: [118, 172, 1.1],
  glasses: true,
  mouth: INK,
  body: (
    <>
      <path d="M92 14 h52 v66 l68 132 q12 30 -20 34 H44 q-32 -4 -20 -34 l68 -132 z" fill="#e9f6f3" stroke={TEAL_DEEP} strokeWidth="8" strokeLinejoin="round" />
      <path d="M64 136 q54 -14 108 0 l40 76 q12 30 -20 34 H44 q-32 -4 -20 -34 z" fill={SUN} />
      <rect x="84" y="8" width="68" height="16" rx="8" fill={TEAL} />
      <circle cx="158" cy="118" r="7" fill={SUN} />
      <circle cx="140" cy="96" r="4.5" fill={SUN} />
    </>
  ),
}

export function Mascot({ mood = "idle", size = 96, className = "", still = false }: { mood?: Mood; size?: number; className?: string; still?: boolean }) {
  const reduce = useReducedMotion() || still
  const body: Record<Mood, TargetAndTransition> = {
    idle: { y: [0, -3, 0], rotate: 0, scaleY: 1 },
    happy: { y: [0, -16, 0, -6, 0], scaleY: [1, 1.06, 0.94, 1.02, 1], rotate: 0 },
    sad: { y: 4, rotate: -7, scaleY: 0.97 },
    cheer: { y: [0, -24, 0, -10, 0], scaleY: [1, 1.08, 0.92, 1.03, 1], rotate: [0, -10, 10, -5, 0] },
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
  const f = FIOLE
  const [fx, fy, fs] = f.face
  return (
    <motion.div
      aria-hidden="true"
      className={`relative shrink-0 ${className}`}
      style={{ width: size, height: size * (255 / 236), originY: 1 }}
      animate={reduce ? undefined : body[mood]}
      transition={reduce ? undefined : bodyT[mood]}
    >
      <svg viewBox="0 0 236 255" className="absolute inset-0 size-full overflow-visible">
        {f.body}
        {/* Visage dessiné autour de (118, 126), placé et mis à l'échelle sur le liquide */}
        <g transform={`translate(${fx} ${fy}) scale(${fs}) translate(-118 -126)`}>
          <motion.g
            /* Hors clignement, scaleY revient explicitement à 1 : un changement d'humeur au milieu d'un clignement
               ne laisse plus les yeux à demi fermés. */
            animate={reduce || joyful ? { scaleY: 1 } : { scaleY: [1, 1, 0.1, 1, 1] }}
            transition={reduce || joyful ? { duration: 0.1 } : { duration: 4, times: [0, 0.9, 0.93, 0.96, 1], repeat: Infinity }}
            /* Origine au centre des yeux : avec transform-box fill-box, des px se lisent depuis le coin du groupe
               et non depuis le repère du SVG ; c'est ce qui décalait les yeux pendant le clignement. */
            style={{ originX: "50%", originY: "50%" }}
          >
            {joyful ? (
              <>
                <path d="M84 132 q11 -14 22 0" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />
                <path d="M130 132 q11 -14 22 0" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />
              </>
            ) : (
              <>
                <circle cx="95" cy="126" r="19" fill="#fff" />
                <circle cx="141" cy="126" r="19" fill="#fff" />
                <circle cx="95" cy={mood === "sad" ? 132 : 126} r={mood === "worried" ? 10.5 : 8.5} fill={INK} />
                <circle cx="141" cy={mood === "sad" ? 132 : 126} r={mood === "worried" ? 10.5 : 8.5} fill={INK} />
                <circle cx="98" cy={mood === "sad" ? 129 : 123} r="2.6" fill="#fff" />
                <circle cx="144" cy={mood === "sad" ? 129 : 123} r="2.6" fill="#fff" />
              </>
            )}
          </motion.g>
          {f.glasses && (
            <g fill="none" stroke={INK} strokeWidth="5">
              <circle cx="95" cy="127" r="21" />
              <circle cx="141" cy="127" r="21" />
              <path d="M116 124 q2 -5 4 0" strokeLinecap="round" />
            </g>
          )}
          {mood === "worried" ? (
            <ellipse cx="118" cy="166" rx="7" ry="8" fill={f.mouth} />
          ) : mood === "sad" ? (
            <path d="M106 170 q12 -8 24 0" fill="none" stroke={f.mouth} strokeWidth="5" strokeLinecap="round" />
          ) : joyful ? (
            <path d="M101 160 q17 20 34 0 z" fill={f.mouth} stroke={f.mouth} strokeWidth="3" strokeLinejoin="round" />
          ) : (
            <path d="M106 163 q12 9 24 0" fill="none" stroke={f.mouth} strokeWidth="5" strokeLinecap="round" />
          )}
        </g>
      </svg>
    </motion.div>
  )
}
