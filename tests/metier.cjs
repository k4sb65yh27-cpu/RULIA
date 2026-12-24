// Choix d'un métier dans l'écran d'ouverture ou dans le profil : saisie du nom, puis tuile.
const { PROFILS } = require('./contenu.cjs');
module.exports = async (p, id) => {
  const nom = PROFILS.find((x) => x.id === id).nom;
  await p.getByLabel('Votre poste').fill(nom);
  await p.getByRole('radio', { name: nom }).first().click();
};
