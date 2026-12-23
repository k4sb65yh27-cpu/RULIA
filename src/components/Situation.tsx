import { useMemo, useRef, useState } from "react"
import { motion, useReducedMotion } from "motion/react"
import { Overlay } from "@/components/Overlay"
import { Mascot } from "@/components/Mascot"
import { scenarioOf } from "@/lib/content"
import { XP, fait, marquer, shuffle } from "@/lib/store"
import { sfx } from "@/lib/sound"

const AVIS = ["À éviter", "Incomplet", "Bonne décision"]
const TEINTE = ["bad", undefined, "good"] as const

/** Mise en situation : cinq scènes qui s'enchaînent, un choix par scène, la conséquence de chaque choix. */
export function Situation({ id, onClose }: { id: string; onClose: () => void }) {
  const sc = scenarioOf(id)
  const reduce = useReducedMotion()
  const [i, setI] = useState(-1)
  const [choix, setChoix] = useState<number | null>(null)
  const [pts, setPts] = useState<number[]>([])
  const [choisis, setChoisis] = useState<string[]>([])
  const [gain, setGain] = useState(0)
  const [tour, setTour] = useState(0)
  const haut = useRef<HTMLDivElement>(null)
  const ordres = useMemo(() => sc?.scenes.map((s) => shuffle(s.c.map((_, k) => k))) ?? [], [sc, tour])
  if (!sc) return null
  const n = sc.scenes.length
  const avancer = () => {
    sfx.tap()
    if (i === n - 1) {
      sfx.done()
      setGain(marquer(`sim:${id}`, XP.sim))
    }
    setI(i + 1)
    setChoix(null)
    haut.current?.scrollIntoView({ block: "end" })
    haut.current?.focus({ preventScroll: true })
  }
  const s = sc.scenes[i]
  const total = pts.reduce((a, b) => a + b, 0)
  return (
    <Overlay titre={sc.titre} sur={i < 0 || i >= n ? "Mise en situation" : `Mise en situation · scène ${i + 1} sur ${n}`} onBack={onClose} z="z-40">
      <div ref={haut} tabIndex={-1} className="outline-none" />
      {i >= 0 && i < n && (
        <div className="mb-5 flex gap-1.5" aria-hidden="true">
          {sc.scenes.map((_, k) => (
            <span key={k} className="h-2.5 flex-1 rounded-full" style={{ background: k <= i ? "var(--teal)" : "var(--line)" }} />
          ))}
        </div>
      )}
      <motion.div key={i} initial={reduce ? false : { opacity: 0, x: 28 }} animate={{ opacity: 1, x: 0 }} transition={{ type: "spring", bounce: 0, duration: 0.3 }}>
        {i < 0 && (
          <>
            <div className="flex items-end gap-3">
              <Mascot size={76} greet />
              <p className="bubble mb-3 flex-1 font-extrabold">Cinq décisions à prendre, comme dans une vraie journée.</p>
            </div>
            <p className="mt-4 font-serif text-[1.2rem] leading-relaxed">{sc.intro}</p>
            <p className="mt-4 text-sm text-muted-foreground">
              Personnages et entreprises fictifs. {fait(`sim:${id}`) ? "Déjà terminée : vous pouvez la rejouer." : `+${XP.sim} XP à la fin.`}
            </p>
            <button type="button" className="btn3d mt-6 w-full" onClick={avancer}>
              Commencer
            </button>
          </>
        )}
        {s && (
          <>
            <p className="font-serif text-[1.15rem] leading-relaxed">{s.t}</p>
            <h2 className="mt-4 text-lg font-black">{s.q}</h2>
            <div className="mt-3 grid gap-3" role="group" aria-label="Choix">
              {ordres[i].map((k) => {
                const c = s.c[k]
                const vu = choix !== null
                return (
                  <div key={k}>
                    <button
                      type="button"
                      className="tile"
                      disabled={vu}
                      aria-pressed={choix === k}
                      data-state={vu ? (choix === k ? (TEINTE[c.p] ?? "sel") : c.p === 2 ? "good" : undefined) : undefined}
                      onClick={() => {
                        setChoix(k)
                        setPts([...pts, c.p])
                        setChoisis([...choisis, c.t])
                        c.p === 2 ? sfx.ok() : c.p === 0 ? sfx.ko() : sfx.tap()
                      }}
                    >
                      {c.t}
                    </button>
                    {vu && (choix === k || c.p === 2) && (
                      <p className="mt-1.5 px-1 text-[0.95rem] leading-snug" role={choix === k ? "status" : undefined}>
                        <span className="font-black">{choix === k ? AVIS[c.p] : "La bonne décision"}.</span> {c.r}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
            {choix !== null && (
              <button type="button" autoFocus className="btn3d mt-6 w-full" onClick={avancer}>
                {i === n - 1 ? "Voir le bilan" : "Suite"}
              </button>
            )}
          </>
        )}
        {i >= n && (
          <div className="text-center">
            <div className="flex justify-center">
              <Mascot size={112} mood={total >= n * 1.6 ? "cheer" : total >= n ? "happy" : "sad"} />
            </div>
            <h2 className="mt-4 text-2xl font-black">
              {pts.filter((p) => p === 2).length} bonne{pts.filter((p) => p === 2).length > 1 ? "s" : ""} décision{pts.filter((p) => p === 2).length > 1 ? "s" : ""} sur {n}
            </h2>
            {gain > 0 && <p className="mt-1 font-black text-teal">+{gain} XP</p>}
            {pts.some((p) => p < 2) && (
              <section className="mt-5 text-left">
                <h3 className="font-black">À revoir</h3>
                <ul className="mt-2 grid gap-2">
                  {sc.scenes.map((x, k) => {
                    const c = x.c.find((y) => y.p === 2)
                    return pts[k] < 2 && c ? (
                      <li key={k} className="rounded-2xl border-2 border-line p-3">
                        <span className="block text-sm text-muted-foreground">Scène {k + 1} · votre choix : {choisis[k]}</span>
                        <span className="mt-1 block font-extrabold">Bonne décision : {c.t}</span>
                      </li>
                    ) : null
                  })}
                </ul>
              </section>
            )}
            <p className="mt-5 text-left font-serif text-[1.1rem] leading-relaxed">{sc.bilan}</p>
            <button type="button" className="btn3d mt-6 w-full" onClick={onClose}>
              Terminer
            </button>
            <button
              type="button"
              className="mt-2 min-h-11 w-full font-extrabold text-teal"
              onClick={() => {
                setPts([])
                setChoisis([])
                setI(-1)
                setGain(0)
                setTour(tour + 1)
              }}
            >
              Rejouer
            </button>
          </div>
        )}
      </motion.div>
    </Overlay>
  )
}
