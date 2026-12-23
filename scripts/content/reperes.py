# Repérer les fonctions qui agissent (07/12/2026).
# Les assistants courants intègrent des fonctions agentiques sans toujours les nommer ainsi
# (exemple : les dots de ChatGPT). Le cadre se juge à ce que fait la fonction, pas à l'endroit
# où elle s'ouvre. Contenu réparti dans l'existant (S2, S9, S13, profil, glossaire, défis),
# sans chapitre dédié à la charte.
# Ajouts en fin de liste uniquement (sauf la notion S2 « Le cadre de l'entreprise », remplacée) :
# les progressions restent valides. Ce fichier ne touche pas à NEWS (réservé à la veille).
from socle import mcq, tf, cloze, order, match
import json, os

# Renvois à la charte interne : réservés à une version interne (serveur d'une structure).
# Fichier facultatif charte_refs.json, à côté de ce script, jamais versionné (.gitignore) :
# {"notions": {"so2|Le cadre de l'entreprise": " Charte, art. N."}, "repere_pied": "..."}
# Absent (version publique) : règles en termes génériques, sans citation de la charte.
REFS_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "charte_refs.json")

SRC_REP = {
 "oaidots": {"n": "OpenAI, Getting started with your dot", "u": "https://help.openai.com/en/articles/20001530-getting-started-with-your-dot"},
}

CADRE_NOTE = "Au-delà de la pratique autorisée au poste : à explorer en dehors du travail, sur votre matériel et votre compte personnels, avec des données fictives ou publiques."

CADRES_DESC = {
 "1": "Assistant utilisé dans le navigateur avec un compte professionnel, en conversation : il répond à vos demandes, sans extension, connecteur, outil de code ni fonction qui agit seule.",
 "3": "Clés d'API, notebooks, agents de code (Claude Code, Codex et équivalents), serveurs MCP, et fonctions qui agissent seules : tâches planifiées, agents qui naviguent ou travaillent en arrière-plan.",
}

S2_CADRE = ["Le cadre de l'entreprise", "Chaque entreprise tient la liste des outils d'IA utilisables et fixe, pour chacun, les données admises : publiques, internes, confidentielles, personnelles. Le niveau le plus sensible présent dans le texte décide ; un outil hors liste ne reçoit que des données publiques. Le cadre le plus prudent : l'assistant dans le navigateur, en conversation, avec un compte professionnel. Ce qui compte, c'est ce que fait la fonction, pas l'endroit où elle s'ouvre : la même fenêtre peut proposer de lire votre messagerie ou de lancer un agent. Ce cadre évolue ; l'application vous laisse le régler dans le profil."]

TROIS_Q = ["Agit-elle sans que je valide chaque étape ?", "Lit-elle un compte ou un service (messagerie, fichiers, agenda) ?", "Continue-t-elle quand je ferme la fenêtre ?"]

