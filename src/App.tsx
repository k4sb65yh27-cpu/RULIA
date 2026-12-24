import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { Dumbbell, Flame, LibraryBig, Map as MapIcon, Medal, Search, Star, UserRound } from "lucide-react"
import { Toaster } from "@/components/ui/sonner"
import { toast } from "sonner"
import { PathView, type Go } from "@/components/PathView"
import { Session, exitGuard, type Mode } from "@/components/Session"
import { Onboarding } from "@/components/Onboarding"
import { Mascot } from "@/components/Mascot"
import { NotionsReader, StepGuide } from "@/components/StepGuide"
import { BoardView, ProfileView, RessourcesView, ReviewView } from "@/components/Views"
import { Atelier, type OngletAtelier } from "@/components/Atelier"
import { Attestation } from "@/components/Attestation"
import { Placement } from "@/components/Placement"
import { Recherche, type Cible } from "@/components/Recherche"
import { Situation } from "@/components/Situation"
import { useSync } from "@/lib/sync"
import { BYID, VIS, type Step } from "@/lib/content"
import { NAME_NODE, currentNode, dailyIds, dailyXp, dueIds, examIds, lessonIds, streakNow, today, useStore, validated } from "@/lib/store"

type Tab = "path" | "review" | "gloss" | "board" | "profile"
type Overlay =
  | { t: "session"; mode: Mode; stepId?: string; ids: string[]; label: string; key: number }
  | { t: "guide"; step: Step; tab?: string; notion?: string }
  | { t: "notions"; step: Step }
  | { t: "situation"; id: string }
  | { t: "atelier"; onglet: OngletAtelier }
  | { t: "test" }
  | { t: "attestation" }
  | { t: "recherche" }
  | null

const TABS: { id: Tab; label: string; Icon: typeof MapIcon }[] = [
  { id: "path", label: "Parcours", Icon: MapIcon },
  { id: "review", label: "S'exercer", Icon: Dumbbell },
  { id: "gloss", label: "Ressources", Icon: LibraryBig },
  /* Onglet présent seulement si le serveur de la structure a activé le classement (config.php). */
  { id: "board", label: "Classement", Icon: Medal },
  { id: "profile", label: "Profil", Icon: UserRound },
]

/* Largeur d'écran suivie en direct (mise en page bureau à partir de 1024 px). */
function useMedia(q: string) {
  const [m, setM] = useState(() => window.matchMedia(q).matches)
  useEffect(() => {
    const mq = window.matchMedia(q)
    const on = () => setM(mq.matches)
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [q])
  return m
}

function useTheme() {
  const { theme, texte } = useStore().state.settings
  useEffect(() => {
    document.documentElement.style.fontSize = ["", "112.5%", "125%"][texte]
  }, [texte])
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)")
    const apply = () => {
      const sombre = theme === "auto" ? mq.matches : theme === "sombre"
      document.documentElement.classList.toggle("dark", sombre)
      document.documentElement.style.colorScheme = sombre ? "dark" : "light"
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", sombre ? "#141a1f" : "#ffffff")
    }
    apply()
    mq.addEventListener("change", apply)
    return () => mq.removeEventListener("change", apply)
  }, [theme])
}

