import { useState } from "react"
import { Overlay } from "@/components/Overlay"
import { Mascot } from "@/components/Mascot"
import { COMPS, LEVELS, VIS, PROFIL, profilOf } from "@/lib/content"
import { compLevel, getRoot, peek, today, validated } from "@/lib/store"

const jma = (d: string) => (d ? `${d.slice(8)}/${d.slice(5, 7)}/${d.slice(0, 4)}` : "")

/** Relevé imprimable (ou à enregistrer en PDF depuis la fenêtre d'impression). Le nom saisi n'est ni enregistré ni transmis. */
export function Attestation({ onClose }: { onClose: () => void }) {
  const [nom, setNom] = useState("")
  const faites = VIS.filter(validated)
  const socle = VIS.filter((s) => s.voie === "socle")
  const complet = socle.every(validated)
  const defis = getRoot().state.defis
  return (
    <Overlay titre="Attestation de suivi" sur="Profil" onBack={onClose}>
      {!faites.length && (
        <>
          <p className="text-[1.05rem]">L'attestation est disponible dès la première étape validée : une leçon et un examen de cinq questions suffisent.</p>
          <button type="button" className="btn3d mt-5 w-full" onClick={onClose}>Revenir au profil</button>
        </>
      )}
      <div className="print:hidden" hidden={!faites.length}>
        <label className="grid gap-1 font-extrabold">
          Nom à faire figurer
          <input value={nom} maxLength={80} autoComplete="name" onChange={(e) => setNom(e.target.value)} className="min-h-12 rounded-xl border-2 border-line bg-card px-3 text-base font-semibold" />
        </label>
        <p className="mt-2 text-sm text-muted-foreground">Le nom n'est ni enregistré ni transmis. Dans la fenêtre d'impression, choisissez « Enregistrer au format PDF » pour obtenir un fichier.</p>
        <button type="button" className="btn3d mt-3 mb-6 w-full" disabled={!faites.length} onClick={() => window.print()}>Imprimer ou enregistrer en PDF</button>

      </div>
      {faites.length > 0 && <article className="attestation rounded-2xl border-2 border-line p-4 sm:p-6">
        <header className="flex items-center justify-between gap-4 border-b-2 border-line pb-4">
          <div>
            <p className="font-black">RULIA</p>
            <h2 className="text-2xl font-black">Attestation de suivi</h2>
          </div>
          <Mascot size={64} still />
        </header>
        <p className="mt-5">
          <span className="text-lg font-black">{nom.trim() || "[nom à compléter]"}</span>
          {" "}a suivi une auto-formation à l'usage des assistants d'IA au travail{PROFIL ? `, voie Métier « ${profilOf(PROFIL)?.nom} »` : ""}. {complet ? `Le Socle, soit ${socle.length} étapes, est complet.` : `Étapes du Socle acquises : ${socle.filter(validated).length} sur ${socle.length}.`}
        </p>
        <h3 className="mt-5 font-black">Étapes acquises</h3>
        <table className="mt-2 w-full text-left text-sm">
          <thead><tr className="border-b-2 border-line"><th className="py-1.5 pr-2">Étape</th><th className="py-1.5 pr-2">Mode</th><th className="py-1.5 text-right">Date</th></tr></thead>
          <tbody>
            {faites.map((s) => {
              const x = peek(s.id)
              return (
                <tr key={s.id} className="border-b border-line align-top">
                  <td className="py-1.5 pr-2 break-words hyphens-auto">{s.cote} · {s.titre}</td>
                  <td className="py-1.5 pr-2">{x.passed ? `Examen, ${Math.round(x.best * 100)} %${(x.essais ?? 1) > 1 ? ` (${x.essais} passages)` : ""}` : "Test de positionnement"}</td>
                  <td className="py-1.5 pl-1 text-right tabular-nums sm:whitespace-nowrap">{jma(x.date)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <h3 className="mt-5 font-black">Compétences travaillées</h3>
        <ul className="mt-1 text-sm">
          {COMPS.filter((c) => compLevel(c.id) > 0).map((c) => <li key={c.id}>{c.nom} : {LEVELS[compLevel(c.id)].toLowerCase()}</li>)}
        </ul>
        {Object.keys(defis).some((k) => k.startsWith("sim:")) && <p className="mt-3 text-sm">Mises en situation terminées : {Object.keys(defis).filter((k) => k.startsWith("sim:")).length}.</p>}
        <p className="mt-6 border-t-2 border-line pt-3 text-xs">
          Éditée le {jma(today())}. Document produit par l'application à partir de la progression enregistrée sur l'appareil, sans surveillance des examens ni contrôle d'identité ; les exercices pratiques sont déclarés par la personne. Il ne s'agit ni d'un diplôme ni d'une certification professionnelle.
        </p>
      </article>}
    </Overlay>
  )
}
