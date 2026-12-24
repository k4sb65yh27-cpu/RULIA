import { useSyncExternalStore } from "react"
import { BYID, DEFIS, ITEMS, MAIN, NEWS, PROFIL, PROFIL_IDS, STEPS, VIS, applyProfil, chargerMetiers, metiersUtiles, validDrill, type Item, type Step } from "./content"

/* Clé d'origine conservée : les progressions déjà enregistrées restent lisibles. */
export const KEY = "parcours-ia-juriste-v2"
export const RANKS: [number, string][] = [
  [0, "Débutant"],
  [150, "Utilisateur régulier"],
  [400, "Utilisateur confirmé"],
  [700, "Référent prompts"],
  [1000, "Architecte d'agents"],
  [1300, "Expert IA de l'équipe"],
]
export const INTERVALS = [1, 2, 4, 8, 16]
export const GOALS = [10, 20, 30, 50]
export const XP = { lesson: 10, review: 5, ex: 20, exam: 50, perfect: 20, step: 30, notions: 5, defi: 15, sim: 20, atelier: 10 }
export const HEARTS = 5

export type StepState = {
  ex: Record<string, boolean>
  best: number
  passed: boolean
  date: string
  lessons: number
  xpEx: Record<string, boolean>
  perfect: boolean
  val: boolean
  notions: boolean
  /** Passages d'examen jusqu'à la réussite. */
  essais?: number
  /** Étape acquise par le test de positionnement. */
  acquis?: boolean
}
export type Srs = { box: number; due: string; seen: number; ok: number; ko: number }
/**
 * cadre : cran du cadre professionnel, 0 aucun outil, 1 Converser, 2 Joindre, 3 Intégrer, 4 Connecter, 5 Déléguer.
 * echelle : cran confirmé sur l'échelle en six crans (faux pour une progression de l'ancienne échelle 1 à 3, reprise puis à confirmer).
 * theme, texte : apparence et taille du texte (0 normale, 1 grande, 2 très grande).
 * ouvres : la série ne compte que les jours du lundi au vendredi.
 * profil : métier choisi à l'ouverture (vide tant qu'il n'est pas choisi).
 */
export type Settings = { sound: boolean; haptics: boolean; cadre: number; echelle: boolean; outil: string; profil: string; theme: "auto" | "clair" | "sombre"; texte: number; ouvres: boolean }
export type State = {
  updatedAt: number
  xp: number
  /** gels : jours de protection en réserve, un gagné tous les sept jours de série, deux au plus. */
  streak: { count: number; lastDay: string; gels: number }
  daily: { day: string; xp: number; goal: number }
  steps: Record<string, StepState>
  srs: Record<string, Srs>
  free: boolean
  /** Date de la dernière remise à zéro. */
  raz?: number
  settings: Settings
  defis: Record<string, string>
}
export type Answer = { t: number; step: string; item: string; kind: string; ok: boolean }
export type Plan = { week?: string; message?: string; focus?: string[]; drills?: unknown[] }
export type Root = { state: State; notes: Record<string, string | number>; answers: Record<string, { items: Answer[] }>; plan: Plan | null; journal: unknown; tutor: unknown }

/* ---------- Dates ---------- */
const pad = (n: number) => (n < 10 ? "0" : "") + n
export const dayStr = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const today = () => dayStr(new Date())
export function addDays(day: string, n: number) {
  const p = day.split("-")
  return dayStr(new Date(+p[0], +p[1] - 1, +p[2] + n))
}
const isObj = (o: unknown): o is Record<string, any> => !!o && typeof o === "object" && !Array.isArray(o)
/** Lecture d'un JSON externe (fichier importé, serveur) sans les clés qui modifient les prototypes. */
const BAD_KEYS = new Set(["__proto__", "constructor", "prototype"])
export const safeParse = (text: string): any => JSON.parse(text, (k, v) => (BAD_KEYS.has(k) ? undefined : v))

