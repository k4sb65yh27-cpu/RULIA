import { useMemo, useState } from "react"
import { Check, Copy, Plus, Save, ShieldAlert, X } from "lucide-react"
import { toast } from "sonner"
import { Overlay } from "@/components/Overlay"
import { Textarea } from "@/components/ui/textarea"
import { DEFAUT, PROFIL, consignesOf, profilOf } from "@/lib/content"
import { XP, enregistrerPerso, fait, marquer, useStore } from "@/lib/store"
import { analyser, detecter, masquer } from "@/lib/atelier"
import { copyText } from "@/lib/tutor"
import { sfx } from "@/lib/sound"

export type OngletAtelier = "missions" | "nettoyer"

/** Atelier de consignes : écrire, faire contrôler par des règles locales, comparer à un modèle. */
export function Atelier({ onglet = "missions", onClose }: { onglet?: OngletAtelier; onClose: () => void }) {
  const [t, setT] = useState<OngletAtelier>(onglet)
  return (
    <Overlay titre="Atelier de consignes" sur="S'exercer" onBack={onClose}>
      <div className="mb-5 grid grid-cols-2 gap-2" role="group" aria-label="Outil">
        {([["missions", "Écrire une consigne"], ["nettoyer", "Vérifier un texte"]] as const).map(([k, l]) => (
          <button key={k} type="button" aria-pressed={t === k} onClick={() => { sfx.tap(); setT(k) }} className={`min-h-12 rounded-xl border-2 border-b-4 px-2 text-sm font-extrabold ${t === k ? "border-teal bg-teal text-white" : "border-line bg-card"}`}>
            {l}
          </button>
        ))}
      </div>
      {t === "missions" ? <Missions /> : <Nettoyer />}
    </Overlay>
  )
}

