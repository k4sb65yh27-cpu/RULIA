// Deux onglets ouverts, recherche tolérante et reprise du test de positionnement.
// Usage : node tests/onglets.cjs http://localhost:4173/ (liste « fails » vide attendue)
const { chromium } = require('playwright')
const KEY = 'parcours-ia-juriste-v2', url = process.argv[2] || 'http://localhost:4173/'
const fails = [], ok = (c, m) => c || fails.push(m)
;(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1280, height: 900 } })
  const etat = { state: { xp: 0, settings: { profil: 'finance', cadre: 2, echelle: true }, steps: {} }, notes: {}, answers: {} }
  const lire = (p) => p.evaluate((k) => JSON.parse(localStorage.getItem(k)).state, KEY)
  const a = await ctx.newPage()
  await a.goto(url); await a.evaluate(([k, e]) => localStorage.setItem(k, JSON.stringify(e)), [KEY, etat]); await a.reload(); await a.waitForTimeout(800)
  const c = await ctx.newPage(); c.on('pageerror', (e) => fails.push(String(e)))
  await c.goto(url); await c.waitForTimeout(800)
  /* Un onglet lit les notions, l'autre change un réglage : les XP restent. */
  await a.getByRole('button', { name: /^Notions/ }).first().click(); await a.getByRole('button', { name: 'Lire les notions' }).click()
  for (let i = 0; i < 9 && !(await a.getByRole('button', { name: "J'ai compris" }).count()); i++) { await a.getByRole('button', { name: 'Suivante' }).click(); await a.waitForTimeout(250) }
  await a.getByRole('button', { name: "J'ai compris" }).click(); await a.waitForTimeout(500)
  const xp = (await lire(a)).xp
  ok(xp > 0, 'notions sans XP')
  await c.getByRole('button', { name: /^Profil/ }).first().click(); await c.getByRole('radio', { name: 'Sombre' }).or(c.getByRole('button', { name: 'Sombre' })).first().click(); await c.waitForTimeout(400)
  const s = await lire(c)
  ok(s.settings.theme === 'sombre' && s.xp === xp && s.steps.so1?.notions, `progression écrasée par l'autre onglet : ${s.xp} XP au lieu de ${xp}`)
  await c.keyboard.press('Control+k'); await c.waitForTimeout(300)
  for (const q of ['RGPD', 'halucination', 'confidencialité', 'facebok', 'répondre à un client mécontent', 'mail']) {
    await c.getByRole('searchbox').fill(q); await c.waitForTimeout(250)
    const l = await c.getByRole('dialog', { name: 'Rechercher' }).locator('.tile').allInnerTexts(); console.log(q, '|', l.length, '|', l.slice(0, 3).map((x) => x.split('\n').slice(0, 2).join(' ')).join(' ; '))
    ok(l.length && l.length <= 40, 'recherche sans résultat : ' + q)
  }
  console.log(JSON.stringify({ fails })); await b.close(); process.exit(fails.length ? 1 : 0)
})()