/* ---------- Normalisation (compatible avec la V2 publiée sur claude.ai) ---------- */
function blankState(): State {
  return {
    updatedAt: 0,
    xp: 0,
    streak: { count: 0, lastDay: "", gels: 1 },
    daily: { day: today(), xp: 0, goal: 20 },
    steps: {},
    srs: {},
    free: false,
    settings: { sound: true, haptics: true, cadre: 1, echelle: false, outil: "", profil: "", theme: "auto", texte: 0, ouvres: false },
    defis: {},
  }
}
/* Un tableau (objet à clés 0, 1, 2 repassé par PHP) redevient un objet. */
const dict = (o: unknown): Record<string, any> => (o && typeof o === "object" ? { ...(o as object) } : {})
const jour = (d: unknown) => (typeof d === "string" && /^\d{4}-\d{2}-\d{2}/.test(d) ? d.slice(0, 10) : "")
export const normAnswers = (o: unknown): Root["answers"] => {
  const out: Root["answers"] = {}
  for (const [d, v] of Object.entries(dict(o))) if (jour(d) && isObj(v) && Array.isArray(v.items)) out[d] = { items: v.items.filter(isObj) as any }
  return out
}
export function normState(o: unknown): State {
  const b = blankState()
  if (!isObj(o)) return b
  b.updatedAt = +o.updatedAt || 0
  b.xp = Math.max(0, +o.xp || 0)
  if (isObj(o.streak)) b.streak = { count: +o.streak.count || 0, lastDay: String(o.streak.lastDay || ""), gels: Math.min(2, Math.max(0, Number.isFinite(+o.streak.gels) ? +o.streak.gels : 1)) }
  if (isObj(o.daily))
    b.daily = {
      day: String(o.daily.day || today()),
      xp: +o.daily.xp || 0,
      goal: GOALS.includes(+o.daily.goal) ? +o.daily.goal : 20,
    }
  if (isObj(o.steps))
    for (const k of Object.keys(o.steps)) {
      const x = o.steps[k]
      if (!isObj(x)) continue
      b.steps[k] = {
        ex: dict(x.ex),
        best: +x.best || 0,
        passed: !!x.passed,
        date: jour(x.date),
        lessons: +x.lessons || 0,
        xpEx: dict(x.xpEx),
        perfect: !!x.perfect,
        val: !!x.val || !!x.passed || !!x.acquis,
        notions: !!x.notions,
        ...(x.acquis ? { acquis: true } : {}),
        ...(+x.essais > 0 ? { essais: +x.essais } : {}),
      }
    }
  if (isObj(o.srs))
    for (const k of Object.keys(o.srs)) {
      const e = o.srs[k]
      if (!isObj(e)) continue
      b.srs[k] = { box: Math.min(5, Math.max(1, +e.box || 1)), due: String(e.due || today()), seen: +e.seen || 0, ok: +e.ok || 0, ko: +e.ko || 0 }
    }
  b.free = !!o.free
  if (+o.raz > 0) b.raz = +o.raz
  if (isObj(o.settings))
    b.settings = {
      sound: o.settings.sound !== false,
      haptics: o.settings.haptics !== false,
      cadre: cranLu(o.settings),
      echelle: o.settings.echelle === true,
      outil: o.settings.outil === "Le Chat" ? "Vibe (Mistral)" : typeof o.settings.outil === "string" ? o.settings.outil.slice(0, 40) : "",
      profil: PROFIL_IDS.includes(o.settings.profil) ? o.settings.profil : "",
      theme: o.settings.theme === "clair" || o.settings.theme === "sombre" ? o.settings.theme : "auto",
      texte: [1, 2].includes(+o.settings.texte) ? +o.settings.texte : 0,
      ouvres: o.settings.ouvres === true,
    }
  if (isObj(o.defis)) for (const k of Object.keys(o.defis)) b.defis[k] = String(o.defis[k])
  return b
}

/** Ancienne échelle (1 navigateur, 2 connecteurs et applications, 3 API, code et agents) reportée sur les six crans. */
const ANCIEN_CADRE: Record<number, number> = { 1: 2, 2: 4, 3: 5 }
function cranLu(o: Record<string, any>) {
  const c = +o.cadre
  if (o.echelle === true) return Number.isInteger(c) && c >= 0 && c <= 5 ? c : 1
  return ANCIEN_CADRE[c] ?? 1
}

