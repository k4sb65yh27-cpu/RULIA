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
const siren = (s: string) => luhn(s) && /[1-9]/.test(s)
const PART = "(?:(?:de la|de|du|des|le|la|van|von|ben|el|d')[ ]?)?"
const NOM = `${PART}\\p{Lu}[\\p{L}'’-]*`
/* Suites de mots à majuscule qui ne sont pas des personnes : lieux, institutions, débuts de phrase courants. */
const PAS_NOM = /^(?:Bonjour|Bonsoir|Merci|Cordialement|Objet|Contexte|Format|Rédige[rz]?|Le|La|Les|Un|Une|Des|Ce|Cette|Ces|Il|Elle|Nous|Vous|Je|Pour|Dans|Avec|Sans|Sur|Voici|Selon|Notre|Votre|Code|Loi|Union|République|Ministère|Conseil|Direction|Service|Société|Groupe|Comité|Code|Rue|Avenue|Place|Saint|Sainte|Ville|Mairie|Région|Côte|Google|Microsoft|Claude|Mistral|Excel|Word|Power|Copilot|Gemini|Assurance|Sécurité|Pôle|France|Pays|Hauts|Île|Nouvelle|Grand|Haute|Haut|Bouches|Seine|Aix|New|Los|San|Noël|Janvier|Février|Mars|Avril|Mai|Juin|Juillet|Août|Septembre|Octobre|Novembre|Décembre|Lundi|Mardi|Mercredi|Jeudi|Vendredi|Samedi|Dimanche)$/
/* Ordre utile : le motif le plus précis d'abord, les recouvrements suivants sont ignorés. */
const MOTIFS: { type: string; re: RegExp; ok?: (s: string) => boolean }[] = [
  { type: "Adresse électronique", re: /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g },
  { type: "Clé ou mot de passe", re: /\b(?:sk|pk|ghp|gho|xox[bp]|AKIA)[-_A-Za-z0-9]{12,}\b|(?:mots? de passe|password|mdp|clé api|api[_ ]key)\s*[:=]\s*\S+/gi },
  { type: "IBAN", re: /\b[A-Z]{2}\d{2}(?:[ .-]?[A-Z0-9]{4}){2,7}(?:[ .-]?[A-Z0-9]{1,3})?\b/gi, ok: iban },
  { type: "Numéro de sécurité sociale", re: /(?<!\d)[12][ .]?\d{2}[ .]?(?:0[1-9]|1[0-2]|[2-9]\d)[ .]?(?:\d{2}|2[AB])[ .]?\d{3}[ .]?\d{3}(?:[ .]?\d{2})?(?!\d)/g },
  { type: "Numéro de carte bancaire", re: /(?<!\d)\d(?:[ -]?\d){14,15}(?!\d)/g, ok: luhn },
  { type: "Numéro de téléphone", re: /(?<![\d,.])(?:(?:\+|00)33[ .-]?(?:\(0\)[ ]?)?|0)[1-9](?:[ ./-]?\d{2}){4}(?!\d)/g },
  { type: "SIREN ou SIRET", re: /(?<!\d)\d{3}[ ]?\d{3}[ ]?\d{3}(?:[ ]?\d{5})?(?!\d)/g, ok: siren },
  { type: "Adresse postale", re: /(?<!\d)\d{1,4}\s?(?:bis|ter|quater|[A-D])?,?\s+(?:rue|avenue|av\.|boulevard|bd|place|chemin|allée|impasse|route|quai|cours|square|résidence|lotissement|[Rr]ue|[Aa]venue|[Bb]oulevard|[Pp]lace|[Cc]hemin|[Aa]llée|[Ii]mpasse|[Rr]oute|RUE|AVENUE|BOULEVARD|PLACE|CHEMIN)\s+(?:(?:de la|de l['’]|du|des|de|d['’]|l['’]|la|le|les)\s?)?[\p{Lu}\d][^\n,;.]{2,40}/gu },
  { type: "Date de naissance", re: /(?:\bnée?(?:\(e\))?\s+le|\bdate de naissance\s*:?)\s*\d{1,2}(?:[/. -]\d{1,2}[/. -]\d{2,4}|(?:er)?\s+\p{L}+\s+\d{4})/giu },
  { type: "Nom de personne", re: new RegExp(`(?<![\\p{L}'’])(?:M(?:\\.|r\\.?|\\b)|M(?:me|ME|lle|LLE)\\.?|[Mm]onsieur|MONSIEUR|[Mm]adame|MADAME|[Mm]ademoiselle|D(?:r|R)\\.?|[Dd]octeur|Pr\\.?|[Pp]rofesseure?|Me|[Mm]aître)\\s*(?<=[\\s.])${NOM}(?:\\s+${NOM})?`, "gu") },
  { type: "Nom de personne", re: /(?<![\p{L}'’])\p{Lu}[\p{Ll}]+(?:-\p{Lu}\p{Ll}+)?\s+\p{Lu}(?:[\p{L}'’-]+)(?![\p{L}])/gu, ok: (s) => !s.split(/[\s-]+/).some((m) => PAS_NOM.test(m)) },
  { type: "Âge", re: /(?<!\d)\d{1,3}\s+ans(?=[\s,.;)]|$)/g },
  { type: "Chambre ou dossier", re: /\b(?:chambre|lit|dossier|matricule|n° (?:client|patient|allocataire|adhérent))\s*(?:n°|numéro)?\s*:?\s*[A-Z]{0,4}-?\d[\w/-]*/gi },
  { type: "Information de santé", re: /(?<!\p{L})(?:diabétique|dépressi(?:f|ve|on)|cancer|séropositi(?:f|ve)|alzheimer|épileptique|hospitalisée?|enceinte|handicapée?|schizophrène|bipolaire|sclérose en plaques|toxicomane|alcoolique|burn-out|en arrêt (?:maladie|pour)|traitement (?:par|pour|contre)|atteinte? d(?:e|'))(?!\p{L})/giu },
]
export function detecter(t: string): Alerte[] {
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
export function masquer(t: string): string {
  const vus: Record<string, string> = {}
  const nb: Record<string, number> = {}
  let out = "", i = 0
  for (const a of detecter(t)) {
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
    test: (t) => w("rédige[rz]?|écri(?:s|vez|re)|résume[rz]?|compare[rz]?|explique[rz]?|list(?:e|er|ez)|propose[rz]?|transforme[rz]?|tradui(?:s|sez|re)|relis(?:ez)?|relire|corrige[rz]?|reformule[rz]?|extrai(?:s|re|yez)|classe[rz]?|prépare[rz]?|analyse[rz]?|structure[rz]?|génère[rz]?|crée[rz]?|donne[rz]?|fai(?:s|tes|re)|trouve[rz]?|identifie[rz]?|repère[rz]?|cherche[rz]?|aide[rz]?|calcule[rz]?|adapte[rz]?|simplifie[rz]?|pose[rz]?|présente[rz]?|décri(?:s|vez|re)|imagine[rz]?|joue[rz]?|vérifie[rz]?|complète[rz]?").test(t),
  },
  {
    id: "contexte", nom: "Le contexte", aide: "Qui vous êtes, à qui s'adresse le résultat, dans quel but.", ajout: "\nContexte : je suis {fonction}, je m'adresse à {destinataire}, l'objectif est {objectif}.",
    test: (t) => mots(t) >= 12 && (w("je suis|nous sommes|contexte|situation|destinataires?|objectif|but|afin de|lecteurs?|public|s'adresse|clients?|collègues?|équipe|responsable|direction|usagers?|patients?|élèves?|fournisseurs?|partenaires?|salariés?").test(t)),
  },
  {
    id: "matiere", nom: "La matière", aide: "Les faits, le texte ou les données sur lesquels travailler.", ajout: "\nVoici les éléments à utiliser : {faits ou texte fictif}.",
    test: (t) => /[«"“][^»"”]{8,}|:\s*\S.{15,}|\{[^}]+\}|\n\s*[-•\d]/s.test(t) || w("voici|ci-dessous|ci-joint|suivants?|à partir d(?:e|u|es)").test(t),
  },
  {
    id: "format", nom: "Le format", aide: "La forme attendue : longueur, tableau, liste, plan, ton.", ajout: "\nFormat : {tableau, liste ou paragraphes}, {longueur} au plus.",
    test: (t) => w("format|tableau|liste|puces|colonnes?|lignes?|paragraphes?|plan|étapes|titres?|\\d+\\s*(?:mots|lignes|points|phrases|idées|questions|options|pages?)|(?:cent|deux cents|trois|quatre|cinq|six|dix)\\s+(?:mots|lignes|points|phrases|idées|questions|options)|courte?s?|bref|brève|ton|registre").test(t),
  },
  {
    id: "limites", nom: "Les limites", aide: "Ce que l'assistant ne doit pas faire, et comment il signale un doute.", ajout: "\nN'invente rien : si une information manque, écris [à compléter] et signale-le.",
    test: (t) => w("n'invente[rz]?|n'ajoute[rz]?|ne [\\p{L}' -]{2,25} (?:pas|rien|aucune?|jamais)|sans (?:inventer|ajouter|promettre|jargon)|signale[rz]?|si (?:tu ne sais pas|vous ne savez pas|une? .{3,30} manque)|cite[rz]?|à compléter|uniquement|seulement|évite[rz]?|non mentionné").test(t),
  },
]
export function analyser(t: string) {
  /* Une suite de mots-clés ne fait pas une consigne : il faut des phrases, et peu de répétitions. */
  const l = norm(t).split(/[^a-z0-9]+/).filter((m) => m.length > 3)
  const phrases = t.split(/[.!?:\n]+/).filter((p) => mots(p) >= 3).length
  const redige = mots(t) >= 20 && phrases >= 2 && new Set(l).size >= l.length * 0.6
  const res = CRITERES.map((c) => ({ ...c, ok: c.test(t) }))
  return { res, n: res.filter((c) => c.ok).length, alertes: detecter(t), mots: mots(t), redige }
}

/* ---------- Variables d'une consigne ---------- */
export const variables = (p: string) => [...new Set([...p.matchAll(/\{([^{}]+)\}/g)].map((m) => m[1]))]
export const remplir = (p: string, v: Record<string, string>) => p.replace(/\{([^{}]+)\}/g, (m, k) => v[k]?.trim() || m)
export const norm = (x: string) => x.replace(/\s+/g, " ").toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/œ/g, "oe").replace(/[’]/g, "'")
