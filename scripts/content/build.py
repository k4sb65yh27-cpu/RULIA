import json, sys
sys.path.insert(0, '.')
from socle import SOCLE
from socle_plus import SOCLE_PLUS
from glossaire import GLOSS, THEMES
import revisions
import reperes
import cadre as echelle
import pack
import metiers
from metier import METIER
from metier_profils import METIER_PROFILS, COMP as MCOMP
from profils import PROFILS, OV, DEFI_OV
from extra import *
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
P = '../../src/data/content.json'
# Contenu source figé avant les profils (étapes Expert et bonus, glossaire, sources) : relancer sans perdre le texte d'origine.
old = json.load(open(sys.argv[1] if len(sys.argv) > 1 else 'source_v2.json'))
B = {s['id']: s for s in old['STEPS']}
SRC = old['SRC']
SRC.update({
 "elements": {"n": "Elements of AI (en français)", "u": "https://www.elementsofai.fr/"},
 "cnil": {"n": "CNIL, intelligence artificielle", "u": "https://www.cnil.fr/fr/intelligence-artificielle"},
 "aiact": {"n": "AI Act, règlement (UE) 2024/1689, version consolidée du 27 juillet 2026 sur EUR-Lex", "u": "https://eur-lex.europa.eu/legal-content/FR/TXT/?uri=CELEX:02024R1689-20260727"},
 "promptdoc": {"n": "Anthropic, guide de rédaction des consignes", "u": "https://docs.claude.com/en/docs/build-with-claude/prompt-engineering/overview"},
 "oaiacad": {"n": "OpenAI Academy", "u": "https://academy.openai.com/"},
 "judilibre": {"n": "Judilibre, Cour de cassation", "u": "https://www.courdecassation.fr/acces-rapide-judilibre"},
 "omnibus": {"n": "Commission européenne, entrée en vigueur de l'omnibus IA", "u": "https://digital-strategy.ec.europa.eu/fr/news/ai-omnibus-enters-force"},
 "espacenet": {"n": "Espacenet, Office européen des brevets", "u": "https://worldwide.espacenet.com/"},
 "oeb": {"n": "Office européen des brevets (OEB)", "u": "https://www.epo.org/fr"},
 "inpi": {"n": "INPI", "u": "https://www.inpi.fr/"},
 "insee": {"n": "INSEE", "u": "https://www.insee.fr/"},
 "hal": {"n": "HAL, archive ouverte", "u": "https://hal.science/"},
 "opus55": {"n": "Anthropic, Prompting Claude Opus 5.5", "u": "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-5"},
 "privfb": {"n": "Anthropic, Is my data used for model training?", "u": "https://privacy.claude.com/en/articles/10023580-is-my-data-used-for-model-training"},
 "oaishare": {"n": "OpenAI, ChatGPT Shared Links FAQ", "u": "https://help.openai.com/en/articles/7925741-chatgpt-shared-links-faq"},
 "c101": {"n": "Claude 101, guides gratuits (auteur indépendant)", "u": "https://claude101.com/"},
})
BLOC_S = {1: "Socle : prise en main", 5: "Socle : au quotidien", 9: "Socle : autonomie"}
steps = []
bloc = None
for i, s in enumerate(SOCLE + SOCLE_PLUS, 1):
  bloc = BLOC_S.get(i, bloc)
  steps.append({**s, "bloc": bloc, "voie": "socle"})
# Voie Métier : une série de cinq étapes par profil. Le juriste garde me1 à me5 (progressions conservées).
PBLOC = {p["id"]: p["bloc"] for p in PROFILS}
for s in METIER:
  steps.append({**s, "bloc": PBLOC["juriste"], "voie": "metier", "profil": "juriste"})
for pid, lst in METIER_PROFILS.items():
  for s in lst:
    steps.append({**s, "bloc": PBLOC[pid], "voie": "metier", "profil": pid})
for sid, cote, bl, cadre, comp in EXPERT_MAP:
  s = dict(XC) if sid == "xc" else dict(B[sid])
  s.update(cote=cote, bloc=bl, cadre=cadre, comp=comp, voie="bonus" if sid == "bonus" else "expert")
  steps.append(s)
# Notion de compte personnel reprise de l'ancienne étape 00.
e2 = next(s for s in steps if s['id'] == 's7')
if not any(n[0] == 'Compte personnel' for n in e2['notions']):
  e2['notions'].insert(0, ["Compte personnel", "Les étapes en cadre API se font avec un compte personnel (console du fournisseur, notebook Colab, GitHub), jamais avec un compte ou des données de l'entreprise."])
from fixes import FIX
for s in steps:
  for qi,q in enumerate(s['quiz']):
    if (s['id'],qi) in FIX:
      j,t=FIX[(s['id'],qi)]; assert j!=q['a']; q['o'][j]=t
# Neutralisation et variantes par profil (après FIX : les leurres corrigés font partie du texte d'origine).
PIDS = [p["id"] for p in PROFILS]
def getp(o, path):
  for k in path.split('.'): o = o[int(k)] if isinstance(o, list) else o[k]
  return o
def setp(o, path, v):
  ks = path.split('.')
  for k in ks[:-1]: o = o[int(k)] if isinstance(o, list) else o[k]
  last = ks[-1]
  if isinstance(o, list): o[int(last)] = v
  else: o[last] = v
