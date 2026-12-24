import { useMemo, useState } from "react"
import { Overlay } from "@/components/Overlay"
import { DEFAUT, GLOSS, PROFIL, VIS, consignesOf, type Step } from "@/lib/content"
import { norm } from "@/lib/atelier"

export type Cible = { t: "etape"; step: Step; notion?: string } | { t: "gloss"; q: string } | { t: "consigne"; q: string }
type R = { cle: string; genre: string; titre: string; extrait: string; score: number; cible: Cible }

/* Mots du quotidien rapprochés des mots employés dans les leçons. */
const SYNONYMES: Record<string, string[]> = {
  mail: ["courriel"], email: ["courriel"], photo: ["image"], dessin: ["image"], logo: ["image"], reseaux: ["publication"], sociaux: ["publication"], facebook: ["publication"], linkedin: ["publication"], instagram: ["publication"],
  rgpd: ["donnee", "personnelle"], confidentiel: ["confidentialite"], confidentialite: ["confidentiel"], prompt: ["consigne"], cv: ["candidature", "candidat"], erreur: ["verifi"], mensonge: ["hallucination"], invente: ["hallucination"], securite: ["mot de passe", "confidentialite"], reunion: ["compte rendu"], excel: ["tableau"], ppt: ["presentation"], powerpoint: ["presentation"], traduire: ["traduction"],
}
/* Tolère une lettre doublée ou oubliée et le pluriel : « halucination », « tableaux ». */
const souple = (x: string) => x.replace(/([b-df-hj-np-tv-z])\1+/g, "$1")
const radical = (m: string) => souple(m.length > 4 ? m.replace(/[sx]$/, "") : m)

/* Vrai si les deux mots diffèrent d'une lettre au plus (ajout, oubli ou remplacement), début de mot compris. */
function voisin(a: string, b: string) {
  for (const w of [b, b.slice(0, a.length), b.slice(0, a.length - 1)]) {
    let i = 0
    while (i < a.length && a[i] === w[i]) i++
    if ([a.slice(i + 1) === w.slice(i + 1), a.slice(i + 1) === w.slice(i), a.slice(i) === w.slice(i + 1)].some(Boolean)) return true
  }
  return false
}

function extrait(txt: string, m: string) {
  const i = souple(norm(txt)).indexOf(m)
  if (i < 60) return txt.slice(0, 130) + (txt.length > 130 ? "…" : "")
  return "…" + txt.slice(Math.max(0, i - 50), i + 80) + "…"
}