/* ---------- Magasin ---------- */
let R: Root = { state: blankState(), notes: {}, answers: {}, plan: null, journal: null, tutor: null }
let version = 0
const listeners = new Set<() => void>()

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return
    const o = JSON.parse(raw)
    R = {
      state: normState(o.state),
      notes: isObj(o.notes) ? o.notes : {},
      answers: normAnswers(o.answers),
      plan: isObj(o.plan) ? o.plan : null,
      journal: o.journal ?? null,
      tutor: o.tutor ?? null,
    }
  } catch {
    /* stockage indisponible : la séance fonctionne sans mémoire */
  }
}
load()
applyProfil(R.state.settings.profil)
registerCoach()

/** Vrai quand le fichier du métier n'a pas pu être chargé (hors connexion, avant la mise en cache). */
export let contenuManque = false
if (typeof window !== "undefined") window.addEventListener("online", () => contenuManque && void chargerContenu())
/** Charge le contenu des métiers utiles, puis rafraîchit les écrans. L'échec (hors connexion avant la mise en cache) laisse le Socle utilisable. */
export async function chargerContenu(profil = R.state.settings.profil) {
  try {
    const neuf = await chargerMetiers(metiersUtiles(profil, R.state.srs))
    if (neuf || contenuManque) {
      contenuManque = false
      emit()
    }
    return true
  } catch {
    contenuManque = true
    emit()
    return false
  }
}

function save() {
  R.state.updatedAt = Date.now()
  try {
    localStorage.setItem(KEY, JSON.stringify(R))
  } catch {
    /* navigation privée ou quota plein */
  }
}
/* Deux onglets ouverts : l'enregistrement de l'un est repris par l'autre, qui sinon l'écraserait au geste suivant. */
if (typeof window !== "undefined")
  window.addEventListener("storage", (e) => {
    if (e.key !== KEY || !e.newValue) return
    load()
    applyProfil(R.state.settings.profil)
    registerCoach()
    emit()
    void chargerContenu()
  })
function emit() {
  version++
  listeners.forEach((l) => l())
}
const commitHooks = new Set<() => void>()
/** Appelé après chaque enregistrement local (synchronisation par compte). */
export const onCommit = (f: () => void) => (commitHooks.add(f), () => commitHooks.delete(f))
export function commit() {
  save()
  emit()
  commitHooks.forEach((f) => f())
}
/** Remplace toute la sauvegarde (après fusion avec le serveur), sans relancer la synchronisation. */
export function replaceRoot(o: any) {
  R = {
    state: normState(o?.state),
    notes: isObj(o?.notes) ? o.notes : {},
    answers: isObj(o?.answers) ? o.answers : {},
    plan: isObj(o?.plan) ? o.plan : null,
    journal: o?.journal ?? null,
    tutor: o?.tutor ?? null,
  }
  applyProfil(R.state.settings.profil)
  registerCoach()
  try {
    localStorage.setItem(KEY, JSON.stringify(R))
  } catch {
    /* stockage indisponible */
  }
  emit()
  void chargerContenu()
}
export function useStore() {
  useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => version,
  )
  return R
}
export const getRoot = () => R

/* ---------- Lecture ---------- */
const S = () => R.state
export function st(id: string): StepState {
  return (S().steps[id] ||= { ex: {}, best: 0, passed: false, date: "", lessons: 0, xpEx: {}, perfect: false, val: false, notions: false })
}
export const peek = (id: string): StepState =>
  S().steps[id] || { ex: {}, best: 0, passed: false, date: "", lessons: 0, xpEx: {}, perfect: false, val: false, notions: false }
