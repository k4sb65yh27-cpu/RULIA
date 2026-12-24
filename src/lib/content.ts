import raw from "@/data/content.json"

export type Quiz = { q: string; o: string[]; a: number; e?: string }
export type Drill =
  | { type: "tf"; q: string; a: boolean; e?: string; step?: string }
  | { type: "cloze" | "mcq"; q: string; o: string[]; a: number; e?: string; step?: string }
  | { type: "order"; q: string; items: string[]; e?: string; step?: string }
  | { type: "match"; q: string; pairs: [string, string][]; e?: string; step?: string }
  /** Repérer le passage à corriger : ctx rappelle les faits, seg découpe la réponse, a désigne le segment fautif. */
  | { type: "spot"; q: string; ctx: string; seg: string[]; a: number; e?: string; step?: string }
export type Exercise = { t: string; c: string; opt?: boolean }
/** Variantes par profil : chemin (« quiz.2 », « notions.3 », « ex.0 », « obj.1 », « titre ») vers la valeur du profil. */
export type Variants = Record<string, Record<string, unknown>>
export type Step = {
  id: string
  cote: string
  titre: string
  bloc: string
  voie: "socle" | "metier" | "expert" | "bonus"
  /** Cran du cadre professionnel (1 Converser à 5 Déléguer). */
  cadre: number
  /** Notions dont le cran dépasse celui de l'étape, par titre. */
  nc?: Record<string, number>
  comp: string[]
  duree: string
  obj: string[]
  notions: [string, string][]
  res: [string, string][]
  ex: Exercise[]
  quiz: Quiz[]
  drills: Drill[]
  /** Voie Métier : profil auquel l'étape appartient. */
  profil?: string
  /** Voie Métier : étape commune à plusieurs profils (pack valorisation). */
  profils?: string[]
  pv?: Variants
}
export type Profil = { id: string; nom: string; court: string; desc: string; bloc: string; voie: string; famille: string; mots?: string[] }
export type Famille = { id: string; nom: string; desc: string }
export type Item = Drill & { id: string; step: string; kind: "quiz" | "drill" | "coach" | "news" }

/** Mise en situation : cinq scènes à choix ; p vaut 2 (bonne décision), 1 (incomplète) ou 0 (erreur). */
export type Scenario = { titre: string; intro: string; scenes: { t: string; q: string; c: { t: string; p: number; r: string }[] }[]; bilan: string }
/** Consigne prête à l'emploi : p contient des variables entre accolades. */
export type Consigne = { t: string; u: string; cadre: number; p: string; v: string }
type Metier = { steps: Step[]; socle?: Record<string, Record<string, unknown>>; scenario: Scenario; consignes: Consigne[] }

const data = raw as unknown as {
  SRC: Record<string, { n: string; u: string }>
  STEPS: Step[]
  GLOSS: Gloss[]
  GLOSS_THEMES: string[]
  COMPS: Comp[]
  LEVELS: string[]
  VOIES: { id: string; nom: string; desc: string; open: string }[]
  CADRES: Record<string, { nom: string; desc: string; ex: string[] }>
  CADRE_NOTE: string
  DEFIS: Defi[]
  NEWS: News[]
  PROFILS: Profil[]
  FAMILLES: Famille[]
  REPERE: Repere
  /** Étapes des voies Métier, chargées à la demande : métier, cote et titre. */
  INDEX: Record<string, { p: string; cote: string; titre: string }>
  SCENARIO: Scenario
}
export type Gloss = { t: string; th: string; d: string; ex: string; step: string }
export type Comp = { id: string; nom: string; desc: string }
export type Defi = { id: string; comp: string; cadre: number; titre: string; consigne: string; critere: string; pv?: Record<string, Partial<Defi>> }
export type News = { week: string; date: string; titre: string; items: { titre: string; texte: string; u: string; statut: string }[]; drills: Drill[] }