export default function App() {
  useTheme()
  const [tab, setTab] = useState<Tab>("path")
  const [ov, setOv] = useState<Overlay>(null)
  const root = useStore()
  const accueil = !root.state.settings.profil || !root.state.settings.echelle
  const desk = useMedia("(min-width: 1024px)")

  /* Page rechargée avec un écran ouvert : l'entrée d'historique restante ne doit pas absorber un appui sur retour. */
  useEffect(() => {
    if (history.state?.ov) history.replaceState(null, "")
  }, [])

  /* Le bouton retour d'Android ferme l'écran ouvert au lieu de quitter l'application. */
  useEffect(() => {
    if (!ov) return
    /* D'un écran posé à l'autre (recherche puis étape), une seule entrée d'historique. */
    if (!history.state?.ov) history.pushState({ ov: true }, "")
    const on = () => {
      ferme.current = false
      /* Séance commencée : le retour du téléphone demande confirmation au lieu de fermer. */
      if (exitGuard.ask?.()) {
        history.pushState({ ov: true }, "")
        return
      }
      setOv(null)
    }
    window.addEventListener("popstate", on)
    return () => window.removeEventListener("popstate", on)
  }, [ov?.t])
  /* Un double appui sur « Revenir » ne doit pas reculer deux fois et quitter l'application. */
  const ferme = useRef(false)
  const close = () => {
    if (ferme.current) return
    if (!history.state?.ov) return setOv(null)
    ferme.current = true
    history.back()
  }
  /* Le focus revient à l'élément qui a ouvert le premier écran, même après un passage par la recherche. */
  const origine = useRef<HTMLElement | null>(null)
  useEffect(() => {
    if (ov) return
    const t = setTimeout(() => origine.current?.isConnected && document.activeElement === document.body && origine.current.focus({ preventScroll: true }), 40)
    const on = (e: FocusEvent) => {
      origine.current = e.target as HTMLElement
    }
    document.addEventListener("focusin", on)
    return () => {
      clearTimeout(t)
      document.removeEventListener("focusin", on)
    }
  }, [!ov])

  const start = (mode: Mode, ids: string[], label: string, stepId?: string) => {
    if (!ids.length) return
    toast.dismiss() // un toast restant masquerait la correction en bas d'écran
    setOv({ t: "session", mode, ids, label, stepId, key: Date.now() })
  }

  const go: Go = ({ kind, step, tab: t }) => {
    if (kind === "guide") return setOv({ t: "guide", step, tab: t })
    if (kind === "notions") return setOv({ t: "notions", step })
    if (kind === "lecon") return start("lesson", lessonIds(step), "Leçon", step.id)
    if (kind === "exam") return start("exam", examIds(step), "Examen", step.id)
    if (kind === "ex") return setOv({ t: "guide", step, tab: "exercices" })
  }

  /* Recherche : Ctrl ou Cmd + K, ou la barre oblique hors d'un champ. */
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const champ = (e.target as HTMLElement).closest?.("input, textarea, select")
      if (ov || accueil || document.querySelector('[role="dialog"]') || (!((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") && !(e.key === "/" && !champ))) return
      e.preventDefault()
      setOv({ t: "recherche" })
    }
    window.addEventListener("keydown", on)
    return () => window.removeEventListener("keydown", on)
  })
  const [cible, setCible] = useState<{ vue: "consignes" | "glossaire"; q: string; key: number }>({ vue: "consignes", q: "", key: 0 })
  const trouver = (c: Cible) => {
    if (c.t === "etape") return setOv({ t: "guide", step: c.step, notion: c.notion })
    setCible({ vue: c.t === "gloss" ? "glossaire" : "consignes", q: c.q, key: Date.now() })
    pickTab("gloss", true)
    close()
  }

  const pickTab = (t: Tab, garde = false) => {
    if (!garde && cible.q) setCible({ vue: "consignes", q: "", key: 0 })
    setTab(t)
    window.scrollTo(0, 0)
  }

  /*
   * Mise en page par largeur (skill interface_web_formation) :
   * moins de 1024 px : barre d'état en haut, onglets en bas, une colonne ;
   * 1024 px et plus : navigation latérale, contenu élargi, plus d'onglets en bas ;
   * 1280 px et plus : colonne d'accompagnement à droite (objectif, étape en cours, progression).
   */
  return (
    <>
    <div inert={!!ov || accueil} className="app-shell min-h-dvh lg:grid lg:grid-cols-[232px_minmax(0,1fr)] xl:grid-cols-[232px_minmax(0,1fr)_336px]">
      <SideNav tab={tab} setTab={pickTab} onSearch={() => setOv({ t: "recherche" })} />
      <div className="flex min-h-dvh min-w-0 flex-col">
        <TopBar onTab={setTab} onSearch={() => setOv({ t: "recherche" })} />
        <main id="main" className="flex-1 pb-24 lg:pb-12">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              {tab === "path" && <PathView onGo={go} onSituation={(id) => setOv({ t: "situation", id })} onTest={() => setOv({ t: "test" })} />}
              {tab === "review" && <ReviewView onStart={(ids, label) => start("review", ids, label)} onSituation={(id) => setOv({ t: "situation", id })} onAtelier={(onglet) => setOv({ t: "atelier", onglet })} />}
              {tab === "gloss" && <RessourcesView key={cible.key} vue={cible.vue} q={cible.q} onOpen={(step) => setOv({ t: "guide", step })} onAtelier={() => setOv({ t: "atelier", onglet: "missions" })} />}
              {tab === "board" && <BoardView />}
              {tab === "profile" && <ProfileView onAttestation={() => setOv({ t: "attestation" })} onTest={() => setOv({ t: "test" })} />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <RightRail
        onGo={go}
        onReview={() => {
          const d = dailyIds()
          start("review", d.ids, d.label)
        }}
        onTab={pickTab}
      />
      <BottomNav tab={tab} setTab={pickTab} />
    </div>

      {ov?.t === "guide" && <StepGuide key={ov.step.id} step={ov.step} tab={ov.tab} notion={ov.notion} onBack={close} />}
      {ov?.t === "notions" && <NotionsReader step={ov.step} onClose={close} />}
      {ov?.t === "session" && <Session key={ov.key} mode={ov.mode} stepId={ov.stepId} ids={ov.ids} label={ov.label} onClose={close} onErreurs={(ids) => start("review", ids, "Mes erreurs")} onRelancer={() => go({ kind: ov.mode === "exam" ? "exam" : "lecon", step: BYID[ov.stepId!] })} onExercices={() => setOv({ t: "guide", step: BYID[ov.stepId!], tab: "exercices" })} />}
      {ov?.t === "situation" && <Situation id={ov.id} onClose={close} />}
      {ov?.t === "atelier" && <Atelier onglet={ov.onglet} onClose={close} />}
      {ov?.t === "test" && <Placement onClose={close} />}
      {ov?.t === "attestation" && <Attestation onClose={close} />}
      {ov?.t === "recherche" && <Recherche onPick={trouver} onClose={close} />}
      {accueil && <Onboarding onTest={() => setOv({ t: "test" })} />}
      <Toaster position="bottom-center" offset={desk ? 24 : 96} mobileOffset={{ bottom: 96 }} duration={2200} toastOptions={{ className: "!rounded-2xl !border-2 !font-extrabold" }} />
    </>
  )
}

/* Anneau de l'objectif du jour, commun à la barre d'état et à la colonne de droite. */
function GoalRing({ size = 36, stroke = 5 }: { size?: number; stroke?: number }) {
  const s = useStore().state
  const dx = dailyXp()
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const frac = Math.min(1, dx / s.daily.goal)
  const h = size / 2
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" className="shrink-0">
      <circle cx={h} cy={h} r={r} fill="none" stroke="var(--line)" strokeWidth={stroke} />
      <motion.circle
        cx={h}
        cy={h}
        r={r}
        fill="none"
        stroke={frac >= 1 ? "var(--sun)" : "var(--teal)"}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={c}
        initial={false}
        animate={{ strokeDashoffset: c * (1 - frac) }}
        transition={{ type: "spring", bounce: 0, duration: 0.8 }}
        transform={`rotate(-90 ${h} ${h})`}
      />
    </svg>
  )
}

function TopBar({ onTab, onSearch }: { onTab: (t: Tab) => void; onSearch: () => void }) {
  const root = useStore()
  const s = root.state
  const streak = streakNow()
  const activeToday = s.streak.lastDay === today()
  const dx = dailyXp()
  const goal = s.daily.goal
  const due = dueIds().length
  return (
    <header className="sticky top-0 z-20 border-b-2 border-line bg-background/95 backdrop-blur-sm safe-t xl:hidden">
      <div className="mx-auto flex h-[58px] w-full max-w-xl items-center justify-between px-4">
        <button
          type="button"
          onClick={() => onTab("profile")}
          className="flex min-h-11 items-center gap-1.5 text-lg font-black"
          aria-label={`Série : ${streak} jour${streak > 1 ? "s" : ""}${activeToday ? ", prolongée aujourd'hui" : ""}`}
          style={{ color: activeToday ? "var(--sun)" : "var(--muted-foreground)" }}
        >
          <Flame className="size-6" fill={activeToday ? "currentColor" : "none"} strokeWidth={2.2} />
          {streak}
        </button>
        <button type="button" onClick={() => onTab("profile")} className="flex min-h-11 items-center gap-1.5 text-lg font-black text-teal" aria-label={`${s.xp} XP au total`}>
          <Star className="size-6" fill="currentColor" strokeWidth={0} />
          {s.xp}
        </button>
        <button type="button" onClick={() => onTab("review")} className="relative flex min-h-11 items-center gap-1.5 text-lg font-black" aria-label={`Objectif du jour : ${dx} sur ${goal} XP${due ? `, ${due} questions à revoir` : ""}`}>
          <GoalRing />
          <span className="text-sm tabular-nums">
            {dx}/{goal}
          </span>
        </button>
        <button type="button" onClick={onSearch} aria-label="Rechercher" className="-mr-2 grid size-11 place-items-center rounded-full text-muted-foreground hover:bg-secondary">
          <Search className="size-6" strokeWidth={2.4} />
        </button>
      </div>
    </header>
  )
}

/* Navigation latérale, à partir de 1024 px. Mêmes onglets que la barre du bas, qui disparaît alors. */
function SideNav({ tab, setTab, onSearch }: { tab: Tab; setTab: (t: Tab) => void; onSearch: () => void }) {
  const taille = useStore().state.settings.texte
  const sync = useSync()
  const tabs = TABS.filter((x) => x.id !== "board" || sync.board)
  const due = dueIds().length
  return (
    <aside className="sticky top-0 hidden h-dvh flex-col border-r-2 border-line px-3 py-6 lg:flex">
      <p className="flex items-center gap-2.5 px-3 pb-6 text-xl font-black">
        <Mascot size={34} still />
        RULIA
      </p>
      <nav aria-label="Navigation principale">
        <ul className="grid gap-1.5">
          {tabs.map(({ id, label, Icon }) => {
            const on = tab === id
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => setTab(id)}
                  aria-current={on ? "page" : undefined}
                  className="flex min-h-12 w-full items-center gap-3 rounded-xl border-2 px-3 text-left font-extrabold transition-colors hover:bg-secondary"
                  style={{ borderColor: on ? "var(--teal)" : "transparent", background: on ? "var(--teal-soft)" : undefined, color: on ? "var(--teal)" : undefined }}
                >
                  <Icon className="size-6 shrink-0" strokeWidth={on ? 2.6 : 2.2} />
                  <span className="flex-1">{label}</span>
                  {id === "review" && due > 0 && (
                    <span className="grid min-w-6 place-items-center rounded-full bg-ko px-1.5 text-xs font-black text-on-ko" aria-label={`${due} à revoir`}>
                      {due > 99 ? "99+" : due}
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>
      <button type="button" onClick={onSearch} className="mt-4 flex min-h-12 items-center gap-3 rounded-xl px-3.5 text-left font-extrabold text-muted-foreground hover:bg-secondary">
        <Search className="size-6 shrink-0" strokeWidth={2.2} /> <span className="flex-1">Rechercher</span> {taille < 2 && <span className="kbd shrink-0 px-1.5 whitespace-nowrap">Ctrl K</span>}
      </button>
    </aside>
  )
}

/* Colonne d'accompagnement, à partir de 1280 px : ce qu'on consulte souvent sans changer d'écran. */
function RightRail({ onGo, onReview, onTab }: { onGo: Go; onReview: () => void; onTab: (t: Tab) => void }) {
  const root = useStore()
  const s = root.state
  const streak = streakNow()
  const dx = dailyXp()
  const due = dueIds().length
  const cur = currentNode()
  const done = VIS.filter(validated).length
  return (
    <aside aria-label="Votre progression" className="sticky top-0 hidden h-dvh flex-col gap-5 overflow-y-auto border-l-2 border-line px-6 py-6 xl:flex">
      <section className="rounded-2xl border-2 border-b-[5px] border-line p-4">
        <h2 className="font-black">Aujourd'hui</h2>
        <div className="mt-3 flex items-center gap-4">
          <GoalRing size={64} stroke={8} />
          <p>
            <span className="block text-2xl font-black tabular-nums">
              {dx} / {s.daily.goal} XP
            </span>
            <span className="text-sm text-muted-foreground">{dx >= s.daily.goal ? "Objectif du jour atteint." : "Objectif du jour"}</span>
          </p>
        </div>
        {(due > 0 || done > 0) && (
          <button type="button" className={due ? "btn3d mt-4 w-full" : "tile mt-4 justify-center"} onClick={onReview}>
            {due ? `Réviser (${due})` : "Entraînement libre"}
          </button>
        )}
      </section>

      {cur && (
        <section className="rounded-2xl border-2 border-b-[5px] border-line p-4">
          <h2 className="font-black">Étape en cours</h2>
          <p className="mt-1 text-sm font-bold text-muted-foreground">Étape {cur.step.cote}</p>
          <p className="font-extrabold">{cur.step.titre}</p>
          <button type="button" className={due ? "tile mt-3 justify-center" : "btn3d mt-3 w-full"} onClick={() => onGo({ kind: cur.kind, step: cur.step })}>
            {NAME_NODE[cur.kind]}
          </button>
        </section>
      )}

      <section className="rounded-2xl border-2 border-b-[5px] border-line p-4">
        <h2 className="font-black">Progression</h2>
        <dl className="mt-2 grid grid-cols-[1fr_auto] gap-x-3 gap-y-2 text-[0.95rem]">
          <dt className="flex items-center gap-2 font-extrabold">
            <Flame className="size-5 text-sun" fill={s.streak.lastDay === today() ? "currentColor" : "none"} strokeWidth={2} /> Série
          </dt>
          <dd className="text-right font-black tabular-nums">{streak} j</dd>
          <dt className="flex items-center gap-2 font-extrabold">
            <Star className="size-5 text-teal" fill="currentColor" strokeWidth={0} /> XP au total
          </dt>
          <dd className="text-right font-black tabular-nums">{s.xp}</dd>
          <dt className="font-extrabold">Étapes validées</dt>
          <dd className="text-right font-black tabular-nums">
            {done} / {VIS.length}
          </dd>
        </dl>
        <button type="button" className="mt-3 min-h-11 text-sm font-extrabold text-teal" onClick={() => onTab("profile")}>
          Voir le profil complet
        </button>
      </section>
    </aside>
  )
}

function BottomNav({ tab, setTab }: { tab: Tab; setTab: (t: Tab) => void }) {
  useStore()
  const sync = useSync()
  const tabs = TABS.filter((x) => x.id !== "board" || sync.board)
  const due = dueIds().length
  return (
    <nav aria-label="Navigation principale" className="fixed inset-x-0 bottom-0 z-20 border-t-2 border-line bg-background safe-b lg:hidden">
      <ul className={`mx-auto grid max-w-xl ${tabs.length > 4 ? "grid-cols-5" : "grid-cols-4"}`}>
        {tabs.map(({ id, label, Icon }) => {
          const on = tab === id
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => setTab(id)}
                aria-current={on ? "page" : undefined}
                className="flex min-h-16 w-full flex-col items-center justify-center gap-0.5 text-xs font-extrabold"
                style={{ color: on ? "var(--teal)" : "var(--muted-foreground)" }}
              >
                <span
                  className="relative grid h-8 w-12 place-items-center rounded-xl border-2 transition-colors"
                  style={{ borderColor: on ? "var(--teal)" : "transparent", background: on ? "var(--teal-soft)" : "transparent" }}
                >
                  <Icon className="size-5" strokeWidth={on ? 2.6 : 2.2} />
                  {id === "review" && due > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 grid min-w-5 place-items-center rounded-full bg-ko px-1 text-xs font-black text-on-ko" aria-label={`${due} à revoir`}>
                      {due > 9 ? "9+" : due}
                    </span>
                  )}
                </span>
                {label}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
