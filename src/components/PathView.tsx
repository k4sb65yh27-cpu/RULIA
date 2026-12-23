import { toast } from "sonner"
import { Mascot } from "@/components/Mascot"
import { useEffect, useRef, useState } from "react"
import { WifiOff } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { BookOpen, Check, ChevronRight, ClipboardCheck, Compass, Lock, MessagesSquare, Star, Trophy } from "lucide-react"
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import { BYID, DEFAUT, PROFIL, UNITS, VOIES, profilOf, scenarioOf, type Step, type Unit } from "@/lib/content"
import { CadreNote } from "@/components/CadreNote"
import { NAME_NODE, NODE_KINDS, XP, chargerContenu, contenuManque, beyondCadre, fait, currentNode, nodeDone, peek, unlocked, useStore, validated, voieOpen, type NodeKind } from "@/lib/store"
import { sfx } from "@/lib/sound"

const ICON: Record<NodeKind, typeof Star> = { notions: BookOpen, lecon: Star, ex: ClipboardCheck, exam: Trophy }
const SHORT: Record<NodeKind, string> = { notions: "Notions", lecon: "Leçon", ex: "Exercices", exam: "Examen" }
/* Décalage horizontal des nœuds : un serpentin régulier. */
const OFFS = [0, 52, 78, 52, 0, -52, -78, -52]

export type Go = (a: { kind: NodeKind | "guide"; step: Step; tab?: string }) => void

