// Petit utilitaire pour créer du SVG sans bibliothèque.

const NS = 'http://www.w3.org/2000/svg';

/**
 * el('rect', { x: 0, width: 120, class: 'bande' }, parent)
 * Crée l'élément, applique les attributs et l'ajoute au parent s'il est fourni.
 */
export function el(nom, attributs = {}, parent) {
  const noeud = document.createElementNS(NS, nom);
  for (const [cle, valeur] of Object.entries(attributs)) {
    if (cle === 'text') noeud.textContent = valeur;
    else noeud.setAttribute(cle, valeur);
  }
  parent?.append(noeud);
  return noeud;
}

/** SVG accessible : role="img" + titre et description reliés. */
export function svgAccessible({ largeur, hauteur, titre, description, id }) {
  const svg = el('svg', { viewBox: `0 0 ${largeur} ${hauteur}`, role: 'img', 'aria-labelledby': `${id}-t ${id}-d` });
  el('title', { id: `${id}-t`, text: titre }, svg);
  el('desc', { id: `${id}-d`, text: description }, svg);
  return svg;
}
