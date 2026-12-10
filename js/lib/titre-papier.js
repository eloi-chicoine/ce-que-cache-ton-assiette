// Titres en lettres-papiers (cahier §3) : une capitale blanche en Fraunces Black par tuile de papier
// déchiré, couleur de la section, encre pour la ponctuation. Le vrai titre reste lisible
// par les lecteurs d'écran ; les tuiles sont décoratives (aria-hidden).

import { aleatoire } from './paper.js';
import { stopEase } from './motion.js';

const TUILES = ['accent', 'climat', 'eau', 'sante', 'neutre', 'encre'];
const ORIENTATIONS = [0, 90, 180, 270];

/**
 * Transforme un <h2> en titre de tuiles.
 * @param {HTMLElement} h2
 * @param {{ couleur?: string, graine?: number }} options  couleur = une des TUILES
 */
export function titrePapier(h2, { couleur = 'accent', graine = 1 } = {}) {
  if (!TUILES.includes(couleur)) throw new Error(`Couleur de tuile inconnue : ${couleur}`);
  const texte = h2.textContent.trim();
  const rnd = aleatoire(graine);
  const tuiles = document.createElement('span');
  tuiles.className = 'titre-papier';
  tuiles.setAttribute('aria-hidden', 'true');

  // Les tuiles d'un même mot restent groupées : le titre ne se coupe qu'entre les mots.
  let mot = null;
  for (const car of texte.toLocaleUpperCase('fr-FR')) {
    if (car === ' ') {
      tuiles.append(Object.assign(document.createElement('span'), { className: 'titre-papier__espace' }));
      mot = null;
      continue;
    }
    if (!mot) {
      mot = Object.assign(document.createElement('span'), { className: 'titre-papier__mot' });
      tuiles.append(mot);
    }
    const ponctuation = !/\p{L}|\p{N}/u.test(car);
    const tuile = document.createElement('span');
    tuile.className = `titre-papier__tuile titre-papier__tuile--${ponctuation ? 'encre' : couleur}`;
    tuile.style.setProperty('--fond-rot', `${ORIENTATIONS[Math.floor(rnd() * 4)]}deg`);
    tuile.style.setProperty('--repos', `${(rnd() * 4 - 2).toFixed(1)}deg`);
    tuile.innerHTML = `<span class="titre-papier__fond"></span><span class="titre-papier__lettre">${car}</span>`;
    mot.append(tuile);
  }

  const lu = Object.assign(document.createElement('span'), { className: 'sr-only', textContent: texte });
  h2.replaceChildren(lu, tuiles);
  h2.classList.add('titre-papier-h');
  return h2;
}

/**
 * Les tuiles arrivent dispersées depuis l'extérieur et se rassemblent en stop-motion :
 * 0,7 s par tuile, 0,04 s de décalage, 1,2 s au total au maximum (tokens §5).
 */
export function assembler(gsap, h2, { reduced = false } = {}) {
  const tuiles = [...h2.querySelectorAll('.titre-papier__tuile')];
  const tl = gsap.timeline({ paused: true });
  if (reduced) return tl;
  const decalage = Math.min(0.04, 0.5 / Math.max(1, tuiles.length - 1));
  const r = gsap.utils.random;
  tl.from(tuiles, {
    x: () => r(-1, 1) * r(250, 600),
    y: () => r(-1, 1) * r(200, 450),
    rotation: () => r(-70, 70),
    duration: 0.7,
    ease: stopEase(0.7),
    stagger: decalage,
  });
  return tl;
}
