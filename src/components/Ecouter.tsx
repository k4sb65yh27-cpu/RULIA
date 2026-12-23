import { AudioLines, Square } from "lucide-react"
import { useVoix, useVoixDispo } from "@/lib/voix"

export function Ecouter({ texte, cle, compact = false }: { texte: string; cle: string; compact?: boolean }) {
  const { on, basculer } = useVoix(cle)
  const dispo = useVoixDispo()
  if (!dispo) return null
  const Icon = on ? Square : AudioLines
  return (
    <button type="button" onClick={() => basculer(texte)} aria-label={on ? "Arrêter la lecture" : "Écouter le texte"} aria-pressed={on} className={`flex min-h-11 items-center gap-1.5 rounded-xl text-sm font-extrabold text-teal ${compact ? "min-w-11 justify-center" : "pr-2"}`}>
      <Icon className="size-5" aria-hidden="true" /> {!compact && (on ? "Arrêter" : "Écouter")}
    </button>
  )
}
