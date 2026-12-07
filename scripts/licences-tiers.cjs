// Génère public/LICENCES-TIERS.txt : notices des éléments tiers livrés avec l'application
// (dépendances d'exécution listées dans package-lock.json, hors outils de développement).
const fs = require('fs'), path = require('path')
const root = path.resolve(__dirname, '..')
const lock = JSON.parse(fs.readFileSync(path.join(root, 'package-lock.json'), 'utf8'))
const head = fs.readFileSync(path.join(__dirname, 'licences-entete.txt'), 'utf8').trimEnd()
const seen = new Map()
for (const [k, v] of Object.entries(lock.packages)) {
  if (!k || v.dev || v.optional && !fs.existsSync(path.join(root, k))) continue
  const name = k.slice(k.lastIndexOf('node_modules/') + 13)
  const id = `${name}@${v.version}`
  if (seen.has(id)) continue
  const dir = path.join(root, k)
  const f = fs.existsSync(dir) && fs.readdirSync(dir).find((x) => /^(licen[cs]e|copying|ofl)(\.|$)/i.test(x))
  seen.set(id, { name, version: v.version, license: v.license || 'voir le paquet', text: f ? fs.readFileSync(path.join(dir, f), 'utf8').trim() : '' })
}
const list = [...seen.values()].sort((a, b) => a.name.localeCompare(b.name))
let out = head + '\n\n\nBibliothèques et polices incluses dans l\'application (' + list.length + ')\n\n'
out += list.map((p) => `${p.name} ${p.version} : ${p.license}`).join('\n') + '\n'
for (const p of list) {
  out += `\n\n==== ${p.name} ${p.version} (${p.license}) ====\n\n`
  out += p.text || `Texte de licence absent du paquet. Licence déclarée : ${p.license}.`
  out += '\n'
}
fs.writeFileSync(path.join(root, 'public', 'LICENCES-TIERS.txt'), out)
console.log(`LICENCES-TIERS.txt : ${list.length} paquets`)
