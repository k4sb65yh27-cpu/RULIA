# Journal des mises à jour du contenu

## 2026-S53 (27 décembre 2026)

### Veille

- ChatGPT : un dot peut écouter une réunion, la transcrire et rédiger des notes (22 décembre 2026, application Mac, Business et Enterprise, déploiement mondial). Il n'avertit pas les autres participants ; la transcription intégrale est conservée sans limite de durée, sauf réglage de l'administrateur (https://openai.com/products/release-notes/ ; https://help.openai.com/en/articles/20001530-getting-started-with-your-dot).
- Claude : Opus 5.6 et Sonnet 5.6 disponibles le 21 décembre 2026 ; Enterprise désactivé par défaut, accès mis à jour le 5 janvier 2027 (https://claude.com/changelog/claude-opus-5-6-and-sonnet-5-6).
- Gemini : Gemini Helium déployé à partir du 18 décembre 2026, par sélection automatique pour les comptes gratuits (https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-helium/).
- Claude : messages entre projets, bêta du 22 décembre 2026 (https://claude.com/changelog/projects-can-message-each-other ; https://code.claude.com/docs/en/claude-projects).
- AI Act : texte consolidé de l'article 4 lu dans la version du 27 juillet 2026 (https://eur-lex.europa.eu/legal-content/FR/TXT/?uri=CELEX:02024R1689-20260727). Le point laissé ouvert depuis S51 est clos.
- Non retenu pour le contenu : voix Live 1.2 et application Apple Watch de ChatGPT (17 et 18 décembre) ; doublement temporaire des limites de Claude jusqu'au 3 janvier 2027 ; Claude 3D Builds (bêta) ; Mistral 5 Nano et Flash (17 décembre, aperçu public) ; Microsoft 365 Copilot : aucune note après le 15 décembre ; CNIL : aucune publication sur l'IA relevée après le 8 décembre.

### Corrections et retraits

- reprises.json (S2, « Former les équipes » et question sur l'article 4) : « assoupli par l'omnibus » devient le contenu exact du texte, soit des mesures adaptées, sans niveau à garantir pour chaque personne.
- build.py (source AI Act) : le lien vers le texte d'origine de 2024 devient le lien vers la version consolidée du 27 juillet 2026.
- revisions.py (E5, choix du modèle : notion, une question, deux exercices) : « Sonnet 5.5 » et « Opus 5.5 » laissent place aux gammes Haiku, Sonnet, Opus et Fable ; les numéros de version ne figurent plus que dans la notion, avec leur date. Source ajoutée : page d'Anthropic sur le choix du modèle.
- socle_plus.py (S13, texte collé) : « pour ses modèles récents » devient « dans son guide pour Claude Opus 5.5 », car le guide d'Opus 5.6 ne reprend pas ce conseil.
- Sources : aucune page disparue. GitHub, Légifrance, Espacenet et education.gouv.fr répondent 403, le rapport de l'AMF 503, depuis l'environnement de contrôle ; non retirés.

### Ajouts

- S2 : notion « Faire écouter une réunion » et un exercice.
- S9 (Espaces de projet) : un projet ne cloisonne pas toujours ses documents.
- NEWS 2026-S53 : quatre items de source officielle et cinq exercices.

## Tous métiers (23 décembre 2026)

### Ajouts

- 22 métiers (scripts/content/metiers/*.json), cinq étapes chacun, en plus des quatre métiers existants : 26 métiers en six familles. Sources officielles par secteur dans `_sources.json` quand il en existe une ; aucune source propre au secteur pour direction, communication, vente, ingénierie, maturation et incubation.
- Une mise en situation de cinq décisions et huit consignes à compléter par métier, une mise en situation commune.
- Exercices « repérer le passage fautif » dans le Socle.
- Espaces insécables posées par build.py sur les textes affichés.
- Premières étapes du Socle (S1 à S3) adaptées à chaque métier : clé `socle` des fichiers de métier. `reprises.json` porte les reprises des quatre métiers d'origine.

### Changements

- « Fonctions support et direction » devient « Assistanat et fonctions support » (identifiant et progression conservés) ; la direction a son propre métier.
- Leçon et examen n'ont plus de question commune au premier passage. À partir du deuxième, l'examen reprend les questions ratées et tire le reste dans toute l'étape ; l'attestation indique le nombre de passages.
- Une étape est validée par l'examen ; les exercices pratiques restent proposés sans bloquer la suite.
- Actualité : seule la dernière semaine arrive en révision sans avoir été commencée.

### Limites

- Contenu rédigé avec un assistant d'IA et contrôlé par des tests et une relecture automatique, sans relecture par un praticien de chaque métier.

## 2026-S52 (20 décembre 2026)

### Veille

- ChatGPT : les onglets Chat et Work sont réunis en une conversation unique (14 décembre 2026, Plus, Pro et Business, Enterprise en bêta). ChatGPT peut passer seul à une réflexion supérieure, désactivable par le réglage « Higher Intelligence » ; ChatGPT et Codex partagent une même limite d'usage (https://openai.com/fr-FR/products/release-notes/ ; https://help.openai.com/en/articles/20001733-bringing-chat-and-work-together-in-chatgpt).
- ChatGPT : la messagerie des dots s'étend à l'offre Plus le 15 décembre 2026 (https://openai.com/fr-FR/products/release-notes/).
- Claude : transfert de fichiers par les connecteurs, disponible le 18 décembre 2026 (Pro, Max, Ultra ; Team et Enterprise sur activation par un propriétaire) ; confirmation avant le premier envoi vers chaque application (https://claude.com/changelog/files-now-work-with-connectors).
- Gemini : agent proactif du 14 décembre 2026 limité aux États-Unis, au Canada, à l'Australie et à la Corée du Sud ; tâches de Gemini Live et dossiers locaux des applications de bureau hors Espace économique européen (https://gemini.google/release-notes/, entrées des 14 et 15 décembre 2026).
- Non retenu pour le contenu : skills fournies par les serveurs MCP chez Claude (18 décembre, actives par défaut pour Pro, Max et Ultra, Team et Enterprise le 21 janvier 2027) ; traduction en direct et dictée de Claude (bêta) ; Skydive de ChatGPT pour Mac (hors Espace économique européen) ; retrait de l'ancien modèle de lecture à voix haute de ChatGPT le 5 janvier 2027 ; Microsoft 365 Copilot, notes du 15 décembre (enregistrement de réunions sur mobile, skills personnelles dans SharePoint, connecteurs métier) ; Mistral, AI Act et CNIL : aucune publication officielle relevée sur la semaine.

### Corrections et retraits

- extra.py (NEWS 2026-S51, item des dots) : « Depuis le 8 décembre 2026, en aperçu pour les offres Pro et Business » devient « Depuis le 8 décembre 2026 pour les offres Pro et Business, puis le 15 décembre pour Plus ».
- Aucune autre mention périmée trouvée (modèles cités : Haiku 5.5, Sonnet 5.5, Opus 5.5, Fable 5.2 ; aucune mention des onglets Chat ou Work de ChatGPT).
- Sources : aucune page disparue. Les URL GitHub, Légifrance et Espacenet répondent 403 depuis l'environnement de contrôle ; non retirées. Redirections sans changement de contenu, identiques à la semaine précédente.
- Point toujours ouvert : texte consolidé de l'article 4 de l'AI Act après le règlement (UE) 2026/1744 non lu ; la page de la Commission du 27 juillet 2026 indique seulement que l'exigence de maîtrise de l'IA pour les entreprises « est simplifiée ». S2 inchangée.

### Ajouts

- socle_plus.py (étape sur la consommation, notion « Régler avant d'envoyer ») : une phrase sur le passage automatique à une réflexion plus poussée, à vérifier dans les réglages.
- NEWS 2026-S52 : trois items de source officielle (Chat et Work réunis dans ChatGPT, fichiers par les connecteurs de Claude, agents Gemini hors Europe) et quatre exercices.

## 2026-S51 (13 décembre 2026)

### Veille

- ChatGPT : un dot peut recevoir sa propre adresse électronique (aperçu du 8 décembre 2026, offres Pro et Business ; désactivé par défaut en Enterprise). Il peut répondre à tous les destinataires du fil, y compris hors de l'organisation, et retenir des détails sur les personnes citées selon la mémoire (https://openai.com/fr-FR/products/release-notes/ ; https://help.openai.com/en/articles/20001732-set-up-and-use-your-dots-email).
- Claude : Claude Duet, agent proactif qui consulte messagerie et agenda connectés, sort de l'aperçu le 10 décembre 2026 (Pro, Max, Ultra, Team ; activation Team le 17 décembre), hors Espace économique européen, Royaume-Uni et Suisse (https://claude.com/changelog/claude-duet-out-of-research-preview).
- Claude : outils d'écriture du connecteur Microsoft 365 activés progressivement en « Toujours demander » à partir du 9 décembre 2026, organisations Team et Enterprise ayant ajouté le connecteur avant le 9 novembre (https://claude.com/changelog/microsoft-365-write-tools-turning-on).
- Non retenu pour le contenu : retrait de Dispatch dans Claude Cowork le 11 décembre 2026 (aucune mention dans l'application) ; nouveautés ChatGPT réservées aux États-Unis (Santé, achats d'images, 9 et 10 décembre) ; publications Mistral du 30 novembre au 3 décembre (modèles spécialisés) ; CNIL : bibliothèque PANAME du 8 décembre 2026 et guide HAS-CNIL du 27 novembre (publics techniques ou santé) ; Gemini : aucune note de version après le 19 novembre 2026 ; Microsoft 365 Copilot : aucune note après le 1er décembre 2026.

### Corrections et retraits

- Aucune mention périmée trouvée (modèles cités : Haiku 5.5, Sonnet 5.5, Opus 5.5, Fable 5.2 ; Vibe ; dots). Item S50 « Sonnet 4.6 quitte le sélecteur le 8 décembre » conservé : la date est écrite.
- Sources : aucune page disparue. Les URL GitHub, Légifrance et Espacenet répondent 403 depuis l'environnement de contrôle ; non retirées. Redirections sans changement de contenu (slugs d'aide Claude et OpenAI, cookbook OpenAI, DeepLearning.AI, cours d'agents Hugging Face).
- Point non tranché : le texte consolidé de l'article 4 de l'AI Act après le règlement (UE) 2026/1744 n'a pas pu être lu (EUR-Lex tronqué, service desk inaccessible) ; le considérant 8, lu par extrait, parle de mesures pour soutenir la maîtrise de l'IA du personnel. Texte de S2 inchangé.

### Ajouts

- NEWS 2026-S51 : trois items de source officielle (courriels des dots, Claude Duet hors Europe, connecteur Microsoft 365 de Claude en écriture) et quatre exercices.

## 9 décembre 2026 : version grand public, phase 1

Périmètre retenu : socle commun, familles de métiers, pack valorisation. Cette phase prépare la structure ; les nouvelles familles (ressources humaines, direction, assistanat) suivront.

- Sources rééquilibrées entre éditeurs : 22 sources ajoutées (OpenAI, Mistral AI, Microsoft, Google, CNIL, ANSSI). Chaque étape du Socle qui renvoie à un éditeur donne l'équivalent chez les autres ; Anthropic représente un tiers des sources citées (23 sur 69).
- Nouvelle étape M6 « IA et propriété intellectuelle », commune aux profils du pack valorisation (juriste PI, chargé de transfert, ingénieur brevet) : brevetabilité selon les Directives de l'OEB (G-II 3.3.1), inventeur personne physique (J 8/20, DABUS), droit d'auteur sur les productions assistées (Infopaq), fouille de textes et de données (directive 2019/790, CPI L. 122-5-3), AI Act art. 53. Cinq questions, cinq exercices courts, trois exercices pratiques.
- Écran d'ouverture et choix du métier rangés par famille : « Valorisation de la recherche » puis « Tous métiers ». Le profil juriste devient « Juriste PI et contrats ».
- Technique : scripts/content/pack.py, appliqué par build.py avant l'échelle du cadre ; champ « profils » pour une étape commune à plusieurs profils ; FAMILLES dans content.json. extra.py non modifié.

## 7 décembre 2026 : nom RULIA et échelle du cadre professionnel

- Nom affiché : RULIA (titre, manifeste, écran d'accueil, navigation, mentions, guide serveur). Clés de stockage inchangées : la progression est conservée.
- Échelle du cadre professionnel en six crans, réglée à la première ouverture (curseur) et modifiable dans le profil : 0 Aucun outil, 1 Converser, 2 Joindre, 3 Intégrer, 4 Connecter, 5 Déléguer. Chaque cran inclut les précédents. Quatre règles communes rappelées sous le curseur (outils de la liste, compte professionnel, sensibilité des données, relecture humaine). Bouton « Je ne sais pas » : cran 1.
- Étiquette « Hors cadre professionnel » (remplace « Projet perso ») sur les étapes, notions et défis au-delà du cran choisi ; rien n'est bloqué.
- Reprise des progressions : ancien cadre 1 vers cran 2, 2 vers 4, 3 vers 5, puis confirmation unique du curseur.
- Contenu : crans des étapes, notions et défis dans scripts/content/cadre.py, appliqué en dernier par build.py ; glossaire « Cadre autorisé », « Connecteur », « API », « MCP », « Agent de code », « Agent intégré » mis à jour ; fiche « Répond, lit, agit » lue par crans. extra.py non modifié (textes corrigés après coup).

## 7 décembre 2026 : application indépendante, nouvelle mascotte

Formation grand public pour l'écosystème de la valorisation de la recherche. Les voies et profils métier sont conservés.

- Mascotte : fiole de laboratoire à lunettes, dessinée en SVG (Mascot.tsx). Icônes de l'application dessinées sur la fiole.
- Clignement : l'origine de la mise à l'échelle des yeux se lisait depuis le coin du groupe (transform-box fill-box), les yeux glissaient en clignant ; origine ramenée au centre des yeux, et retour explicite à l'œil ouvert lors d'un changement d'humeur.
- Titre, manifeste et description : « Parcours IA », public de la valorisation de la recherche.
- Contenu : l'employeur est désigné par « votre structure » ; exemples de contexte (« juriste en valorisation de la recherche », « chargé de transfert de technologie », « ingénieur brevet dans un service de valorisation », « direction d'une structure de valorisation ») ; données de dossiers dans « l'espace validé par la structure » ; cadre 1 présenté comme « le cadre le plus prudent ».
- Version serveur : domaine d'exemple example.org dans config.php, le guide et les tests ; à remplacer par le domaine de la structure à l'installation.

## Ajout du 7 décembre 2026 : repérer les fonctions qui agissent

Objectif : rendre visibles, sans chapitre dédié, les fonctions agentiques intégrées aux assistants courants (exemple : les dots de ChatGPT, https://help.openai.com/en/articles/20001530-getting-started-with-your-dot). Contenu dans scripts/content/reperes.py, appliqué par build.py après revisions.py ; NEWS non modifié.

- S2 : la notion « Le cadre de l'entreprise » juge le cadre à ce que fait la fonction ; nouvelle notion « Trois questions avant d'activer », une question en situation, deux exercices.
- S9 : notion « Les fonctions qui agissent seules », source OpenAI, exercice de classement du menu (répond, lit, agit), une question, deux exercices.
- S13 : un exercice sur les données conservées après déconnexion d'une application d'un dot.
- Cadres 1 et 3 : descriptions précisées (fonctions qui agissent seules en cadre 3).
- Profil : fiche réflexe « Répond, lit, agit » repliable, colonnes marquées selon le cadre choisi.
- Glossaire : « Agent intégré », « Action en arrière-plan » (74 termes). Défi d37 « Faire le tri ».
- Règles d'usage en termes génériques : S2 (liste d'outils, niveaux de sensibilité, compte professionnel, réduire la sensibilité, dans le doute), S6 (garder la trace), S9 (accord du RSI, supervision), fiche « Avant de saisir », contacts (responsable, DPO, RSI), note des cadres (en dehors du travail, matériel et compte personnels), glossaire « Niveau de sensibilité » (75 termes), critère du défi d37.

## 2026-S50 (7 décembre 2026)

### Veille

- Mistral : Le Chat s'appelle désormais Vibe (annonce du 28 mai 2026, https://mistral.ai/fr/news/vibe-agent/ ; centre d'aide du 12 août 2026, https://help.mistral.ai/en/articles/682992-le-chat-is-now-vibe). Dans le mode Travail, les skills remplacent les agents de l'ancien mode Chat ; projets, instructions personnalisées et bibliothèques sont proposés (https://docs.mistral.ai/fr/vibe/work/web).
- Claude : Sonnet 4.6 quitte le sélecteur de modèles des offres Free, Pro, Max et Ultra le 8 décembre 2026, remplacé par Sonnet 5.5 (entrée du 24 novembre 2026, https://claude.com/changelog). Côté API, Sonnet 4.5 retiré le 30 novembre 2026, Opus 4.5 déprécié et retiré le 22 janvier 2027 (https://platform.claude.com/docs/en/release-notes/overview).
- Microsoft 365 Copilot : les connecteurs fédérés peuvent créer, modifier ou supprimer du contenu dans des services tiers depuis Copilot Chat, avec confirmation explicite de l'utilisateur et désactivation possible par l'administrateur (notes de version du 1er décembre 2026, https://learn.microsoft.com/en-us/microsoft-365-copilot/release-notes).
- Non retenu pour le contenu : retrait des voix Advanced et Standard de ChatGPT le 11 décembre 2026 (notes de version OpenAI du 10 novembre 2026) ; modèles Gemini 4 (source secondaire seule consultée) ; nouveautés Claude réservées aux offres Team et Enterprise (étiquettes Purview, accès mobile).

### Corrections et retraits

- socle.py (S1, notion Prédiction), glossaire.py (Modèle de langage) : « Le Chat » devient « Vibe (Mistral, anciennement Le Chat) ».
- metier.py et metier_profils.py (M5, Projets et assistants personnalisés) : « Le Chat (agents) » devient « Vibe de Mistral, anciennement Le Chat (projets et skills) ».
- Onboarding.tsx et store.ts : le choix d'assistant « Le Chat » devient « Vibe (Mistral) » ; un profil enregistré avec « Le Chat » est converti au chargement.
- README.md et tutor.ts : même renommage.
- Sources : aucune page disparue. Les URL GitHub (tuto, courses, cookbook, msgen, gcp, karpathy, crew, autogen, awesome, anthskills), Légifrance et Espacenet répondent 403 depuis l'environnement de contrôle ; non retirées. Redirections sans changement de contenu notées (promptdoc vers platform.claude.com, oaishare, limits, skillsuse).

### Ajouts

- NEWS 2026-S50 : trois items de source officielle (Vibe, retrait de Sonnet 4.6 du sélecteur, connecteurs Copilot en écriture) et quatre exercices.
