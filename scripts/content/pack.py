# Version grand public (09/12/2026) : socle commun, familles de métiers, pack valorisation.
# Phase 1 : sources rééquilibrées entre éditeurs, étape commune au pack « IA et propriété
# intellectuelle », profils rangés par famille. Appliqué avant l'échelle du cadre (cadre.py).
from socle import mcq, tf, cloze, order, match

SRC = {
 "oaiprompt": {"n": "OpenAI, Prompt engineering best practices for ChatGPT", "u": "https://help.openai.com/en/articles/10032626-prompt-engineering-best-practices-for-chatgpt"},
 "oaidata": {"n": "OpenAI, Data controls in ChatGPT", "u": "https://help.openai.com/en/articles/7730893-data-controls-faq"},
 "misprompt": {"n": "Mistral AI, documentation : Prompting", "u": "https://docs.mistral.ai/guides/prompting_capabilities"},
 "mistrain": {"n": "Mistral AI, Do you use my user data to train your models?", "u": "https://help.mistral.ai/en/articles/347617-do-you-use-my-user-data-to-train-your-artificial-intelligence-models"},
 "misvibe": {"n": "Mistral AI, Le Chat is now Vibe", "u": "https://help.mistral.ai/en/articles/682992-le-chat-is-now-vibe"},
 "msprompt": {"n": "Microsoft, Write a great prompt in Microsoft Copilot", "u": "https://support.microsoft.com/en-us/microsoft-365-copilot/write-a-great-prompt-in-microsoft-365-copilot"},
 "mslearn": {"n": "Microsoft Learn, Write effective prompts (module de formation)", "u": "https://learn.microsoft.com/en-us/training/modules/write-effective-prompts-do-more-prompting"},
 "mspriv": {"n": "Microsoft Learn, Données, confidentialité et sécurité pour Microsoft Copilot", "u": "https://learn.microsoft.com/fr-fr/copilot/microsoft-365/microsoft-365-copilot-privacy"},
 "gemprompt": {"n": "Google, Google Workspace with Gemini Prompt Guide", "u": "https://workspace.google.com/learning/content/gemini-prompt-guide"},
 "gempriv": {"n": "Google, Guide sur la confidentialité dans les applications Gemini", "u": "https://support.google.com/gemini/answer/13594961?hl=fr"},
 "cnilpme": {"n": "CNIL, Utiliser l'IA générative dans les TPE et PME", "u": "https://cnil.fr/fr/utiliser-lia-generative-dans-les-tpe-et-pme"},
 "cnildeploy": {"n": "CNIL, Comment déployer une IA générative ?", "u": "https://cnil.fr/fr/comment-deployer-une-ia-generative-la-cnil-apporte-de-premieres-precisions"},
 "cnilaff": {"n": "CNIL et PIPC, affiche « IA générative et vie privée »", "u": "https://www.cnil.fr/fr/ia-generative-et-vie-privee-affiche-coproduite-pipc-cnil"},
 "anssi": {"n": "ANSSI, Recommandations de sécurité pour un système d'IA générative", "u": "https://cyber.gouv.fr/sites/default/files/document/Recommandations_de_s%C3%A9curit%C3%A9_pour_un_syst%C3%A8me_d_IA_g%C3%A9n%C3%A9rative.pdf"},
 "oaiproj": {"n": "OpenAI, Projects in ChatGPT", "u": "https://help.openai.com/en/articles/10169521-projects-in-chatgpt"},
 "gemgems": {"n": "Google, Conseils pour créer des Gems personnalisés", "u": "https://support.google.com/gemini/answer/15235603?hl=fr"},
 "gemsrc": {"n": "Google, Afficher les sources associées et vérifier les réponses de Gemini", "u": "https://support.google.com/gemini/answer/14143489?hl=fr"},
 "misdoc": {"n": "Mistral AI, documentation de Vibe", "u": "https://docs.mistral.ai/vibe"},
 "cnilfiches": {"n": "CNIL, les fiches pratiques IA", "u": "https://www.cnil.fr/fr/les-fiches-pratiques-ia"},
 "oebia": {"n": "OEB, Directives relatives à l'examen, G-II 3.3.1 : intelligence artificielle et apprentissage automatique", "u": "https://www.epo.org/fr/legal/guidelines-epc/2026/g_ii_3_3_1.html"},
 "dabus": {"n": "OEB, chambre de recours juridique, décision J 8/20 (DABUS)", "u": "https://www.epo.org/en/boards-of-appeal/decisions/j200008eu1"},
 "dir790": {"n": "Directive (UE) 2019/790 sur le droit d'auteur dans le marché unique numérique, sur EUR-Lex", "u": "https://eur-lex.europa.eu/eli/dir/2019/790/oj"},
}

