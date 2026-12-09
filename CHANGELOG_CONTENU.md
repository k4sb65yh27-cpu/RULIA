# Journal des mises à jour du contenu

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
