# Spécification d'un métier RULIA (scripts/content/metiers/<id>.json)

RULIA enseigne l'usage des assistants d'IA (Claude, ChatGPT, Copilot, Vibe de Mistral, Gemini) à des salariés non techniques. La voie Métier n'enseigne pas le métier : elle montre comment se servir de l'assistant dans ses tâches courantes. Chaque question porte sur ce qu'il faut donner à l'assistant, comment le guider, ce qu'il faut vérifier, ce qui ne doit pas lui être confié.

## Règles d'écriture
- Français courant, vouvoiement, phrases de longueur variable, voix active. Accents et espaces insécables simples (pas besoin de caractère insécable).
- Interdits : tiret long ou demi-cadratin, emoji, gras, majuscule à chaque mot, « crucial, incontournable, véritable, levier, synergie, paysage, plonger, essentiel, holistique, n'hésitez pas, il ne s'agit pas seulement de », questions d'accroche. Guillemets « ».
- Situations concrètes et crédibles pour quelqu'un qui exerce ce métier. Le vocabulaire est celui du terrain. Pas de cas interchangeable d'un métier à l'autre.
- Données fictives ou publiques seulement. Aucun nom d'entreprise réelle, aucune personne réelle.
- Aucun chiffre, article de loi, statistique ou obligation réglementaire sans certitude : préférer « vérifiez dans le texte officiel ». Une règle de droit générale et stable (RGPD : une donnée de santé est une donnée sensible) est admise. Pas de date ni de version d'outil.
- L'assistant ne décide jamais à la place du professionnel : recrutement, soin, notation, sécurité, comptabilité, droit.

