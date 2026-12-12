import { useId } from "react"
import { Check } from "lucide-react"
import { CADRES, REPERE } from "@/lib/content"
import { sfx } from "@/lib/sound"

const CRANS = [0, 1, 2, 3, 4, 5]

/**
 * Curseur du cadre professionnel : ce que votre structure autorise, de 0 (aucun outil) à 5 (Déléguer).
 * Chaque cran inclut les précédents ; les quatre règles communes s'affichent dessous.
 */
export function CranPicker({ value, onChange, regles = true }: { value: number; onChange: (c: number) => void; regles?: boolean }) {
  const id = useId()
  const c = CADRES[String(value)]
  const inclus = CRANS.filter((k) => k >= 1 && k < value).map((k) => CADRES[String(k)].nom)
  const set = (k: number) => {
    if (k === value) return
    sfx.tap()
    onChange(k)
  }
  return (
    <div>
      <div className="rounded-2xl border-2 border-line p-4">
        <p className="text-xs font-black tracking-widest text-muted-foreground uppercase">Cran {value} sur 5</p>
        <p className="text-2xl font-black text-teal-deep dark:text-teal">{c.nom}</p>
        <p className="mt-1 font-semibold">{c.desc}</p>
        <ul className="mt-2 grid gap-1 text-sm">
          {c.ex.map((e) => (
            <li key={e} className="flex gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-teal" aria-hidden="true" />
              <span>{e}</span>
            </li>
          ))}
        </ul>
        {inclus.length > 0 && <p className="mt-2 text-sm text-muted-foreground">Inclut aussi : {inclus.join(", ")}.</p>}
      </div>

      <label htmlFor={id} className="sr-only">
        Cadre professionnel autorisé par votre structure
      </label>
      <input
        id={id}
        type="range"
        min={0}
        max={5}
        step={1}
        value={value}
        onChange={(e) => set(+e.target.value)}
        aria-valuetext={`Cran ${value}, ${c.nom}`}
        className="mt-4 h-11 w-full cursor-pointer"
        style={{ accentColor: "var(--teal)" }}
      />
      <div className="grid grid-cols-6 gap-1" aria-hidden="true">
        {CRANS.map((k) => (
          <button
            key={k}
            type="button"
            tabIndex={-1}
            onClick={() => set(k)}
            className={`min-h-11 rounded-lg border-2 px-0.5 text-center text-xs leading-tight font-extrabold ${k === value ? "border-teal bg-teal-soft text-teal-deep dark:text-teal" : "border-transparent text-muted-foreground"}`}
          >
            <span className="block text-sm font-black">{k}</span>
            <span className="hidden sm:block">{CADRES[String(k)].nom}</span>
          </button>
        ))}
      </div>

      {regles && (
        <>
          <p className="mt-4 text-sm font-extrabold">À tous les crans</p>
          <ul className="mt-1 list-disc pl-5 text-sm text-muted-foreground">
            {REPERE.regles.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
