// Scène 4 — ta santé : l'assiette se réarrange (les légumes secs entrent, la charcuterie recule)
// et deux barres-feuilles montrent l'écart aux repères PNNS, sur une échelle de 0 à 100 % des adultes.
// S04 fibres (Esteban 2015), S02 charcuterie (Esteban 2015, 18-54 ans), S03 légumes secs, S01 repères.

import { titreSection, image, entreePapier, compteur, NBSP } from './commun.js';
import { donnee } from '../lib/data.js';
import { nombre, noteSource } from '../lib/format.js';
import { bandePapier } from '../lib/paper.js';
import { el as svgEl } from '../lib/svg.js';
import { stopEase } from '../lib/motion.js';

const L = 600; // longueur de 100 % en unités SVG (la figure garde ses proportions)

function barre(parent, { valeur, couleur, graine }) {
  const svg = svgEl('svg', { viewBox: `-4 -10 ${L + 16} 64`, class: 'sante__barre-svg', 'aria-hidden': 'true' });
  svgEl(
    'rect',
    {
      x: 0,
      y: 8,
      width: L,
      height: 30,
      fill: 'none',
      stroke: 'var(--ink-2)',
      'stroke-width': 1,
      'stroke-dasharray': '3 5',
    },
    svg,
  );
  const b = bandePapier(svg, { x: 0, y: 8, largeur: (valeur / 100) * L, hauteur: 30, couleur, graine });
  svgEl('path', { d: `M${L} -6 L${L} 52`, stroke: 'var(--ink)', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, svg);
  parent.append(svg);
  return b;
}

export function init(ctx) {
  const { gsap, data, reduced } = ctx;
  const s01 = donnee(data, 'S01');
  const s02 = donnee(data, 'S02');
  const s03 = donnee(data, 'S03');
  const s04 = donnee(data, 'S04');
  const [viande, charcuterie] = s01.valeurTexte.split(' / ').map((t) => t.replace('≤', '').trim());
  const legumesSecs = s03.valeurTexte.split(' (')[0]; // « moins de 2 sur 10 » (Esteban) : on ne mélange pas les 2 méthodes

  const s = document.getElementById('sante');
  s.innerHTML = `
    <h2 class="titre-section" id="titre-sante">Ta santé</h2>
    <div class="sante__table">
      <div class="sante__assiette-zone" aria-hidden="true"></div>
      <div class="sante__barres">
        <p class="sante__intro">Ce qui pèse le moins sur le climat manque aussi dans nos assiettes.</p>
        <figure class="sante__ligne">
          <figcaption><span class="sante__nombre">${nombre(s04.valeurs[0])}${NBSP}%</span> des adultes atteignent 25${NBSP}g de fibres par jour.</figcaption>
        </figure>
        <figure class="sante__ligne">
          <figcaption><span class="sante__nombre">${nombre(s02.valeurs[0])}${NBSP}%</span> des 18-54 ans dépassent ${charcuterie}${NBSP}g de charcuterie par semaine.</figcaption>
        </figure>
        <p class="sante__echelle" aria-hidden="true"><span>0</span><span>100${NBSP}% des adultes</span></p>
        <p class="sante__texte">Légumes secs (lentilles, pois chiches, haricots)${NBSP}: ${legumesSecs} adultes en mangent au moins 2${NBSP}fois par semaine, comme le recommandent les repères.</p>
        <p class="sante__reperes">Repères PNNS${NBSP}: charcuterie ≤${NBSP}${charcuterie}${NBSP}g et viande hors volaille ≤${NBSP}${viande}${NBSP}g par semaine.</p>
        <p class="dataviz__source sante__source"></p>
      </div>
    </div>`;
  titreSection(ctx, s.querySelector('h2'), 'sante', 16);
  noteSource(s.querySelector('.sante__source'), [
    { donnee: s04, sujet: 'Sources' },
    { donnee: s02, sujet: 'Charcuterie' },
    { donnee: s03, sujet: 'Légumes secs' },
    { donnee: s01, sujet: 'Repères' },
  ]);
  const lignes = s.querySelectorAll('.sante__ligne');
  const b1 = barre(lignes[0], { valeur: s04.valeurs[0], couleur: 'var(--sante)', graine: 41 });
  const b2 = barre(lignes[1], { valeur: s02.valeurs[0], couleur: 'var(--neutre)', graine: 42 });
  lignes.forEach((l) => l.append(l.querySelector('figcaption')));
  s.querySelectorAll('.sante__nombre').forEach((n, i) =>
    compteur(ctx, n, [s04, s02][i].valeurs[0], { suffixe: `${NBSP}%` }),
  );

  // Assiette : jambon (charcuterie) qui recule, lentilles qui entrent
  const zone = s.querySelector('.sante__assiette-zone');
  const assiette = image('aliments/assiette-vide.webp', 'sante__assiette');
  const jambon = image('aliments/jambon.webp', 'sante__jambon');
  const lentilles = image('aliments/lentilles.webp', 'sante__lentilles');
  const carottes = image('aliments/carottes.webp', 'sante__carottes');
  zone.append(assiette, carottes, jambon, lentilles);

  entreePapier(ctx, [assiette, carottes, jambon], {
    trigger: zone,
    depuis: 'gauche',
    start: 'top 95%',
    end: 'top 50%',
  });
  if (reduced) {
    gsap.set(jambon, { autoAlpha: 0 });
    return;
  }
  gsap.set([b1, b2], { scaleX: 0, transformOrigin: '0% 50%' });
  const tl = gsap.timeline({
    scrollTrigger: { trigger: s.querySelector('.sante__barres'), start: 'top 70%', end: 'bottom 55%', scrub: 0.4 },
  });
  tl.to(jambon, { xPercent: -260, yPercent: 40, rotation: -25, duration: 0.6, ease: stopEase(0.6) }, 0)
    .fromTo(
      lentilles,
      { xPercent: -160, yPercent: -60, rotation: -20 },
      { xPercent: 0, yPercent: 0, rotation: 0, duration: 0.6, ease: stopEase(0.6) },
      0.3,
    )
    .to(b1, { scaleX: 1, duration: 0.5, ease: stopEase(0.5) }, 0.2)
    .to(b2, { scaleX: 1, duration: 0.6, ease: stopEase(0.6) }, 0.45);
}
