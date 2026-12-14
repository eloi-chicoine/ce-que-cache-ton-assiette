// Scène 5 — le bilan (dataviz signature) : sur une nappe vichy, chaque aliment est posé selon ses
// émissions (axe horizontal, échelle logarithmique) et son repère santé PNNS (3 rangées).
// Émissions : A18-A21, Agribalyse 3.2 via impactco2.fr (kg CO₂e par kg, unité non écrite dans l'API :
// « à confirmer »). Rangées santé : interprétation des repères PNNS 4 (S01, S03), à vérifier.

import { titreSection, img, NBSP } from './commun.js';
import { donnee } from '../lib/data.js';
import { nombre, noteSource } from '../lib/format.js';
import { el as svgEl } from '../lib/svg.js';
import { aleatoire } from '../lib/paper.js';
import { stopEase, jitter } from '../lib/motion.js';

const W = 1100;
const H = 560;
const M = { g: 150, d: 40, h: 30, b: 70 };
const XMIN = 0.3;
const XMAX = 40;
const RANGEES = [
  { cle: 'augmenter', libelle: 'À augmenter' },
  { cle: 'varier', libelle: 'À varier' },
  { cle: 'limiter', libelle: 'À limiter' },
];

const x = (v) => M.g + ((Math.log10(v) - Math.log10(XMIN)) / (Math.log10(XMAX) - Math.log10(XMIN))) * (W - M.g - M.d);
const yRangee = (i) => M.h + ((i + 0.5) * (H - M.h - M.b)) / RANGEES.length;

/** Trait d'encre légèrement tremblé, comme une ficelle posée sur la nappe. */
function ficelle(x1, y1, x2, y2, graine) {
  const r = aleatoire(graine);
  const n = 24;
  let d = `M${x1} ${y1}`;
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    d += `L${(x1 + (x2 - x1) * t + (r() - 0.5) * 2).toFixed(1)} ${(y1 + (y2 - y1) * t + (r() - 0.5) * 2).toFixed(1)}`;
  }
  return d;
}

