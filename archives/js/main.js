// Point d'entrée du site : scroll fluide (Lenis) synchronisé avec GSAP ScrollTrigger,
// puis initialisation de chaque scène. gsap, ScrollTrigger, Lenis et lottie sont chargés
// en <script defer> depuis /vendor (variables globales).

import { chargerDonnees } from './lib/data.js';
import { reducedMotion } from './lib/motion.js';

// Les scènes s'ajoutent ici au fil d'E5 ; chacune exporte init({ gsap, ScrollTrigger, data, reduced }).
const SCENES = [
  // () => import('./scenes/constat.js'),
  // () => import('./scenes/climat.js'),
];

async function demarrer() {
  const { gsap, ScrollTrigger, Lenis } = window;
  gsap.registerPlugin(ScrollTrigger);
  const reduced = reducedMotion();

  if (!reduced) {
    const lenis = new Lenis({ lerp: 0.1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  const data = await chargerDonnees();
  for (const charger of SCENES) {
    const scene = await charger();
    scene.init({ gsap, ScrollTrigger, data, reduced });
  }
  ScrollTrigger.refresh();
}

demarrer().catch((err) => console.error('[site]', err));