export const exDone = (s: Step) => s.ex.every((e, i) => e.opt || peek(s.id).ex[i])
/** L'examen réussi (ou le test de positionnement) valide l'étape. Les exercices pratiques, déclaratifs, rapportent des XP sans bloquer la suite. */
export const validated = (s: Step) => !!peek(s.id).acquis || !!peek(s.id).passed
/* Seuils d'ouverture des voies. L'ancienne étape 05 validée ouvre aussi la voie Expert : les acquis de la V2 restent. */
const GATE: Record<string, () => boolean> = {
  socle: () => true,
  metier: () => !!BYID.so4 && validated(BYID.so4) && validated(BYID.so2),
  expert: () => (!!BYID.so6 && validated(BYID.so6)) || !!S().steps.s5?.passed,
  bonus: () => true,
}
export const voieOpen = (v: string) => S().free || (GATE[v] ?? GATE.socle)()
export function unlocked(s: Step) {
  if (S().free || s.voie === "bonus") return true
  const same = MAIN.filter((x) => x.voie === s.voie)
  const i = same.indexOf(s)
  return i <= 0 ? voieOpen(s.voie) : validated(same[i - 1])
}
export function currentStep() {
  return MAIN.find((s) => unlocked(s) && !validated(s)) || null
}
/** Au-delà du cadre professionnel réglé dans le profil. */
export const beyondCadre = (s: { cadre?: number }) => (s.cadre ?? 1) > S().settings.cadre

/* ---------- Compétences ---------- */
/**
 * Niveau 0 à 4 : 1 étape commencée ; 2 une étape validée ; 3 toutes les étapes Socle et Métier
 * de la compétence validées ; 4 en plus, une étape Expert validée ou trois défis faits.
 */
export function compLevel(id: string) {
  const steps = VIS.filter((s) => s.comp?.includes(id))
  const base = steps.filter((s) => s.voie === "socle" || s.voie === "metier")
  const val = steps.filter(validated)
  const started = steps.some((s) => peek(s.id).notions || peek(s.id).lessons > 0)
  const defis = DEFIS.filter((d) => d.comp === id && S().defis[d.id]).length
  if (!started && !val.length && !defis) return 0
  if (!val.length) return 1
  /* Les règles sur les données s'apprennent en S2 : sans elle, « Protéger » reste au premier niveau. */
  if (id === "proteger" && BYID.so2 && !validated(BYID.so2)) return 1
  if (!base.every(validated)) return 2
  return val.some((s) => s.voie === "expert") || defis >= 3 ? 4 : 3
}

/* ---------- Défis ---------- */
/** Défi du jour : rotation quotidienne parmi les défis du cadre réglé, en commençant par ceux non faits. */
export function defiDuJour() {
  const dans = DEFIS.filter((d) => d.cadre <= S().settings.cadre)
  const pool = dans.length ? dans : DEFIS
  const todo = pool.filter((d) => !S().defis[d.id])
  const list = todo.length ? todo : pool
  const n = Math.floor(new Date(today()).getTime() / 864e5)
  return list[n % list.length]
}
export function doneDefi(id: string) {
  if (S().defis[id]) return false
  S().defis[id] = today()
  commit()
  award(XP.defi)
  return true
}
export function rankIndex(xp = S().xp) {
  let r = 0
  RANKS.forEach((k, i) => {
    if (xp >= k[0]) r = i
  })
  return r
}
/** Jours manqués entre la dernière activité et aujourd'hui (week-ends exclus si la série suit les jours ouvrés). */
const manques = () => (S().streak.lastDay ? joursEntre(S().streak.lastDay, today(), !!S().settings.ouvres) : Infinity)
/** Jours sans activité strictement entre deux dates ; au-delà de deux, aucune protection ne suffit. */
export function joursEntre(a: string, b: string, ouvres: boolean) {
  let n = 0
  for (let d = addDays(a, 1); d < b; d = addDays(d, 1)) {
    const j = new Date(d + "T12:00").getDay()
    if (!(ouvres && (j === 0 || j === 6))) n++
    if (n > 2) return Infinity
  }
  return n
}
/** Série en cours : elle tient tant que les jours manqués sont couverts par les jours de protection. */
export const streakNow = () => (manques() <= S().streak.gels ? S().streak.count : 0)
export function dailyXp() {
  return S().daily.day === today() ? S().daily.xp : 0
}

