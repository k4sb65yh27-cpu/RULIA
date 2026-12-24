import { useState } from "react"
import { Copy, Star, Trash2 } from "lucide-react"
import { CadreNote } from "@/components/CadreNote"
import { DEFAUT, PROFIL, PROFILS, consignesOf, metierCharge, profilOf, type Consigne } from "@/lib/content"
import { basculerFavori, chargerContenu, favoris, persos, supprimerPerso, useStore } from "@/lib/store"
import { norm, remplir, variables } from "@/lib/atelier"
import { copyText } from "@/lib/tutor"
import { sfx } from "@/lib/sound"

/** Bibliothèque de consignes : celles du métier (ou d'un autre), les favoris et les consignes personnelles. */
export function Consignes({ recherche = "", onAtelier }: { recherche?: string; onAtelier: () => void }) {
  useStore()
  const [pid, setPid] = useState(PROFIL || DEFAUT)
  const [q, setQ] = useState(recherche)
  const [filtre, setFiltre] = useState<"toutes" | "fav" | "perso">("toutes")
  const fav = favoris()
  const mes = persos()
  const m = norm(q.trim())
  const garde = (t: string) => !m || norm(t).includes(m)
  /* Favoris : tous métiers chargés confondus ; ceux d'un métier non chargé réapparaissent quand on l'ouvre. */
  const liste: { cle: string; c: Consigne; de?: string }[] =
    filtre === "fav"
      ? fav.flatMap((k) => {
          const p = k.split(":")[0]
          const c = consignesOf(p).find((x) => `${p}:${x.t}` === k)
          return c ? [{ cle: k, c, de: profilOf(p)?.court }] : []
        })
      : consignesOf(pid).map((c) => ({ cle: `${pid}:${c.t}`, c }))
  const vues = liste.filter(({ c }) => garde(`${c.t} ${c.u} ${c.p}`))
  const manquants = [...new Set(fav.map((k) => k.split(":")[0]))].filter((p) => !metierCharge(p))
  return (
    <div>
      <div className="mb-3 grid grid-cols-3 gap-2" role="group" aria-label="Consignes affichées">
        {([["toutes", "Métier"], ["fav", `Favoris (${fav.length})`], ["perso", `Les miennes (${mes.length})`]] as const).map(([k, l]) => (
          <button key={k} type="button" aria-pressed={filtre === k} onClick={() => { sfx.tap(); setFiltre(k); if (k === "fav") manquants.forEach((p) => void chargerContenu(p)) }} className={`min-h-11 rounded-xl border-2 border-b-4 px-1 text-sm font-extrabold ${filtre === k ? "border-teal bg-teal text-on-teal" : "border-line bg-card"}`}>
            {l}
          </button>
        ))}
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        {filtre === "toutes" && (
          <label className="grid gap-1 text-sm font-extrabold">
            Métier
            <select value={pid} onChange={(e) => { setPid(e.target.value); void chargerContenu(e.target.value) }} className="min-h-12 w-full rounded-xl border-2 border-line bg-card px-3 text-base font-semibold">
              {PROFILS.map((p) => <option key={p.id} value={p.id}>{p.nom}</option>)}
            </select>
          </label>
        )}
        {filtre !== "perso" && (
          <label className="grid gap-1 text-sm font-extrabold">
            Filtrer
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="courriel, tableau, relance…" className="min-h-12 rounded-xl border-2 border-line bg-card px-3 text-base font-semibold" />
          </label>
        )}
      </div>
      {filtre === "perso" ? (
        <ul className="mt-4 grid items-start gap-3 lg:grid-cols-2">
          {mes.map((x) => (
            <li key={x.id} className="rounded-2xl border-2 border-line p-4">
              <h3 className="font-black">{x.t}</h3>
              <p className="mt-2 max-h-48 overflow-y-auto rounded-xl bg-secondary p-3 text-sm whitespace-pre-wrap" tabIndex={0}>{x.p}</p>
              <div className="mt-3 flex gap-2">
                <button type="button" className="tile justify-center" onClick={() => copyText(x.p, "Consigne copiée.")}><Copy className="size-5" /> Copier</button>
                <button type="button" className="tile w-auto" aria-label={`Supprimer « ${x.t} »`} onClick={() => supprimerPerso(x.id)}><Trash2 className="size-5" /></button>
              </div>
            </li>
          ))}
          {!mes.length && (
            <li className="rounded-2xl bg-secondary p-4">
              <p>Les consignes que vous écrivez dans l'atelier et gardez arrivent ici.</p>
              <button type="button" className="mt-2 min-h-11 font-extrabold text-teal" onClick={onAtelier}>Ouvrir l'atelier</button>
            </li>
          )}
        </ul>
      ) : (
        <ul className="mt-4 grid items-start gap-3 lg:grid-cols-2">
          {vues.map(({ cle, c, de }) => <Carte key={cle} cle={cle} c={c} de={de} fav={fav.includes(cle)} ouvert={!!recherche && c.t === recherche} />)}
          {!vues.length && <li className="text-muted-foreground">{filtre === "fav" ? "Touchez l'étoile d'une consigne pour la retrouver ici." : metierCharge(pid) ? "Aucune consigne ne correspond à ce filtre." : "Chargement des consignes…"}</li>}
        </ul>
      )}
    </div>
  )
}

