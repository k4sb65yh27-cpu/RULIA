// Fusion entre deux appareils (src/lib/sync.ts), sans serveur.
// Usage : node tests/fusion.mjs (sortie « 0 écart » attendue)
import { createServer } from "vite"
const mem = {}
globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = v }, removeItem: (k) => { delete mem[k] } }
const v = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" })
const S = await v.ssrLoadModule("/src/lib/store.ts"), { merge } = await v.ssrLoadModule("/src/lib/sync.ts")
let ko = 0
const eg = (nom, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) { ko++; console.log(`écart : ${nom}, obtenu ${JSON.stringify(a)}, attendu ${JSON.stringify(b)}`) } }
const root = (st, notes = {}, x = {}) => ({ state: S.normState(st), notes, answers: {}, plan: null, journal: null, tutor: null, ...x })
const serie = (n1, j1, g1, n2, j2, g2, ouvres = false) => merge(root({ updatedAt: 2, streak: { count: n2, lastDay: j2, gels: g2 }, settings: { ouvres } }), root({ updatedAt: 1, streak: { count: n1, lastDay: j1, gels: g1 }, settings: { ouvres } })).state.streak
/* 18/12/2026 : vendredi ; 21/12/2026 : lundi. */
eg("jours suivis", serie(5, "2026-12-21", 0, 6, "2026-12-22", 0).count, 6)
eg("week-end en jours ouvrés", serie(5, "2026-12-18", 0, 6, "2026-12-21", 0, true).count, 6)
eg("jour couvert par une protection", serie(5, "2026-12-21", 1, 6, "2026-12-23", 0).count, 6)
eg("nouvel appareil le lundi", serie(40, "2026-12-18", 0, 1, "2026-12-21", 1, true), { count: 41, lastDay: "2026-12-21", gels: 0 })
eg("protections du compte gardées", serie(40, "2026-12-21", 2, 1, "2026-12-22", 1), { count: 41, lastDay: "2026-12-22", gels: 2 })
eg("série rompue", serie(40, "2026-12-14", 1, 2, "2026-12-22", 1).count, 2)
eg("deux jours communs", serie(5, "2026-12-21", 1, 3, "2026-12-22", 1).count, 6)
const n = (a, b) => merge(root({ updatedAt: 10 }, a), root({ updatedAt: 20 }, b)).notes
eg("carnet : la note la plus récente gagne", n({ so1: "v2", maj: { so1: 10 } }, { so1: "v1", maj: { so1: 5 } }).so1, "v2")
eg("favori retiré plus tard", n({ maj: { "fav:x:1": 9 } }, { "consignes:fav": '["x:1"]', maj: { "fav:x:1": 5 } })["consignes:fav"], undefined)
eg("favori remis plus tard", n({ "consignes:fav": '["x:1"]', maj: { "fav:x:1": 9 } }, { maj: { "fav:x:1": 5 } })["consignes:fav"], '["x:1"]')
eg("consigne supprimée", n({ "consignes:suppr": '["p"]' }, { "consignes:perso": '[{"id":"p","t":"t","p":"p"}]' })["consignes:perso"], undefined)
eg("plan du compte gardé", merge(root({ updatedAt: 20 }), root({ updatedAt: 10 }, {}, { plan: { week: "w" } })).plan, { week: "w" })
eg("remise à zéro", merge(root({ updatedAt: 30, raz: 25 }), root({ updatedAt: 20, xp: 300 })).state.xp, 0)
eg("étape acquise réunie", merge(root({ updatedAt: 2, steps: { so1: { passed: true, best: 0.8, essais: 2 } } }), root({ updatedAt: 1, steps: { so4: { acquis: true } } })).state.steps.so4.val, true)
console.log(`${ko} écart${ko > 1 ? "s" : ""}`)
await v.close()
process.exit(ko ? 1 : 0)