export function PathView({ onGo, onSituation, onTest }: { onGo: Go; onSituation: (id: string) => void; onTest: () => void }) {
  const root = useStore()
  const cur = currentNode()
  const [open, setOpen] = useState<{ step: Step; kind: NodeKind } | null>(null)
  const curRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    /* Au tout début, le haut de la page reste visible : le test de positionnement y est proposé. */
    if (root.state.xp > 0) curRef.current?.scrollIntoView({ block: "center", behavior: "auto" })
  }, [])

  let n = 0
  return (
    <div className="mx-auto w-full max-w-xl pb-10 lg:pt-4">
      <nav aria-label="Aller à une voie" className="mx-4 mt-4 grid grid-cols-3 gap-2">
        {VOIES.map((v) => (
          <button key={v.id} type="button" className="min-h-11 rounded-xl border-2 border-b-4 border-line bg-card text-sm font-extrabold" onClick={() => document.getElementById(`voie-${v.id}`)?.scrollIntoView({ block: "start", behavior: "auto" })}>
            {v.nom}
          </button>
        ))}
      </nav>
      <Nouveautes />
      {!root.state.defis["test:socle"] && (root.state.defis["test:encours"] || !UNITS.some((u) => u.steps.some(validated))) && (
        <button type="button" onClick={onTest} className="tile mx-4 mt-4 !w-auto">
          <Compass className="size-7 shrink-0 text-teal" aria-hidden="true" />
          <span className="flex-1">
            <span className="block font-black">{root.state.defis["test:encours"] ? "Reprendre le test" : "Déjà à l'aise avec un assistant ?"}</span>
            <span className="block text-sm font-semibold text-muted-foreground">{root.state.defis["test:encours"] ? "Les étapes déjà réussies sont conservées." : "Un test de 5 à 8 minutes vous évite les étapes déjà acquises."}</span>
          </span>
          <ChevronRight className="size-5 shrink-0" aria-hidden="true" />
        </button>
      )}
      {contenuManque && (
        <section role="status" className="mx-4 mt-4 rounded-2xl border-2 border-line p-4">
          <p className="flex items-center gap-2 font-black"><WifiOff className="size-5 shrink-0" aria-hidden="true" /> La voie de votre métier n'a pas pu être chargée</p>
          <p className="mt-1 text-sm">Le Socle reste utilisable. La voie Métier arrivera dès le retour du réseau.</p>
          <button type="button" className="tile mt-3 justify-center" onClick={() => void chargerContenu()}>Réessayer</button>
        </section>
      )}
      {UNITS.map((u, ui) => (
        <section key={u.name} aria-label={`Bloc ${u.name}`} className="mb-8">
          {u.steps[0].voie !== UNITS[ui - 1]?.steps[0].voie && <VoieIntro voie={u.steps[0].voie} />}
          <UnitBanner u={u} />
          {u.steps.map((s) => {
            const open_ = unlocked(s)
            return (
              <div key={s.id} className="mt-6 px-4">
                <button
                  type="button"
                  onClick={() => onGo({ kind: "guide", step: s })}
                  className="mx-auto flex w-full max-w-sm items-center gap-3 rounded-xl px-2 py-1.5 text-left hover:bg-secondary"
                >
                  <span className="h-0.5 flex-1 bg-line" />
                  <span className="text-center">
                    <span className="block text-sm font-bold text-muted-foreground">
                      Étape {s.cote}
                      {s.id === "bonus" ? " · facultative" : ""}
                    </span>
                    {beyondCadre(s) && <span className="mt-0.5 block"><CadreNote cadre={s.cadre} compact /></span>}
                    <span className={`block font-extrabold ${open_ ? "" : "text-muted-foreground"}`}>{s.titre}</span>
                  </span>
                  <span className="h-0.5 flex-1 bg-line" />
                </button>
                <div className="relative mt-12 flex flex-col items-center gap-[68px]">
                  {NODE_KINDS.map((k) => {
                    const off = OFFS[n++ % OFFS.length]
                    const isCur = !!cur && cur.step.id === s.id && cur.kind === k
                    return (
                      <PathNode
                        key={k}
                        ref={isCur ? curRef : undefined}
                        u={u}
                        kind={k}
                        off={off}
                        done={nodeDone(s, k)}
                        locked={!open_}
                        current={isCur}
                        big={k === "exam"}
                        onClick={() => {
                          sfx.tap()
                          toast.dismiss()
                          setOpen({ step: s, kind: k })
                        }}
                      />
                    )
                  })}
                </div>
              </div>
            )
          })}
          {u.steps[0].voie !== UNITS[ui + 1]?.steps[0].voie && ["socle", "metier"].includes(u.steps[0].voie) && (
            <SituationTile id={u.steps[0].voie === "socle" ? "socle" : PROFIL || DEFAUT} onOpen={onSituation} />
          )}
        </section>
      ))}

      <Drawer open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DrawerContent className="safe-b lg:!right-auto lg:!left-[calc(50%-270px)] lg:w-[540px] lg:border-x">
          {open && <NodeSheet step={open.step} kind={open.kind} onGo={(a) => { setOpen(null); onGo(a) }} />}
        </DrawerContent>
      </Drawer>
    </div>
  )
}

function SituationTile({ id, onOpen }: { id: string; onOpen: (id: string) => void }) {
  const sc = scenarioOf(id)
  if (!sc) return null
  return (
    <button type="button" onClick={() => onOpen(id)} className="tile mx-4 mt-16 !w-auto" data-state={fait(`sim:${id}`) ? "good" : undefined}>
      <MessagesSquare className="size-7 shrink-0" aria-hidden="true" />
      <span className="flex-1">
        <span className="block text-sm font-bold opacity-75">Mise en situation{fait(`sim:${id}`) ? " · terminée" : ` · +${XP.sim} XP`}</span>
        <span className="block font-black">{sc.titre}</span>
      </span>
      <ChevronRight className="size-5 shrink-0" aria-hidden="true" />
    </button>
  )
}

function VoieIntro({ voie }: { voie: string }) {
  const v = VOIES.find((x) => x.id === voie)
  if (!v) return null
  const open = voieOpen(voie)
  /* Voie Métier : titre et description du profil choisi. */
  const p = voie === "metier" ? profilOf(PROFIL || DEFAUT) : undefined
  return (
    <div id={`voie-${voie}`} className="mx-4 mt-8 mb-2 scroll-mt-20 first:mt-4">
      <h2 className="text-2xl font-black">Voie {v.nom}{p ? ` · ${p.court}` : ""}</h2>
      <p className="mt-1 text-[0.95rem] text-muted-foreground">
        {p ? p.voie : v.desc} {!open && <span className="font-extrabold text-foreground">{v.open}</span>}
      </p>
    </div>
  )
}