export type Repere = { titre: string; intro: string; questions: string[]; avant_titre: string; avant: string[]; cols: { crans: number[]; nom: string; desc: string; ex: string[] }[]; pied: string; regles: string[] }
export const REPERE = data.REPERE
export const SRC = data.SRC
export const PROFILS = data.PROFILS
export const PROFIL_IDS = PROFILS.map((p) => p.id)
export const FAMILLES = data.FAMILLES
export const STEPS = data.STEPS
export const GLOSS = data.GLOSS
export const GLOSS_THEMES = data.GLOSS_THEMES
export const { COMPS, LEVELS, VOIES, CADRES, CADRE_NOTE, DEFIS } = data
/* Les semaines les plus récentes d'abord ; les anciennes restent jouables. */
export const NEWS = [...data.NEWS].sort((a, b) => (a.week < b.week ? 1 : -1))
export const BYID: Record<string, Step> = Object.fromEntries(STEPS.map((s) => [s.id, s]))
export const INDEX = data.INDEX
/** Cote d'une étape, même si le contenu de son métier n'est pas chargé. */
export const coteOf = (id: string) => BYID[id]?.cote ?? INDEX[id]?.cote ?? ""

export type Unit = { name: string; steps: Step[]; color: UnitColor }
export type UnitColor = { base: string; deep: string; soft: string }

/* Une couleur par bloc, en rotation. Aucune teinte violette. */
const COLORS: UnitColor[] = [
  { base: "var(--u1)", deep: "var(--u1-d)", soft: "var(--u1-s)" },
  { base: "var(--u2)", deep: "var(--u2-d)", soft: "var(--u2-s)" },
  { base: "var(--u3)", deep: "var(--u3-d)", soft: "var(--u3-s)" },
  { base: "var(--u4)", deep: "var(--u4-d)", soft: "var(--u4-s)" },
]

/* ---------- Profil métier ----------
 * Le contenu commun a une valeur de base ; une étape ou un défi peut porter des variantes par profil (pv).
 * applyProfil réécrit en place les étapes, les défis, les questions et les listes dérivées :
 * les écrans qui lisent ces tableaux au rendu suivent le profil sans autre changement.
 */
const clone = <T,>(o: T): T => JSON.parse(JSON.stringify(o))
const BASE: Record<string, Step> = Object.fromEntries(STEPS.map((s) => [s.id, clone(s)]))
const BASE_DEFIS = clone(DEFIS)
function setPath(o: any, path: string, v: unknown) {
  const ks = path.split(".")
  for (const k of ks.slice(0, -1)) o = o[Array.isArray(o) ? +k : k]
  const last = ks[ks.length - 1]
  o[Array.isArray(o) ? +last : last] = clone(v)
}
/** Étapes du parcours pour le profil courant (hors bonus) : Socle, Métier du profil, Expert. */
export const MAIN: Step[] = []
/** Étapes visibles pour le profil courant, bonus compris. */
export const VIS: Step[] = []
export const UNITS: Unit[] = []
export const ITEMS: Record<string, Item> = {}
export let PROFIL = ""
/** Métier appliqué tant qu'aucun n'est choisi. */
export const DEFAUT = "autre"
export const profilOf = (id: string) => PROFILS.find((p) => p.id === id)

export function applyProfil(p: string) {
  PROFIL = PROFIL_IDS.includes(p) ? p : ""
  const key = PROFIL || DEFAUT
  STEPS.forEach((s) => {
    const b = BASE[s.id]
    for (const k of ["titre", "obj", "notions", "ex", "quiz", "drills"] as const) (s as any)[k] = clone((b as any)[k])
    for (const [path, v] of Object.entries(b.pv?.[key] || {})) setPath(s, path, v)
  })
  DEFIS.forEach((d, i) => Object.assign(d, clone(BASE_DEFIS[i]), clone(BASE_DEFIS[i].pv?.[key] || {})))
  const vis = STEPS.filter((s) => s.voie !== "metier" || s.profil === key || !!s.profils?.includes(key))
  VIS.splice(0, VIS.length, ...vis)
  MAIN.splice(0, MAIN.length, ...vis.filter((s) => s.voie !== "bonus"))
  UNITS.length = 0
  for (const s of vis) {
    const u = UNITS[UNITS.length - 1]
    if (!u || u.name !== s.bloc) UNITS.push({ name: s.bloc, steps: [s], color: COLORS[UNITS.length % COLORS.length] })
    else u.steps.push(s)
  }
  /* Les questions de toutes les étapes restent connues (révision espacée d'un ancien profil). */
  for (const k of Object.keys(ITEMS)) if (k.startsWith("q:") || k.startsWith("d:")) delete ITEMS[k]
  for (const s of STEPS) {
    s.quiz.forEach((q, i) => {
      const id = `q:${s.id}:${i}`
      ITEMS[id] = { id, step: s.id, kind: "quiz", type: "mcq", q: q.q, o: q.o, a: q.a, e: q.e }
    })
    s.drills.forEach((d, i) => {
      const id = `d:${s.id}:${i}`
      ITEMS[id] = { ...d, id, step: s.id, kind: "drill" } as Item
    })
  }
}
applyProfil("")

