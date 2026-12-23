# RULIA

Se former à l'IA, dans le cadre de votre structure.

Application d'auto-formation à l'usage des assistants d'IA (Claude, ChatGPT, Copilot, Vibe de Mistral, Gemini) pour tous les métiers : 26 métiers en six familles, dont un pack pour la valorisation de la recherche. Le métier se choisit à l'ouverture, en tapant son poste ou dans la liste : il fixe la voie Métier, une mise en situation et huit consignes prêtes à compléter. Cadre professionnel réglé à l'ouverture sur une échelle de six crans (0 aucun outil, 1 Converser, 2 Joindre, 3 Intégrer, 4 Connecter, 5 Déléguer) : ce qui le dépasse est signalé « hors cadre professionnel », sans être bloqué. Chemin d'étapes en trois voies (Socle, Métier, Expert), leçons courtes avec vies, examens à 80 %, révision espacée (1, 2, 4, 8, 16 jours), test de positionnement, mises en situation, atelier de consignes avec repérage des données identifiantes, bibliothèque de consignes, recherche, badges, attestation de suivi, série avec jours de protection, thème et taille du texte, défi du jour, actualité de la semaine, tuteur socratique à copier dans l'assistant, glossaire de 72 termes avec recherche et filtre par thème. Sur le serveur d'une structure, classement facultatif des points d'XP entre volontaires (désactivé par défaut, voir `server/GUIDE_INSTALLATION.md`). Mascotte originale dessinée en SVG (`src/components/Mascot.tsx`), sans rattachement à une organisation. Installable (PWA) sur PC et téléphone, utilisable hors ligne.

- Version publique (GitHub Pages) : sans compte, la progression reste dans le navigateur ; export et import dans Profil.
- Version serveur d'une structure : avec `config.json` et l'API PHP de `server/`, la progression suit le compte sur tous les appareils. Voir `server/GUIDE_INSTALLATION.md` et `sh scripts/package-server.sh <sortie.zip>`.

Exercices sur documents fictifs ou publics uniquement.

## Développement

```bash
npm install
npm run dev      # serveur local
npm run build    # version de production dans dist/
```

Pile : React, Vite, Tailwind CSS, shadcn/ui, Magic UI (NumberTicker, Confetti, BlurFade), Motion, vite-plugin-pwa. Sons synthétisés avec Web Audio (`src/lib/sound.ts`). Contenu : sources dans `scripts/content/*.py` (`profils.py` pour les profils et les variantes par métier, `metier_profils.py` pour les voies Métier hors juriste, `source_v2.json` pour le texte d'origine des étapes Expert, `socle_plus.py` pour S11 à S13, `glossaire.py` pour le glossaire, `revisions.py` pour les révisions appliquées au texte figé : skills, défis, exercices facultatifs), `python3 scripts/content/build.py` régénère `src/data/content.json` (tronc commun) et `src/data/metiers/*.json` (un fichier par métier, chargé à la demande), et contrôle le biais de longueur des réponses ; `python3 scripts/check-profils.py` compte les termes juridiques visibles par profil. Référence de design : `DESIGN.md`.

Contrôle : `node scripts/check-lesson.cjs <dossier> http://localhost:4173/ src/data/content.json` joue une leçon sans faute et affiche les erreurs de page (tableau vide attendu).

Métiers : un fichier par métier dans `scripts/content/metiers/`, spécification dans `docs/evolution/SPEC_CONTENU_METIER.md`, contrôle par `python3 scripts/content/check_metier.py <fichier>`. Pour en ajouter un : écrire le fichier, l'inscrire dans `ORDRE` et `FAMILLES` de `scripts/content/metiers.py`, relancer `build.py`.

Contrôle des fonctions et de tous les métiers : `node tests/nouveautes.cjs <dossier> http://localhost:4173/ light 375` (liste `fails` vide attendue). Sans navigateur : `node tests/atelier.mjs` (repérage de données, critères de consigne) et `node tests/fusion.mjs` (fusion entre deux appareils), « 0 écart » attendu ; `node tests/onglets.cjs http://localhost:4173/` pour deux onglets ouverts et la recherche. Les autres contrôles sont dans `tests/`, usage en tête de fichier.

Mise en page par largeur (skill `docs/skills/interface_web_formation`) : une colonne avec onglets en bas sous 1024 px ; navigation latérale à partir de 1024 px ; colonne de progression à droite à partir de 1280 px. Contrôle : `node docs/skills/interface_web_formation/scripts/controle_largeurs.cjs http://localhost:4173/ <dossier> --largeurs 375,768,1024,1280,1440,1920 --prep tests/prep_juriste.cjs` (débordement, couverture du premier écran, erreurs), et `node tests/largeurs_ecrans.cjs <dossier> http://localhost:4173/ 1440 light` pour les écrans principaux.

Tuteur socratique : la consigne copiée depuis le guide d'étape (`src/lib/tutor.ts`) condense le skill `docs/skills/tuteur-socratique`, adapté du skill « socratic-tutor » de Jane Street (MIT, notice dans `public/LICENCES-TIERS.txt`).

## Publication

Le workflow `.github/workflows/pages.yml` publie `dist/` sur GitHub Pages à chaque envoi sur `main`. Dans les réglages du dépôt : Settings, Pages, Source : GitHub Actions.
