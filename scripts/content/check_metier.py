# Contrôle d'un fichier métier (voir docs/evolution/SPEC_CONTENU_METIER.md). Usage : python3 check_metier.py <fichier.json> ...
import json, re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
BAN = re.compile(r"[—–]|\*\*|[\U0001F300-\U0001FAFF]|\b(crucial\w*|incontournable\w*|véritable\w*|leviers?|synergie\w*|holistique\w*|essentiel\w*|n'hésitez|plong(?:er|ez))\b", re.I)
SRCK = {"cnil", "cnilpme", "cnildeploy", "cnilaff", "cnilfiches", "anssi", "aiact", "legi", "insee", "hal", "inpi", "judilibre", "oaiprompt", "misprompt", "msprompt", "mslearn", "gemprompt", "gemsrc", "oaiproj", "gemgems", "msgenfr", "skfluency", "elements", "espacenet"}

def load_src():
  p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "metiers", "_sources.json")
  return SRCK | (set(json.load(open(p))) if os.path.exists(p) else set())

SOCLE = {"so1": ["quiz.2", "drills.5", "ex.0"], "so2": ["notions.0", "notions.3", "quiz.0", "quiz.3", "drills.2", "ex.1"], "so3": ["notions.2", "notions.3", "quiz.0", "drills.0", "drills.1"]}
def socle(v, w, ok):
  """Variantes des premières étapes du Socle pour un métier."""
  if not ok(isinstance(v, dict) and {k: sorted(x) for k, x in v.items()} == {k: sorted(x) for k, x in SOCLE.items()}, f"{w} socle : champs attendus {SOCLE}"): return
  for sid, x in v.items():
    for k, o in x.items():
      n = f"{w} socle {sid} {k}"
      if k.startswith("notions"): ok(isinstance(o, list) and len(o) == 2 and len(o[0]) <= 40 and 20 <= len(o[1].split()) <= 80, n)
      if k.startswith("ex"): ok(set(o) == {"t", "c"}, n)
      if k.startswith("quiz"): ok(set(o) == {"q", "o", "a", "e"} and len(set(o["o"])) == 4 and 0 <= o["a"] < 4, n)
  ok(v["so1"]["drills.5"]["type"] == "spot" and 4 <= len(v["so1"]["drills.5"]["seg"]) <= 5 and v["so1"]["drills.5"]["a"] < len(v["so1"]["drills.5"]["seg"]), f"{w} socle so1 drills.5")
  ok(v["so2"]["drills.2"]["type"] == "match" and len({p[1] for p in v["so2"]["drills.2"]["pairs"]}) == len(v["so2"]["drills.2"]["pairs"]) == 3, f"{w} socle so2 drills.2")
  ok(v["so3"]["drills.0"]["type"] == "match" and [p[0] for p in v["so3"]["drills.0"]["pairs"]] == ["Contexte", "Tâche", "Format", "Limite"], f"{w} socle so3 drills.0")
  ok(v["so3"]["drills.1"]["type"] == "tf", f"{w} socle so3 drills.1")