function UnitBanner({ u }: { u: Unit }) {
  const total = u.steps.length
  const [voie, title] = /\s: /.test(u.name) ? u.name.split(/\s: /) : ["", u.name]
  const done = u.steps.filter(validated).length
  return (
    <div className="sticky top-[60px] z-10 bg-background/95 px-4 pt-3 pb-1 backdrop-blur-sm xl:top-0 xl:pt-5">
      <div
        className="flex items-center justify-between gap-3 rounded-2xl px-4 py-3"
        style={{ color: "var(--on-unite)", background: u.color.base, borderBottom: `4px solid ${u.color.deep}` }}
      >
        <div className="min-w-0">
          <p className="text-xs font-black tracking-widest uppercase">
            {voie ? `${voie} · ` : ""}
            {total > 1 ? `Étapes ${u.steps[0].cote} à ${u.steps[total - 1].cote}` : `Étape ${u.steps[0].cote}`}
          </p>
          <h2 className="truncate text-lg font-black first-letter:uppercase">{title}</h2>
        </div>
        <span className="shrink-0 rounded-full px-2.5 py-1 text-sm font-black tabular-nums" style={{ background: `color-mix(in srgb, ${u.color.deep} var(--pastille), transparent)` }} aria-label={`${done} étape${done > 1 ? "s" : ""} validée${done > 1 ? "s" : ""} sur ${total}`}>
          {done}/{total}
        </span>
      </div>
    </div>
  )
}

type NodeProps = {
  u: Unit
  kind: NodeKind
  off: number
  done: boolean
  locked: boolean
  current: boolean
  big: boolean
  onClick: () => void
  ref?: React.Ref<HTMLButtonElement>
}
function PathNode({ u, kind, off, done, locked, current, big, onClick, ref }: NodeProps) {
  const reduce = useReducedMotion()
  const Icon = done ? Check : locked ? Lock : ICON[kind]
  const size = big ? 80 : 70
  const bg = locked ? "var(--line)" : done ? "var(--sun)" : u.color.base
  const deep = locked ? "var(--line-deep)" : done ? "var(--sun-deep)" : u.color.deep
  const label = `${NAME_NODE[kind]}${done ? ", terminé" : locked ? ", verrouillé" : current ? ", à faire maintenant" : ""}`
  return (
    <div className="relative" style={{ transform: `translateX(${off}px)` }}>
      {current && (
        <motion.div
          initial={reduce ? false : { y: 6, opacity: 0 }}
          animate={reduce ? { opacity: 1 } : { y: [0, -5, 0], opacity: 1 }}
          transition={reduce ? undefined : { y: { repeat: Infinity, duration: 1.8, ease: "easeInOut" }, opacity: { duration: 0.3 } }}
          className="absolute -top-11 left-1/2 z-10 -translate-x-1/2 rounded-xl border-2 border-line bg-card px-3 py-1.5 text-sm font-black tracking-wider whitespace-nowrap uppercase"
          style={{ color: u.color.base }}
        >
          Commencer
          <span className="absolute -bottom-[7px] left-1/2 size-3 -translate-x-1/2 rotate-45 border-r-2 border-b-2 border-line bg-card" />
        </motion.div>
      )}
      {current && (
        <div className="pointer-events-none absolute -top-1" style={off > 0 ? { right: 110 } : { left: 110 }}>
          <Mascot size={78} greet interactive />
        </div>
      )}
      {current && (
        <span
          aria-hidden="true"
          className="absolute -inset-[7px] rounded-full border-[5px]"
          style={{ borderColor: "var(--line)", borderBottomWidth: 8 }}
        />
      )}
      <button
        ref={ref}
        type="button"
        onClick={onClick}
        aria-label={label}
        className="relative grid place-items-center rounded-full transition-[transform,border-bottom-width] duration-75 active:translate-y-[4px] active:[border-bottom-width:2px]"
        style={{
          width: size,
          height: size - 6,
          background: bg,
          borderBottom: `7px solid ${deep}`,
          color: locked ? "var(--muted-foreground)" : done ? "var(--on-sun)" : "var(--on-unite)",
        }}
      >
        <Icon className={big ? "size-9" : "size-8"} strokeWidth={done ? 3.5 : 2.5} fill={kind === "lecon" && !done && !locked ? "currentColor" : "none"} />
      </button>
      <span className="absolute top-full left-1/2 mt-1 -translate-x-1/2 text-[13px] font-extrabold whitespace-nowrap text-muted-foreground" aria-hidden="true">
        {SHORT[kind]}
      </span>
    </div>
  )
}

