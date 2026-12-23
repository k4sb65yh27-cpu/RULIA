import { useState } from "react"
import { Check, Minus } from "lucide-react"
import { Overlay } from "@/components/Overlay"
import { Answers, Question, isCorrect, prepare, ready } from "@/components/Session"
import { BYID, ITEMS } from "@/lib/content"
import { TEST_STEPS, appliquerTest, testIds, validated } from "@/lib/store"
import { sfx } from "@/lib/sound"

/**
 * Test de positionnement : deux questions par étape du Socle, dans l'ordre. Deux réponses justes : étape acquise.
 * Le test s'arrête après trois étapes non acquises. Les réponses justes ne sont pas montrées, pour que les leçons gardent leur valeur.
 */
export function Placement({ onClose }: { onClose: () => void }) {
  const [etapes] = useState(() => TEST_STEPS.filter((id) => !validated(BYID[id])))
  const [k, setK] = useState(-1)
  const [ids, setIds] = useState<string[]>([])
  const [j, setJ] = useState(0)
  const [ui, setUi] = useState<ReturnType<typeof prepare> | null>(null)
  const [justes, setJustes] = useState(0)
  const [res, setRes] = useState<Record<string, boolean>>({})
  const [fin, setFin] = useState(false)

  const ouvrir = (n: number) => {
    const l = testIds(etapes[n])
    setK(n)
    setIds(l)
    setJ(0)
    setJustes(0)
    setUi(prepare(ITEMS[l[0]]))
  }
  const suivant = (bon: boolean) => {
    sfx.tap()
    const ok = justes + (bon ? 1 : 0)
    /* Une erreur suffit à garder l'étape au programme : inutile de poser la seconde question. */
    if (bon && j + 1 < ids.length) {
      setJustes(ok)
      setJ(j + 1)
      setUi(prepare(ITEMS[ids[j + 1]]))
      return
    }
    const r = { ...res, [etapes[k]]: bon && ok === ids.length }
    setRes(r)
    if (k + 1 >= etapes.length || Object.values(r).filter((x) => !x).length >= 3) {
      appliquerTest(Object.keys(r).filter((id) => r[id]))
      sfx.done()
      setFin(true)
    } else ouvrir(k + 1)
  }
  const it = ITEMS[ids[j]]
  const acquis = Object.values(res).filter(Boolean).length

  return (
    <Overlay titre="Test de positionnement" sur={k >= 0 && !fin ? `Thème ${k + 1} sur ${etapes.length} au plus` : "Socle"} onBack={onClose} z="z-40">
      {!etapes.length ? (
        <p>Toutes les étapes du Socle concernées sont déjà acquises.</p>
      ) : k < 0 ? (
        <>
          <p className="text-[1.05rem]">Vous utilisez déjà un assistant ? Ce test repère ce que vous savez faire et vous évite de le refaire.</p>
          <ul className="mt-4 grid gap-2">
            {["Deux questions par étape du Socle, 5 à 8 minutes en tout.", "Deux réponses justes : l'étape est acquise. Le test s'arrête après trois étapes à travailler.", "Si vous hésitez, répondez « Je ne sais pas » : deviner vous ferait sauter une étape utile.", "L'étape S2, sur les règles et la confidentialité, reste au programme de tous."].map((t) => (
              <li key={t} className="flex gap-3"><Check className="mt-0.5 size-5 shrink-0 text-teal" strokeWidth={3} aria-hidden="true" /> {t}</li>
            ))}
          </ul>
          <button type="button" className="btn3d mt-6 w-full" onClick={() => { sfx.tap(); ouvrir(0) }}>Commencer le test</button>
        </>
      ) : fin ? (
        <>
          <h2 className="text-2xl font-black">{acquis ? `${acquis} étape${acquis > 1 ? "s" : ""} acquise${acquis > 1 ? "s" : ""}` : "On commence par le début"}</h2>
          <p className="mt-1">{acquis ? "Elles sont marquées comme acquises par test. Vous pouvez les rouvrir à tout moment." : "C'est la meilleure façon d'avancer : chaque étape prend moins d'une heure, en plusieurs fois."}</p>
          <ul className="mt-5 grid gap-2">
            {Object.keys(res).map((id) => (
              <li key={id} className="flex items-center gap-3 rounded-2xl border-2 border-line p-3">
                <span className={`grid size-7 shrink-0 place-items-center rounded-full ${res[id] ? "bg-teal text-white" : "bg-secondary"}`}>{res[id] ? <Check className="size-4" strokeWidth={3.5} /> : <Minus className="size-4" strokeWidth={3.5} />}</span>
                <span className="flex-1 font-extrabold">{BYID[id].cote} · {BYID[id].titre}</span>
                <span className="text-sm font-bold text-muted-foreground">{res[id] ? "Acquise" : "À travailler"}</span>
              </li>
            ))}
          </ul>
          <button type="button" className="btn3d mt-6 w-full" onClick={onClose}>Voir mon parcours</button>
        </>
      ) : (
        ui && it && (
          <div key={it.id}>
            <Question it={it} ui={ui} checked={false} />
            <Answers it={it} ui={ui} setUi={setUi} checked={false} />
            <button type="button" className="btn3d mt-6 w-full" disabled={!ready(it, ui)} onClick={() => suivant(isCorrect(it, ui))}>Valider</button>
            <button type="button" className="mt-2 min-h-11 w-full font-extrabold text-muted-foreground" onClick={() => suivant(false)}>Je ne sais pas</button>
          </div>
        )
      )}
    </Overlay>
  )
}
