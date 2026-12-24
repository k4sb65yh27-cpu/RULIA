# RULIA : programme d'apprentissage

27 novembre 2026

Le parcours passe de 15 étapes orientées développeur à 27 étapes réparties en trois voies : Socle (12), Métier (5, une série par profil), Expert (9), plus un bonus. Il vise la maîtrise de l'assistant dans le navigateur par tout salarié, puis ouvre les sujets experts en les signalant comme hors pratique autorisée au poste.

Mise à jour du 23 décembre 2026 : l'application couvre 26 métiers. Chacun a sa voie Métier de cinq étapes (M1 à M5, plus M6 pour le pack valorisation), une mise en situation et huit consignes. Le tableau ci-dessous garde l'exemple du juriste ; la liste des métiers est dans `scripts/content/metiers.py`.

## Principes

- **Public** : les métiers de la valorisation de la recherche (établissements, structures de transfert, startups, partenaires industriels), juristes en premier lieu. Aucun prérequis technique pour les voies Socle et Métier.
- **Neutralité de l'outil** : notions et exercices valables pour Claude, ChatGPT, Copilot, Le Chat et Gemini. Les noms de fonctions sont cités comme exemples, la méthode reste la même. Le profil permet d'indiquer l'assistant utilisé.
- **Cadre autorisé** : Socle et Métier se font entièrement dans le navigateur, le cadre le plus prudent, que chaque structure élargit ou non. Chaque étape et chaque défi porte un niveau de cadre (1 navigateur, 2 connecteurs et applications, 3 API, code et agents).
- **Données** : documents fictifs ou publics uniquement ; les données de dossiers restent dans l'espace validé par la structure.
- **Acquis conservés** : les identifiants des anciennes étapes 06 à 12 sont repris, la progression déjà faite reste ; l'ancienne étape 05 validée ouvre directement la voie Expert.
- **Pas d'experts IA** : l'objectif est l'autonomie sur toute requête utile au poste, pas la spécialisation technique.
- **Profils** : le salarié choisit son métier à l'ouverture (juriste, chargé de transfert, ingénieur brevet, fonctions support et direction), modifiable dans le profil. Le profil fixe la série d'étapes Métier et les exemples du Socle et de l'Expert. La voie Métier n'enseigne pas le métier : elle montre comment utiliser l'IA dans ses tâches courantes.
- **Skills** : les exemples se limitent aux skills officiels d'Anthropic. À ce stade, les skills relèvent de l'utilisation sur projets personnels ; l'ajout d'un skill nécessite de demander l'aval du RSI ou du référent IA.

## Les trois voies et leurs étapes

La voie Socle est linéaire et ouverte dès le départ. La voie Métier s'ouvre après S4, la voie Expert après S6 ; chaque voie se suit ensuite dans l'ordre. Le mode libre du profil ouvre tout. Chaque étape se parcourt en quatre stations : notions, leçon, exercices pratiques, examen (80 % requis).

| Voie | Étape | Titre | Durée | Cadre | Compétences |
| --- | --- | --- | --- | --- | --- |
| Socle | S1 | Comprendre l'assistant | 30 min | 1 | Comprendre |
| Socle | S2 | Utiliser l'IA dans les règles | 30 min | 1 | Protéger |
| Socle | S3 | Formuler une demande claire | 40 min | 1 | Formuler |
| Socle | S4 | Dialoguer et affiner | 30 min | 1 | Dialoguer |
| Socle | S5 | Travailler avec des documents | 40 min | 1 | Produire, Formuler |
| Socle | S6 | Vérifier et fiabiliser | 40 min | 1 | Vérifier |
| Socle | S7 | Rédiger avec l'IA | 40 min | 1 | Produire |
| Socle | S8 | Analyser, raisonner, décider | 40 min | 1 | Produire, Vérifier |
| Socle | S9 | Les fonctions avancées de votre assistant | 45 min | 1 | Organiser |
| Socle | S10 | Votre méthode et votre bibliothèque | 45 min | 1 | Organiser, Produire |
| Socle | S11 | Obtenir le bon résultat en un minimum d'échanges (nouvelle) | 45 min | 1 | Formuler, Dialoguer |
| Socle | S12 | Gérer ses tokens et ses limites d'usage (nouvelle) | 40 min | 1 | Comprendre, Organiser |
| Métier | M1 | Courriels et notes internes | 40 min | 1 | Produire, Formuler |
| Métier | M2 | Lire et comparer des contrats | 50 min | 1 | Produire, Vérifier |
| Métier | M3 | Recherche et veille | 45 min | 1 | Vérifier, Dialoguer |
| Métier | M4 | Synthèses, comptes rendus et supports | 45 min | 1 | Produire, Organiser |
| Métier | M5 | Votre assistant de poste | 1 h | 1 | Organiser, Automatiser |
| Expert | E1 | Évaluer ses prompts | 3 à 4 h | 1 | Vérifier, Organiser |
| Expert | E2 | Premiers pas avec l'API | 5 h | 3 | Automatiser |
| Expert | E3 | Outils et recherche documentaire | 5 h | 3 | Automatiser, Vérifier |
| Expert | E4 | Les agents | 8 h | 2 | Automatiser |
| Expert | E5 | Skills, sous-agents et choix du modèle | 6 h | 2 | Automatiser, Organiser |
| Expert | E6 | Agents de code et assistants intégrés (nouvelle) | 4 h | 3 | Automatiser |
| Expert | E7 | Équipes d'agents | 6 h | 3 | Automatiser |
| Expert | E8 | Sous le capot | 10 h ou plus | 3 | Comprendre |
| Expert | E9 | Projet final : assistant de pré-revue | 10 à 15 h | 3 | Automatiser, Produire |
| Bonus | B | Atelier visuels et présentations | 3 h | 1 | Produire |