function NodeSheet({ step, kind, onGo }: { step: Step; kind: NodeKind; onGo: Go }) {
  const open = unlocked(step)
  const cur = currentNode()
  const x = peek(step.id)
  const done = nodeDone(step, kind)
  const nq = step.drills.length
  const req = step.ex.filter((e) => !e.opt).length
  if (x.acquis && !x.passed)
    return (
      <div className="mx-auto w-full max-w-md px-5 pb-6">
        <DrawerHeader className="px-0 text-left">
          <p className="text-sm font-bold text-muted-foreground">Étape {step.cote} · {step.titre}</p>
          <DrawerTitle className="text-2xl font-black">Acquise par le test</DrawerTitle>
          <DrawerDescription className="text-[0.95rem] font-semibold">Vous pouvez quand même suivre la leçon ou passer l'examen : le score figurera dans votre attestation.</DrawerDescription>
        </DrawerHeader>
        <div className="grid gap-3">
          <button type="button" onClick={() => onGo({ kind, step })} className="btn3d w-full">{NAME_NODE[kind] === "Examen de validation" ? "Passer l'examen" : NAME_NODE[kind]}</button>
          <button type="button" onClick={() => onGo({ kind: "guide", step })} className="min-h-11 font-extrabold text-teal">Guide de l'étape</button>
        </div>
      </div>
    )
  const desc: Record<NodeKind, string> = {
    notions: `${step.notions.length} fiches à lire, une à la fois. +${XP.notions} XP la première fois.`,
    lecon: `${nq} questions, 5 vies. +${XP.lesson} XP par bonne réponse au premier essai.${x.lessons ? ` Leçons terminées : ${x.lessons}.` : ""}`,
    ex: `${req} exercice${req > 1 ? "s" : ""} à faire dans votre assistant, puis à cocher. C'est là que la méthode s'ancre ; ils ne bloquent pas la suite. +${XP.ex} XP chacun.`,
    exam: `${step.quiz.length} questions, réussite à 80 %. +${XP.exam} XP, +${XP.perfect} XP sans faute.${x.best ? ` Meilleur score : ${Math.round(x.best * 100)} %.` : ""}`,
  }
  const cta: Record<NodeKind, string> = {
    notions: done ? "Relire" : "Lire les notions",
    lecon: done ? "Refaire une leçon" : "Commencer",
    ex: "Voir les exercices",
    exam: x.passed ? "Repasser l'examen" : "Passer l'examen",
  }
  return (
    <div className="mx-auto w-full max-w-md px-5 pb-6">
      <DrawerHeader className="px-0 text-left">
        <p className="text-xs font-black tracking-widest text-muted-foreground uppercase">
          Étape {step.cote} · {step.titre}
        </p>
        <DrawerTitle className="text-2xl font-black">{NAME_NODE[kind]}</DrawerTitle>
        <DrawerDescription className="text-[0.95rem] font-semibold">
          {open ? desc[kind] : locked(step)}
        </DrawerDescription>
      </DrawerHeader>
      {beyondCadre(step) && kind !== "notions" && (
        <div className="mb-4">
          <CadreNote cadre={step.cadre} />
        </div>
      )}
      <div className="grid gap-3">
        {open ? (
          <button type="button" onClick={() => onGo({ kind, step })} className="btn3d w-full">
            {cta[kind]}
          </button>
        ) : (
          cur && (
            <button type="button" onClick={() => onGo({ kind: cur.kind, step: cur.step })} className="btn3d w-full">
              Continuer {cur.step.cote}
            </button>
          )
        )}
        <button type="button" onClick={() => onGo({ kind: "guide", step })} className="btn3d w-full" style={{ "--c": "var(--card)", "--cd": "var(--line)", "--fg": "var(--teal)", border: "2px solid var(--line)", borderBottomWidth: 4 } as React.CSSProperties}>
          Guide de l'étape
        </button>
      </div>
    </div>
  )
}

