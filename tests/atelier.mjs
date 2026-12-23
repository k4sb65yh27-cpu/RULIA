// Contrôle du repérage de données identifiantes et des critères de consigne, sans navigateur.
// Usage : node tests/atelier.mjs (sortie « 0 écart » attendue)
import { analyser, detecter, masquer } from "../src/lib/atelier.ts"
let ko = 0
const dit = (m) => { ko++; console.log("écart :", m) }
/* Chaque ligne doit être repérée en entier, avec le bon type. */
const oui = {
  "Numéro de téléphone": ["06 12 34 56 78", "+33 (0)6 12 34 56 78", "+33(0)612345678", "06/12/34/56/78", "0033 6 12 34 56 78", "06.12.34.56.78"],
  "Nom de personne": ["MADAME DURAND", "monsieur Dupont", "Dr. Martin", "M.Dupont", "Pr Curie", "Mr Leroy", "Mme de La Tour", "M. d'Ormesson", "M Bernard Petit", "MME DURAND", "Sophie Martin", "Jean-Marc Lefèvre", "Mme Lefèvre"],
  "IBAN": ["FR76 3000 6000 0112 3456 7890 189", "fr76 3000 6000 0112 3456 7890 189", "FR76-3000-6000-0112-3456-7890-189"],
  "Date de naissance": ["date de naissance : 12/03/1985", "né(e) le 12/03/1985", "née le 3 mars 1980"],
  "Adresse postale": ["12B rue des Lilas", "4 bis avenue Foch", "15 RUE DU PORT"],
  "Adresse électronique": ["paul.martin@exemple.fr"],
  "Âge": ["84 ans"], "Chambre ou dossier": ["chambre 212", "dossier n° 2024-118"], "Information de santé": ["diabétique"],
}
for (const [type, l] of Object.entries(oui)) for (const x of l) {
  const t = `Voici le point : ${x}, à voir demain.`
  const a = detecter(t).filter((d) => d.type === type)
  if (a.length !== 1 || a[0].extrait.replace(/[ ,]+$/, "") !== x) dit(`${type} « ${x} » : ${JSON.stringify(detecter(t).map((d) => [d.type, d.extrait]))}`)
}
/* Rien à signaler. */
for (const x of ["3 cours en ligne", "15 place disponibles", "un token : une unité de texte", "AB12 CDEF GHIJ KLMN", "référence 000000000", "Réunion le 14 mars 2027 à 14 h, budget 12 500 euros", "Bonjour Madame, merci de votre retour.", "Le Code du travail et la Sécurité sociale", "Rédige un courriel. Voici les faits : la salle ferme lundi.", "Ouvrez Microsoft Word puis Excel", "Contrat à durée déterminée de 3 mois", "Me répondre avant jeudi", "M à J du tableau", "Pr éviter les erreurs"])
  if (detecter(x).length) dit(`faux positif « ${x} » : ${JSON.stringify(detecter(x).map((d) => [d.type, d.extrait]))}`)
if (masquer("M. Dupont a vu Monsieur Dupont.") !== "[NOM DE PERSONNE 1] a vu [NOM DE PERSONNE 1].") dit("même personne, deux étiquettes : " + masquer("M. Dupont a vu Monsieur Dupont."))
const long = masquer("Mme Lefèvre Jeanne, chambre 212, 84 ans, diabétique. Sa fille Sophie Martin appelle MME DURAND et M Bernard Petit.")
if (/Lefèvre|Jeanne|212|84|diab|Sophie|Martin|DURAND|Bernard|Petit/.test(long)) dit("masquage incomplet : " + long)
if (analyser("Banane banane rédige un client tableau : bleu bleu bleu uniquement format équipe voici banane").redige) dit("suite de mots acceptée comme consigne")
if (!analyser("Rédige un courriel de rappel. Contexte : je suis secrétaire médicale, je m'adresse à des patients adultes. Voici les faits : la consultation est déplacée au mardi matin. Format : cent mots au plus, ton simple. N'invente rien.").redige) dit("consigne correcte refusée")
console.log(`${ko} écart${ko > 1 ? "s" : ""}`)
process.exit(ko ? 1 : 0)
