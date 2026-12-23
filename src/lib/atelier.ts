/*
 * Atelier : contrôles par règles, exécutés dans le navigateur. Aucun appel à un modèle, aucun envoi.
 * Les critères repèrent des formulations ; ils ne jugent pas le fond, et l'écran le dit.
 */
export type Alerte = { type: string; extrait: string; debut: number; fin: number }

const luhn = (s: string) => {
  const d = s.replace(/\D/g, "")
  let t = 0
  for (let i = 0; i < d.length; i++) {
    let n = +d[d.length - 1 - i]
    if (i % 2) n = n * 2 > 9 ? n * 2 - 9 : n * 2
    t += n
  }
  return t % 10 === 0
}
/* Clé de contrôle d'un IBAN (modulo 97), pour écarter les références qui en ont seulement l'allure. */
const iban = (s: string) => {
  const c = s.replace(/[ .-]/g, "").toUpperCase()
  if (c.length < 15 || c.length > 34) return false
  const n = (c.slice(4) + c.slice(0, 4)).replace(/[A-Z]/g, (l) => String(l.charCodeAt(0) - 55))
  let r = 0
  for (const x of n) r = (r * 10 + +x) % 97
  return r === 1
}
const siren = (s: string) => luhn(s) && /[1-9]/.test(s) && !/000[ ]?000$/.test(s)
/* Mots à majuscule qui n'ouvrent ni ne terminent un nom de personne : lieux, institutions, fonctions, débuts de phrase. */
const PAS = "(?:Bonjour|Bonsoir|Merci|Cordialement|Objet|Contexte|Format|Rédige[rz]?|Suite|Le|La|Les|Un|Une|Des|Du|De|Ce|Cette|Ces|Il|Elle|Ils|Elles|Nous|Vous|Je|On|Mon|Ma|Mes|Son|Sa|Ses|Pour|Dans|Avec|Sans|Sur|Par|Si|Et|Ou|Mais|Voici|Selon|Notre|Votre|Nos|Vos|Code|Loi|Règlement|Décret|Article|Directive|Union|Européenne?|République|Française?|Ministère|Conseil|Cour|Tribunal|Judiciaire|Chambre|Commission|Général|Générale|National|Nationale|Direction|Directeur|Directrice|Président|Présidente|Maire|Service|Services|Techniques?|Responsable|Chargée?|Cheffe?|Assistante?|Achats?|Ventes?|Ressources|Humaines|Marketing|Commercial|Commerciale|Société|Entreprise|Groupe|Comité|Agence|Association|Fédération|Syndicat|Institut|Université|École|Lycée|Collège|Centre|Central|Centrale|Hôpital|Clinique|Banque|Caisse|Rue|Avenue|Boulevard|Place|Saint|Sainte|Ville|Mairie|Région|Département|Métropole|Côte|Google|Microsoft|Claude|Mistral|Excel|Word|Power|Point|Outlook|Teams|Office|Windows|Active|Directory|Copilot|Gemini|Assurance|Maladie|Sécurité|Sociale|Pôle|Travail|Emploi|France|Pays|Hauts|Île|Nouvelle|Grand|Grande|Haute|Haut|Bouches|Seine|Aix|New|Los|San|Noël|Prix|Total|Montant|Salon|Salle|Tarte|Croque|Bœuf|Poulet|Salade|Menu|Plat|Bleu|Bleue|Vert|Verte|Rouge|Blanc|Blanche|Noir|Noire|Jaune|Projet|Rapport|Note|Compte|Réunion|Version|Page|Tableau|Liste|Offre|Contrat|Facture|Devis|Bon|Commande|Livraison|Client|Cliente|Fournisseur|Produit|Nord|Sud|Est|Ouest|Janvier|Février|Mars|Avril|Mai|Juin|Juillet|Août|Septembre|Octobre|Novembre|Décembre|Lundi|Mardi|Mercredi|Jeudi|Vendredi|Samedi|Dimanche)(?![\\p{L}'’-])"
/* Prénoms courants : leur présence distingue une personne d'un intitulé à majuscules. */
const PRENOM = "(?:Abdel|Adam|Adrien|Agathe|Agnès|Ahmed|Alain|Albert|Alexandra|Alexandre|Alexis|Ali|Alice|Aline|Amandine|Amélie|Amina|Anaïs|André|Andrée|Angélique|Anne|Annie|Anthony|Antoine|Antonio|Arnaud|Arthur|Audrey|Aurélie|Aurélien|Aurore|Axel|Aya|Baptiste|Béatrice|Benjamin|Benoît|Bernadette|Bernard|Bertrand|Brigitte|Bruno|Camille|Carine|Carla|Carole|Caroline|Catherine|Cécile|Cédric|Céline|Chantal|Charles|Charlotte|Chloé|Christelle|Christian|Christiane|Christine|Christophe|Claire|Claudine|Clara|Clément|Clémence|Colette|Corinne|Cyril|Damien|Daniel|Danielle|David|Delphine|Denis|Denise|Didier|Dominique|Dylan|Édouard|Élise|Élodie|Emma|Emmanuel|Emmanuelle|Éric|Estelle|Étienne|Eva|Évelyne|Fabien|Fabienne|Fabrice|Fanny|Fatima|Fatoumata|Florence|Florent|Florian|Francis|Franck|François|Françoise|Frédéric|Frédérique|Gabriel|Gaëlle|Geneviève|Georges|Gérard|Gilbert|Gilles|Ginette|Grégory|Guillaume|Guy|Hassan|Hélène|Henri|Hervé|Hugo|Ibrahim|Inès|Irène|Isabelle|Jacqueline|Jacques|Jade|Jean|Jeanne|Jeannine|Jennifer|Jérémy|Jérôme|Jessica|Joël|Jonathan|José|Joseph|Joséphine|Josiane|Julia|Julie|Julien|Juliette|Karim|Karima|Karine|Kévin|Khadija|Laetitia|Laura|Laure|Laurence|Laurent|Léa|Leïla|Léo|Liliane|Lina|Lionel|Lisa|Loïc|Louis|Louise|Luc|Lucas|Lucie|Ludovic|Lydie|Madeleine|Magali|Malik|Manon|Marc|Marcel|Margaux|Marguerite|Maria|Marie|Marine|Marion|Martine|Mathieu|Mathilde|Matthieu|Maurice|Maxime|Mehdi|Mélanie|Michel|Michèle|Mickaël|Mireille|Mohamed|Mohammed|Monique|Morgane|Mustapha|Myriam|Nadège|Nadia|Nathalie|Nathan|Nicolas|Nicole|Noémie|Odile|Olivier|Omar|Pascal|Pascale|Patrice|Patricia|Patrick|Paul|Paule|Paulette|Pauline|Philippe|Pierre|Quentin|Rachel|Rachid|Raphaël|Raymond|Régine|Rémi|Renée?|Richard|Robert|Roger|Roland|Romain|Sabrina|Samir|Samuel|Sandra|Sandrine|Sarah|Sébastien|Serge|Séverine|Simon|Simone|Solange|Sonia|Sophie|Stéphane|Stéphanie|Suzanne|Sylvain|Sylvie|Théo|Thérèse|Thibault|Thierry|Thomas|Tom|Valentin|Valérie|Vanessa|Véronique|Victor|Vincent|Virginie|Xavier|Yann|Yasmine|Yves|Yvette|Yvonne|Zoé)"
const PRENOMS = `(?:${PRENOM}|${PRENOM.replace(/\(\?:|\)$/g, "").split("|").map((x) => x.replace("?", "").toUpperCase()).join("|")})`.replace(/\|([^|]*)$/, "|$1")
const PART = "(?:(?:[Dd]e [Ll]a|[Dd]e|[Dd]u|[Dd]es|[Ll]e|[Ll]a|[Vv]an(?: [Dd]er)?|[Vv]on|[Bb]en|[Ee]l|[Dd]['’])[ ]?)?"
const MOT = "\\p{Lu}[\\p{L}'’-]*"
const NOM = `${PART}${MOT}`
/* Mot suivant du même nom : ni un mot de la liste PAS, ni une phrase qui commence. */
const NOMS = `(?!${PAS}(?!\\s+\\p{Lu}))${PART}(?!${PAS})${MOT}`
const FP = "(?<![\\p{L}'’-])"
/** Deux mots à majuscule sans civilité ni prénom connu : signalé et masqué, sans être tenu pour certain. */
export const POSSIBLE = "Nom possible"
/* Ordre utile : le motif le plus précis d'abord, les recouvrements suivants sont ignorés. */
const MOTIFS: { type: string; re: RegExp; ok?: (s: string) => boolean }[] = [
  { type: "Adresse électronique", re: /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g },
  { type: "Clé ou mot de passe", re: /(?<!\p{L})(?:code(?: d['e] ?| )?(?:alarme|entrée|porte|accès|wifi|carte|pin)|digicode)\s*:?\s*[A-Z]?\d{3,}[A-Z]?|\b(?:sk|pk|ghp|gho|xox[bp]|AKIA)[-_A-Za-z0-9]{12,}\b|(?:mots? de passe|password|mdp|clé api|api[_ ]key)\s*[:=]\s*\S+/giu },
  { type: "IBAN", re: /\b[A-Z]{2}\d{2}(?:[ .-]?[A-Z0-9]{4}){2,7}(?:[ .-]?[A-Z0-9]{1,3})?\b/gi, ok: iban },
  { type: "Numéro de sécurité sociale", re: /(?<!\d)[12][ .]?\d{2}[ .]?(?:0[1-9]|1[0-2]|[2-9]\d)[ .]?(?:\d{2}|2[AB])[ .]?\d{3}[ .]?\d{3}(?:[ .]?\d{2})?(?!\d)/g },
  { type: "Numéro de carte bancaire", re: /(?<!\d)\d(?:[ -]?\d){14,15}(?!\d)/g, ok: luhn },
  { type: "Numéro de téléphone", re: /(?<![\d,.])(?:(?:\+|00)33[ .-]?(?:\(0\)[ ]?)?|0)[1-9](?:[ ./-]?\d{2}){4}(?!\d)/g },
  { type: "SIREN ou SIRET", re: /(?<!\d)\d{3}[ ]?\d{3}[ ]?\d{3}(?:[ ]?\d{5})?(?!\d)(?!\s*(?:€|k€|euros?|habitants|unités))/g, ok: siren },
  { type: "Adresse postale", re: /(?<!\d)\d{1,4}\s?(?:bis|ter|quater|[A-D])?,?\s+(?:rue|avenue|av\.?|Av\.?|boulevard|bd|Bd|BD|place|chemin|allée|impasse|route|quai|cours|square|résidence|lotissement|[Rr]ue|[Aa]venue|[Bb]oulevard|[Pp]lace|[Cc]hemin|[Aa]llée|[Ii]mpasse|[Rr]oute|RUE|AVENUE|BOULEVARD|PLACE|CHEMIN)\s+(?:(?:de la|de l['’]|du|des|de|d['’]|l['’]|la|le|les)\s?)?[\p{Lu}\d][^\n,;.]{2,40}/gu },
  { type: "Date de naissance", re: /(?:\bnée?(?:\(e\))?\s+le|\bdate de naissance\s*:?)\s*\d{1,2}(?:[/. -]\d{1,2}[/. -]\d{2,4}|(?:er)?\s+\p{L}+\s+\d{4})/giu },
  { type: "Nom de personne", re: new RegExp(`(?<![\\p{L}'’])(?:M(?:\\.|r\\.?|\\b)|M(?:me|ME|lle|LLE)\\.?|[Mm]onsieur|MONSIEUR|[Mm]adame|MADAME|[Mm]ademoiselle|D(?:r|R)\\.?|[Dd]octeur|Pr\\.?|[Pp]rofesseure?|Me|[Mm]aître)[ \\t]*(?<=[ \\t.])(?![Ll][ae] (?:Directrice|Directeur|Présidente?|Maire|Ministre|Préfète?|Proviseure?))${NOM}(?:[ \\t]+${NOMS}){0,3}`, "gu") },
  { type: "Nom de personne", re: new RegExp(`${FP}${PRENOMS}(?:-${MOT})?(?:[ \\t]+${NOMS}){1,3}`, "gu") },
  { type: "Nom de personne", re: new RegExp(`${FP}(?!${PAS})${MOT}[ \\t]+${PRENOMS}(?:-${MOT})?(?![\\p{L}'’-])`, "gu") },
  { type: POSSIBLE, re: new RegExp(`${FP}(?!${PAS})\\p{Lu}\\p{Ll}{2,}(?:-\\p{Lu}\\p{Ll}+)?[ \\t]+(?!${PAS})\\p{Lu}[\\p{L}'’-]{2,}(?![\\p{L}])`, "gu") },
  { type: "Âge", re: /(?:(?:enfant|fils|fille|garçon|élève|âgée?|bébé)\s+(?:âgée?\s+)?de\s+\d{1,3}|(?<!\d)(?<!(?:depuis|pendant|sous|dans|garantie|durée|durant|tous les|il y a)\s)(?:1[5-9]|[2-9]\d|1[01]\d))\s+ans(?!\s+(?:d['’]|de\s))(?=[\s,.;)]|$)/giu },
  { type: "Chambre ou dossier", re: /(?<!\p{L})(?:(?:chambre|lit|dossier|matricule|n° (?:client|patient|allocataire|adhérent))(?:\s+[A-Z]{2,4})?\s*(?:n°|numéro)?\s*:?|(?:commande|contrat|sinistre|client|abonnement|RG)\s*(?:n°|numéro)\s*:?)\s*[A-Z]{0,4}-?\d[\w/-]*/giu },
  { type: "Plaque d'immatriculation", re: /(?<![A-Z\d-])[A-Z]{2}[ -]\d{3}[ -]?[A-Z]{2}(?![A-Z\d])/g },
  { type: "Appartenance syndicale", re: /(?<!\p{L})(?:adhérente?|syndiquée?|déléguée?|membre|élue?)\s+(?:à la |du |de la |de )?(?:CGT|CFDT|FO|CFTC|CFE-CGC|UNSA|FSU|SUD|Solidaires)(?!\p{L})/giu },
  { type: "Information de santé", re: /(?<!\p{L})(?:diab(?:ète|étique)|dépressi(?:f|ve|on)|cancer|séropositi(?:f|ve)|alzheimer|épileptique|hospitalisée?|enceinte|handicapée?|schizophrène|bipolaire|sclérose en plaques|toxicomane|alcoolique|burn-out|arrêts? (?:maladie|de travail)|en arrêt pour|traitement (?:par (?!lots?\b)|pour (?:un|une|son|sa|le|la) |contre )[\p{L}-]+|atteinte? d(?:e|')|allergi(?:que|e)s? (?:à|aux?)(?: la| l')? ?[\p{L}-]*)(?!\p{L})/giu },
]
export function detecter(brut: string): Alerte[] {
  /* Word, les PDF et les pages web collent des espaces insécables : ramenées à une espace simple, à longueur égale. */
  const t = brut.replace(/[\u00A0\u2000-\u200A\u202F\u205F]/g, " ")
  const out: Alerte[] = []
  for (const m of MOTIFS)
    for (const x of t.matchAll(m.re)) {
      const debut = x.index!, fin = debut + x[0].length
      if (m.ok && !m.ok(x[0])) continue
      if (out.some((a) => debut < a.fin && fin > a.debut)) continue
      out.push({ type: m.type, extrait: x[0], debut, fin })
    }
  return out.sort((a, b) => a.debut - b.debut)
}
/** Remplace chaque donnée repérée par une étiquette numérotée ; une même valeur garde la même étiquette. */
export function masquer(t: string, alertes = detecter(t)): string {
  const vus: Record<string, string> = {}
  const nb: Record<string, number> = {}
  let out = "", i = 0
  for (const a of alertes) {
    const nu = a.type === "Nom de personne" ? a.extrait.replace(/^(?:monsieur|madame|mademoiselle|docteur|professeure?|maître|mme|mlle|mr|dr|pr|me|m)(?:\.\s*|\s+)/iu, "") : a.extrait
    const cle = a.type + "|" + nu.toLowerCase().replace(/[\s.-]/g, "")
    vus[cle] ||= `[${a.type.toUpperCase()} ${(nb[a.type] = (nb[a.type] || 0) + 1)}]`
    out += t.slice(i, a.debut) + vus[cle]
    i = a.fin
  }
  return out + t.slice(i)
}

const mots = (t: string) => t.trim().split(/\s+/).filter(Boolean).length
/* \b ne reconnaît pas les lettres accentuées : bornes écrites avec \p{L}. */
const w = (src: string) => new RegExp(`(?<![\\p{L}])(?:${src})(?![\\p{L}])`, "iu")
export type Critere = { id: string; nom: string; aide: string; ajout: string; test: (t: string) => boolean }
export const CRITERES: Critere[] = [
  {
    id: "tache", nom: "La tâche", aide: "Un verbe d'action dit ce que l'assistant doit faire.", ajout: "Rédige ",
    test: (t) => w("rédige[rz]?|construi(?:s|re|sez)|dresse[rz]?|rends|trie[rz]?|écri(?:s|vez|re)|résume[rz]?|compare[rz]?|explique[rz]?|list(?:e|er|ez)|propose[rz]?|transforme[rz]?|tradui(?:s|sez|re)|relis(?:ez)?|relire|corrige[rz]?|reformule[rz]?|extrai(?:s|re|yez)|classe[rz]?|prépare[rz]?|analyse[rz]?|structure[rz]?|génère[rz]?|crée[rz]?|donne[rz]?|fai(?:s|tes|re)|trouve[rz]?|identifie[rz]?|repère[rz]?|cherche[rz]?|aide[rz]?|calcule[rz]?|adapte[rz]?|simplifie[rz]?|pose[rz]?|présente[rz]?|décri(?:s|vez|re)|imagine[rz]?|joue[rz]?|vérifie[rz]?|complète[rz]?|(?:j'aimerais|je voudrais|je veux|il me faut|j'ai besoin d(?:e|'un|'une)|peux-tu|pouvez-vous)").test(t),
  },
  {
    id: "contexte", nom: "Le contexte", aide: "Qui vous êtes, à qui s'adresse le résultat, dans quel but.", ajout: "\nContexte : je suis {fonction}, je m'adresse à {destinataire}, l'objectif est {objectif}.",
    test: (t) => mots(t) >= 12 && (w("besoin|lecteurs?|auditoire|utilisateurs?|niveau|secteur|métier|activité|registre|type de|mon|ma|mes|chez nous|terrain|offre|poste|nous sommes|contexte|situation|destinataires?|objectif|but|afin de|lecteurs?|public|s'adresse|je (?:tiens|gère|dirige|travaille|m'occupe|prépare|dois)|j'ai|nous avons|notre|pour (?:une?|mon|ma|mes|nos|les?|la|des)|client(?:e|s|es)?|collègues?|équipe|responsable|direction|usagers?|patients?|élèves?|fournisseurs?|partenaires?|salariés?").test(t)),
  },
  {
    id: "matiere", nom: "La matière", aide: "Les faits, le texte ou les données sur lesquels travailler.", ajout: "\nVoici les éléments à utiliser : {faits ou texte fictif}.",
    test: (t) => /[«"“][^»"”]{8,}|:\s*\S.{15,}|\{[^}]+\}|\n\s*[-•\d]/s.test(t) || w("voici|ci-dessous|ci-joint|suivants?|à partir d(?:e|u|es)|car|parce que|à cause d(?:e|u|es)|puisque|suite à|depuis|hier|il y a|(?:a|ont|est|sont|a été) \\p{L}+(?:é|i|u|is|it|ert)e?s?").test(t) || /\d{1,2}(?:\/|\s?h|\s(?:janv|févr|mars|avril|mai|juin|juil|août|sept|oct|nov|déc))/i.test(t),
  },
  {
    id: "format", nom: "Le format", aide: "La forme attendue : longueur, tableau, liste, plan, ton.", ajout: "\nFormat : {tableau, liste ou paragraphes}, {longueur} au plus.",
    test: (t) => w("format|en une phrase|(?:une|d'une|deux) pages?|dans l'ordre|rubriques?|pour chaque|pour chacune?|classe[rz]?|réponses? attendues?|une ligne par|langage|tableau|liste|puces|colonnes?|lignes?|paragraphes?|plan|étapes|titres?|\\d+\\s*(?:mots|lignes|points|phrases|idées|questions|options|pages?)|(?:cent|deux cents|trois|quatre|cinq|six|dix)\\s+(?:mots|lignes|points|phrases|idées|questions|options)|courte?s?|bref|brève|ton|registre").test(t),
  },
  {
    id: "limites", nom: "Les limites", aide: "Ce que l'assistant ne doit pas faire, et comment il signale un doute.", ajout: "\nN'invente rien : si une information manque, écris [à compléter] et signale-le.",
    test: (t) => w("n'invente[rz]?|n'ajoute[rz]?|ne [\\p{L}' -]{2,25} (?:pas|rien|aucune?|jamais)|sans \\p{L}+|pas (?:de|d'|plus)|jamais|au (?:plus|maximum)|signale[rz]?|plutôt que|absente?s?|hors de|sépare[rz]?|distingue[rz]?|hypothèses?|non trouvé|sans preuve|reste[rz]? dans|n'\\p{L}+ (?:pas|aucune?|ni|jamais)|dis-moi s|dites-moi s|si tu n'es pas sûre?|si vous n'êtes pas sûre?|s'il (?:te|vous) manque|si (?:tu ne sais pas|vous ne savez pas|une? .{3,30} manque)|cite[rz]?|à compléter|uniquement|seulement|évite[rz]?|non mentionné").test(t),
  },
]
export function analyser(t: string) {
  /* Une suite de mots-clés ne fait pas une consigne : il faut des phrases, et peu de répétitions. */
  const l = norm(t).split(/[^a-z0-9]+/).filter((m) => m.length > 3)
  const phrases = t.split(/[.!?:\n]+/).filter((p) => mots(p) >= 3).length
  const redige = mots(t) >= 20 && phrases >= 2 && new Set(l).size >= l.length * 0.6
  const res = CRITERES.map((c) => ({ ...c, ok: c.test(t) }))
  return { res, n: res.filter((c) => c.ok).length, alertes: detecter(t).filter((a) => a.type !== POSSIBLE), mots: mots(t), redige }
}

/* ---------- Variables d'une consigne ---------- */
export const variables = (p: string) => [...new Set([...p.matchAll(/\{([^{}]+)\}/g)].map((m) => m[1]))]
export const remplir = (p: string, v: Record<string, string>) => p.replace(/\{([^{}]+)\}/g, (m, k) => v[k]?.trim() || m)
export const norm = (x: string) => x.replace(/\s+/g, " ").toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/œ/g, "oe").replace(/[’]/g, "'")
