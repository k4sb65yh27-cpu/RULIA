import { useEffect, useRef } from "react"
import { ArrowLeft } from "lucide-react"

/**
 * Écran posé sur l'application : annoncé comme une boîte de dialogue, prend le focus à l'ouverture
 * et le rend à l'élément d'origine à la fermeture. Le reste de l'application est rendu inerte par App.
 */
export function Overlay({ titre, sur, onBack, children, z = "z-30" }: { titre: string; sur?: string; onBack: () => void; children: React.ReactNode; z?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useFocusEcran(ref)
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) onBack()
    }
    window.addEventListener("keydown", on)
    return () => window.removeEventListener("keydown", on)
  }, [onBack])
  return (
    <div ref={ref} role="dialog" aria-modal="true" aria-label={titre} tabIndex={-1} className={`fixed inset-0 ${z} flex flex-col overflow-y-auto bg-background outline-none safe-t`}>
      <header className="sticky top-0 z-10 border-b-2 border-line bg-background/95 backdrop-blur-sm print:hidden">
        <div className="mx-auto flex w-full max-w-2xl items-center gap-2 px-2 py-2">
          <button type="button" onClick={onBack} aria-label="Revenir" className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-secondary">
            <ArrowLeft className="size-6" strokeWidth={2.5} />
          </button>
          <div className="min-w-0">
            {sur && <p className="text-sm font-bold text-muted-foreground">{sur}</p>}
            <h1 className="truncate text-lg font-black">{titre}</h1>
          </div>
        </div>
      </header>
      <div className="mx-auto w-full max-w-2xl flex-1 px-4 pt-5 pb-10">{children}</div>
    </div>
  )
}

export function useFocusEcran(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const avant = document.activeElement as HTMLElement | null
    if (!ref.current?.contains(document.activeElement)) ref.current?.focus({ preventScroll: true })
    return () => {
      /* L'application redevient active au rendu suivant : on attend avant de rendre le focus. */
      setTimeout(() => avant?.isConnected && avant.focus({ preventScroll: true }), 30)
    }
  }, [ref])
}