## Questions
- `mcq` : 4 propositions, `a` = indice (0 à 3) de la bonne. La longueur ne doit donner aucun indice : sur les 20 questions du métier, la bonne réponse est la plus longue, la 2e, la 3e et la plus courte à peu près aussi souvent (3 à 7 fois chacune). On l'obtient en réécrivant naturellement les propositions, sans gonfler un leurre par des mots vides. Varier la position de `a` : sur 5 questions, au moins 3 positions différentes. Les leurres sont des erreurs que les gens commettent vraiment, pas des absurdités. Une seule réponse défendable.
- `e` : explication d'une phrase ou deux qui apprend quelque chose, y compris à celui qui a eu juste.
- `drills`, dans cet ordre, 6 par étape : un `tf`, un `cloze` (q contient `___`, 3 propositions `o`), un `order` (4 `items` dans le bon ordre, ordre sans ambiguïté), un `match` (3 ou 4 `pairs`, moitiés droites toutes différentes), un second `tf` (sur l'étape, un vrai et un faux), un `spot`.
- `spot` (repérer le passage à corriger) : l'apprenant lit une réponse d'assistant ou une consigne découpée en 4 à 5 segments et touche le segment qui pose problème. {"type":"spot","q":"Touchez le passage à vérifier avant l'envoi.","ctx":"Ce que vous aviez donné à l'assistant, en une ou deux phrases (faits de référence)","seg":["…","…","…","…"],"a":2,"e":"…"}. Le problème doit être décelable avec `ctx` seul : chiffre différent, engagement inventé, donnée personnelle, conclusion non fondée. Un seul segment fautif : tout autre segment doit être vrai d'après `ctx`, sans ajout. Placer le passage fautif à des positions variées, la première comprise. Les segments, lus à la suite, forment un texte naturel.

## Forme du fichier (JSON strict, UTF-8)
{
 "id": "rh",                      // minuscules a-z seulement
 "nom": "Ressources humaines",    // libellé du choix de métier
 "court": "Ressources humaines",  // 24 caractères au plus
 "famille": "entreprise",         // donnée dans la consigne
 "desc": "L'IA pour ... .",       // une phrase, 90 caractères au plus
 "voie": "Utiliser l'IA dans ... : t1, t2, t3, t4, assistant de poste.",
 "mots": ["recruteur", "gestionnaire de paie", ...],   // 20 à 35 intitulés de poste et synonymes en minuscules, masculin et féminin si différents
 "etapes": [ // exactement 4 : M1 écrire, M2 lire/extraire/comparer ou calculer, M3 chercher et vérifier, M4 produire supports ou outils
  {
   "titre": "…",                  // 55 caractères au plus, sans deux-points
   "duree": "40 min",             // 40 min, 45 min ou 50 min
   "cadre": 1,                    // 1 si tout se fait par texte collé ; 2 si l'étape demande de joindre un fichier (échelle : 1 Converser, 2 Joindre)
   "obj": ["…","…","…"],         // 3, commencent par un verbe
   "notions": [["Titre court","Texte de 35 à 75 mots"], ...],  // 5 ; au moins une contient un exemple de consigne entre guillemets « », prête à copier
   "res": [["cle","Ce qu'on y trouve, en une phrase."], ...],   // 1 à 3, clés prises dans la liste autorisée donnée dans la consigne
   "ex": [{"t":"…","c":"critère vérifiable"}, {"t":"…","c":"…"}, {"t":"Facultatif : …","c":"…","opt":true}],
   "quiz": [5 mcq : {"q":"…","o":["","","",""],"a":1,"e":"…"}],
   "drills": [6, voir plus haut]
  }
 ],
 "m5": { // étape M5 « assistant de poste », bâtie sur un gabarit commun
   "titre": "Votre assistant de …",   // 55 caractères au plus
   "taches": "les … ou les …",        // suite de « une tâche récurrente de votre poste, par exemple »
   "ex1": "Chronométrez … avec et sans assistant, sur un cas fictif.",
   "ex2": "Rédigez la fiche d'une page … "
 },
 "scenario": { // mise en situation à choix, jouée d'une traite
   "titre": "…",                    // 60 caractères au plus
   "intro": "Qui vous êtes, la situation, l'enjeu, en 40 à 70 mots.",
   "scenes": [ // 5 scènes qui s'enchaînent comme une vraie demi-journée
     {"t":"Ce qui se passe, 25 à 60 mots","q":"Que faites-vous ?",
      "c":[{"t":"choix","p":2,"r":"conséquence concrète et ce qu'il faut en retenir"},{"t":"…","p":0,"r":"…"},{"t":"…","p":1,"r":"…"}]}
   ],
   "bilan": "Ce que ce cas apprend, 30 à 50 mots."
 },
 // p : 2 bonne décision, 1 acceptable mais incomplète, 0 erreur. Chaque scène : exactement un 2, au moins un 0. Varier la position du 2. Le choix à 2 points n'est pas toujours le plus long.
 "consignes": [ // 8 consignes prêtes à l'emploi, les plus utiles du métier
   {"t":"Titre court","u":"Quand s'en servir, une phrase","cadre":1,
    "p":"Texte complet de la consigne avec des variables entre accolades : {destinataire}, {objectif}. 60 à 160 mots : rôle ou contexte, tâche, contraintes, format de sortie, règle de fiabilité (signaler ce qui manque, ne rien inventer).",
    "v":"Ce qu'il faut vérifier dans la réponse, une phrase"}
 ]
 // variables : 2 à 5 par consigne, noms en français lisibles, minuscules, espaces admis, ex. {date de la réunion}. Jamais de variable qui appelle un nom de personne réelle ou une donnée confidentielle ; préférer {prénom fictif} ou {fonction}.
}

## Variantes du Socle : clé "socle"
Les trois premières étapes (so1 comprendre, so2 règles, so3 formuler) sont communes. Chaque métier y remplace ces champs par un exemple de son quotidien, même forme et même leçon que l'original (lire la version de base dans src/data/content.json) :
"socle": {
 "so1": {"quiz.2": mcq (l'assistant affirme avec précision une référence, un chiffre ou un fait du métier : aller le vérifier à la source), "drills.5": spot (affirmation invérifiable de mémoire), "ex.0": {"t","c"} (question factuelle du métier, vérifiable sur un site officiel)},
 "so2": {"notions.0": ["Ce qui ne sort pas", "les données sensibles concrètes de ce métier, à ne pas saisir dans un outil non validé"], "notions.3": ["titre court", "le cas le plus délicat du métier"], "quiz.0": mcq (faire traiter un document réel du métier : version fictive de même structure), "quiz.3": mcq (sur le cas de notions.3), "drills.2": match de 3 paires situation/règle, "ex.1": {"t","c"} (cinq documents fictifs ou publics du métier)},
 "so3": {"notions.2": ["Rôle", "…exemple du métier"], "notions.3": ["Exemple", "Faible : « … » Solide : « … »"], "quiz.0": mcq (demande la plus exploitable), "drills.0": match Contexte/Tâche/Format/Limite tiré de l'exemple de notions.3, "drills.1": tf (la demande faible de notions.3 suffit : faux)}
}

## Règle sur les données, à respecter partout
Un outil que l'employeur n'a pas validé ne reçoit que des contenus publics ou fictifs. Dès qu'un exemple ou une consigne fait coller des chiffres, des lignes ou des documents internes, dire la condition : « dans un outil validé pour ces données ; sinon, avec des valeurs modifiées ». Une consigne prête à l'emploi doit servir sur un cas réel : écrire « Facture {repère de la facture} » et non « facture fictive » ; la mise en garde va dans `u`.

## Variété
Un seul exercice par métier du type « l'assistant a ajouté une promesse, je la retire ». Varier : condition perdue, mauvais destinataire, unité fausse, réserve effacée, date incohérente, total faux, confusion entre deux dossiers, source périmée.

## Contrôle
`python3 scripts/content/check_metier.py scripts/content/metiers/<id>.json` doit afficher OK. Corriger jusqu'à OK. Puis relire comme quelqu'un qui exerce ce métier depuis dix ans : que trouverait-il faux, naïf ou inutile ? Corriger.
