// Papier déchiré en SVG : bandes de données et frise.
// Règle d'honnêteté : sur une bande de donnée, seuls les bords longs sont déchirés ;
// les extrémités sont coupées net, pour que la longueur affichée soit exactement la valeur.

import { el } from './svg.js';

/** Générateur pseudo-aléatoire déterministe : le même dessin à chaque chargement. */
export function aleatoire(graine) {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Points d'un bord déchiré horizontal, de x0 à x1, autour de y (±amplitude). */
function bord(x0, x1, y, amplitude, pas, rnd) {
  const points = [];
  for (let x = x0; x < x1; x += pas * (0.6 + rnd() * 0.8)) points.push([x, y + (rnd() * 2 - 1) * amplitude]);
  points.push([x1, y + (rnd() * 2 - 1) * amplitude]);
  return points;
}

/** Points d'un bord déchiré vertical (extrémité de frise), de y0 à y1, autour de x. */
function bordVertical(y0, y1, x, amplitude, pas, rnd) {
  const points = [];
  for (let y = y0; y < y1; y += pas * (0.6 + rnd() * 0.8)) points.push([x + (rnd() * 2 - 1) * amplitude, y]);
  points.push([x + (rnd() * 2 - 1) * amplitude, y1]);
  return points;
}

const versChemin = (points) => 'M' + points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L') + 'Z';

/**
 * Contour d'une bande de papier.
 * @param {object} o
 * @param {number} o.x, o.y, o.largeur, o.hauteur  rectangle de référence
 * @param {number} o.graine        dessin reproductible
 * @param {number} [o.amplitude]   profondeur de la déchirure des bords longs (px)
 * @param {boolean} [o.boutsDechires]  false pour une donnée : extrémités nettes
 */
export function cheminBande({ x, y, largeur, hauteur, graine, amplitude = 1.6, pas = 7, boutsDechires = false }) {
  const rnd = aleatoire(graine);
  const haut = bord(x, x + largeur, y, amplitude, pas, rnd);
  const droite = boutsDechires ? bordVertical(y, y + hauteur, x + largeur, amplitude * 2, pas, rnd) : [];
  const bas = bord(x, x + largeur, y + hauteur, amplitude, pas, rnd).reverse();
  const gauche = boutsDechires ? bordVertical(y, y + hauteur, x, amplitude * 2, pas, rnd).reverse() : [];
  return versChemin([...haut, ...droite, ...bas, ...gauche]);
}

/**
 * Bande de papier complète : ombre (forme décalée, sans flou), frange fibreuse claire, papier coloré.
 * Renvoie un <g> contenant `variantes` dessins légèrement différents, superposés :
 * un seul est visible à la fois ; les alterner donne le « frémissement » du stop-motion
 * sans jamais changer la longueur.
 */
export function bandePapier(
  parent,
  { x, y, largeur, hauteur, couleur, graine, variantes = 3, boutsDechires = false, classe = '' },
) {
  const groupe = el('g', { class: `papier ${classe}`.trim() }, parent);
  const frange = 2.5;
  for (let v = 0; v < variantes; v++) {
    const g = el('g', { class: 'papier__variante', opacity: v === 0 ? 1 : 0 }, groupe);
    const contourFrange = cheminBande({
      x,
      y: y - frange,
      largeur,
      hauteur: hauteur + frange * 2,
      graine: graine * 7 + v * 13 + 1,
      amplitude: 2.2,
      boutsDechires,
    });
    el('path', { d: contourFrange, fill: 'var(--shadow)', transform: 'translate(3 3)' }, g);
    el('path', { d: contourFrange, fill: 'var(--fringe)' }, g);
    el(
      'path',
      { d: cheminBande({ x, y, largeur, hauteur, graine: graine * 7 + v * 13 + 2, boutsDechires }), fill: couleur },
      g,
    );
  }
  return groupe;
}

/** Fait alterner les variantes d'une bande (frémissement). Opacité seulement. */
export function fremissement(gsap, groupes, { cadence = 4 } = {}) {
  const tl = gsap.timeline({ repeat: -1, paused: true });
  groupes.forEach((groupe) => {
    const variantes = [...groupe.querySelectorAll('.papier__variante')];
    variantes.forEach((v, i) => {
      tl.set(variantes, { opacity: 0 }, i / cadence).set(v, { opacity: 1 }, i / cadence);
    });
  });
  tl.set({}, {}, groupes.length ? groupes[0].querySelectorAll('.papier__variante').length / cadence : 1);
  return tl;
}
