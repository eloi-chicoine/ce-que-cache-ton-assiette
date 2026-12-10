// Formatage des nombres et des notes de source (règle : une note de périmètre par chiffre).

const formats = new Map();

/** 66.6 → « 66,6 » ; 2.02 → « 2,02 ». */
export function nombre(valeur, decimales = 0) {
  if (!formats.has(decimales)) {
    formats.set(
      decimales,
      new Intl.NumberFormat('fr-FR', { minimumFractionDigits: decimales, maximumFractionDigits: decimales }),
    );
  }
  return formats.get(decimales).format(valeur);
}

/** Nom lisible d'une source à partir de son URL (affiché sous la dataviz). */
const ORGANISMES = [
  ['insee.fr', 'Insee'],
  ['iddri.org', 'IDDRI / ADEME'],
  ['impactco2.fr', 'ADEME, Impact CO2 (Agribalyse 3.2)'],
  ['franceagrimer.fr', 'FranceAgriMer'],
  ['fao.org', 'FAO'],
  ['statistiques.developpement-durable.gouv.fr', 'SDES'],
  ['wwf.fr', 'WWF'],
  ['santepubliquefrance.fr', 'Santé publique France'],
  ['sante.fr', 'Santé publique France (PNNS)'],
  ['banquedesterritoires.fr', 'Banque des Territoires'],
  ['hautconseilclimat.fr', 'Haut Conseil pour le climat'],
  ['notre-environnement.gouv.fr', 'ADEME / SDES, notre-environnement'],
];

export function organisme(url) {
  const hote = new URL(url).hostname;
  return ORGANISMES.find(([domaine]) => hote.endsWith(domaine))?.[1] ?? hote.replace(/^www\./, '');
}

/**
 * Remplit un <figcaption> : « Source : Organisme, année, périmètre · Sujet : Organisme, … ».
 * @param {HTMLElement} el
 * @param {Array<object|{donnee: object, sujet: string}>} entrees  entrées de data.json,
 *        éventuellement avec un sujet (« Méthane ») quand plusieurs données sont citées
 * @param {string} [intro]  phrase de périmètre placée avant les sources
 */
export function noteSource(el, entrees, intro = '') {
  el.replaceChildren();
  if (intro) el.append(intro + ' ');
  entrees.forEach((entree, i) => {
    const d = entree.donnee ?? entree;
    const lien = document.createElement('a');
    lien.href = d.sources[0];
    lien.textContent = organisme(d.sources[0]);
    lien.rel = 'noopener';
    if (i) el.append(' · ');
    el.append(`${entree.sujet ?? 'Source'}\u00a0: `, lien, `, ${d.annee}, ${d.perimetre}`);
  });
  el.append('.');
}
