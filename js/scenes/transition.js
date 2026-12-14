// Transition Climat → Eau : 6 couches de papier bleu entrent de gauche à droite en paliers et
// recouvrent la table ; la carpe koï (vue du dessus) nage devant. Section épinglée, pilotée par le scroll.
// (La version Lottie prévue au cahier remplacera ce décor SVG ; le comportement reste le même.)
// En prefers-reduced-motion : simple fondu vers la couleur de la scène Eau.

import { image } from './commun.js';
import { chargerLottie, allerA } from '../lib/lottie.js';
import { aleatoire } from '../lib/paper.js';
import { el as svgEl } from '../lib/svg.js';

const COUCHES = ['--eau-6', '--eau-5', '--eau-4', '--eau-3', '--eau-2', '--eau-1'];

/** Couche : rectangle dont le bord droit est une vague de papier déchiré (onde + grain). */
function couche(W, H, graine) {
  const r = aleatoire(graine);
  const amp = 40 + r() * 30;
  const periode = 260 + r() * 160;
  const phase = r() * Math.PI * 2;
  const pts = [];
  for (let y = 0; y <= H; y += 8)
    pts.push([W + amp * Math.sin(phase + (y / periode) * Math.PI * 2) + (r() * 2 - 1) * 2.5, y]);
  const chemin = (dx) => 'M0 0' + pts.map(([x, y]) => `L${(x + dx).toFixed(1)} ${y}`).join('') + `L0 ${H}Z`;
  return { papier: chemin(0), frange: chemin(7) };
}

export function init({ gsap, ScrollTrigger, reduced }) {
  const s = document.getElementById('transition');
  s.setAttribute('aria-hidden', 'true');
  const W = 1600;
  const H = 1000;
  const svg = svgEl('svg', {
    viewBox: `0 0 ${W + 120} ${H}`,
    preserveAspectRatio: 'none',
    class: 'transition__couches',
  });
  const groupes = COUCHES.map((c, i) => {
    const { papier, frange } = couche(W, H, 200 + i);
    const g = svgEl('g', { class: 'transition__couche' }, svg);
    svgEl('path', { d: frange, fill: 'var(--shadow)', transform: 'translate(4 0)' }, g);
    svgEl('path', { d: frange, fill: 'var(--fringe)' }, g);
    svgEl('path', { d: papier, fill: `var(${c})` }, g);
    return g;
  });
  s.append(svg);
  const koi = image('koi.webp', 'transition__koi');
  s.append(koi);

  // Goutte Lottie : la vapeur de la casserole (fin de la piste Climat) tombe et éclabousse l'eau
  const zoneGoutte = document.createElement('div');
  zoneGoutte.className = 'transition__goutte';
  s.append(zoneGoutte);
  const goutte = chargerLottie(zoneGoutte, 'goutte');

  if (reduced) {
    // Animations réduites : simple bandeau d'eau (pas d'écran vide), goutte à son dernier état
    s.classList.add('transition--reduite');
    gsap.set(groupes, { x: 0 });
    gsap.set(koi, { display: 'none' });
    goutte.then((a) => allerA(a, 1));
    return;
  }
  gsap.set(groupes, { x: -(W + 160) });
  // La goutte tombe pendant que la section arrive à l'écran, au rythme du défilement
  goutte.then((a) =>
    ScrollTrigger.create({
      trigger: s,
      start: 'top 85%',
      end: 'top top',
      scrub: true,
      onUpdate: (st) => allerA(a, st.progress),
    }),
  );
  // La première vague entre déjà par le bord gauche pendant que la section arrive (pas d'écran vide)
  const amorce = -(W + 160) * 0.55;
  gsap.fromTo(
    groupes[0],
    { x: -(W + 160) },
    {
      x: amorce,
      ease: 'steps(6)',
      immediateRender: false,
      scrollTrigger: { trigger: s, start: 'top bottom', end: 'top top', scrub: 0.4 },
    },
  );
  const tl = gsap.timeline({
    scrollTrigger: { trigger: s, start: 'top top', end: '+=160%', pin: true, scrub: 0.4 },
  });
  groupes.forEach((g, i) =>
    tl.fromTo(
      g,
      { x: i ? -(W + 160) : amorce },
      { x: 0, duration: 1, ease: 'steps(10)', immediateRender: false },
      i * 0.35,
    ),
  );
  // Le koï traverse en ondulant (paliers à 12 i/s)
  tl.fromTo(
    koi,
    { xPercent: -120, x: 0, y: 0, rotation: 6 },
    {
      keyframes: [
        { x: () => window.innerWidth * 0.35, y: -40, rotation: -4 },
        { x: () => window.innerWidth * 0.75, y: 30, rotation: 5 },
        { x: () => window.innerWidth * 1.15, y: -20, rotation: -3 },
      ],
      duration: 2.6,
      ease: 'steps(30)',
    },
    0.2,
  );
}