/** Recherche dans les étapes, les notions, le glossaire et les consignes du métier. Tous les mots saisis doivent être présents. */
export function Recherche({ onPick, onClose }: { onPick: (c: Cible) => void; onClose: () => void }) {
  const [q, setQ] = useState("")
  const base = useMemo(() => {
    const l: (Omit<R, "score" | "extrait"> & { corps: string })[] = []
    for (const s of VIS) {
      l.push({ cle: s.id, genre: `Étape ${s.cote}`, titre: s.titre, corps: s.obj.join(". "), cible: { t: "etape", step: s } })
      for (const [t, d] of s.notions) l.push({ cle: `${s.id}:${t}`, genre: `Notion · ${s.cote}`, titre: t, corps: d.replace(/<\/?pre>/g, ""), cible: { t: "etape", step: s, notion: t } })
      s.ex.forEach((e, i) => l.push({ cle: `${s.id}:ex${i}`, genre: `Exercice · ${s.cote}`, titre: e.t.length > 70 ? e.t.slice(0, 68) + "…" : e.t, corps: `${e.t} ${e.c}`, cible: { t: "etape", step: s } }))
    }
    for (const g of GLOSS) l.push({ cle: `g:${g.t}`, genre: "Glossaire", titre: g.t, corps: g.d, cible: { t: "gloss", q: g.t } })
    for (const c of consignesOf(PROFIL || DEFAUT)) l.push({ cle: `c:${c.t}`, genre: "Consigne prête", titre: c.t, corps: `${c.u} ${c.p}`, cible: { t: "consigne", q: c.t } })
    return l.map((x) => ({ ...x, nt: souple(norm(x.titre)), nc: souple(norm(x.corps)) }))
  }, [])
  const mots = norm(q.trim()).split(/\s+/).filter((m) => m.length > 1 && !["de", "du", "des", "la", "le", "les", "un", "une", "et", "en"].includes(m)).map((m) => [radical(m), ...(SYNONYMES[Object.keys(SYNONYMES).find((k) => k === m || k + "s" === m || (m.length > 5 && Math.abs(k.length - m.length) < 2 && voisin(m, k))) ?? ""] ?? []).map(souple)])
  const dans = (t: string, v: string[]) => v.some((m) => new RegExp(`(?<![a-z0-9])${m.replace(/[^a-z0-9 ]/g, "\\$&")}`).test(t))
  const classer = (l: typeof base, v: string[][]): R[] =>
    l
      .map((x) => ({
        ...x,
        extrait: extrait(x.corps, v.flat().find((m) => x.nc.includes(m)) ?? v[0][0]),
        score: (x.nt === souple(norm(q.trim())) ? 6 : 0) + (x.cible.t === "etape" && x.cible.step.voie === "metier" ? 1.5 : x.cible.t === "consigne" ? 1 : 0) + v.reduce((a, m) => a + (m.some((k) => x.nt.startsWith(k)) ? 4 : dans(x.nt, m) ? 3 : dans(x.nc, m) ? 1 : 0), 0),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 40)
  const exacts = mots.length ? base.filter((x) => mots.every((v) => dans(x.nt, v) || dans(x.nc, v))) : []
  /* Rien d'exact : une lettre d'écart est tolérée et les fiches qui contiennent le plus de mots passent devant. */
  const proches = useMemo(() => {
    if (exacts.length || !mots.length) return []
    const connus = [...new Set(base.flatMap((x) => `${x.nt} ${x.nc}`.split(/[^a-z0-9]+/)))].filter((w) => w.length > 4)
    const v = mots.map((m) => (m[0].length < 6 ? m : [...m, ...connus.filter((w) => voisin(m[0], w.slice(0, m[0].length + 1)))]))
    const n = (x: (typeof base)[number]) => v.filter((m) => dans(x.nt, m) || dans(x.nc, m)).length
    const max = Math.max(0, ...base.map(n))
    return max ? classer(base.filter((x) => n(x) === max), v).slice(0, 12) : []
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, exacts.length])
  const res: R[] = exacts.length ? classer(exacts, mots) : proches
  return (
    <Overlay titre="Rechercher" onBack={onClose}>
      <label className="grid gap-1 text-sm font-extrabold">
        Un mot, une notion, une tâche
        <input type="search" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="tableau, hallucination, compte rendu…" className="min-h-13 rounded-xl border-2 border-line bg-card px-3 text-base font-semibold" />
      </label>
      <p className="mt-3 text-sm text-muted-foreground" aria-live="polite">{mots.length ? (proches.length ? "Aucun résultat exact. Le plus proche :" : res.length ? `${res.length}${res.length === 40 ? " premiers" : ""} résultat${res.length > 1 ? "s" : ""}` : "Aucun résultat. Essayez un seul mot, au singulier.") : "La recherche couvre les étapes, le glossaire et les consignes de votre métier."}</p>
      {!res.length && (
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Exemples de recherche">
          {["confidentialité", "tableau", "courriel", "vérifier", "résumé", "image"].map((m) => (
            <button key={m} type="button" className="min-h-11 rounded-xl border-2 border-line px-3 text-sm font-extrabold" onClick={() => setQ(m)}>{m}</button>
          ))}
        </div>
      )}
      <ul className="mt-2 grid gap-2">
        {res.map((r) => (
          <li key={r.cle}>
            <button type="button" className="tile items-start" onClick={() => onPick(r.cible)}>
              <span className="min-w-0">
                <span className="block text-xs font-bold text-muted-foreground">{r.genre}</span>
                <span className="block font-black">{r.titre}</span>
                <span className="mt-0.5 block text-sm font-semibold opacity-80">{r.extrait}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Overlay>
  )
}