APPEND = {
 "so2": {
  "notions": [["Trois questions avant d'activer", "Une nouvelle fonction apparaît dans votre assistant ? Avant de cliquer : " + " ".join(q[0].lower() + q[1:] for q in TROIS_Q) + " Trois non : vous restez dans une conversation. Un seul oui : la fonction sort de la conversation ; demandez au service informatique avant de l'utiliser. La fiche « Répond, lit, agit » du profil reprend ce réflexe."], ["Réduire la sensibilité", "Avant de renoncer à l'assistant, transformez la tâche : généraliser, fractionner, raisonner sur un cas fictif. Remplacer un nom ne suffit pas, la donnée reste personnelle. Pour une invention avant dépôt, aucune de ces méthodes ne suffit."], ["Dans le doute", "Retenez le niveau le plus sensible et attendez d'avoir la réponse : votre responsable pour le contenu, le DPO pour les données personnelles, le service informatique pour l'outil. S'abstenir n'est jamais une faute."]],
  "quiz": [mcq("Une fenêtre propose : « Laissez l'assistant surveiller vos courriels et vous prévenir chaque matin. » Qu'en penser ?", ["Une option d'affichage sans conséquence", "Elle lit un compte et agit seule : à faire valider", "C'est permis puisque tout se passe dans la fenêtre du navigateur", "C'est permis si l'on désactive la mémoire"], 1, "Elle lit votre messagerie et continue sans vous : deux oui aux trois questions.")],
  "drills": [
   tf("Une fonction proposée dans la fenêtre du navigateur reste forcément dans le cadre navigateur.", False, "Le cadre se juge à ce que fait la fonction : lire un compte ou agir seule en sort."),
   match("Associez chaque situation à sa place.", [["Résumer un article public collé", "Dans la conversation"], ["Connecter son agenda", "Lit un service"], ["Agent qui relance chaque matin", "Agit seul"]], "Répond, lit, agit : trois niveaux d'accès, trois réponses différentes."),
  ],
 },
 "so9": {
  "notions": [["Les fonctions qui agissent seules", "Les assistants courants ajoutent des fonctions qui agissent à votre place, sans toujours employer le mot agent. Exemple : les dots de ChatGPT travaillent en arrière-plan sur leur propre ordinateur dans le cloud, suivent des tâches planifiées et lisent les applications connectées pour s'en souvenir. Les trois questions de S2 suffisent à les reconnaître. Sans accord du service informatique, elles ne se branchent sur aucun compte professionnel, et une tâche automatisée reste sous votre supervision."]],
  "res": [["oaidots", "OpenAI : premiers pas avec un dot (en anglais)."]],
  "ex": [{"t": "Ouvrez le menu des outils et des réglages de votre assistant, sans rien activer. Classez chaque fonction proposée en trois colonnes : elle répond, elle lit un service, elle agit seule.", "c": "Vous savez repérer les fonctions qui sortent de la conversation ; celles dont l'aide de l'éditeur ne permet pas de trancher sont notées pour le service informatique."}],
  "quiz": [mcq("Quel indice signale une fonction qui agit seule, même sans le mot « agent » ?", ["Elle produit un tableau plutôt qu'un simple paragraphe de texte", "Elle continue après la fermeture de la fenêtre", "Elle répond en plusieurs langues", "Elle propose plusieurs modèles au choix"], 1, "Un travail qui se poursuit sans vous est le signe d'un agent.")],
  "drills": [
   cloze("Les dots de ChatGPT travaillent en ___ sur leur propre ordinateur dans le cloud.", ["arrière-plan", "mode avion", "local"], 0, "Aide d'OpenAI : ils poursuivent le travail entre deux conversations."),
   order("Remettez dans l'ordre le réflexe devant une nouvelle fonction.", ["Lire ce que la fonction propose", "Se poser les trois questions", "Faire valider en cas de oui", "L'essayer sur des données fictives"], "On qualifie la fonction avant de l'activer."),
  ],
 },
 "so6": {
  "notions": [["Garder la trace", "Pour un livrable qui engage, conservez dans le dossier de travail la demande faite à l'assistant et la version validée. Chaque affirmation reprise se recoupe sur une source primaire, citée si le document part chez un tiers ou sert une décision. En droit français et européen, privilégiez les sources françaises et européennes."]],
 },
 "so13": {
  "drills": [tf("Chez ChatGPT, déconnecter une application d'un dot efface les données qu'il en a déjà tirées.", False, "Selon l'aide d'OpenAI, la déconnexion ne supprime pas les données déjà obtenues.")],
 },
}