Les étapes Métier ci-dessus sont celles du juriste. Les trois autres profils ont leur propre série de cinq étapes, sur le même modèle : courriels de prospection, proposition cohérente avec le business plan, repérage de cibles et suivi de marché, présentations, assistant de poste (chargé de transfert) ; explication d'un document publié, extraction avec citations, préparation d'une recherche, présentations pour non-spécialistes, assistant de poste (ingénieur brevet) ; courriers et comptes rendus, tableaux et chiffres, procédures, supports de conseil d'administration, assistant de poste (fonctions support et direction).

Les anciennes étapes 00 à 05 (comptes développeur, tutoriel Sheets, bases du prompt orientées API) sont retirées : leur contenu utile est repris dans S1 à S6 et dans E2 (compte personnel, clé d'API). Chaque étape neuve compte 5 ou 6 notions, 5 questions d'examen et 5 exercices courts ; les exercices pratiques se font dans l'assistant du navigateur.

## Courbe de maîtrise prévue

Un salarié atteint le niveau Autonomie sur les 8 compétences après environ 12 heures de travail (Socle puis Métier, durées annoncées du profil juriste), soit 6 à 8 semaines à 15 minutes par jour. La voie Expert ajoute environ 60 heures pour aller vers le niveau Référent.

La pente est forte au début : dès S2, la compréhension de l'outil et les règles d'usage sont acquises. Le palier de S5 à S10 est voulu : ces étapes consolident sans encore valider le niveau Autonomie, qui exige les cas d'usage Métier. Les durées des étapes Expert reprennent celles de l'ancien parcours, qui incluent des cours externes : ce sont des ordres de grandeur. La révision espacée (1, 2, 4, 8, 16 jours) entretient les acquis en dehors de ces heures.

## Compétences acquises au fil des étapes

Huit compétences, quatre niveaux, calculés par l'application et affichés dans le profil. Découverte : une étape commencée. Pratique : une étape validée. Autonomie : toutes les étapes Socle et Métier de la compétence validées. Référent : Autonomie plus une étape Expert validée ou trois défis relevés.

| Compétence | Ce que le salarié sait faire | Pratique dès | Autonomie après | Vers Référent |
| --- | --- | --- | --- | --- |
| Comprendre | Expliquer comment l'outil produit sa réponse, repérer une hallucination, situer la date de coupure, gérer ses tokens | S1 | S12 | E8 ou 3 défis |
| Protéger | Savoir quelles données ne jamais saisir, appliquer la règle de l'entreprise, situer RGPD et AI Act | S2 | S2 | 3 défis |
| Formuler | Écrire une demande avec contexte, tâche, matière, format et limites ; donner des exemples ; obtenir le résultat en un minimum d'échanges | S3 | M1 et S11 | 3 défis |
| Dialoguer | Affiner par itérations, faire poser des questions, recadrer, chercher sur le web | S4 | M3 et S11 | 3 défis |
| Vérifier | Contrôler citations, sources et chiffres ; remonter à la source primaire | S6 | M3 | E1, E3 |
| Produire | Rédiger, résumer, comparer, traduire, préparer un support | S5 | M4 | E9 |
| Organiser | Projets et instructions permanentes, bibliothèque de consignes, mesure du gain, partage, consommation maîtrisée | S9 | M5 et S12 | E1, E5 |
| Automatiser | Assistant personnalisé, puis connecteurs, API, agents, MCP, agents de code | M5 | M5 | E2 à E7 |

Le tuteur socratique complète les étapes : un bouton du guide copie une consigne de tutorat (diagnostic, une question par message, niveau visé 4 sur 5) à coller dans l'assistant habituel, avec les notions de l'étape.

## Cadre autorisé et chapitres experts

Le profil fixe la pratique autorisée au poste, réglée par défaut sur le cadre 1. Toute étape ou tout défi d'un cadre supérieur porte une mention discrète « Projet perso » et, dans le guide, la phrase : « Au-delà de la pratique autorisée au poste : à explorer sur un projet personnel, avec un compte personnel et des données fictives ou publiques. »

| Cadre | Périmètre | Étapes concernées |
| --- | --- | --- |
| 1 Navigateur | Assistant dans le navigateur, sans logiciel de bureau, extension ni outil de code (cadre le plus prudent) | Socle, Métier, E1, bonus |
| 2 Connecteurs et applications | Applications de bureau, extensions dans les logiciels, connecteurs messagerie ou fichiers | E4, E5 |
| 3 API, code et agents | Clés d'API, notebooks, agents de code, serveurs MCP | E2, E3, E6 à E9 |

Si la règle de l'entreprise s'élargit, il suffit de changer le réglage : les mentions disparaissent pour les étapes devenues autorisées, sans modifier le contenu. La nouvelle étape E6 explique pourquoi ces outils ne sont pas au poste (accès aux fichiers, injection de consigne, permissions) et propose un premier essai en bac à sable sur ordinateur personnel.

## Mise à jour hebdomadaire et contenu qui s'étoffe

Chaque semaine, une unité d'actualité s'ajoute sans rien retirer : les acquis, les révisions et les semaines précédentes restent jouables.

- **Cette semaine** (onglet Réviser) : trois brèves datées avec leur source et leur statut (source officielle, source secondaire non vérifiée, méthode), puis 4 questions. La première unité, semaine 48, porte sur l'omnibus IA en vigueur depuis le 27/07/2026 ([Commission européenne](https://digital-strategy.ec.europa.eu/fr/news/ai-omnibus-enters-force)) et sur l'arrivée des assistants dans la bureautique.
- **Révision espacée** : les questions de l'actualité entrent dans l'entraînement du jour dès leur arrivée, puis reviennent à 1, 2, 4, 8 et 16 jours.
- **Défi du jour** : 32 consignes à copier dans l'assistant, une par jour en rotation, avec un critère de réussite ; +15 XP. La bibliothèque grossit chaque semaine.
- **Routine** : la routine du dimanche ajoute l'unité de la semaine (brèves, questions, défis, corrections) dans le fichier de contenu, relance le script de construction et publie. Le script est dans le dépôt (scripts/content/build.py) ; il contrôle les sources et le biais de longueur des réponses.

## Glossaire

Le glossaire compte 69 termes répartis en sept thèmes (fonctionnement, formuler, tokens et limites, fonctions de l'assistant, vérifier et protéger, expert, apprendre). Chaque terme a une définition de deux ou trois phrases, un exemple fictif et un lien vers l'étape où il est enseigné. Une recherche et un filtre par thème permettent de retrouver un terme.

## Classement (version serveur)

Sur le serveur d'une structure, un classement des points d'XP peut être activé par le RSI après accord écrit du référent IA. La participation est volontaire, sous un nom choisi ; la vue principale montre le score de l'ensemble des participants et un score par métier ; seuls les dix premiers sont listés, avec la position de chacun. Le classement sert l'émulation et n'est utilisé pour aucune évaluation. Il est désactivé par défaut et absent de la version publiée sur GitHub Pages.

## Points ouverts

- Validation des voies Métier par un représentant de chaque métier.
- La progression reste dans le navigateur de chaque salarié, sauf sur le serveur d'une structure avec compte : le coach ne peut la lire autrement que sur export de la sauvegarde.
- Avant toute activation du classement : information des salariés, consultation du CSE le cas échéant, inscription au registre des traitements.
- Évaluation à l'aveugle du design (Stranger Judge V3) à relancer avec des captures à jour.
