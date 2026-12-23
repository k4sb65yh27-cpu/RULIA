import { useSyncExternalStore } from "react"
import { addDays, getRoot, normAnswers, normState, onCommit, replaceRoot, safeParse, type Root } from "./store"

/**
 * Synchronisation par compte, active seulement si le serveur publie config.json avec { "syncUrl": "..." }.
 * Sans ce fichier (GitHub Pages), l'application reste locale.
 */
const KEY = "parcours-ia-sync"
type Sess = { token?: string; email?: string; last?: number }
type Status = {
  enabled: boolean; mode: "local" | "remote_user"; email: string; last: number; busy: boolean; error: string
  /** Classement activé par le serveur (config.php) et participation de l'utilisateur. */
  board: boolean; optin: boolean; display: string
}

let url = ""
let sess: Sess = {}
let status: Status = { enabled: false, mode: "local", email: "", last: 0, busy: false, error: "", board: false, optin: false, display: "" }
const subs = new Set<() => void>()
const set = (p: Partial<Status>) => {
  status = { ...status, ...p }
  subs.forEach((f) => f())
}
export const useSync = () =>
  useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    () => status,
  )

function saveSess() {
  try {
    localStorage.setItem(KEY, JSON.stringify(sess))
  } catch {
    /* stockage indisponible */
  }
}

