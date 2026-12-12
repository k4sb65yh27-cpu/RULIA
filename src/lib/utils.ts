export { cn } from "cn"

/** Classe « hang » quand le texte commence par un guillemet : le guillemet passe dans la marge, le texte reste sur la colonne. */
export const hang = (s: string) => (/^\s*[«“"]/.test(s) ? "hang" : undefined)