BYID_ = {s['id']: s for s in steps}
for sid, paths in OV.items():
  s = BYID_[sid]
  pv = {}
  for path, var in paths.items():
    orig = json.loads(json.dumps(getp(s, path)))
    base = var["base"]
    if isinstance(base, dict) and isinstance(orig, dict) and path.startswith("ex."): base = {**orig, **base}
    setp(s, path, base)
    for p in PIDS:
      v = var.get(p, base) if (p != "juriste" or "juriste" in var) else orig
      if v is None: v = orig
      if isinstance(v, dict) and isinstance(orig, dict) and path.startswith("ex."): v = {**orig, **v}
      if v != base: pv.setdefault(p, {})[path] = v
  if pv: s["pv"] = pv
DBY = {d['id']: d for d in DEFIS}
for did, var in DEFI_OV.items():
  d = DBY[did]
  orig = {k: d[k] for k in d}
  base = {**orig, **var["base"]}
  d.update(base)
  pv = {}
  for p in PIDS:
    v = var.get(p, var["base"]) if (p != "juriste" or "juriste" in var) else orig
    if v is None: v = orig
    full = {**orig, **v}
    diff = {k: full[k] for k in full if full[k] != base.get(k)}
    if diff: pv[p] = diff
  if pv: d["pv"] = pv
# Révisions du 27/11/2026 : skills, étiquettes retirées, défis et exercices facultatifs.
revisions.apply(steps, DEFIS, NEWS, SRC, PIDS)
# Repérer les fonctions qui agissent (07/12/2026) : S2, S9, S13, cadres, glossaire, défi d37, fiche du profil.
reperes.apply(steps, DEFIS, GLOSS, SRC, CADRES)
CADRE_NOTE = reperes.CADRE_NOTE
# Version grand public (09/12/2026) : sources rééquilibrées, étape PI du pack, familles de profils.
pack.apply(steps, SRC, PROFILS)
# Tous les métiers (23/12/2026) : 22 métiers ajoutés, mises en situation, consignes prêtes à l'emploi, exercices « repérer ».
ATELIER, SCENARIO_SOCLE = metiers.apply(steps, SRC, PROFILS, MCOMP)
# Échelle du cadre professionnel en six crans (07/12/2026), en dernier.
echelle.apply(steps, DEFIS, GLOSS, NEWS, CADRES, reperes.REPERE, VOIES)
CADRE_NOTE = echelle.CADRE_NOTE
assert {x['step'] for x in GLOSS if x['step']} <= {s['id'] for s in steps}
used = {k for s in steps for k, _ in s['res']}
missing = used - SRC.keys()
assert not missing, missing
# Longueur des réponses : la bonne ne doit se deviner ni parce qu'elle est la plus longue, ni par son rang.
def quizzes(s):
  yield from s['quiz']
  for p, m in s.get('pv', {}).items():
    for path, v in m.items():
      if path.startswith('quiz.'): yield v
  for p, x in ATELIER.items():
    for path, v in x['socle'].get(s['id'], {}).items():
      if path.startswith('quiz.'): yield v
rangs = {}
for s in steps:
  lot = rangs.setdefault('métier' if s.get('profil') else 'tronc', [0] * 4)
  for q in quizzes(s): lot[sum(len(o) > len(q['o'][q['a']]) for o in q['o'])] += 1
# Espaces insécables devant ; : ! ? » et après «, sur les textes affichés seulement (ni clés, ni adresses).
import re
def insec(x):
  if isinstance(x, str): return x if x.startswith('http') else re.sub(r'« ', '«\u00a0', re.sub(r'(?<=\S) (?=[;:!?»](?:[\s.,)]|$))', '\u00a0', x))
  if isinstance(x, list): return [insec(v) for v in x]
  if isinstance(x, dict): return {k: insec(v) for k, v in x.items()}
  return x
# Découpage : le tronc commun dans content.json, un fichier par métier chargé à la demande (src/data/metiers/<id>.json).
import glob
for f in glob.glob('../../src/data/metiers/*.json'): os.remove(f)
os.makedirs('../../src/data/metiers', exist_ok=True)
tronc = [s for s in steps if not s.get('profil')]
index = {s['id']: {"p": s['profil'], "cote": s['cote'], "titre": s['titre']} for s in steps if s.get('profil')}
for p in PROFILS:
  json.dump(insec({"steps": [s for s in steps if s.get('profil') == p['id']], **ATELIER[p['id']]}),
            open(f"../../src/data/metiers/{p['id']}.json", 'w'), ensure_ascii=False, indent=1)
out = {"SRC": SRC, "STEPS": tronc, "INDEX": index, "GLOSS": GLOSS, "GLOSS_THEMES": THEMES, "COMPS": COMPS, "LEVELS": LEVELS, "VOIES": VOIES,
       "CADRES": CADRES, "CADRE_NOTE": CADRE_NOTE, "DEFIS": DEFIS, "NEWS": NEWS, "PROFILS": PROFILS, "FAMILLES": metiers.FAMILLES, "REPERE": reperes.REPERE,
       "SCENARIO": SCENARIO_SOCLE}
json.dump(insec(out), open(P, 'w'), ensure_ascii=False, indent=1)
print(len(steps), 'étapes')
for k, v in rangs.items():
  part = [round(100 * n / sum(v)) for n in v]
  print(f'longueur de la bonne réponse, {k} : la plus longue {part[0]} %, 2e {part[1]} %, 3e {part[2]} %, la plus courte {part[3]} %', '' if max(part) <= 35 else '(DÉSÉQUILIBRE)')
