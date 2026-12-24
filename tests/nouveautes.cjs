// Version tous métiers (23/12/2026) : chaque métier s'ouvre, positionnement, situations, atelier, consignes, recherche, attestation, réglages, série.
// Usage : npx vite preview, puis node tests/nouveautes.cjs <dossier> http://localhost:4173/ [light|dark] [largeur]
const { chromium } = require('playwright');
const C = require('./contenu.cjs');
const choisir = require('./metier.cjs');
const [out, url, scheme = 'light', W = '375'] = process.argv.slice(2);
const w = +W, KEY = 'parcours-ia-juriste-v2', fails = [], errs = [];
const ok = (c, m) => { if (!c) fails.push(m); };
const jour = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const etat = (s = {}) => ({ state: { xp: 0, steps: {}, srs: {}, defis: {}, ...s, settings: { sound: false, echelle: true, cadre: 2, outil: 'Claude', profil: 'sante', ...(s.settings || {}) } }, notes: {}, answers: {} });
(async () => {
  const b = await chromium.launch();
  const page = async (seed) => {
    const ctx = await b.newContext({ viewport: { width: w, height: w < 700 ? 812 : 900 }, colorScheme: scheme, acceptDownloads: true });
    await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
    if (seed) await ctx.addInitScript(([k, v]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, v); }, [KEY, JSON.stringify(seed)]);
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(url); await p.waitForTimeout(700);
    return p;
  };
  const snap = async (p, n) => {
    await p.waitForTimeout(450);
    const sw = await p.evaluate(() => Math.max(document.documentElement.scrollWidth, ...[...document.querySelectorAll('[role=dialog]')].map((d) => d.scrollWidth)));
    ok(sw <= w, `${n} : débordement (${sw})`);
    await p.screenshot({ path: `${out}/n_${scheme}_${w}_${n}.png` });
  };
  const nav = (p, t) => p.getByRole('navigation', { name: 'Navigation principale' }).getByRole('button', { name: t }).click();
  const lire = (p) => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);

  // 1. Ouverture : recherche du poste
  let p = await page();
  await snap(p, '01_ouverture');
  for (const [q, nom] of [['infirmière', 'Santé'], ['comptable', 'comptabilité'], ['chef de chantier', 'Bâtiment'], ['développeuse', 'Informatique'], ['serveuse', 'restauration'], ['aide-soignante', 'Santé'], ['caissière', 'Commerce'], ['cariste', 'logistique|Industrie|Production'], ['assistante maternelle', 'Santé'], ['agent immobilier', 'Commerce'], ['AESH', 'Enseignement'], ['professeure', 'Enseignement'], ['secrétaire de mairie', 'Services publics'], ['agent de sécurité', "n'est pas listé"], ['boulanger', 'Commerce|Bâtiment'], ['chauffeur', 'logistique|listé'], ['ostéopathe', 'Santé|listé']]) {
    await p.getByLabel('Votre poste').fill(q); await p.waitForTimeout(80);
    const l = await p.getByRole('radio').allInnerTexts();
    ok(l.length <= 6 && new RegExp(nom).test(l[0] || ''), `poste « ${q} » : ${l.length > 6 ? 'aucun résultat' : (l[0] || '').split('\n')[0]}`);
  }
  await p.getByLabel('Votre poste').fill('infirmière'); await snap(p, '02_poste');
  await p.getByRole('radio').first().click();
  await p.getByRole('button', { name: 'Continuer', exact: true }).click(); await p.waitForTimeout(350);
  await p.getByRole('radio', { name: 'Claude', exact: true }).click();
  await p.getByRole('button', { name: 'Continuer', exact: true }).click(); await p.waitForTimeout(350);
  await p.getByRole('radio', { name: /Mon employeur a des règles/ }).click(); await snap(p, '02b_cadre');
  await p.getByRole('button', { name: 'Commencer', exact: true }).click(); await p.waitForTimeout(700);
  ok(!(await p.getByLabel(/à revoir/).count()), 'des questions « à revoir » au premier jour');
  ok(/Santé/.test(await p.getByRole('heading', { name: /^Voie Métier/ }).innerText()), 'voie Métier santé absente');
  await p.evaluate(() => scrollTo(0, 0)); await snap(p, '03_parcours');

  // 2. Positionnement : tout juste
  await p.getByRole('button', { name: /Déjà à l'aise/ }).click(); await snap(p, '04_test_intro');
  await p.getByRole('button', { name: 'Commencer le test' }).click();
  const quiz = C.STEPS.flatMap((s) => [s.quiz, ...Object.values(s.pv || {}).map((m) => Object.entries(m).filter(([k]) => /^quiz\.\d+$/.test(k)).map(([, v]) => v))].flat());
  for (let i = 0; i < 24; i++) {
    await p.waitForTimeout(60);
    if (await p.getByRole('button', { name: 'Voir mon parcours' }).count()) break;
    const h = (await p.getByRole('dialog').locator('h2').first().innerText()).trim();
    const lib = await p.getByRole('group', { name: 'Choix' }).getByRole('button').allInnerTexts();
    const q = quiz.find((x) => x.q === h && lib.some((t) => t.includes(x.o[x.a])));
    if (!q) { fails.push('test : question inconnue ' + h); break; }
    if (i === 0) await snap(p, '05_test_question');
    await p.getByRole('group', { name: 'Choix' }).getByRole('button', { name: q.o[q.a] }).first().click();
    await p.getByRole('button', { name: 'Valider', exact: true }).click();
  }
  await snap(p, '06_test_fin');
  await p.getByRole('button', { name: 'Voir mon parcours' }).click(); await p.waitForTimeout(500);
  let s = (await lire(p)).state;
  ok(Object.values(s.steps).filter((x) => x.acquis).length === 12 && !s.steps.so2?.acquis, 'positionnement : 12 étapes acquises sans S2 attendues');
  ok(await p.getByRole('button', { name: /Notions, à faire maintenant/ }).count(), 'S2 devrait être l’étape courante');

  // 3. Situation, par S'exercer
  await nav(p, "S'exercer"); await snap(p, '07_exercer');
  await p.getByRole('button', { name: /votre métier/ }).first().click(); await snap(p, '08_situation');
  await p.getByRole('button', { name: 'Commencer', exact: true }).click(); await p.waitForTimeout(350);
  const sc = C.METIERS.sante.scenario;
  for (let i = 0; i < 5; i++) {
    await p.getByRole('button', { name: sc.scenes[i].c.find((c) => c.p === (i === 1 ? 0 : 2)).t, exact: true }).click();
    if (i < 2) await snap(p, `09_scene_${i}`);
    await p.getByRole('button', { name: i === 4 ? 'Voir le bilan' : 'Suite', exact: true }).click(); await p.waitForTimeout(350);
  }
  ok(await p.getByText('4 bonnes décisions sur 5').count(), 'situation : score'); await snap(p, '10_bilan');
  await p.getByRole('button', { name: 'Terminer' }).click(); await p.waitForTimeout(400);
  ok((await lire(p)).state.defis['sim:sante'], 'situation non enregistrée');

  // 4. Atelier
  await p.getByRole('button', { name: /Écrire une consigne et la faire/ }).click(); await p.waitForTimeout(300);
  await p.getByLabel('Votre consigne').fill('un courriel pour Mme Durand au 06 12 34 56 78');
  await p.getByRole('button', { name: 'Contrôler ma consigne' }).click(); await snap(p, '11_atelier_erreurs');
  ok(await p.getByText('2 données à retirer').count(), 'atelier : deux données attendues');
  await p.getByLabel('Votre consigne').fill("Rédige un courriel de rappel. Contexte : je suis secrétaire médicale, je m'adresse à des patients adultes. Voici les faits : la consultation est déplacée au mardi matin. Format : cent mots au plus, ton simple. N'invente rien et signale ce qui manque.");
  await p.getByRole('button', { name: 'Contrôler ma consigne' }).click();
  ok(await p.getByText('Les cinq éléments y sont').count(), 'atelier : 5 sur 5 attendu');
  ok(!(await lire(p)).state.defis['at:sante:0'], 'atelier : XP avant la comparaison');
  await p.getByRole('button', { name: /J'ai comparé/ }).click();
  ok((await lire(p)).state.defis['at:sante:0'], 'atelier : mission non enregistrée');
  await p.keyboard.press('Escape'); await p.waitForTimeout(500);
  await p.getByRole('button', { name: /Écrire une consigne et la faire/ }).click(); await p.waitForTimeout(300);
  await p.getByRole('button', { name: 'Mission précédente' }).click();
  ok((await p.getByLabel('Votre consigne').inputValue()).startsWith('Rédige un courriel de rappel'), 'atelier : brouillon perdu');
  await p.getByRole('button', { name: 'Contrôler ma consigne' }).click(); await snap(p, '12_atelier_ok');
  await p.getByRole('button', { name: 'Garder' }).click();
  await p.getByRole('button', { name: 'Vérifier un texte' }).click();
  await p.getByLabel('Texte à vérifier').fill('Monsieur Paul Martin, né le 12/03/1980, 12 rue des Lilas, paul.martin@exemple.fr, IBAN FR76 3000 6000 0112 3456 7890 189, carte 4539 1488 0343 6467. Réunion le 14 mars 2027 à 14 h, budget 12 500 euros.');
  ok(await p.getByText('6 données à retirer').count(), 'détecteur : 6 attendues, ' + (await p.getByRole('alert').first().innerText()).replace(/\n/g, ' | ')); await snap(p, '13_masquer');
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);

  // 5. Ressources
  await nav(p, 'Ressources'); await p.waitForTimeout(300);
  const c0 = C.METIERS.sante.consignes[0];
  await p.getByRole('button', { name: new RegExp('^' + c0.t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) }).click(); await p.waitForTimeout(200);
  const v0 = /\{([^}]+)\}/.exec(c0.p)[1];
  await p.locator('label', { hasText: v0 }).locator('textarea').first().fill('TEST'); await snap(p, '14_consigne');
  await p.locator('li').filter({ hasText: c0.t }).getByRole('button', { name: 'Copier' }).click(); await p.waitForTimeout(200);
  ok((await p.evaluate(() => navigator.clipboard.readText())).includes('TEST'), 'consigne : variable non remplie');
  await p.getByRole('button', { name: 'Ajouter aux favoris' }).first().click();
  await p.getByRole('button', { name: /^Favoris/ }).click(); ok(await p.getByRole('button', { name: 'Retirer des favoris' }).count() === 1, 'favori absent');
  await p.getByRole('button', { name: /^Les miennes/ }).click(); ok(await p.getByRole('button', { name: /^Supprimer/ }).count() === 1, 'consigne personnelle absente'); await snap(p, '15_miennes');

  // 6. Recherche
  await p.keyboard.press('Control+k'); await p.waitForTimeout(300);
  await p.getByRole('searchbox').last().fill('hallucination'); await snap(p, '16_recherche');
  ok(await p.getByRole('dialog').getByRole('listitem').count() > 1, 'recherche sans résultat');
  await p.getByRole('dialog').getByRole('button', { name: /Étape|Notion/ }).first().click(); await p.waitForTimeout(400);
  ok(await p.getByRole('dialog', { name: /Guide/ }).count(), 'recherche : guide non ouvert');
  await p.getByRole('button', { name: 'Revenir au parcours' }).click(); await p.waitForTimeout(400);
  ok(!(await p.getByRole('dialog').count()), 'guide resté ouvert');

  // 7. Profil : badges, attestation, réglages, rappel
  await nav(p, 'Profil'); await p.waitForTimeout(400);
  ok(await p.getByText(/^\d+ sur 12$/).count(), 'badges absents');
  ok(await p.getByRole('button', { name: /Changer/ }).count(), 'métier non replié');
  await p.getByRole('button', { name: 'Mon attestation' }).click(); await p.getByLabel('Nom à faire figurer').fill('Camille Exemple'); await snap(p, '17_attestation');
  if (w < 700 && scheme === 'light') await p.pdf({ path: `${out}/attestation.pdf`, preferCSSPageSize: true }).catch(() => {});
  ok(!JSON.stringify(await lire(p)).includes('Camille'), 'nom enregistré');
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  await p.getByRole('radio', { name: 'Sombre' }).click(); ok(await p.evaluate(() => document.documentElement.classList.contains('dark')), 'thème sombre');
  await p.getByRole('radio', { name: 'Très grande' }).click(); await snap(p, '18_profil_grand');
  await nav(p, 'Parcours'); await snap(p, '19_parcours_grand');
  await nav(p, 'Profil'); await p.waitForTimeout(300);
  const [dl] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Créer le rappel' }).click()]);
  const ics = require('fs').readFileSync(await dl.path(), 'utf8');
  ok(/BEGIN:VEVENT\r\n/.test(ics) && /RRULE:FREQ=DAILY;COUNT=90\r\n/.test(ics) && /DTSTAMP:\d{8}T\d{6}Z\r\n/.test(ics) && /DURATION:PT10M\r\n/.test(ics) && /SUMMARY:RULIA\\, dix/.test(ics), 'rappel ics : ' + ics);
  await p.context().close();

  // 8. Tous les métiers : chargement et leçon M1
  for (const m of C.PROFILS) {
    p = await page(etat({ settings: { profil: m.id }, free: true }));
    const h = await p.getByRole('heading', { name: /^Voie Métier/ }).innerText();
    ok(h.includes(m.court), `${m.id} : ${h}`);
    ok(await p.getByRole('button', { name: /^Étape M1/ }).count() === 1 && await p.getByRole('button', { name: /^Étape M5/ }).count() === 1, `${m.id} : étapes M1 et M5`);
    ok(await p.getByRole('button', { name: /^Étape M6/ }).count() === (m.famille === 'valo' ? 1 : 0), `${m.id} : M6`);
    ok(await p.getByRole('button', { name: /Mise en situation/ }).count() === 2, `${m.id} : deux situations`);
    ok(!(await p.evaluate((w) => document.documentElement.scrollWidth > w, w)), `${m.id} : débordement`);
    await p.context().close();
  }

  // 8 bis. Double appui sur « Revenir », examen qui ouvre l'étape suivante, 320 px en très grands caractères
  p = await page(etat({ steps: { so1: { ex: [], best: 1, passed: true, date: jour(-1), lessons: 1, xpEx: {}, perfect: true, val: true, notions: true } } }));
  ok(await p.getByRole('button', { name: /Notions, à faire maintenant/ }).count() === 1, 'S2 non ouverte après l’examen de S1');
  await nav(p, "S'exercer"); await p.waitForTimeout(300);
  await p.getByRole('button', { name: /Écrire une consigne et la faire/ }).click(); await p.waitForTimeout(300);
  await p.getByRole('button', { name: 'Revenir' }).dblclick(); await p.waitForTimeout(500);
  ok(p.url().startsWith(url), 'double appui : application quittée');
  await p.context().close();
  p = await page(etat({ settings: { texte: 2 } })); await p.setViewportSize({ width: 320, height: 640 });
  for (const t of ['Parcours', "S'exercer", 'Ressources', 'Profil']) { await nav(p, t); await p.waitForTimeout(350); const d = await p.evaluate(() => document.documentElement.scrollWidth); ok(d <= 320, `320 px, très grands caractères, ${t} : ${d}`); await p.screenshot({ path: `${out}/n_320_${t.replace(/\W/g, '')}.png` }); }
  await p.context().close();

  // 9. Série : protection consommée, week-end, série perdue ; question d'un autre métier en révision
  p = await page(etat({ streak: { count: 5, lastDay: jour(-2), gels: 1 }, srs: { 'q:btp1:0': { box: 1, due: jour(-1), seen: 1, ok: 0, ko: 1 } } }));
  await nav(p, "S'exercer"); await p.waitForTimeout(300);
  ok(await p.getByText('1 question à revoir').count(), 'question d’un autre métier non chargée');
  await p.getByRole('button', { name: /Reprendre mes erreurs/ }).click(); await p.waitForTimeout(400);
  const q0 = C.STEPS.find((x) => x.id === 'btp1').quiz[0];
  await p.getByRole('group', { name: 'Choix' }).getByRole('button', { name: q0.o[q0.a] }).click();
  await p.getByRole('button', { name: 'Vérifier', exact: true }).click(); await p.waitForTimeout(300);
  s = (await lire(p)).state; ok(s.streak.count === 6 && s.streak.gels === 0, 'série protégée : ' + JSON.stringify(s.streak));
  await p.context().close();
  p = await page(etat({ streak: { count: 5, lastDay: jour(-6), gels: 2 } }));
  ok(await p.getByRole('button', { name: /^Série : 0 jour/ }).count() || w >= 1280, 'série de 6 jours manqués encore affichée');
  await p.context().close();
  console.log(JSON.stringify({ scheme, w, fails, errs }, null, 1));
  await b.close(); process.exit(fails.length + errs.length ? 1 : 0);
})().catch((e) => { console.log(JSON.stringify({ fails, errs }), e); process.exit(1); });
