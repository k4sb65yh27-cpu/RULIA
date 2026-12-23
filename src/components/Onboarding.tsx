import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { BriefcaseBusiness, Building2, Calculator, ChartNoAxesCombined, ClipboardList, Cog, FileSearch, FlaskConical, Gavel, GraduationCap, Hammer, Handshake, HeartPulse, Landmark, Laptop, Megaphone, Milestone, Palette, Rocket, Scale, Search, Sprout, Store, Truck, UserRound, UsersRound, Workflow } from "lucide-react"
import { Mascot } from "@/components/Mascot"
import { CranPicker } from "@/components/CranPicker"
import { FAMILLES, PROFILS } from "@/lib/content"
import { norm } from "@/lib/atelier"
import { profilSuggere, setCran, setProfil, setSetting, useStore } from "@/lib/store"
import { sfx } from "@/lib/sound"

export const OUTILS = ["Claude", "ChatGPT", "Copilot", "Vibe (Mistral)", "Gemini", "Autre"]

/* Une icône par métier, même famille et même trait (lucide). */
export const PROFIL_ICON: Record<string, typeof Scale> = {
  juriste: Scale, cdt: Handshake, brevet: FileSearch, support: Building2, direction: ChartNoAxesCombined, rh: UsersRound, finance: Calculator, achats: Truck,
  juridique: Gavel, com: Megaphone, vente: Handshake, ingenierie: Cog, btp: Hammer, agri: Sprout, commerce: Store, independant: UserRound, sante: HeartPulse,
  enseignement: GraduationCap, public: Landmark, creation: Palette, info: Laptop, recherche: FlaskConical, maturation: Milestone, incubation: Rocket, partenariats: Workflow, autre: ClipboardList,
}
/** Métiers classés par pertinence pour un intitulé de poste saisi librement. */
export function chercherMetier(q: string) {
  const mots = norm(q.trim()).split(/[^a-z0-9]+/).filter((m) => m.length > 1 && !["de", "du", "des", "la", "le", "les", "en", "et", "chez"].includes(m))
  if (!mots.length) return []
  return PROFILS.map((p) => {
    const nom = norm(p.nom)
    const l = (p.mots || []).map(norm)
    let n = 0
    if (l.includes(norm(q.trim()))) n += 20
    for (const m of mots) {
      /* Le radical rapproche masculin, féminin et pluriel : infirmière, infirmiers. */
      const r = m.length > 6 ? m.slice(0, -2) : m
      const debut = (t: string) => t.split(/[^a-z0-9]+/).some((x) => x.startsWith(r))
      if (debut(nom)) n += 3
      if (l.some(debut)) n += 4
      else if (norm(p.desc).includes(r)) n += 1
    }
    return { p, n }
  })
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n)
    .slice(0, 6)
    .map((x) => x.p)
}

/** Choix du métier : saisie d'un intitulé de poste ou liste par famille, une seule famille ouverte à la fois. */
export function ProfilPicker({ value, onPick }: { value: string; onPick: (id: string) => void }) {
  const [q, setQ] = useState("")
  const [fam, setFam] = useState(() => PROFILS.find((p) => p.id === value)?.famille ?? "")
  const res = chercherMetier(q)
  const tuile = (p: (typeof PROFILS)[number]) => {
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
  }
  return (
    <div>
      <label className="relative block">
        <span className="mb-1 block text-sm font-extrabold">Votre poste</span>
        <Search className="pointer-events-none absolute bottom-3.5 left-3 size-5 text-muted-foreground" aria-hidden="true" />
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="infirmière, comptable, chef de chantier…" className="min-h-12 w-full rounded-xl border-2 border-line bg-card pr-3 pl-10 text-base font-semibold" />
      </label>
      <p className="mt-2 text-sm text-muted-foreground" aria-live="polite">
        {q.trim().length < 2 ? "Ou choisissez dans la liste :" : res.length ? "Le plus proche de votre poste :" : "Aucun métier proche. Choisissez dans la liste, ou « Mon métier n'est pas listé »."}
      </p>
      <div className="mt-2 grid gap-2.5" role="radiogroup" aria-label="Votre métier">
        {q.trim().length > 1 && res.length
          ? res.map(tuile)
          : FAMILLES.map((f) => {
              const liste = PROFILS.filter((p) => p.famille === f.id)
              if (liste.length === 1) return tuile(liste[0])
              const o = fam === f.id
              return (
                <div key={f.id} className="rounded-2xl border-2 border-line" role="group" aria-label={f.nom}>
                  <button type="button" aria-expanded={o} onClick={() => { sfx.tap(); setFam(o ? "" : f.id) }} className="flex min-h-14 w-full items-center justify-between gap-3 px-4 py-3 text-left">
                    <span>
                      <span className="block font-black">{f.nom}</span>
                      <span className="block text-sm font-semibold text-muted-foreground">{f.desc}</span>
                    </span>
                    <span aria-hidden="true" className={`text-xl font-black text-muted-foreground transition-transform ${o ? "rotate-45" : ""}`}>+</span>
                  </button>
                  {o && <div className="grid gap-2.5 px-2.5 pb-2.5">{liste.map(tuile)}</div>}
                </div>
              )
            })}
      </div>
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
        ? "Le parcours s'adapte maintenant à votre métier. Lequel est le vôtre ?"
        : "Bonjour ! Pour adapter les exemples et les exercices, quel est votre métier ?"
      : page === 1
        ? "Et quel assistant utilisez-vous le plus souvent ?"
        : seulCran
          ? "Nouveau : jusqu'où votre structure vous laisse-t-elle aller avec l'IA ?"
          : "Dernière chose : jusqu'où votre structure vous laisse-t-elle aller avec l'IA ?"

  const ecran = useRef<HTMLDivElement>(null)
  useEffect(() => {
    ecran.current?.scrollTo(0, 0)
  }, [page])
  return (
    <div ref={ecran} role="dialog" aria-modal="true" aria-label="Premiers réglages" className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-background safe-t safe-b">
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
                  Le socle est commun à tous. Le métier change la voie Métier et les exemples ; il se modifie à tout moment dans le profil.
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
                  Votre charte IA ou votre service informatique le précise. Rien n'est bloqué : ce qui dépasse ce cran est signalé « hors cadre professionnel », à explorer en dehors du travail. Le réglage se modifie dans le profil.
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
        <div className="sticky bottom-0 mt-4 grid gap-2 bg-background pt-3 pb-1">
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