# Sources ajoutées aux étapes du Socle : l'équivalent chez chaque éditeur et des sources publiques.
RES = {
 "so1": [["cnilpme", "CNIL : ce qu'est l'IA générative et comment l'utiliser dans une petite structure."]],
 "so2": [["cnilpme", "CNIL : règles de base avant d'utiliser un outil d'IA générative au travail."],
         ["anssi", "ANSSI : recommandations de sécurité, dont la règle de ne pas confier de données sensibles à un service grand public."],
         ["oaidata", "OpenAI : réglages de ChatGPT sur l'utilisation des conversations (en anglais)."],
         ["mistrain", "Mistral AI : utilisation des conversations de Vibe pour l'entraînement (en anglais)."],
         ["mspriv", "Microsoft : données et confidentialité dans Copilot."],
         ["cnilfiches", "CNIL : fiches pratiques sur l'IA et les données personnelles."],
         ["gempriv", "Google : confidentialité dans les applications Gemini."]],
 "so3": [["oaiprompt", "OpenAI : bonnes pratiques de rédaction pour ChatGPT (en anglais)."],
         ["misprompt", "Mistral AI : rédiger une consigne claire (en anglais)."],
         ["msprompt", "Microsoft : les quatre éléments d'une bonne demande à Copilot (en anglais)."],
         ["gemprompt", "Google : guide de rédaction des demandes à Gemini (en anglais)."]],
 "so4": [["mslearn", "Microsoft Learn : affiner une demande au fil de l'échange (module gratuit, en anglais)."]],
 "so6": [["gemsrc", "Google : faire vérifier une réponse de Gemini par une recherche et ouvrir les sources."]],
 "so5": [["misprompt", "Mistral AI : délimiter les documents et les instructions dans une demande (en anglais)."]],
 "so7": [["msprompt", "Microsoft : demandes de rédaction dans Copilot (en anglais)."], ["gemprompt", "Google : demandes de rédaction dans Gemini (en anglais)."]],
 "so8": [["oaiprompt", "OpenAI : demander un raisonnement structuré (en anglais)."]],
 "so9": [["misvibe", "Mistral AI : fonctions de Vibe, anciennement Le Chat (en anglais)."], ["misdoc", "Mistral AI : documentation de Vibe (en anglais)."], ["cnildeploy", "CNIL : points à vérifier avant de déployer un outil d'IA générative."]],
 "so10": [["oaiproj", "OpenAI : projets dans ChatGPT, instructions et fichiers de référence (en anglais)."], ["gemgems", "Google : créer un Gem, l'assistant personnalisé de Gemini."], ["gemprompt", "Google : exemples de demandes réutilisables par métier (en anglais)."], ["mslearn", "Microsoft Learn : enregistrer et réutiliser ses demandes (en anglais)."]],
 "so11": [["oaiprompt", "OpenAI : donner tout le contexte dès la première demande (en anglais)."], ["misprompt", "Mistral AI : structure d'une consigne efficace (en anglais)."]],
 "so13": [["cnilaff", "CNIL et PIPC : réflexes de protection des données avec l'IA générative."], ["anssi", "ANSSI : risques propres aux outils d'IA générative."]],
}

PACK = ["juriste", "cdt", "brevet"]
FAMILLE = {"juriste": "valo", "cdt": "valo", "brevet": "valo", "support": "transverse"}
RENAME = {"juriste": {"nom": "Juriste PI et contrats", "court": "Juriste PI", "bloc": "Métier : juriste PI",
                      "desc": "L'IA pour les licences, les accords de confidentialité, la recherche et les notes."}}
FAMILLES = [
 {"id": "valo", "nom": "Valorisation de la recherche", "desc": "Structures de transfert, offices de brevets, incubateurs, services de valorisation."},
 {"id": "transverse", "nom": "Tous métiers", "desc": "Fonctions communes à toutes les organisations."},
]

