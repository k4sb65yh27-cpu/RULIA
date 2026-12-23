import { useEffect, useState, useSyncExternalStore } from "react"

/**
 * Lecture à voix haute par une voix française installée sur l'appareil (Web Speech).
 * Les voix servies par un éditeur en ligne sont écartées : rien ne sort de l'appareil. Sans voix locale, le bouton ne s'affiche pas.
 */
const parle = () => typeof window !== "undefined" && "speechSynthesis" in window
const voixLocale = () => (parle() ? speechSynthesis.getVoices().find((v) => v.localService && v.lang.replace("_", "-").toLowerCase().startsWith("fr")) : undefined)
const suivre = (f: () => void) => {
  if (!parle() || !speechSynthesis.addEventListener) return () => {}
  speechSynthesis.addEventListener("voiceschanged", f)
  return () => speechSynthesis.removeEventListener("voiceschanged", f)
}
export const useVoixDispo = () => useSyncExternalStore(suivre, () => !!voixLocale())
export function useVoix(cle: string) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    setOn(false)
    return () => {
      if (parle()) speechSynthesis.cancel()
    }
  }, [cle])
  const basculer = (texte: string) => {
    speechSynthesis.cancel()
    if (on) return setOn(false)
    const u = new SpeechSynthesisUtterance(texte.replace(/<[^>]+>/g, "").replace(/_{2,}/g, " mot manquant "))
    u.lang = "fr-FR"
    const v = voixLocale()
    if (v) u.voice = v
    u.onend = u.onerror = () => setOn(false)
    speechSynthesis.speak(u)
    setOn(true)
  }
  return { on, basculer }
}
