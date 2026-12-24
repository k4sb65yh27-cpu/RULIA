# Échelle du cadre professionnel (07/12/2026) : six crans, de 0 (aucun outil validé) à 5 (Déléguer).
# Le curseur mesure ce que l'outil peut voir et faire ; chaque cran inclut les précédents.
# Remplace les cadres 1 à 3 et l'étiquette « Projet perso ». Appliqué en dernier dans build.py.
# Ne modifie pas extra.py (la veille hebdomadaire y écrit NEWS) : les textes y sont corrigés ici, après coup.

CADRES = {
 "0": {"nom": "Aucun outil", "desc": "Votre structure n'a validé aucun assistant d'IA pour le travail.", "ex": ["Tout le parcours se pratique en dehors du travail"]},
 "1": {"nom": "Converser", "desc": "Un assistant validé, en conversation : texte saisi ou collé.", "ex": ["Rédiger, reformuler, résumer un texte collé", "Recherche web sur une question"]},
 "2": {"nom": "Joindre", "desc": "Fichiers joints, projets, mémoire et documents produits dans la conversation.", "ex": ["Analyser un PDF joint", "Projet avec instructions et documents de référence"]},
 "3": {"nom": "Intégrer", "desc": "L'assistant dans les logiciels de bureau, en application ou en extension.", "ex": ["Assistant dans le traitement de texte ou le tableur", "Application de bureau, extension du navigateur"]},
 "4": {"nom": "Connecter", "desc": "L'assistant lit des comptes et des services : messagerie, agenda, stockage.", "ex": ["Connecteur de messagerie ou de stockage", "Recherche dans les fichiers de l'équipe"]},
 "5": {"nom": "Déléguer", "desc": "Des fonctions qui agissent ou continuent sans vous, l'API et le code.", "ex": ["Agent qui navigue, tâche planifiée, agent toujours actif", "Agent de code, clé d'API, serveur MCP"]},
}

CADRE_NOTE = "Votre structure n'ouvre pas ce niveau. À explorer en dehors du travail, avec un compte personnel et des données fictives ou publiques."

# Valables à tous les crans : rappelées sous le curseur.
REGLES = [
 "Seuls les outils de la liste de votre structure servent au travail.",
 "Un compte professionnel, jamais un compte personnel pour du travail.",
 "Les données admises dépendent de leur sensibilité : la plus sensible décide ; dans le doute, on s'abstient.",
 "Une personne relit et assume tout ce qui sort de l'outil.",
]

# Cran de chaque étape (1 par défaut).
STEP_CRAN = {
 "so5": 2, "so9": 2,
 "me2": 2, "me5": 2, "mt2": 2, "mt5": 2, "mb1": 2, "mb2": 2, "mb5": 2, "ms2": 2, "ms3": 2, "ms5": 2,
 "s6": 1, "s7": 5, "s8": 5, "s9": 5, "s9b": 2, "xc": 5, "s10": 5, "s11": 5, "s12": 5, "bonus": 2,
}
# Notions qui dépassent le cran de leur étape.
NOTION_CRAN = {
 ("so9", "Les fonctions qui agissent seules"): 5,
 ("so12", "Projets et documents de référence"): 2,
 ("s9b", "Sous-agent"): 5,
}
# Défis (1 par défaut).
DEFI_CRAN = {"d20": 4, "d21": 5, "d22": 5, "d23": 5}

# Fiche « Répond, lit, agit » : chaque colonne couvre des crans.
REPERE_CRANS = [[1, 2], [3, 4], [5]]

# Textes à corriger (étape, glossaire, actualités).
GLOSS_FIX = {
 "Connecteur": ("Il relève du cadre 2", "Il relève du cran Connecter"),
 "API": ("Elle relève du cadre 3.", "Elle relève du cran Déléguer."),
 "MCP": ("Il relève du cadre 3.", "Il relève du cran Déléguer."),
 "Agent de code": ("Il relève du cadre 3 et ne s'utilise pas au poste aujourd'hui.", "Il relève du cran Déléguer."),
 "Agent intégré": ("relève du cadre 3.", "relève du cran Déléguer."),
}
GLOSS_CADRE = {
 "d": "Niveau d'usage de l'IA que votre structure autorise, sur une échelle de 0 (aucun outil) à 5 (Déléguer) : Converser, Joindre, Intégrer, Connecter, Déléguer. Il se règle à la première ouverture et dans le profil ; au-delà, la mention « Hors cadre professionnel » s'affiche.",
 "ex": "Une structure qui autorise l'assistant en conversation, fichiers joints compris, mais aucun connecteur, est au cran 2.",
}
TEXT_FIX = [
 ("Les étapes en cadre API se font", "Les étapes au cran Déléguer se font"),
 ("relèvent du cadre 2 de l'application", "relèvent du cran Intégrer de l'application"),
 ("reste forcément dans le cadre navigateur", "reste forcément au cran Converser"),
 ("Une partie dépasse la pratique autorisée au poste.", "Une partie dépasse souvent le cadre professionnel."),
]


def _fix(o):
  if isinstance(o, str):
    for a, b in TEXT_FIX:
      o = o.replace(a, b)
    return o
  if isinstance(o, list):
    return [_fix(x) for x in o]
  if isinstance(o, dict):
    return {k: _fix(v) for k, v in o.items()}
  return o


def apply(steps, defis, gloss, news, cadres, repere, voies=None):
  ids = {s['id'] for s in steps}
  assert set(STEP_CRAN) <= ids, set(STEP_CRAN) - ids
  for s in steps:
    s['cadre'] = STEP_CRAN.get(s['id'], s.pop('cran', 1))
    titres = [n[0] for n in s['notions']]
    nc = {t: c for (sid, t), c in NOTION_CRAN.items() if sid == s['id']}
    assert set(nc) <= set(titres), (s['id'], set(nc) - set(titres))
    if nc:
      s['nc'] = nc
    s['notions'] = _fix(s['notions'])
  dids = {d['id'] for d in defis}
  assert set(DEFI_CRAN) <= dids
  for d in defis:
    d['cadre'] = DEFI_CRAN.get(d['id'], 1)
  for g in gloss:
    if g['t'] in GLOSS_FIX:
      a, b = GLOSS_FIX[g['t']]
      assert a in g['d'], g['t']
      g['d'] = g['d'].replace(a, b)
    if g['t'] == "Connecteur":
      g['ex'] = "Un connecteur de messagerie qui lirait vos courriels : hors cadre professionnel tant que votre structure n'ouvre pas le cran Connecter."
    if g['t'] == "Cadre autorisé":
      g.update(GLOSS_CADRE)
  news[:] = _fix(news)
  if voies is not None:
    fixed = _fix(voies)
    if isinstance(voies, dict):
      voies.clear(); voies.update(fixed)
    else:
      voies[:] = fixed
  steps_fixed = [_fix(s) for s in steps]
  steps[:] = steps_fixed
  cadres.clear()
  cadres.update(CADRES)
  assert len(repere['cols']) == len(REPERE_CRANS)
  for col, crans in zip(repere['cols'], REPERE_CRANS):
    col.pop('cadre', None)
    col['crans'] = crans
  repere['regles'] = REGLES