async function api(a: string, method = "GET", body?: unknown) {
  const r = await fetch(`${url}?a=${a}`, {
    method,
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", ...(sess.token ? { Authorization: `Bearer ${sess.token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const j = await r.text().then(safeParse).catch(() => ({}))
  if (!r.ok) throw Object.assign(new Error(j.error || `Erreur ${r.status}`), { status: r.status })
  return j
}

/* ---------- Fusion : rien d'acquis ne se perd, d'un appareil à l'autre ---------- */
const obj = (o: any) => (o && typeof o === "object" && !Array.isArray(o) ? o : {})
export function merge(a: Root, b: Root): Root {
  const A = a.state, B = b.state
  const newer = A.updatedAt >= B.updatedAt ? a : b
  const steps: Record<string, any> = {}
  for (const k of new Set([...Object.keys(A.steps), ...Object.keys(B.steps)])) {
    const x: any = A.steps[k], y: any = B.steps[k]
    if (!x || !y) { steps[k] = x || y; continue }
    const or = (p: any, q: any) => { const o: any = { ...p }; for (const i in q) o[i] = o[i] || q[i]; return o }
    steps[k] = {
      ex: or(x.ex, y.ex), xpEx: or(x.xpEx, y.xpEx), best: Math.max(x.best, y.best), passed: x.passed || y.passed,
      date: [x.date, y.date].filter(Boolean).sort()[0] || "", lessons: Math.max(x.lessons, y.lessons),
      perfect: x.perfect || y.perfect, val: x.val || y.val, notions: x.notions || y.notions, ...(x.acquis || y.acquis ? { acquis: true } : {}),
    }
  }
  const srs: Record<string, any> = { ...A.srs }
  for (const k in B.srs) if (!srs[k] || B.srs[k].seen > srs[k].seen || (B.srs[k].seen === srs[k].seen && B.srs[k].due > srs[k].due)) srs[k] = B.srs[k]
  const defis: Record<string, string> = { ...B.defis }
  for (const k in A.defis) defis[k] = !defis[k] || A.defis[k] < defis[k] ? A.defis[k] : defis[k]
  const day = A.daily.day === B.daily.day ? { ...newer.state.daily, xp: Math.max(A.daily.xp, B.daily.xp) } : A.daily.day > B.daily.day ? A.daily : B.daily
  /* Un appareil resté sans synchronisation a relancé une série courte : elle prolonge celle de l'autre si les jours se suivent. */
  const [vieux, neuf] = A.streak.lastDay <= B.streak.lastDay ? [A.streak, B.streak] : [B.streak, A.streak]
  const debutNeuf = neuf.lastDay ? addDays(neuf.lastDay, -(Math.max(1, neuf.count) - 1)) : ""
  const relie = !!vieux.lastDay && vieux.lastDay < neuf.lastDay && vieux.count > 0 && addDays(vieux.lastDay, 1 + vieux.gels) >= debutNeuf
  const union = vieux.lastDay >= debutNeuf ? vieux.count + Math.round((+new Date(neuf.lastDay + "T12:00") - +new Date(vieux.lastDay + "T12:00")) / 864e5) : vieux.count + neuf.count
  const streak = relie ? { ...neuf, count: Math.max(neuf.count, union) } : A.streak.lastDay === B.streak.lastDay ? (A.streak.count >= B.streak.count ? A.streak : B.streak) : A.streak.lastDay > B.streak.lastDay ? A.streak : B.streak
  const answers: Record<string, any> = { ...obj(b.answers) }
  for (const d in obj(a.answers)) {
    const seen = new Set((answers[d]?.items || []).map((i: any) => `${i.t}|${i.item}`))
    answers[d] = { items: [...(answers[d]?.items || []), ...(a.answers[d]?.items || []).filter((i: any) => !seen.has(`${i.t}|${i.item}`))] }
  }
  const notes: Record<string, any> = { ...obj(newer === a ? b.notes : a.notes), ...obj(newer.notes) }
  /* Favoris et consignes personnelles : réunion des deux listes. Les retraits sont marqués dans « consignes:suppr ». */
  const liste = (n: any, k: string): any[] => { try { const v = safeParse(String(n?.[k] || "[]")); return Array.isArray(v) ? v : [] } catch { return [] } }
  const [n1, n2] = newer === a ? [a.notes, b.notes] : [b.notes, a.notes]
  const suppr = new Set([...liste(n1, "consignes:suppr"), ...liste(n2, "consignes:suppr")])
  const perso = [...liste(n1, "consignes:perso"), ...liste(n2, "consignes:perso")].filter((x, i, l) => x?.id && !suppr.has(x.id) && l.findIndex((y) => y?.id === x.id) === i)
  if (perso.length) notes["consignes:perso"] = JSON.stringify(perso.slice(0, 100))
  else delete notes["consignes:perso"]
  const fav = [...new Set([...liste(n1, "consignes:fav"), ...liste(n2, "consignes:fav")])].filter((x) => !suppr.has(x) || liste(n1, "consignes:fav").includes(x))
  if (fav.length) notes["consignes:fav"] = JSON.stringify(fav)
  if (suppr.size) notes["consignes:suppr"] = JSON.stringify([...suppr].slice(-300))
  return {
    ...newer,
    notes,
    answers,
    state: { ...newer.state, settings: { ...newer.state.settings, profil: newer.state.settings.profil || (newer === a ? B : A).settings.profil }, xp: Math.max(A.xp, B.xp), streak, daily: day, steps, srs, defis, updatedAt: Math.max(A.updatedAt, B.updatedAt) },
  }
}

/* ---------- Cycle : récupérer, fusionner, renvoyer ---------- */
let timer: ReturnType<typeof setTimeout> | undefined
let running: Promise<void> | null = null
export function syncNow(): Promise<void> {
  if (!status.enabled || (!sess.token && status.mode === "local")) return Promise.resolve()
  if (running) return running
  set({ busy: true })
  running = (async () => {
    try {
      const remote = await api("pull")
      const local = getRoot()
      const distant = remote.data?.state ? ({ ...remote.data, state: normState(remote.data.state), notes: obj(remote.data.notes), answers: normAnswers(remote.data.answers) } as Root) : null
      const merged = distant ? merge(local, distant) : local
      /* Première synchronisation de cet appareil : les réglages du compte l'emportent sur ceux du premier lancement. */
      if (distant && !sess.last && distant.state.settings.profil) merged.state.settings = distant.state.settings
      if (merged !== local) replaceRoot(merged)
      await api("push", "PUT", { data: merged, updatedAt: merged.state.updatedAt })
      sess.last = Date.now()
      saveSess()
      set({ last: sess.last, error: "" })
    } catch (e: any) {
      if (e.status === 401 && status.mode === "local") {
        sess = {}
        saveSess()
        set({ email: "" })
      }
      set({ error: navigator.onLine ? e.message : "Hors connexion : la synchronisation reprendra au retour du réseau." })
    } finally {
      running = null
      set({ busy: false })
    }
  })()
  return running
}
const later = () => {
  clearTimeout(timer)
  timer = setTimeout(syncNow, 2500)
}

export async function login(email: string, password: string, create: boolean) {
  const r = await api(create ? "register" : "login", "POST", { email, password })
  sess = { token: r.token, email: r.email }
  saveSess()
  set({ email: r.email, error: "" })
  await syncNow()
  await refreshMe()
}
export async function logout() {
  await api("logout", "POST").catch(() => {})
  sess = {}
  saveSess()
  set({ email: "", last: 0, board: false, optin: false, display: "" })
}

/* ---------- Classement (version serveur) ---------- */
export type Board = {
  period: "week" | "month" | "all"
  at: number
  participants: number
  collectif: { xp: number; objectif: number | null }
  profils: { profil: string; n: number; xp: number }[]
  top: { rang: number; display: string; xp: number }[]
  moi: { rang: number; xp: number } | null
}
const BKEY = "parcours-ia-classement"
async function refreshMe() {
  try {
    const me = await api("me")
    set({ board: !!me.leaderboard, optin: !!me.board?.optin, display: me.board?.display || "" })
    return me
  } catch {
    return null
  }
}
/** Classement d'une période ; hors connexion, le dernier reçu (daté) est renvoyé avec stale = true. */
export async function fetchBoard(p: Board["period"]): Promise<{ board: Board | null; stale: boolean }> {
  try {
    const b = (await api(`board&p=${p}`)) as Board
    try {
      localStorage.setItem(`${BKEY}-${p}`, JSON.stringify(b))
    } catch {
      /* stockage indisponible */
    }
    return { board: b, stale: false }
  } catch {
    try {
      return { board: JSON.parse(localStorage.getItem(`${BKEY}-${p}`) || "null"), stale: true }
    } catch {
      return { board: null, stale: true }
    }
  }
}
export async function setOptin(optin: boolean, display: string) {
  await syncNow()
  const r = await api("board-optin", "PUT", { optin, display })
  if (!r.optin)
    try {
      for (const p of ["week", "month", "all"]) localStorage.removeItem(`${BKEY}-${p}`)
    } catch {
      /* stockage indisponible */
    }
  set({ optin: !!r.optin, display: r.display || "" })
}

export async function initSync() {
  try {
    const c = await fetch("config.json", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null))
    if (!c?.syncUrl) return
    url = c.syncUrl
  } catch {
    return
  }
  try {
    sess = JSON.parse(localStorage.getItem(KEY) || "{}")
  } catch {
    sess = {}
  }
  set({ enabled: true, email: sess.email || "", last: sess.last || 0 })
  /* Mode SSO : l'identité vient du serveur. En mode local sans connexion, l'appel échoue : normal. */
  const me = await refreshMe()
  if (me?.mode === "remote_user") set({ mode: "remote_user", email: me.email })
  onCommit(later)
  addEventListener("online", () => syncNow())
  document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && syncNow())
  syncNow()
}
