// Point d'entrée du site : scroll fluide (Lenis) synchronisé avec GSAP ScrollTrigger,
// puis initialisation des scènes dans l'ordre de la page (les épinglages doivent être créés
// de haut en bas pour que ScrollTrigger calcule bien les espacements).

import { chargerDonnees } from './lib/data.js';
import { reducedMotion } from './lib/motion.js';
import * as accroche from './scenes/accroche.js';
import * as constat from './scenes/constat.js';
import * as question from './scenes/question.js';
import * as climat from './scenes/climat.js';
import * as transition from './scenes/transition.js';
import * as eau from './scenes/eau.js';
import * as sante from './scenes/sante.js';
import * as gaspillage from './scenes/gaspillage.js';
import * as bilan from './scenes/bilan.js';
import * as leviers from './scenes/leviers.js';
import * as appel from './scenes/appel.js';

const SCENES = [accroche, constat, question, climat, transition, eau, sante, gaspillage, bilan, leviers, appel];

async function demarrer() {
  const { gsap, ScrollTrigger, Lenis } = window;
  gsap.registerPlugin(ScrollTrigger);
  const reduced = reducedMotion();
  document.documentElement.classList.toggle('mouvement-reduit', reduced);

  if (!reduced && Lenis) {
    const lenis = new Lenis({ lerp: 0.1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    window.__lenis = lenis;
  }

  const data = await chargerDonnees();
  const ctx = { gsap, ScrollTrigger, data, reduced };
  for (const scene of SCENES) {
    try {
      scene.init(ctx);
    } catch (err) {
      console.error('[scène]', err); // une scène en erreur ne bloque pas les suivantes
    }
  }
  // Les images changent la hauteur des sections : on recalcule les déclencheurs une fois chargées
  window.addEventListener('load', () => ScrollTrigger.refresh());
  ScrollTrigger.refresh();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer);
else demarrer();
