import { useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { BriefcaseBusiness, Building2, FileSearch, Handshake, Scale } from "lucide-react"
import { Mascot } from "@/components/Mascot"
import { CranPicker } from "@/components/CranPicker"
import { FAMILLES, PROFILS } from "@/lib/content"
import { profilSuggere, setCran, setProfil, setSetting, useStore } from "@/lib/store"
import { sfx } from "@/lib/sound"

export const OUTILS = ["Claude", "ChatGPT", "Copilot", "Vibe (Mistral)", "Gemini", "Autre"]

/* Une icône par profil, même famille et même trait (lucide). */
export const PROFIL_ICON: Record<string, typeof Scale> = { juriste: Scale, cdt: Handshake, brevet: FileSearch, support: Building2 }

/** Choix du métier : à l'ouverture et dans le profil, rangé par famille. Une tuile par ligne, jamais quatre cartes côte à côte. */
export function ProfilPicker({ value, onPick }: { value: string; onPick: (id: string) => void }) {
  return (
    <div className="grid gap-4" role="radiogroup" aria-label="Votre métier">
      {FAMILLES.map((f) => {
        const liste = PROFILS.filter((p) => p.famille === f.id)
        if (!liste.length) return null
        return (
          <div key={f.id} className="grid gap-2.5" role="group" aria-labelledby={`famille-${f.id}`}>
            <p id={`famille-${f.id}`} className="text-sm font-extrabold">
              {f.nom}
              <span className="block font-semibold text-muted-foreground">{f.desc}</span>
            </p>
            {liste.map((p) => {
              const Icon = PROFIL_ICON[p.id] || BriefcaseBusiness
              const on = value === p.id
              return (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  data-state={on ? "sel" : undefined}
                  onClick={() => {
                    sfx.tap()
                    onPick(p.id)
                  }}
                  className="tile items-center py-3"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl border-2 border-current/20" aria-hidden="true">
                    <Icon className="size-6" strokeWidth={2.2} />
                  </span>
                  <span>
                    <span className="block text-[1.05rem] font-black">{p.nom}</span>
                    <span className="mt-0.5 block text-sm font-semibold opacity-75">{p.desc}</span>
                  </span>
                </button>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}

/**
 * Premier lancement : métier, assistant utilisé, puis cadre professionnel.
 * Une progression qui a déjà un métier mais pas encore de cran confirmé ne voit que le dernier écran.
 */
export function Onboarding() {
  const root = useStore()
  const reduce = useReducedMotion()
  const seulCran = !!root.state.settings.profil
  const [page, setPage] = useState(seulCran ? 2 : 0)
  const [profil, setP] = useState(() => root.state.settings.profil || profilSuggere())
  const [outil, setOutil] = useState(root.state.settings.outil)
  const [cran, setC] = useState(root.state.settings.cadre)
  const [nsp, setNsp] = useState(false)
  const dejaVenu = Object.keys(root.state.steps).length > 0

  const finish = () => {
    sfx.done()
    if (outil !== root.state.settings.outil) setSetting("outil", outil)
    setCran(cran)
    if (!seulCran) setProfil(profil)
  }
  const bubble =
    page === 0
      ? dejaVenu
        ? "Le parcours s'adapte maintenant à votre métier. Lequel est le vôtre ?"
        : "Bonjour ! Pour adapter les exemples et les exercices, quel est votre métier ?"
      : page === 1
        ? "Et quel assistant utilisez-vous le plus souvent ?"
        : seulCran
          ? "Nouveau : jusqu'où votre structure vous laisse-t-elle aller avec l'IA ?"
          : "Dernière chose : jusqu'où votre structure vous laisse-t-elle aller avec l'IA ?"

  return (
    <div className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-background safe-t safe-b">
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col px-4 pt-6 pb-5">
        <p className="text-center text-sm font-extrabold text-muted-foreground">RULIA{seulCran ? "" : ` · ${page + 1} sur 3`}</p>
        <div className="mt-5 flex items-end gap-3">
          <Mascot size={76} mood={page > 0 ? "happy" : "idle"} nudge={page} greet />
          <p className="bubble mb-3 flex-1 text-[1.05rem] font-extrabold leading-snug">{bubble}</p>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={page}
            initial={reduce ? { opacity: 0 } : { opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, x: -28 }}
            transition={{ type: "spring", bounce: 0, duration: 0.3 }}
            className="mt-6 flex-1"
          >
            {page === 0 ? (
              <>
                <ProfilPicker value={profil} onPick={setP} />
                <p className="mt-4 text-sm font-semibold text-muted-foreground">
                  Le socle est commun à tous. Le métier change la voie Métier et les exemples ; il se modifie à tout moment dans le profil. Votre métier n'est pas listé : choisissez « Fonctions support et direction ».
                </p>
              </>
            ) : page === 2 ? (
              <>
                <CranPicker
                  value={cran}
                  onChange={(k) => {
                    setC(k)
                    setNsp(false)
                  }}
                />
                <p className="mt-4 text-sm font-semibold text-muted-foreground">
                  Votre charte IA ou votre service informatique le précise. Rien n'est bloqué : ce qui dépasse ce cran est signalé « hors cadre professionnel », à explorer en dehors du travail. Le réglage se modifie dans le profil.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    sfx.tap()
                    setC(1)
                    setNsp(true)
                  }}
                  className="mt-2 min-h-11 text-sm font-extrabold text-teal"
                >
                  Je ne sais pas
                </button>
                {nsp && (
                  <p className="text-sm font-semibold" role="status">
                    Réglé sur Converser, le cran le plus prudent. Posez la question à votre responsable ou au service informatique, puis ajustez dans le profil.
                  </p>
                )}
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Assistant utilisé">
                {OUTILS.map((o) => (
                  <button
                    key={o}
                    type="button"
                    role="radio"
                    aria-checked={outil === o}
                    data-state={outil === o ? "sel" : undefined}
                    onClick={() => {
                      sfx.tap()
                      setOutil(o)
                    }}
                    className="tile justify-center text-[1.05rem]"
                  >
                    {o}
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
        <div className="mt-6 grid gap-2">
          {page === 0 ? (
            <button type="button" className="btn3d w-full" disabled={!profil} onClick={() => setPage(1)}>
              Continuer
            </button>
          ) : page === 1 ? (
            <>
              <button type="button" className="btn3d w-full" onClick={() => setPage(2)}>
                Continuer
              </button>
              <button type="button" onClick={() => setPage(0)} className="min-h-11 text-sm font-extrabold text-muted-foreground hover:text-foreground">
                Revenir au choix du métier
              </button>
            </>
          ) : (
            <>
              <button type="button" className="btn3d w-full" onClick={finish}>
                {dejaVenu ? "Reprendre le parcours" : "Commencer"}
              </button>
              {!seulCran && (
                <button type="button" onClick={() => setPage(1)} className="min-h-11 text-sm font-extrabold text-muted-foreground hover:text-foreground">
                  Revenir au choix de l'assistant
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