MPI = {
 "id": "mpi", "cote": "M6", "titre": "IA et propriété intellectuelle", "duree": "45 min", "comp": ["proteger", "comprendre"], "cadre": 1,
 "obj": ["Situer ce qu'une invention fondée sur l'IA peut protéger par brevet en Europe",
         "Savoir qui peut être désigné inventeur quand un outil d'IA a servi",
         "Distinguer ce que le droit d'auteur protège dans une production assistée",
         "Connaître les règles sur les données d'entraînement",
         "Repérer ce qui relève d'un spécialiste avant un dépôt ou une licence"],
 "notions": [
  ["Brevetabilité en Europe", "Les Directives de l'OEB (G-II, 3.3.1) rangent les modèles et algorithmes d'IA parmi les méthodes mathématiques, abstraites en tant que telles. Leur emploi ne rend pas pour autant une invention non brevetable : une revendication qui met en œuvre des moyens techniques a un caractère technique, et l'algorithme y contribue s'il sert une solution technique à un problème technique. Exemple des Directives : un réseau neuronal qui détecte des battements cardiaques irréguliers dans un appareil de surveillance."],
  ["L'inventeur est une personne", "Dans l'affaire DABUS, la chambre de recours juridique de l'OEB a jugé qu'« une machine n'est pas un inventeur au sens de la CBE » (J 8/20, 21 décembre 2021). Un outil d'IA utilisé pendant une recherche ne se désigne pas comme inventeur. Mieux vaut noter son usage dans le cahier de laboratoire ou la déclaration d'invention : outil, date, ce qu'il a produit, ce que l'équipe a conçu."],
  ["Droit d'auteur et productions assistées", "En droit de l'Union, une œuvre est protégée si elle est une création intellectuelle propre à son auteur (CJUE, Infopaq, C-5/08). Un texte ou une image produits par un outil sans choix créatifs humains identifiables risquent de ne pas être protégés. Plus la part humaine est forte et traçable (plan, sélection, réécriture), plus la protection se défend."],
  ["Fouille de textes et de données", "La directive (UE) 2019/790 autorise la fouille de textes et de données, sans condition pour la recherche scientifique (art. 3) et, pour les autres usages, sauf réserve expresse des titulaires de droits (art. 4) ; en France, l'article L. 122-5-3 du CPI la transpose. L'AI Act (art. 53) demande aux fournisseurs de modèles d'usage général une politique de respect du droit d'auteur et un résumé public des contenus d'entraînement."],
  ["Avant de saisir une invention", "Une invention non déposée ne va jamais dans un outil non validé par la structure (étape S2). Selon les conditions de l'outil, le texte peut être conservé, relu par l'éditeur ou servir à l'entraînement : la question d'une divulgation se poserait."],
  ["Ce qui reste au spécialiste", "L'assistant aide à préparer : résumer un brevet publié, lister les caractéristiques d'une revendication, comparer des licences de modèles. Il ne tranche ni la brevetabilité, ni l'activité inventive, ni la titularité : ces analyses relèvent d'un conseil en propriété industrielle ou d'un juriste PI, sur dossier."],
 ],
 "res": [["oebia", "OEB : section des Directives sur l'IA et l'apprentissage automatique, en français."],
         ["dabus", "OEB : décision J 8/20 sur la désignation d'une IA comme inventeur (en anglais)."],
         ["dir790", "Directive 2019/790, articles 3 et 4 sur la fouille de textes et de données."],
         ["aiact", "AI Act, article 53 : obligations des fournisseurs de modèles d'usage général."],
         ["legi", "Légifrance : article L. 122-5-3 du code de la propriété intellectuelle."]],
 "ex": [
  {"t": "Choisissez dans Espacenet un brevet publié qui revendique un réseau neuronal appliqué à un domaine technique. Demandez à l'assistant le problème technique résolu et les moyens techniques revendiqués, citations à l'appui.", "c": "Chaque élément renvoie à un passage du brevet ; vous avez contrôlé deux citations dans le texte publié."},
  {"t": "Sur un projet fictif, rédigez avec l'assistant la rubrique « outils d'IA utilisés » d'une déclaration d'invention : outil, usage, date, part de l'équipe.", "c": "La rubrique sépare ce que l'outil a produit et ce que les inventeurs ont conçu."},
  {"t": "Faites comparer par l'assistant deux licences de modèles publiées (une licence open source, une licence à usage responsable) sur l'usage commercial, les restrictions d'usage et la redistribution. Vérifiez chaque ligne dans le texte des licences.", "c": "Tableau de trois lignes, chaque cellule appuyée sur une citation exacte de la licence."},
 ],
 "quiz": [
  mcq("Selon les Directives de l'OEB, un algorithme d'apprentissage automatique revendiqué seul est :", ["Brevetable dès lors qu'il a été entraîné sur des données", "Une méthode mathématique, exclue en tant que telle", "Brevetable s'il a d'abord été publié en open source", "Protégé automatiquement par le seul droit d'auteur"], 1, "Les modèles et algorithmes sont abstraits en tant que tels ; c'est leur contribution à une solution technique qui compte."),
  mcq("Qui peut être désigné inventeur dans une demande de brevet européen ?", ["L'outil d'IA qui a proposé la solution finalement retenue", "La personne physique qui a fait l'apport inventif", "L'éditeur du logiciel d'IA utilisé par l'équipe", "L'établissement qui a financé les travaux menés"], 1, "J 8/20 : une machine n'est pas un inventeur au sens de la CBE."),
  mcq("Un chercheur veut coller une invention non déposée dans un assistant grand public pour en améliorer la description. Que lui répondre ?", ["C'est possible si le texte ne mentionne aucun nom", "C'est possible en mode de conversation privée", "Jamais dans un outil non validé par la structure", "C'est possible si l'invention sera déposée bientôt"], 2, "Le contenu technique suffit à poser la question d'une divulgation, avec ou sans les noms."),
  mcq("Que prévoit l'article 4 de la directive 2019/790 pour la fouille de textes et de données hors recherche scientifique ?", ["Une interdiction générale sans aucune exception possible", "Une exception, sauf réserve expresse des titulaires", "Une autorisation réservée aux seuls organismes publics", "Une licence obligatoire payée à une société de gestion"], 1, "Les titulaires peuvent s'opposer à la fouille par une réserve expresse."),
  mcq("Quelle tâche peut-on confier à l'assistant sur un brevet publié ?", ["Décider si la revendication 1 est bien inventive", "Lister les caractéristiques de la revendication 1", "Désigner les inventeurs à partir de la description", "Fixer la date de priorité à retenir pour le dépôt"], 1, "L'assistant prépare et cite ; l'appréciation de l'inventivité reste au spécialiste."),
 ],
 "drills": [
  tf("Une invention mise au point avec l'aide d'un outil d'IA est exclue de la brevetabilité en Europe.", False, "L'emploi de l'IA ne rend pas, en soi, l'invention non brevetable ; le caractère technique s'apprécie sur l'ensemble de la revendication."),
  tf("Dans l'affaire DABUS, l'OEB a refusé qu'une machine soit désignée comme inventeur.", True, "J 8/20 : « une machine n'est pas un inventeur au sens de la CBE »."),
  cloze("En droit de l'Union, une œuvre est protégée par le droit d'auteur si elle est une création intellectuelle ___ à son auteur.", ["propre", "antérieure", "destinée"], 0, "Critère d'originalité retenu par la CJUE dans l'arrêt Infopaq."),
  match("Associez chaque question à sa source.", [["Brevetabilité des inventions d'IA", "Directives de l'OEB, G-II 3.3.1"], ["IA désignée comme inventeur", "Décision J 8/20 (DABUS)"], ["Fouille de textes et de données", "Directive 2019/790, art. 4"], ["Obligations des fournisseurs de modèles", "AI Act, art. 53"]], "Quatre textes à connaître avant d'en parler avec un chercheur ou un partenaire."),
  order("Remettez dans l'ordre l'analyse d'un brevet publié avec l'assistant.", ["Choisir un brevet publié", "Demander les caractéristiques, avec citations", "Vérifier chaque citation dans le texte publié", "Remettre l'analyse au spécialiste, qui conclut"], "Les citations rendent la vérification rapide ; la conclusion reste au spécialiste."),
 ],
 "bloc": "Métier : pack valorisation", "voie": "metier", "profils": PACK,
}


def apply(steps, src, profils):
  for k, v in SRC.items():
    assert k not in src, k
    src[k] = v
  by = {s['id']: s for s in steps}
  for sid, extra in RES.items():
    have = {k for k, _ in by[sid]['res']}
    by[sid]['res'] += [r for r in extra if r[0] not in have]
  # Étape commune au pack, placée après les voies Métier et avant la voie Expert.
  i = max(j for j, s in enumerate(steps) if s['voie'] == 'metier') + 1
  steps.insert(i, dict(MPI))
  for p in profils:
    p['famille'] = FAMILLE[p['id']]
    if p['id'] in RENAME:
      old = p['bloc']
      p.update(RENAME[p['id']])
      for s in steps:
        if s.get('profil') == p['id'] and s['bloc'] == old: s['bloc'] = p['bloc']
  # Pack valorisation listé en premier.
  profils.sort(key=lambda p: 0 if p['famille'] == 'valo' else 1)
