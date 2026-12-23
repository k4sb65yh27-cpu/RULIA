import { useEffect, useState } from "react"

/** Lecture à voix haute par la voix de l'appareil ou du navigateur (Web Speech). Absente : le bouton ne s'affiche pas. */
export const voixDispo = () => typeof window !== "undefined" && "speechSynthesis" in window
export function useVoix(cle: string) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    setOn(false)
    return () => {
      if (voixDispo()) speechSynthesis.cancel()
    }
  }, [cle])
  const basculer = (texte: string) => {
    speechSynthesis.cancel()
    if (on) return setOn(false)
    const u = new SpeechSynthesisUtterance(texte.replace(/<[^>]+>/g, "").replace(/_{2,}/g, " mot manquant "))
    u.lang = "fr-FR"
    const v = speechSynthesis.getVoices().find((x) => x.lang.replace("_", "-").startsWith("fr"))
    if (v) u.voice = v
    u.onend = u.onerror = () => setOn(false)
    speechSynthesis.speak(u)
    setOn(true)
  }
  return { on, basculer }
}