/* Nœuds du chemin : chaque étape se parcourt en quatre stations. */
export type NodeKind = "notions" | "lecon" | "ex" | "exam"
export const NODE_KINDS: NodeKind[] = ["notions", "lecon", "ex", "exam"]
/* Libellé long de chaque nœud du chemin (tiroir, colonne de droite). */
export const NAME_NODE: Record<NodeKind, string> = { notions: "Notions", lecon: "Leçon", ex: "Exercices pratiques", exam: "Examen de validation" }
export function nodeDone(s: Step, k: NodeKind) {
  const x = peek(s.id)
  if (x.acquis) return true
  if (k === "notions") return x.notions || x.lessons > 0 || x.passed
  if (k === "lecon") return x.lessons > 0 || x.passed
  if (k === "ex") return exDone(s)
  return x.passed
}
export function currentNode(): { step: Step; kind: NodeKind } | null {
  const s = currentStep()
  if (!s) return null
  return { step: s, kind: NODE_KINDS.find((k) => k !== "ex" && !nodeDone(s, k)) || "exam" }
}

/* ---------- Écriture ---------- */
function rollDay() {
  const t = today()
  if (S().daily.day !== t) S().daily = { day: t, xp: 0, goal: S().daily.goal }
}
/** Ajoute de l'XP. Renvoie true si la série vient de progresser aujourd'hui. */
export function award(n: number): boolean {
  if (!n) return false
  rollDay()
  const t = today()
  const s = S()
  s.xp += n
  s.daily.xp += n
  let bumped = false
  /* Date enregistrée dans le futur (changement de fuseau) ou week-end d'une série du lundi au vendredi : la série ne bouge pas. */
  const j = new Date(t + "T12:00").getDay()
  if (s.streak.lastDay < t && !(s.settings.ouvres && (j === 0 || j === 6))) {
    const m = manques()
    const tenue = m <= s.streak.gels
    if (tenue) s.streak.gels -= m
    s.streak.count = tenue ? s.streak.count + 1 : 1
    if (s.streak.count % 7 === 0) s.streak.gels = Math.min(2, s.streak.gels + 1)
    s.streak.lastDay = t
    if (s.streak.count >= 7) s.defis["badge:serie"] ||= t
    bumped = true
  }
  commit()
  return bumped
}
export function record(it: Item, ok: boolean, mode: string) {
  const t = today()
  const e = (S().srs[it.id] ||= { box: 0, due: t, seen: 0, ok: 0, ko: 0 })
  e.seen++
  if (ok) {
    e.ok++
    e.box = Math.min(5, e.box + 1)
  } else {
    e.ko++
    e.box = 1
  }
  e.due = addDays(t, INTERVALS[e.box - 1])
  const d = (R.answers[t] ||= { items: [] })
  if (d.items.length < 400) d.items.push({ t: Date.now(), step: it.step || "", item: it.id, kind: mode, ok })
  const keys = Object.keys(R.answers).sort()
  while (keys.length > 60) delete R.answers[keys.shift()!]
  commit()
}
/** Valide l'étape si les conditions sont réunies. Renvoie true au moment de la validation. */
export function checkValidation(s: Step) {
  const x = st(s.id)
  if (validated(s) && !x.val) {
    x.val = true
    award(XP.step)
    return true
  }
  return false
}
export function toggleEx(s: Step, i: number) {
  const x = st(s.id)
  x.ex[i] = !x.ex[i]
  let gained = 0
  if (x.ex[i] && !x.xpEx[i]) {
    x.xpEx[i] = true
    gained = XP.ex
  }
  commit()
  if (gained) award(gained)
  return { gained, validatedNow: checkValidation(s) }
}
export function markNotions(s: Step) {
  const x = st(s.id)
  if (x.notions) return false
  x.notions = true
  commit()
  award(XP.notions)
  return true
}
export function setNote(id: string, text: string) {
  R.notes[id] = text
  dater(id)
  commit()
}
/** Date de chaque note : la fusion entre deux appareils garde la plus récente, note par note. */
function dater(id: string) {
  R.notes.updatedAt = Date.now()
  const maj: any = R.notes.maj
  ;(R.notes as any).maj = { ...(isObj(maj) ? (maj as object) : {}), [id]: Date.now() }
}
/** Note de travail suivie par la synchronisation (favoris, consignes personnelles). */
export function setNoteSync(id: string, v: string) {
  R.notes[id] = v
  R.notes.updatedAt = Date.now()
  commit()
}

