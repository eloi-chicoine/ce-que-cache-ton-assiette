// Formatage des nombres et des notes de source (règle : une note de périmètre par chiffre).

const formats = new Map();

/** 66.6 → « 66,6 » ; 2.02 → « 2,02 ». */
export function nombre(valeur, decimales = 0) {
  if (!formats.has(decimales)) {
    formats.set(decimales, new Intl.NumberFormat('fr-FR', { minimumFractionDigits: decimales, maximumFractionDigits: decimales }));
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
];

export function organisme(url) {
  const hote = new URL(url).hostname;
  return ORGANISMES.find(([domaine]) => hote.endsWith(domaine))?.[1] ?? hote.replace(/^www\./, '');
}

/**
 * Remplit un <figcaption> avec la ou les sources, l'année et le périmètre de chaque donnée.
 * @param {HTMLElement} el
 * @param {object[]} donnees  entrées de data.json
 */
export function noteSource(el, donnees) {
  el.replaceChildren();
  donnees.forEach((d, i) => {
    if (i) el.append(' · ');
    const lien = document.createElement('a');
    lien.href = d.sources[0];
    lien.textContent = organisme(d.sources[0]);
    lien.rel = 'noopener';
    el.append('Source : ', lien, `, ${d.annee} · ${d.perimetre}`);
  });
}