function Missions() {
  useStore()
  const pid = PROFIL || DEFAUT
  const liste = consignesOf(pid)
  const premiere = Math.max(0, liste.findIndex((_, k) => !fait(`at:${pid}:${k}`)))
  const [i, setI] = useState(premiere)
  const [txt, setTxt] = useState("")
  const [vu, setVu] = useState(false)
  const [modele, setModele] = useState(false)
  const m = liste[i]
  const a = useMemo(() => analyser(txt), [txt])
  if (!m) return <p className="text-muted-foreground">Les missions de votre métier se chargent. Si rien n'apparaît, vérifiez la connexion puis rouvrez l'atelier.</p>
  const cle = `at:${pid}:${i}`
  const reussi = a.n === 5 && !a.alertes.length
  const changer = (k: number) => {
    sfx.tap()
    setI((k + liste.length) % liste.length)
    setTxt("")
    setVu(false)
    setModele(false)
  }
  return (
    <>
      <section className="rounded-2xl bg-teal-soft/50 p-4">
        <p className="text-sm font-bold text-muted-foreground">
          {profilOf(pid)?.court} · mission {i + 1} sur {liste.length}
          {fait(cle) ? " · réussie" : ""}
        </p>
        <h2 className="mt-0.5 text-lg font-black">{m.t}</h2>
        <p className="mt-1">{m.u}</p>
        <p className="mt-2 text-sm text-muted-foreground">Écrivez la consigne que vous donneriez à l'assistant, avec une situation fictive.</p>
      </section>
      <label htmlFor="consigne" className="mt-5 mb-2 block font-black">
        Votre consigne
      </label>
      <Textarea
        id="consigne"
        rows={8}
        value={txt}
        maxLength={6000}
        onChange={(e) => {
          setTxt(e.target.value)
          setVu(false)
        }}
        placeholder="Rédige…"
        className="min-h-44 rounded-2xl border-2 text-base font-semibold"
      />
      <button
        type="button"
        className="btn3d mt-3 w-full"
        disabled={a.mots < 3}
        onClick={() => {
          setVu(true)
          if (reussi) {
            sfx.ok()
            const g = marquer(cle, XP.atelier)
            if (g) toast(`+${g} XP · mission réussie`)
          } else sfx.tap()
        }}
      >
        Contrôler ma consigne
      </button>
      {vu && (
        <section className="mt-5" aria-live="polite">
          <h3 className="text-lg font-black">{reussi ? "Les cinq éléments y sont" : `${a.n} élément${a.n > 1 ? "s" : ""} sur 5`}</h3>
          <Alertes texte={txt} />
          <ul className="mt-3 grid gap-2.5">
            {a.res.map((c) => (
              <li key={c.id} className="flex gap-3 rounded-2xl border-2 border-line p-3">
                <span className={`grid size-7 shrink-0 place-items-center rounded-full text-white ${c.ok ? "bg-teal" : "bg-ko"}`}>
                  {c.ok ? <Check className="size-4" strokeWidth={3.5} /> : <X className="size-4" strokeWidth={3.5} />}
                  <span className="sr-only">{c.ok ? "Présent" : "À ajouter"}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-extrabold">{c.nom}</span>
                  <span className="block text-sm">{c.aide}</span>
                  {!c.ok && (
                    <button type="button" className="mt-1 flex min-h-11 items-center gap-1.5 text-left text-sm font-extrabold text-teal" onClick={() => { sfx.tap(); setTxt((t) => (c.id === "tache" ? c.ajout + t.charAt(0).toLowerCase() + t.slice(1) : t.trimEnd() + c.ajout)); setVu(false); document.getElementById("consigne")?.focus() }}>
                      <Plus className="size-4 shrink-0" strokeWidth={3} aria-hidden="true" /> Insérer une amorce à compléter
                    </button>
                  )}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-muted-foreground">
            Contrôle automatique par règles, fait sur votre appareil, sans IA : il repère si les éléments sont présents, pas s'ils sont justes. À vous de juger le fond en comparant avec le modèle.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button type="button" className="tile justify-center" onClick={() => copyText(txt, "Consigne copiée.")}>
              <Copy className="size-5" /> Copier
            </button>
            <button type="button" className="tile justify-center" onClick={() => { enregistrerPerso(m.t, txt); toast.success("Ajoutée à « Mes consignes », dans Ressources.") }}>
              <Save className="size-5" /> Garder
            </button>
          </div>
          <button type="button" className="mt-2 min-h-11 font-extrabold text-teal" aria-expanded={modele} onClick={() => setModele(!modele)}>
            {modele ? "Masquer le modèle" : "Comparer avec un modèle"}
          </button>
          {modele && (
            <div className="rounded-2xl bg-secondary p-4">
              <p className="whitespace-pre-wrap">{m.p}</p>
              <p className="mt-3 text-sm"><span className="font-extrabold">À vérifier dans la réponse :</span> {m.v}</p>
            </div>
          )}
        </section>
      )}
      <div className="mt-6 flex justify-between border-t-2 border-line pt-3">
        <button type="button" className="min-h-11 font-extrabold text-muted-foreground" onClick={() => changer(i - 1)}>Mission précédente</button>
        <button type="button" className="min-h-11 font-extrabold text-teal" onClick={() => changer(i + 1)}>Mission suivante</button>
      </div>
    </>
  )
}

function Alertes({ texte }: { texte: string }) {
  const l = detecter(texte)
  if (!l.length) return null
  return (
    <div className="mt-3 rounded-2xl bg-ko-soft p-4" role="alert">
      <p className="flex items-center gap-2 font-black"><ShieldAlert className="size-5 text-ko" aria-hidden="true" /> {l.length} donnée{l.length > 1 ? "s" : ""} à retirer</p>
      <ul className="mt-2 grid gap-1 text-sm">
        {l.slice(0, 12).map((a) => (
          <li key={a.debut} className="break-words"><span className="font-extrabold">{a.type} :</span> {a.extrait}</li>
        ))}
      </ul>
      {l.length > 12 && <p className="mt-1 text-sm">et {l.length - 12} autres.</p>}
    </div>
  )
}

function Nettoyer() {
  const [txt, setTxt] = useState("")
  const l = useMemo(() => detecter(txt), [txt])
  const propre = useMemo(() => masquer(txt), [txt])
  return (
    <>
      <p>
        Collez un texte avant de le donner à un assistant : l'application repère les données identifiantes les plus courantes et propose une version masquée. Rien ne quitte votre appareil et rien n'est enregistré.
      </p>
      <label htmlFor="texte" className="mt-4 mb-2 block font-black">Texte à vérifier</label>
      <Textarea id="texte" rows={8} value={txt} maxLength={20000} onChange={(e) => setTxt(e.target.value)} className="min-h-44 rounded-2xl border-2 text-base font-semibold" />
      <div aria-live="polite">
        <Alertes texte={txt} />
        {txt.trim() && !l.length && <p className="mt-3 rounded-2xl bg-secondary p-4 font-extrabold">Aucun motif connu repéré. Relisez quand même : un nom sans civilité ou un détail de dossier échappent à ce contrôle.</p>}
      </div>
      {l.length > 0 && (
        <>
          <h2 className="mt-5 mb-2 font-black">Version masquée</h2>
          <p className="rounded-2xl border-2 border-line p-4 whitespace-pre-wrap break-words">{propre}</p>
          <button type="button" className="btn3d mt-3 w-full" onClick={() => copyText(propre, "Version masquée copiée. Relisez-la avant de la coller.")}>
            Copier la version masquée
          </button>
        </>
      )}
      <p className="mt-4 text-sm text-muted-foreground">
        Masquer ne rend pas un texte anonyme : une personne ou un dossier peuvent se reconnaître au contexte. Dans un outil que votre structure n'a pas validé, travaillez sur une version fictive (étape S2).
      </p>
    </>
  )
}