/* ---------- Contenu des métiers, un fichier par métier chargé à la demande ---------- */
const FILES = import.meta.glob<Metier>("../data/metiers/*.json", { import: "default" })
const LOADED: Record<string, Metier> = {}
export const metierCharge = (id: string) => !!LOADED[id]
export const scenarioOf = (id: string): Scenario | undefined => (id === "socle" ? data.SCENARIO : LOADED[id]?.scenario)
export const consignesOf = (id: string): Consigne[] => LOADED[id]?.consignes ?? []
/** Charge les métiers demandés. Renvoie true si au moins un contenu nouveau est arrivé (applyProfil est alors rejoué). */
export async function chargerMetiers(ids: string[]): Promise<boolean> {
  const todo = [...new Set(ids)].filter((id) => PROFIL_IDS.includes(id) && !LOADED[id])
  const lots = await Promise.all(todo.map(async (id) => [id, await FILES[`../data/metiers/${id}.json`]()] as const))
  let neuf = false
  for (const [id, m] of lots) {
    if (LOADED[id]) continue
    LOADED[id] = m
    /* Variantes du Socle propres au métier, ajoutées à celles du tronc commun. */
    for (const [sid, v] of Object.entries(m.socle ?? {})) {
      const b = BASE[sid]
      b.pv = { ...b.pv, [id]: { ...b.pv?.[id], ...v } }
    }
    neuf = true
    /* Les étapes Métier se placent avant l'étape commune au pack et la voie Expert. */
    const at = STEPS.findIndex((s) => s.voie !== "socle" && !s.profil)
    const steps = clone(m.steps)
    for (const s of steps) {
      BASE[s.id] = clone(s)
      BYID[s.id] = s
    }
    STEPS.splice(at, 0, ...steps)
  }
  if (neuf) applyProfil(PROFIL)
  return neuf
}
/** Métiers dont le contenu est nécessaire à une progression : le métier choisi et ceux dont des questions sont en révision. */
export function metiersUtiles(profil: string, srs: Record<string, unknown>) {
  const out = new Set([PROFIL_IDS.includes(profil) ? profil : DEFAUT])
  for (const k of Object.keys(srs)) {
    const p = INDEX[k.split(":")[1]]?.p
    if (p) out.add(p)
  }
  return [...out]
}
export const unitOf = (id: string) => UNITS.find((u) => u.steps.some((s) => s.id === id))!

for (const w of NEWS)
  w.drills.forEach((d, i) => {
    const id = `n:${w.week}:${i}`
    ITEMS[id] = { ...d, id, step: "", kind: "news" } as Item
  })

export function validDrill(d: unknown): d is Drill {
  const x = d as Record<string, unknown>
  if (!x || typeof x !== "object" || typeof x.q !== "string") return false
  if (x.type === "tf") return typeof x.a === "boolean"
  if (x.type === "cloze" || x.type === "mcq")
    return Array.isArray(x.o) && x.o.length > 1 && typeof x.a === "number" && x.a >= 0 && x.a < x.o.length
  if (x.type === "order") return Array.isArray(x.items) && x.items.length > 1
  if (x.type === "match")
    return Array.isArray(x.pairs) && x.pairs.length > 1 && x.pairs.every((p) => Array.isArray(p) && p.length === 2)
  if (x.type === "spot") return Array.isArray(x.seg) && x.seg.length > 1 && typeof x.ctx === "string" && typeof x.a === "number" && x.a >= 0 && x.a < x.seg.length
  return false
}
