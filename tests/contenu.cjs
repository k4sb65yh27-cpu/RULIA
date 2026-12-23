// Contenu complet pour les contrôles : tronc commun et un fichier par métier.
const fs = require('fs'), path = require('path');
const D = path.join(__dirname, '../src/data');
const c = JSON.parse(fs.readFileSync(path.join(D, 'content.json'), 'utf8'));
c.METIERS = {};
for (const f of fs.readdirSync(path.join(D, 'metiers'))) {
  const m = JSON.parse(fs.readFileSync(path.join(D, 'metiers', f), 'utf8'));
  c.METIERS[f.replace('.json', '')] = m;
  c.STEPS.push(...m.steps);
  const id = f.replace('.json', '');
  for (const [sid, v] of Object.entries(m.socle || {})) { const e = c.STEPS.find((x) => x.id === sid); e.pv = { ...e.pv, [id]: { ...(e.pv || {})[id], ...v } }; }
}
module.exports = c;