function Carte({ cle, c, de, fav, ouvert }: { cle: string; c: Consigne; de?: string; fav: boolean; ouvert: boolean }) {
  const [o, setO] = useState(ouvert)
  const [v, setV] = useState<Record<string, string>>({})
  const vars = variables(c.p)
  const reste = vars.filter((k) => !v[k]?.trim()).length
  return (
    <li className="rounded-2xl border-2 border-b-[5px] border-line bg-card">
      <div className="flex items-start gap-1 p-2 pl-4">
        <button type="button" aria-expanded={o} onClick={() => { sfx.tap(); setO(!o) }} className="min-h-12 flex-1 py-1.5 text-left">
          <span className="block font-black">{c.t}</span>
          <span className="block text-sm text-muted-foreground">{de ? `${de} · ` : ""}{c.u}</span>
          <span className="mt-1 block empty:hidden"><CadreNote cadre={c.cadre} compact /></span>
        </button>
        <button type="button" aria-pressed={fav} aria-label={fav ? "Retirer des favoris" : "Ajouter aux favoris"} onClick={() => { sfx.tap(); basculerFavori(cle) }} className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-secondary">
          <Star className={`size-6 ${fav ? "text-sun-text" : "text-muted-foreground"}`} fill={fav ? "var(--sun)" : "none"} strokeWidth={2.2} />
        </button>
      </div>
      {o && (
        <div className="border-t-2 border-line p-4">
          <p className="text-sm font-extrabold">Complétez, avec des données fictives ou autorisées par votre structure</p>
          <div className="mt-2 grid gap-2">
            {vars.map((k) => (
              <label key={k} className="grid gap-1 text-sm font-bold first-letter:uppercase">
                {k}
                <textarea rows={1} value={v[k] || ""} onChange={(e) => setV({ ...v, [k]: e.target.value })} className="min-h-11 w-full rounded-xl border-2 border-line bg-background px-3 py-2 text-base font-semibold field-sizing-content" />
              </label>
            ))}
          </div>
          <p className="mt-3 rounded-xl bg-secondary p-3 text-[0.95rem] leading-relaxed whitespace-pre-wrap">
            {c.p.split(/(\{[^{}]+\})/).map((x, i) => {
              const k = /^\{(.+)\}$/.exec(x)?.[1]
              if (!k) return x
              return <mark key={i} className="rounded bg-sun-soft px-1 font-extrabold text-foreground">{v[k]?.trim() || x}</mark>
            })}
          </p>
          <button type="button" className="btn3d mt-3 w-full" onClick={() => copyText(remplir(c.p, v), reste ? `Copiée. ${reste} variable${reste > 1 ? "s" : ""} à compléter.` : "Consigne copiée : collez-la dans votre assistant.")}>
            <Copy className="size-5" /> Copier
          </button>
          <p className="mt-3 text-sm"><span className="font-extrabold">À vérifier dans la réponse :</span> {c.v}</p>
        </div>
      )}
    </li>
  )
}
