# Métiers ajoutés le 23/12/2026 : un fichier JSON par métier dans metiers/ (format : docs/evolution/SPEC_CONTENU_METIER.md),
# compléments des quatre métiers d'origine et du Socle dans metiers_plus.json. Appliqué par build.py avant l'échelle du cadre.
import glob, json, os
from metier_profils import assistant_de_poste

ICI = os.path.dirname(os.path.abspath(__file__))
def lire(nom):
  return json.load(open(os.path.join(ICI, nom), encoding="utf-8"))

FAMILLES = [
 {"id": "entreprise", "nom": "Fonctions de l'entreprise", "desc": "Direction, ressources humaines, finance, achats, droit, communication, vente, assistanat."},
 {"id": "terrain", "nom": "Production, chantier et commerce", "desc": "Industrie, bâtiment, artisanat, agriculture, commerce, restauration, petites entreprises."},
 {"id": "public", "nom": "Santé, enseignement et services publics", "desc": "Soin, action sociale, écoles, formation, collectivités, administrations."},
 {"id": "creation", "nom": "Création, numérique et recherche", "desc": "Design, médias, traduction, informatique, données, recherche scientifique."},
 {"id": "valo", "nom": "Valorisation de la recherche", "desc": "Structures de transfert, offices de brevets, incubateurs, services de valorisation."},
 {"id": "autre", "nom": "Autre métier", "desc": "Un parcours utile à tous, quel que soit le poste."},
]
# Ordre d'affichage dans chaque famille.
ORDRE = ["direction", "rh", "finance", "achats", "juridique", "com", "vente", "support",
         "ingenierie", "btp", "agri", "commerce", "independant",
         "sante", "enseignement", "public",
         "creation", "info", "recherche",
         "juriste", "cdt", "brevet", "maturation", "incubation", "partenariats", "autre"]
# Métiers d'origine rattachés à une famille ; « support » garde son identifiant, donc les progressions.
RATTACHE = {
 "juriste": {"famille": "valo"}, "cdt": {"famille": "valo"}, "brevet": {"famille": "valo"},
 "support": {"famille": "entreprise", "nom": "Assistanat et fonctions support", "court": "Assistanat et support", "bloc": "Métier : assistanat et support",
             "desc": "L'IA pour les courriers, les tableaux, les procédures et les supports.",
             "voie": "Utiliser l'IA dans les tâches de l'assistanat et des fonctions support : courriers et comptes rendus, tableaux et chiffres, procédures, présentations, assistant de poste."},
}
PACK_PLUS = ["maturation", "incubation", "partenariats"]


def apply(steps, src, profils, comps):
  """Ajoute les métiers ; renvoie {id: {scenario, consignes}} pour tous les métiers, et le scénario du Socle."""
  for k, v in lire("metiers/_sources.json").items():
    assert k not in src, k
    src[k] = {"n": v["n"], "u": v["u"]}
  sources = lire("metiers/_sources.json")
  plus = lire("metiers_plus.json")
  extra = {}
  i = max(j for j, s in enumerate(steps) if s["voie"] == "metier" and s.get("profil")) + 1
  for f in sorted(glob.glob(os.path.join(ICI, "metiers", "[a-z]*.json"))):
    d = json.load(open(f, encoding="utf-8"))
    pid = d["id"]
    bloc = "Métier : " + d["court"][0].lower() + d["court"][1:] if not d["court"][:2].isupper() else "Métier : " + d["court"]
    profils.append({"id": pid, "nom": d["nom"], "court": d["court"], "desc": d["desc"], "bloc": bloc, "voie": d["voie"], "famille": d["famille"], "mots": d["mots"]})
    lot = []
    for n, e in enumerate(d["etapes"], 1):
      s = {"id": f"{pid}{n}", "cote": f"M{n}", **{k: e[k] for k in ("titre", "duree")}, "comp": comps[n - 1], "cran": e["cadre"],
           **{k: e[k] for k in ("obj", "notions", "res", "ex", "quiz", "drills")}}
      if n == 3: s["res"] = [[k, v["d"]] for k, v in sources.items() if pid in v["m"]] + s["res"]
      lot.append(s)
    m5 = assistant_de_poste(pid, d["m5"]["titre"], d["m5"]["taches"], d["m5"]["ex1"], d["m5"]["ex2"])
    m5["cran"] = 2
    lot.append(m5)
    for s in lot: s.update(bloc=bloc, voie="metier", profil=pid)
    steps[i:i] = lot
    i += len(lot)
    extra[pid] = {"scenario": d["scenario"], "consignes": d["consignes"], "socle": d.get("socle", {})}
  for pid, v in plus["metiers"].items():
    extra[pid] = {"scenario": v["scenario"], "consignes": v["consignes"], "socle": v.get("socle", {})}
    next(p for p in profils if p["id"] == pid)["mots"] = v["mots"]
  for p in profils:
    r = RATTACHE.get(p["id"])
    if not r: continue
    if "bloc" in r:
      for s in steps:
        if s.get("profil") == p["id"]: s["bloc"] = r["bloc"]
    p.update(r)
  by = {s["id"]: s for s in steps}
  # Exercice « repérer le passage à corriger », ajouté en fin de liste : aucun identifiant existant ne bouge.
  for sid, sp in plus["spots"].items(): by[sid]["drills"].append(sp)
  # Reprises ponctuelles du texte d'origine : {étape: {chemin: valeur}}, chemin pointé comme les variantes (pv.juriste.quiz.0 garde sa clé « quiz.0 »).
  for sid, lot in lire("reprises.json").items():
    for chemin, v in lot.items():
      o = by[sid]
      if chemin.startswith("pv."):
        _, p, cle = chemin.split(".", 2)
        assert cle in o["pv"][p], (sid, chemin)
        o["pv"][p][cle] = v
        continue
      ks = [int(k) if k.isdigit() else k for k in chemin.split(".")]
      for k in ks[:-1]: o = o[k]
      if isinstance(o, list) and ks[-1] == len(o): o.append(v)
      else: o[ks[-1]] = v
  by["mpi"]["profils"] = by["mpi"]["profils"] + PACK_PLUS
  assert {p["id"] for p in profils} == set(ORDRE), {p["id"] for p in profils} ^ set(ORDRE)
  profils.sort(key=lambda p: ORDRE.index(p["id"]))
  return extra, plus["scenario_socle"]