/* ---------- Mises en situation et atelier : une date par activité réussie, rangée avec les défis ---------- */
export const fait = (cle: string) => S().defis[cle]
export function marquer(cle: string, xp: number) {
  if (S().defis[cle]) return 0
  S().defis[cle] = today()
  commit()
  award(xp)
  return xp
}
export const nbDefis = () => DEFIS.filter((d) => S().defis[d.id]).length

/* ---------- Test de positionnement ---------- */
/** S2 (règles et confidentialité) reste à suivre par tous : elle n'entre pas dans le test. */
export const TEST_STEPS = MAIN.filter((s) => s.voie === "socle" && s.id !== "so2").map((s) => s.id)
export const testIds = (id: string) => shuffle(BYID[id].quiz.map((_, i) => `q:${id}:${i}`)).slice(0, 2)
export function appliquerTest(ids: string[], fini = true) {
  for (const id of ids) if (!validated(BYID[id])) Object.assign(st(id), { acquis: true, val: true, date: today() })
  if (fini) S().defis["test:socle"] = today()
  else S().defis["test:encours"] = today()
  commit()
}

/* ---------- Consignes personnelles et favoris ---------- */
export type Perso = { id: string; t: string; p: string }
const lireListe = (k: string): any[] => {
  try {
    const v = safeParse(String(R.notes[k] || "[]"))
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}
export const favoris = (): string[] => lireListe("consignes:fav").filter((x) => typeof x === "string")
export const persos = (): Perso[] => lireListe("consignes:perso").filter((x) => isObj(x) && typeof x.t === "string" && typeof x.p === "string")
export function basculerFavori(cle: string) {
  const l = favoris()
  dater(`fav:${cle}`)
  setNoteSync("consignes:fav", JSON.stringify(l.includes(cle) ? l.filter((x) => x !== cle) : [...l, cle]))
}
export function enregistrerPerso(t: string, p: string) {
  setNoteSync("consignes:perso", JSON.stringify([{ id: Date.now().toString(36), t: t.slice(0, 80), p: p.slice(0, 6000) }, ...persos()].slice(0, 100)))
}
/* Les retraits laissent une marque, pour que la fusion entre deux appareils ne les fasse pas réapparaître. */
const marquerRetrait = (id: string, retire: boolean) => {
  const l = lireListe("consignes:suppr").filter((x) => x !== id)
  R.notes["consignes:suppr"] = JSON.stringify(retire ? [...l, id].slice(-300) : l)
}
export function supprimerPerso(id: string) {
  marquerRetrait(id, true)
  setNoteSync("consignes:perso", JSON.stringify(persos().filter((x) => x.id !== id)))
}

/* ---------- Badges : calculés depuis la progression, rien à stocker ---------- */
export function badges(): { id: string; nom: string; desc: string; n: number; sur: number }[] {
  const s = S()
  const socle = MAIN.filter((x) => x.voie === "socle")
  const metier = MAIN.filter((x) => x.voie === "metier")
  const val = (l: Step[]) => l.filter(validated).length
  const reponses = Object.values(s.srs).reduce((a, e) => a + e.ok, 0)
  const pre = (p: string) => Object.keys(s.defis).filter((k) => k.startsWith(p)).length
  const b = (id: string, nom: string, desc: string, n: number, sur: number) => ({ id, nom, desc, n: Math.min(n, sur), sur })
  return [
    b("premier", "Premier pas", "Valider une étape", VIS.filter(validated).length, 1),
    b("regles", "Dans les règles", "Valider l'étape S2, utiliser l'IA dans les règles", BYID.so2 && validated(BYID.so2) ? 1 : 0, 1),
    b("socle", "Socle complet", "Valider toutes les étapes du Socle", val(socle), socle.length),
    b("metier", "Du métier", "Valider toutes les étapes de sa voie Métier", val(metier), Math.max(metier.length, 1)),
    b("expert", "Curieux", "Valider une étape Expert", val(MAIN.filter((x) => x.voie === "expert")), 1),
    b("sansfaute", "Sans faute", "Réussir trois examens sans erreur", Object.values(s.steps).filter((x) => x.perfect).length, 3),
    b("serie", "Semaine tenue", "Atteindre sept jours de série", Math.max(streakNow(), s.defis["badge:serie"] ? 7 : 0), 7),
    b("reponses", "Bonnes réponses", "Donner deux cents bonnes réponses", reponses, 200),
    b("memoire", "Bonne mémoire", "Amener vingt questions en boîte 5", Object.values(s.srs).filter((e) => e.box === 5).length, 20),
    b("situations", "Sang-froid", "Terminer deux mises en situation", pre("sim:"), 2),
    b("atelier", "Bon rédacteur", "Réussir cinq missions de l'atelier", pre("at:"), 5),
    b("defis", "Sur le terrain", "Relever dix défis", nbDefis(), 10),
  ]
}
export function setGoal(g: number) {
  rollDay()
  S().daily.goal = g
  commit()
}
export function setSetting<K extends keyof Settings>(k: K, v: Settings[K]) {
  S().settings[k] = v
  commit()
}
/** Règle le cran du cadre professionnel et le marque comme confirmé sur l'échelle en six crans. */
export function setCran(c: number) {
  S().settings.cadre = Math.min(5, Math.max(0, Math.round(c)))
  S().settings.echelle = true
  commit()
}
/** Change le profil métier : les étapes Métier et les exemples suivent ; les acquis restent enregistrés. */
export function setProfil(p: string) {
  S().settings.profil = p
  applyProfil(p)
  registerCoach()
  commit()
  void chargerContenu(p)
}
/** Profil métier déjà suggéré par les acquis : une progression sur la voie Métier d'origine indique un juriste. */
export const profilSuggere = () => (Object.keys(S().steps).some((k) => /^me\d$/.test(k)) ? "juriste" : "")
export function setFree(v: boolean) {
  S().free = v
  commit()
}

/* ---------- Questions et révision ---------- */
function registerCoach() {
  for (const k of Object.keys(ITEMS)) if (k.startsWith("c:")) delete ITEMS[k]
  const p = R.plan
  if (!p || !Array.isArray(p.drills)) return
  p.drills.forEach((d, i) => {
    if (!validDrill(d)) return
    const id = `c:${String(p.week || "s")}:${i}`
    ITEMS[id] = { ...(d as object), id, kind: "coach", step: typeof (d as any).step === "string" ? (d as any).step : "" } as Item
  })
}
export function shuffle<T>(a: T[]) {
  a = a.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
export function dueIds() {
  const t = today()
  /* Questions du coach et de la dernière actualité : dues dès leur arrivée. Les semaines plus anciennes ne reviennent que si elles ont été commencées. */
  const fresh = (id: string) => id.startsWith("c:") || id.startsWith("n:")
  /* L'actualité n'entre en révision qu'après la première étape validée : rien n'est « à revoir » le premier jour. */
  const semaine = VIS.some(validated) ? `n:${NEWS[0]?.week}:` : "n:aucune"

  const out = Object.keys(ITEMS).filter((id) => fresh(id) && (S().srs[id] ? S().srs[id].due <= t : id.startsWith("c:") || id.startsWith(semaine)))
  const rest = Object.keys(S().srs)
    .filter((id) => ITEMS[id] && !fresh(id) && S().srs[id].due <= t)
    .sort((a, b) => (S().srs[a].due < S().srs[b].due ? -1 : S().srs[a].due > S().srs[b].due ? 1 : S().srs[a].box - S().srs[b].box))
  return out.concat(rest)
}
/** Leçon : les exercices courts. Les questions du quiz sont réservées à l'examen, pour qu'il mesure autre chose que la mémoire de la leçon. */
export const lessonIds = (s: Step) => shuffle(s.drills.map((_, i) => `d:${s.id}:${i}`))
/** Examen : le quiz au premier passage ; ensuite, les questions ratées puis un tirage dans toute l'étape. */
export function examIds(s: Step) {
  const quiz = s.quiz.map((_, i) => `q:${s.id}:${i}`)
  if (!peek(s.id).essais) return shuffle(quiz)
  const rates = shuffle(quiz.filter((id) => S().srs[id]?.box === 1)).slice(0, 3)
  const reste = shuffle([...quiz, ...lessonIds(s)].filter((id) => !rates.includes(id)))
  return shuffle([...rates, ...reste].slice(0, quiz.length))
}
/**
 * Entraînement du jour. Sans question due, on reprend les plus fragiles ;
 * sans aucun historique, on part des exercices courts de l'étape en cours
 * (la V2 renvoyait alors un simple message, ce qui bloquait un débutant).
 */
export function dailyIds(): { ids: string[]; label: string } {
  const due = dueIds().slice(0, 10)
  if (due.length) return { ids: due, label: "Entraînement du jour" }
  const seen = Object.keys(S().srs)
    .filter((k) => ITEMS[k])
    .sort((a, b) => S().srs[a].box - S().srs[b].box || (S().srs[a].due < S().srs[b].due ? -1 : 1))
    .slice(0, 10)
  if (seen.length) return { ids: seen, label: "Entraînement libre" }
  const s = currentStep() || MAIN[0]
  return { ids: shuffle(s.drills.map((_, i) => `d:${s.id}:${i}`)), label: "Premier entraînement" }
}

/** Questions ratées et pas encore consolidées, les plus fragiles d'abord. */
export const erreurIds = () =>
  Object.keys(S().srs)
    .filter((k) => ITEMS[k] && S().srs[k].ko > 0 && S().srs[k].box <= 2)
    .sort((a, b) => S().srs[b].ko - S().srs[a].ko)
    .slice(0, 10)

/* ---------- Séance terminée ---------- */
export function finishLesson(s: Step) {
  st(s.id).lessons++
  commit()
}
export function finishExam(s: Step, score: number) {
  const x = st(s.id)
  let passedNow = false
  if (score > x.best) x.best = score
  if (!x.passed) x.essais = (x.essais || 0) + 1
  commit()
  if (score >= 0.8 && !x.passed) {
    x.passed = true
    x.date = today()
    commit()
    award(XP.exam)
    passedNow = true
  }
  if (score === 1 && !x.perfect) {
    x.perfect = true
    commit()
    award(XP.perfect)
  }
  return { passedNow, validatedNow: checkValidation(s) }
}

/* ---------- Sauvegarde ---------- */
export function exportJson() {
  return JSON.stringify(R)
}
export function importJson(text: string): string | null {
  let o: any
  try {
    o = safeParse(text)
  } catch {
    return "Fichier illisible : ce n'est pas un JSON valide. Rien n'a été modifié."
  }
  if (!isObj(o) || !isObj(o.state) || !isObj(o.state.steps)) return "Ce fichier ne contient pas de sauvegarde du parcours. Rien n'a été modifié."
  const raz = Math.max(R.state.raz || 0, +o.state.raz || 0)
  R.state = normState(o.state)
  if (raz) R.state.raz = raz
  applyProfil(R.state.settings.profil)
  if (isObj(o.notes)) R.notes = o.notes
  if (isObj(o.answers)) R.answers = normAnswers(o.answers)
  if (isObj(o.plan)) R.plan = o.plan
  if (o.journal) R.journal = o.journal
  if (o.tutor) R.tutor = o.tutor
  registerCoach()
  commit()
  void chargerContenu()
  return null
}
export function resetAll() {
  /* La date de remise à zéro empêche une synchronisation de ramener l'ancienne progression. */
  R = { state: { ...blankState(), raz: Date.now() }, notes: {}, answers: {}, plan: null, journal: null, tutor: null }
  applyProfil("")
  registerCoach()
  commit()
}

export { BYID, PROFIL, STEPS }