function locked(s: Step) {
  if (s.voie === "metier") {
    const m = ["so2", "so4"].map((id) => BYID[id]).filter((x) => x && !validated(x))
    if (m.length) return `S'ouvre après ${m.length > 1 ? "les étapes S2 et S4" : `l'étape ${m[0].cote}`}. Le mode libre du profil ouvre tout.`
  }
  if (!voieOpen(s.voie)) return `${VOIES.find((v) => v.id === s.voie)?.open ?? ""} Le mode libre du profil ouvre tout.`
  return "Validez l'étape précédente de cette voie pour ouvrir celle-ci, ou activez le mode libre dans le profil."
}

/** Avis affichés au-dessus du chemin quand des étapes s'ajoutent après la dernière étape validée. Un seul à la fois, mémorisé sur l'appareil une fois lu. */
const NOUVEAUTES = [
  {
    cle: "parcours-ia-nouveautes-2026-11-27",
    avant: "so10",
    cible: "so11",
    texte:
      "Deux étapes s'ajoutent à la fin du Socle : S11, obtenir le bon résultat en un minimum d'échanges, et S12, gérer ses tokens et ses limites d'usage. Vos acquis sont conservés. Les compétences Formuler, Dialoguer, Comprendre et Organiser comptent désormais ces étapes pour le niveau Autonomie. Le glossaire passe aussi à 69 termes.",
  },
  {
    cle: "parcours-ia-nouveautes-2026-12-03",
    avant: "so12",
    cible: "so13",
    texte:
      "Une étape s'ajoute à la fin du Socle : S13, les réflexes qui changent le résultat (corriger à la source, ne pas souffler la réponse, marquer le texte collé, savoir ce qui sort de la conversation, contourner les détecteurs d'IA). Vos acquis sont conservés. Les compétences Dialoguer, Vérifier et Protéger comptent désormais cette étape pour le niveau Autonomie. Quatre défis et trois termes du glossaire s'ajoutent.",
  },
]
const vue = (cle: string) => {
  try {
    return !!localStorage.getItem(cle)
  } catch {
    return true
  }
}
function Nouveautes() {
  const [, maj] = useState(0)
  const n = NOUVEAUTES.find(
    (x) => !vue(x.cle) && BYID[x.avant] && validated(BYID[x.avant]) && BYID[x.cible] && !validated(BYID[x.cible]),
  )
  if (!n) return null
  return (
    <section aria-label="Nouveautés" className="mx-4 mt-4 rounded-2xl border-2 border-line p-4">
      <h2 className="font-black">Nouveautés</h2>
      <p className="mt-1 text-sm leading-relaxed">{n.texte}</p>
      <button
        type="button"
        className="tile mt-3 w-full justify-center"
        onClick={() => {
          try {
            localStorage.setItem(n.cle, "1")
          } catch {
            /* stockage indisponible */
          }
          maj((k) => k + 1)
        }}
      >
        Compris
      </button>
    </section>
  )
}