def check(path):
  E = []
  def ok(c, m):
    if not c: E.append(m)
    return c
  d = json.load(open(path))
  def walk(o, w):
    if isinstance(o, str):
      m = BAN.search(o)
      ok(not m, f"{w} : terme ou signe interdit « {m.group(0) if m else ''} »")
      ok(o.strip() == o and o, f"{w} : vide ou espaces en bord")
    elif isinstance(o, list): [walk(x, f"{w}.{i}") for i, x in enumerate(o)]
    elif isinstance(o, dict): [walk(x, f"{w}.{k}") for k, x in o.items()]
  walk(d, "")
  words = lambda t: len(t.split())
  ok(re.fullmatch("[a-z]+", d["id"]), "id")
  ok(len(d["court"]) <= 24, "court trop long"); ok(len(d["desc"]) <= 95, "desc trop longue")
  ok(18 <= len(d["mots"]) <= 40, f"mots : {len(d['mots'])}"); ok(all(m == m.lower() for m in d["mots"]), "mots en minuscules")
  ok(len(d["etapes"]) == 4, "4 étapes attendues")
  keys = load_src()
  rangs = []
  def mcq(q, w, n=4):
    ok(len(q["o"]) == n and len(set(q["o"])) == n, f"{w} : {n} propositions distinctes")
    ok(isinstance(q["a"], int) and 0 <= q["a"] < n, f"{w} : a")
    ok(q.get("e"), f"{w} : explication")
    if n == 4: rangs.append(sum(len(o) > len(q["o"][q["a"]]) for o in q["o"]))
  for n, s in enumerate(d["etapes"], 1):
    w = f"M{n}"
    ok(len(s["titre"]) <= 58 and ":" not in s["titre"], f"{w} titre"); ok(s["cadre"] in (1, 2), f"{w} cadre")
    ok(s["duree"] in ("40 min", "45 min", "50 min"), f"{w} durée")
    ok(len(s["obj"]) == 3, f"{w} obj"); ok(len(s["notions"]) == 5, f"{w} notions")
    for t, x in s["notions"]: ok(25 <= words(x) <= 90, f"{w} notion « {t} » : {words(x)} mots")
    ok(1 <= len(s["res"]) <= 3 and all(k in keys for k, _ in s["res"]), f"{w} res : clés {[k for k,_ in s['res'] if k not in keys]}")
    ok(len(s["ex"]) == 3 and sum(bool(e.get("opt")) for e in s["ex"]) == 1 and s["ex"][2].get("opt"), f"{w} ex")
    ok(len(s["quiz"]) == 5, f"{w} quiz")
    for i, q in enumerate(s["quiz"]): mcq(q, f"{w} quiz {i+1}")
    ok(len({q["a"] for q in s["quiz"]}) >= 3, f"{w} : positions des bonnes réponses trop régulières")
    D = s["drills"]
    ok([x["type"] for x in D] == ["tf", "cloze", "order", "match", "tf", "spot"], f"{w} drills : types {[x['type'] for x in D]}")
    if len(D) == 6:
      ok(D[0]["a"] != D[4]["a"], f"{w} : un vrai et un faux attendus")
      mcq(D[1], f"{w} cloze", 3); ok(D[1]["q"].count("___") == 1, f"{w} cloze : un seul ___")
      ok(len(D[2]["items"]) == 4 and len(set(D[2]["items"])) == 4, f"{w} order")
      P = D[3]["pairs"]; ok(len(P) in (3, 4) and len({p[1] for p in P}) == len(P) == len({p[0] for p in P}), f"{w} match")
      sp = D[5]; ok(4 <= len(sp["seg"]) <= 5 and 0 <= sp["a"] < len(sp["seg"]) and sp.get("ctx"), f"{w} spot")
      for x in D: ok(x.get("e"), f"{w} {x['type']} : explication")
  compte = [rangs.count(r) for r in range(4)]
  ok(all(3 <= c <= 7 for c in compte), f"longueur de la bonne réponse : rangs (1re, 2e, 3e, 4e plus longue) {compte}, 3 à 7 attendus pour chacun")
  ok(len({s["drills"][5]["a"] for s in d["etapes"]}) >= 3, "spot : au moins 3 positions différentes du passage fautif sur les 4 étapes")
  socle(d.get("socle"), d["id"], ok)
  ok(set(d["m5"]) == {"titre", "taches", "ex1", "ex2"}, "m5")
  sc = d["scenario"]; ok(len(sc["scenes"]) == 5, "scénario : 5 scènes")
  for i, s in enumerate(sc["scenes"], 1):
    pts = [c["p"] for c in s["c"]]
    ok(len(pts) == 3 and pts.count(2) == 1 and 0 in pts, f"scène {i} : points {pts}"); ok(all(c["r"] for c in s["c"]), f"scène {i} r")
  ok(len({[c["p"] for c in s["c"]].index(2) for s in sc["scenes"] if 2 in [c["p"] for c in s["c"]]}) >= 2, "scénario : bonne décision toujours à la même place")
  longest = sum(max(s["c"], key=lambda c: len(c["t"]))["p"] == 2 for s in sc["scenes"])
  ok(longest <= 3, f"scénario : la bonne décision est la plus longue dans {longest} scènes sur 5 (3 au plus)")
  ok(len(d["consignes"]) == 8, f"consignes : {len(d['consignes'])}")
  for c in d["consignes"]:
    vs = set(re.findall(r"\{([^{}]+)\}", c["p"]))
    ok(2 <= len(vs) <= 5, f"consigne « {c['t']} » : {len(vs)} variables"); ok(50 <= words(c["p"]) <= 190, f"consigne « {c['t']} » : {words(c['p'])} mots")
    ok(c["cadre"] in (1, 2) and c["u"] and c["v"], f"consigne « {c['t']} » : champs")
  return E

if __name__ == "__main__":
  bad = 0
  for p in sys.argv[1:]:
    try: e = check(p)
    except Exception as x: e = [f"{type(x).__name__} : {x}"]
    print(p, "OK" if not e else f"{len(e)} écart(s)"); [print("  -", x) for x in e]; bad += bool(e)
  sys.exit(bad > 0)