export function init(ctx) {
  const { gsap, data, reduced } = ctx;
  const a18 = donnee(data, 'A18');
  const a19 = donnee(data, 'A19');
  const a20 = donnee(data, 'A20');
  const a21 = donnee(data, 'A21');
  const s01 = donnee(data, 'S01');
  const s03 = donnee(data, 'S03');
  const aliments = [
    { nom: 'Lentilles', v: a20.valeurs[0], r: 0, img: 'aliments/lentilles.webp' },
    { nom: 'Œufs', v: a21.valeurs[1], r: 1, dy: -36 },
    { nom: 'Pâtes', v: a21.valeurs[3], r: 1, dy: 0 },
    { nom: 'Riz', v: a21.valeurs[2], r: 1, dy: 36 },
    { nom: 'Poulet', v: a19.valeurs[0], r: 1, img: 'aliments/poulet.webp' },
    { nom: 'Crevettes', v: a21.valeurs[0], r: 1 },
    { nom: 'Porc', v: a19.valeurs[1], r: 2 },
    { nom: 'Bœuf', v: a18.valeurs[0], r: 2, img: 'aliments/steak.webp' },
  ];

  const s = document.getElementById('bilan');
  s.innerHTML = `
    <h2 class="titre-section" id="titre-bilan">Le bilan</h2>
    <p class="bilan__intro">Ce qui pèse le plus sur le climat est aussi, souvent, ce que les repères santé conseillent de limiter.</p>
    <figure class="dataviz bilan__figure">
      <div class="bilan__nappe"></div>
      <figcaption class="dataviz__source bilan__source"></figcaption>
    </figure>`;
  titreSection(ctx, s.querySelector('h2'), 'encre', 20);

  const svg = svgEl('svg', {
    viewBox: `0 0 ${W} ${H}`,
    role: 'img',
    'aria-labelledby': 'bilan-t bilan-d',
    class: 'bilan__svg',
  });
  svgEl('title', { id: 'bilan-t', text: 'Émissions et repères santé de 8 aliments' }, svg);
  svgEl(
    'desc',
    {
      id: 'bilan-d',
      text: aliments
        .map((a) => `${a.nom} : ${nombre(a.v, 2)} kg CO₂e par kg, ${RANGEES[a.r].libelle.toLowerCase()}`)
        .join(' ; '),
    },
    svg,
  );

  // Axes en ficelle d'encre
  svgEl('path', { d: ficelle(M.g - 10, H - M.b, W - M.d + 10, H - M.b, 3), class: 'bilan__axe' }, svg);
  svgEl('path', { d: ficelle(M.g - 10, M.h - 10, M.g - 10, H - M.b, 4), class: 'bilan__axe' }, svg);
  [0.5, 1, 2, 5, 10, 20].forEach((t) => {
    svgEl('path', { d: `M${x(t)} ${H - M.b} L${x(t)} ${H - M.b + 8}`, class: 'bilan__axe' }, svg);
    svgEl(
      'text',
      {
        x: x(t),
        y: H - M.b + 28,
        'text-anchor': 'middle',
        class: 'dataviz__label dataviz__label--2',
        text: nombre(t, t < 1 ? 1 : 0),
      },
      svg,
    );
  });
  svgEl(
    'text',
    {
      x: W - M.d,
      y: H - 12,
      'text-anchor': 'end',
      class: 'dataviz__label',
      text: 'kg CO₂e par kg d’aliment (échelle logarithmique)',
    },
    svg,
  );
  RANGEES.forEach((rg, i) => {
    svgEl(
      'text',
      { x: M.g - 24, y: yRangee(i) + 5, 'text-anchor': 'end', class: 'dataviz__label bilan__rangee', text: rg.libelle },
      svg,
    );
    if (i)
      svgEl(
        'path',
        {
          d: ficelle(M.g, M.h + (i * (H - M.h - M.b)) / 3, W - M.d, M.h + (i * (H - M.h - M.b)) / 3, 10 + i),
          class: 'bilan__separation',
        },
        svg,
      );
  });

  // Pastilles d'aliments
  const pastilles = aliments.map((a, i) => {
    const g = svgEl(
      'g',
      {
        class: 'bilan__pastille',
        transform: `translate(${x(a.v).toFixed(1)} ${(yRangee(a.r) + (a.dy ?? 0)).toFixed(1)})`,
      },
      svg,
    );
    const inner = svgEl('g', {}, g);
    if (a.img) {
      svgEl('circle', { r: 34, fill: 'var(--fringe)', transform: 'translate(2 3)', opacity: 0.6 }, inner);
      svgEl('image', { href: img(a.img), x: -34, y: -34, width: 68, height: 68 }, inner);
    } else {
      svgEl('circle', { r: 15, fill: 'var(--shadow)', transform: 'translate(2 3)' }, inner);
      svgEl('circle', { r: 15, fill: 'var(--fringe)' }, inner);
      svgEl('circle', { r: 11, fill: ['var(--sante)', 'var(--neutre)', 'var(--climat)'][a.r] }, inner);
    }
    const dx = a.img ? 40 : 22;
    svgEl('text', { x: dx, y: -2, class: 'dataviz__label', text: a.nom }, inner);
    svgEl('text', { x: dx, y: 15, class: 'dataviz__label dataviz__label--2', text: `${nombre(a.v, 2)} kg` }, inner);
    void i;
    return inner;
  });
  s.querySelector('.bilan__nappe').append(svg);

  noteSource(s.querySelector('.bilan__source'), [
    { donnee: a18, sujet: 'Émissions' },
    { donnee: s01, sujet: 'Repères santé' },
    { donnee: s03, sujet: 'Légumes secs' },
  ]);
  s.querySelector('.bilan__source').prepend(
    `Émissions par kg d’aliment (Agribalyse 3.2 ; unité kg CO₂e/kg non écrite dans l’API, à confirmer). Rangées${NBSP}: lecture des repères PNNS 4, à vérifier. `,
  );

  if (reduced) return;
  // Chaque pastille glisse dans SA rangée depuis le bord gauche de la nappe (masqué) :
  // elle ne traverse jamais une autre rangée, aucun état intermédiaire ne montre une donnée fausse.
  const tl = gsap.timeline({ scrollTrigger: { trigger: svg, start: 'top 80%', end: 'bottom 70%', scrub: 0.4 } });
  pastilles.forEach((p, i) => {
    const a = aliments[i];
    tl.fromTo(
      p,
      { x: -(x(a.v) + 160), rotation: gsap.utils.random(-30, 30) },
      { x: 0, rotation: 0, duration: 0.5, ease: stopEase(0.5) },
      i * 0.18,
    ).add(jitter(gsap, p, 0.17), i * 0.18 + 0.5);
  });
}
