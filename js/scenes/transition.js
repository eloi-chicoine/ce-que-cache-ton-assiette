// Transition Climat → Eau (maquette v2) : 6 couches de papier bleu entrent par le bord gauche en paliers
// et recouvrent la table ; un thon en pièces articulées (queue, corps, tête, nageoires) traverse
// l'écran de gauche à droite en ondulant. Section épinglée, pilotée par le scroll.
// (La version Lottie prévue au cahier remplacera ce décor SVG ; le comportement reste le même.)
// En prefers-reduced-motion : simple fondu vers la couleur de la scène Eau.

import { sprite, fondPapier, NBSP } from './commun.js';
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

export function init({ gsap, reduced }) {
  const s = document.getElementById('transition');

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
  // Thon : pièces placées comme dans la maquette (cadre 910 × 300), de l'arrière-plan au premier plan
  const PIECES = [
    ['thon-pelvienne-1', 470, 238, 80, 78],
    ['thon-pelvienne-2', 560, 238, 68, 78],
    ['thon-queue', 0, 76, 165, 216],
    ['thon-arriere', 130, 79, 280, 192],
    ['thon-milieu', 390, 13, 319, 257],
    ['thon-tete', 690, 81, 216, 189],
    ['thon-pectorale-1', 430, 178, 156, 70],
    ['thon-pectorale-2', 575, 192, 114, 66],
  ];
  const koi = document.createElement('div');
  koi.className = 'transition__thon';
  const pieces = Object.fromEntries(
    PIECES.map(([nom, x, y, w, h]) => {
      const p = sprite(nom, 'thon__piece');
      Object.assign(p.style, {
        left: `${(x / 910) * 100}%`,
        top: `${(y / 300) * 100}%`,
        width: `${(w / 910) * 100}%`,
        height: `${(h / 300) * 100}%`,
      });
      koi.append(p);
      return [nom, p];
    }),
  );
  s.append(koi);
  s.insertAdjacentHTML(
    'beforeend',
    `<p class="transition__texte">Sous la surface, une autre empreinte${NBSP}: l’eau.</p>`,
  );
  const texte = s.querySelector('.transition__texte');
  fondPapier(texte, { graine: 77, ratio: [420, 200] }); // étiquette papier : lisible sur toutes les vagues

  if (reduced) {
    gsap.set(groupes, { x: 0 });
    gsap.set(koi, { display: 'none' });
    return;
  }
  // Nage sur place : les segments ondulent en opposition, les nageoires battent (paliers 12 i/s)
  const nage = (nom, rot, origine, d = 0.5) =>
    gsap.fromTo(
      pieces[nom],
      { rotation: -rot },
      { rotation: rot, transformOrigin: origine, duration: d, ease: 'steps(6)', yoyo: true, repeat: -1 },
    );
  nage('thon-queue', 10, '100% 50%');
  nage('thon-arriere', 4, '100% 50%');
  nage('thon-tete', -3, '0% 50%');
  ['thon-pectorale-1', 'thon-pectorale-2', 'thon-pelvienne-1', 'thon-pelvienne-2'].forEach((n, i) =>
    nage(n, 12, '0% 0%', 0.4 + i * 0.05),
  );
  gsap.set(groupes, { x: -(W + 160) });
  const tl = gsap.timeline({
    scrollTrigger: { trigger: s, start: 'top top', end: '+=160%', pin: true, scrub: 0.4 },
  });
  // La première vague commence à entrer par le bord gauche pendant que la section arrive à l'écran
  // (pas d'écran vide au moment de l'épinglage)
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
  tl.fromTo(texte, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'steps(5)' }, 1.6);
}