GLOSS_REP = [
 {"t": "Niveau de sensibilité", "th": "Vérifier et protéger", "d": "Classement d'une information avant de la saisir : publique, interne, confidentielle ou personnelle. Le niveau le plus sensible présent dans le texte décide de l'outil utilisable.", "ex": "Un courriel interne qui cite un montant de négociation est confidentiel.", "step": "so2"},
 {"t": "Agent intégré", "th": "Fonctions de l'assistant", "d": "Fonction d'un assistant courant qui agit à votre place : elle navigue, lit des services connectés ou poursuit une tâche seule. Elle ne porte pas toujours le nom d'agent et relève du cadre 3.", "ex": "Les dots de ChatGPT, qui suivent des tâches planifiées en arrière-plan.", "step": "so9"},
 {"t": "Action en arrière-plan", "th": "Fonctions de l'assistant", "d": "Travail que l'assistant poursuit sans vous, fenêtre fermée : surveillance, relance, tâche planifiée. C'est le signe d'une fonction qui sort de la conversation.", "ex": "Un rappel qui vérifie chaque matin une page et vous écrit s'il y a du nouveau.", "step": "so2"},
]

DEFI_REP = {"id": "d37", "comp": "proteger", "cadre": 1, "titre": "Faire le tri", "consigne": "Voici les fonctions que me propose mon assistant : [collez les noms du menu]. Pour chacune, dis si elle répond seulement, lit un service ou un fichier, ou agit sans moi, et ce qui te permet de le dire. Signale celles dont la description ne permet pas de trancher.", "critere": "Vous avez vérifié chaque classement dans l'aide de l'éditeur ; celles qui lisent un service ou agissent seules attendent l'accord du service informatique."}

REPERE = {
 "titre": "Répond, lit, agit",
 "intro": "Trois questions devant une fonction nouvelle, même dans la fenêtre du navigateur :",
 "questions": TROIS_Q,
 "avant_titre": "Avant de saisir :",
 "avant": ["L'outil est-il sur la liste de l'entreprise ? Sinon, données publiques seulement.", "Quel est le niveau le plus sensible du contenu : public, interne, confidentiel, personnel ?", "Êtes-vous sur votre compte professionnel ? Une donnée de travail ne va jamais sur un compte personnel."],
 "cols": [
  {"cadre": 1, "nom": "Répond", "desc": "Tout se passe dans la conversation.", "ex": ["Rédiger, résumer ou comparer un texte collé", "Recherche web sur une question", "Document ou tableau créé dans la conversation"]},
  {"cadre": 2, "nom": "Lit", "desc": "L'assistant accède à un compte, un fichier ou un logiciel.", "ex": ["Connecter la messagerie, l'agenda ou un stockage", "Extension ou application de bureau", "Assistant dans le traitement de texte ou le tableur"]},
  {"cadre": 3, "nom": "Agit", "desc": "L'assistant agit ou continue sans vous.", "ex": ["Agent qui navigue, remplit ou achète à votre place", "Tâche planifiée, agent toujours actif (dots de ChatGPT)", "Agent de code, clé d'API"]},
 ],
 "pied": "Dans le doute, abstenez-vous et demandez : votre responsable pour le contenu, le DPO pour les données personnelles, le service informatique pour l'outil. S'abstenir n'est jamais une faute.",
}


def apply(steps, defis, gloss, src, cadres):
  by = {s['id']: s for s in steps}
  assert by['so2']['notions'][2][0] == S2_CADRE[0]
  by['so2']['notions'][2] = S2_CADRE
  for sid, parts in APPEND.items():
    for k, lst in parts.items():
      by[sid][k].extend(lst)
  for k, v in CADRES_DESC.items():
    cadres[k]['desc'] = v
  known = {g['t'] for g in gloss}
  gloss.extend(g for g in GLOSS_REP if g['t'] not in known)
  if not any(d['id'] == DEFI_REP['id'] for d in defis):
    defis.append(dict(DEFI_REP))
  src.update(SRC_REP)
  if os.path.exists(REFS_PATH):
    refs = json.load(open(REFS_PATH, encoding="utf-8"))
    for s in steps:
      for n in s['notions']:
        suf = refs.get("notions", {}).get(f"{s['id']}|{n[0]}")
        if suf: n[1] = n[1] + suf
    if refs.get("repere_pied"): REPERE["pied"] = refs["repere_pied"]
    print("Renvois à la charte interne appliqués (version interne).")
