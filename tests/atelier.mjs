// Contrôle du repérage de données identifiantes et des critères de consigne, sans navigateur.
// Usage : node tests/atelier.mjs (sortie « 0 écart » attendue)
import { analyser, detecter, masquer } from "../src/lib/atelier.ts"
let ko = 0
const dit = (m) => { ko++; console.log("écart :", m) }
/* Chaque ligne doit être repérée en entier, avec le bon type. */
const oui = {
  "Numéro de téléphone": ["06 12 34 56 78", "+33 (0)6 12 34 56 78", "+33(0)612345678", "06/12/34/56/78", "0033 6 12 34 56 78", "06.12.34.56.78"],
  "Nom de personne": ["MADAME DURAND", "monsieur Dupont", "Dr. Martin", "M.Dupont", "Pr Curie", "Mr Leroy", "Mme de La Tour", "M. d'Ormesson", "M Bernard Petit", "MME DURAND", "Sophie Martin", "Jean-Marc Lefèvre", "Mme Lefèvre", "DUPONT Jean", "M. Jean Paul Martin", "Monsieur Pierre-Yves Le Bihan", "Marie Le Gall", "Pierre de Villiers", "JEAN DUPONT", "Mme Fatoumata Ba"],
  "IBAN": ["FR76 3000 6000 0112 3456 7890 189", "fr76 3000 6000 0112 3456 7890 189", "FR76-3000-6000-0112-3456-7890-189"],
  "Date de naissance": ["date de naissance : 12/03/1985", "né(e) le 12/03/1985", "née le 3 mars 1980"],
  "Adresse postale": ["12B rue des Lilas", "4 bis avenue Foch", "15 RUE DU PORT", "45 Bd Haussmann"],
  "Adresse électronique": ["paul.martin@exemple.fr"],
  "Âge": ["84 ans"], "Chambre ou dossier": ["chambre 212", "dossier n° 2024-118", "Dossier RG n° 24/01234", "commande n° 45872"], "Information de santé": ["diabétique", "diabète", "arrêt maladie", "allergique aux arachides"], "Clé ou mot de passe": ["code alarme 4589"],
  "Plaque d'immatriculation": ["AB-123-CD"], "Appartenance syndicale": ["adhérent CGT"], "Nom possible": ["Kylian Traoré"],
}
for (const [type, l] of Object.entries(oui)) for (const x of l) {
  const t = `Voici le point : ${x}, à voir demain.`
  const a = detecter(t).filter((d) => d.type === type)
  if (a.length !== 1 || a[0].extrait.replace(/[ ,]+$/, "") !== x) dit(`${type} « ${x} » : ${JSON.stringify(detecter(t).map((d) => [d.type, d.extrait]))}`)
}
/* Rien à signaler. */
for (const x of ["3 cours en ligne", "15 place disponibles", "un token : une unité de texte", "AB12 CDEF GHIJ KLMN", "référence 000000000", "Réunion le 14 mars 2027 à 14 h, budget 12 500 euros", "Bonjour Madame, merci de votre retour.", "Le Code du travail et la Sécurité sociale", "Rédige un courriel. Voici les faits : la salle ferme lundi.", "Ouvrez Microsoft Word puis Excel", "Contrat à durée déterminée de 3 mois", "Me répondre avant jeudi", "M à J du tableau", "Pr éviter les erreurs", "Migration Active Directory", "le Tribunal Judiciaire de Lille", "le Règlement Général", "la Banque Centrale", "les Services Techniques", "Responsable Achats", "15 ans d'expérience", "un traitement par lots", "un marché de 125 000 000 euros", "Prix Total", "Salon Bleu", "Tarte Tatin", "un code postal 13009", "le code article 4589 du catalogue", "garantie de 5 ans", "Madame la Directrice"])
  if (detecter(x).length) dit(`faux positif « ${x} » : ${JSON.stringify(detecter(x).map((d) => [d.type, d.extrait]))}`)
if (masquer("M. Dupont a vu Monsieur Dupont.") !== "[NOM DE PERSONNE 1] a vu [NOM DE PERSONNE 1].") dit("même personne, deux étiquettes : " + masquer("M. Dupont a vu Monsieur Dupont."))
/* Espaces insécables de Word et des PDF. */
for (const e of ["\u00a0", "\u202f"]) {
  const x = masquer("Appeler le 06 12 34 56 78, IBAN FR76 3000 6000 0112 3456 7890 189.".replace(/(?<=\d) (?=\d)/g, e))
  if (/\d{2}/.test(x)) dit("espace insécable : " + x)
}
if (/DUPONT|Jean|MARTIN|Sophie/.test(masquer("Présents : DUPONT Jean, MARTIN Sophie."))) dit("liste de présence : " + masquer("Présents : DUPONT Jean, MARTIN Sophie."))
/* Consignes en français courant : au moins quatre éléments reconnus. */
for (const c of [
  "Je tiens une boutique de vêtements. Écris une réponse à une cliente qui a laissé un avis 2 étoiles car sa robe a rétréci. Cinq lignes, ton calme, sans offrir de remise.",
  "Rédige un message pour mon équipe : la réunion de mardi passe à 14 h. Trois phrases, pas de reproche sur les retards.",
  "Je gère un salon de coiffure. Prépare un texte pour prévenir que nous fermons du 3 au 10 août. Pas plus de 50 mots, ton chaleureux.",
  "J'aimerais une affichette pour la porte : fermé lundi prochain à cause de travaux dans la rue. Grandes lettres, trois lignes. Dis-moi s'il te manque une info.",
  "Aide-moi à répondre à un fournisseur qui a livré 12 cartons au lieu de 20 hier. Courriel court, ferme mais poli, pas de menace.",
]) if (analyser(c).n < 4) dit(`consigne courante sous-évaluée (${analyser(c).n}) : ${c} ${analyser(c).res.filter((r) => !r.ok).map((r) => r.id)}`)
const long = masquer("Mme Lefèvre Jeanne, chambre 212, 84 ans, diabétique. Sa fille Sophie Martin appelle MME DURAND et M Bernard Petit.")
if (/Lefèvre|Jeanne|212|84|diab|Sophie|Martin|DURAND|Bernard|Petit/.test(long)) dit("masquage incomplet : " + long)
if (analyser("Banane banane rédige un client tableau : bleu bleu bleu uniquement format équipe voici banane").redige) dit("suite de mots acceptée comme consigne")
if (!analyser("Rédige un courriel de rappel. Contexte : je suis secrétaire médicale, je m'adresse à des patients adultes. Voici les faits : la consultation est déplacée au mardi matin. Format : cent mots au plus, ton simple. N'invente rien.").redige) dit("consigne correcte refusée")
console.log(`${ko} écart${ko > 1 ? "s" : ""}`)
process.exit(ko ? 1 : 0)
