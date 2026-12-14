// Scène 1 — le constat (maquette v2) : un thermomètre de papier dont le tube = l'empreinte carbone
// totale d'un Français (9,2 t, A03) et la colonne rouge = la part de l'alimentation (2,02 t, A02 ; 22 %).
// Les étiquettes chiffrées arrivent par la droite, l'assiette glisse depuis le bord droit de l'écran.
// Les sources sont regroupées dans le pied de page.

import { titreSection, fondPapier, image, entreePapier, compteur, NBSP } from './commun.js';
import { donnee } from '../lib/data.js';
import { nombre } from '../lib/format.js';
import { el as svgEl } from '../lib/svg.js';
import { stopEase } from '../lib/motion.js';

/** Thermomètre vu de face, en papier : tube (total), colonne (part), bulbe. Échelle exacte. */
function thermometre(part) {
  const H = 400; // hauteur utile du tube = 100 %
  const svg = svgEl('svg', { viewBox: '0 0 200 560', class: 'constat__thermo', 'aria-hidden': 'true' });
  const tube = (dx, dy, fill) =>
    svgEl('rect', { x: 60 + dx, y: 20 + dy, width: 80, height: H + 60, rx: 40, fill }, svg);
  tube(4, 5, 'var(--shadow)');
  tube(0, 0, 'var(--fringe)');
  svgEl('rect', { x: 68, y: 28, width: 64, height: H + 44, rx: 32, fill: '#e3d6c2' }, svg);
  // graduations (tous les 10 %)
  for (let i = 0; i <= 10; i++) {
    const y = 40 + (H * i) / 10;
    svgEl('path', { d: `M142 ${y} h${i % 5 ? 10 : 18}`, stroke: 'var(--ink-2)', 'stroke-width': 2 }, svg);
  }
  const hCol = (H * part) / 100;
  const colonne = svgEl(
    'rect',
    { x: 86, y: 40 + H - hCol, width: 28, height: hCol + 40, rx: 14, fill: 'var(--climat)', class: 'constat__colonne' },
    svg,
  );
  svgEl('circle', { cx: 104, cy: 494, r: 52, fill: 'var(--shadow)' }, svg);
  svgEl('circle', { cx: 100, cy: 490, r: 52, fill: 'var(--fringe)' }, svg);
  const bulbe = svgEl('circle', { cx: 100, cy: 490, r: 40, fill: 'var(--climat)' }, svg);
  svgEl('text', { x: 160, y: 36, class: 'constat__graduation', text: '100 %' }, svg);
  return { svg, colonne, bulbe };
}

export function init(ctx) {
  const { gsap, data, reduced } = ctx;
  const a02 = donnee(data, 'A02');
  const a03 = donnee(data, 'A03');
  const a41 = donnee(data, 'A41');
  const total = a03.indicateur.match(/total ([\d,]+) t/)?.[1] ?? '';
  const part = a03.valeurs[0];

  const s = document.getElementById('constat');
  s.innerHTML = `<h2 class="titre-section" id="titre-constat">Le constat</h2>
    <div class="constat__scene">
      <div class="constat__thermo-zone"></div>
      <div class="constat__etiquettes">
        <article class="etiquette-v2 etiquette-v2--grande">
          <p class="etiquette-v2__nombre"><span class="constat__n0">${nombre(a02.valeurs[0], 2)}</span>${NBSP}t</p>
          <p class="etiquette-v2__texte">de CO₂e par an et par personne, rien que pour ce qu’on mange.</p>
        </article>
        <article class="etiquette-v2 etiquette-v2--accent">
          <p class="etiquette-v2__nombre"><span class="constat__n1">${nombre(part)}</span>${NBSP}%</p>
          <p class="etiquette-v2__texte">de ton empreinte carbone totale${total ? ` (${total}${NBSP}t par an)` : ''}.</p>
        </article>
        <article class="etiquette-v2">
          <p class="etiquette-v2__nombre"><span class="constat__n2">${nombre(a41.valeurs[0])}</span>${NBSP}%</p>
          <p class="etiquette-v2__texte">des gaz à effet de serre de la planète viennent des systèmes alimentaires.</p>
        </article>
      </div>
    </div>`;
  titreSection(ctx, s.querySelector('h2'), 'accent', 8);

  const zone = s.querySelector('.constat__thermo-zone');
  const { svg, colonne, bulbe } = thermometre(part);
  const calque = document.createElement('div');
  calque.className = 'constat__thermo-calque';
  calque.append(svg);
  zone.append(calque);
  zone.insertAdjacentHTML(
    'beforeend',
    `<p class="constat__legende">Tube : toute ton empreinte (${total}${NBSP}t). Rouge : la part de l’alimentation.</p>`,
  );
  const etiquettes = [...s.querySelectorAll('.etiquette-v2')];
  etiquettes.forEach((e, i) =>
    fondPapier(e, { couleur: i === 1 ? 'var(--accent)' : 'var(--fringe)', graine: 70 + i, ratio: [380, 200] }),
  );
  const assiette = image('assiette-lentilles.webp', 'constat__assiette');
  s.querySelector('.constat__scene').append(assiette);

  compteur(ctx, s.querySelector('.constat__n0'), a02.valeurs[0], { decimales: 2 });
  compteur(ctx, s.querySelector('.constat__n1'), part);
  compteur(ctx, s.querySelector('.constat__n2'), a41.valeurs[0]);

  // Le thermomètre monte depuis le bas de l'écran, les étiquettes glissent depuis le bord droit,
  // l'assiette arrive du bord droit et reste à moitié coupée (elle « déborde » de la page).
  entreePapier(ctx, calque, { trigger: zone, depuis: 'bas', start: 'top 100%', end: 'top 40%' });
  entreePapier(ctx, etiquettes, { trigger: zone, depuis: 'droite', start: 'top 85%', end: 'top 25%', decalage: 0.22 });
  entreePapier(ctx, assiette, { trigger: zone, depuis: 'droite', start: 'top 100%', end: 'top 50%' });
  if (reduced) return;
  gsap.set(colonne, { scaleY: 0, transformOrigin: '50% 100%' });
  gsap.to(colonne, {
    scaleY: 1,
    ease: stopEase(0.8),
    scrollTrigger: { trigger: zone, start: 'top 45%', end: 'center 45%', scrub: 0.4 },
  });
  gsap.to(bulbe, { scale: 1.06, transformOrigin: '50% 50%', duration: 0.5, ease: 'steps(3)', yoyo: true, repeat: -1 });
  gsap.to(assiette.querySelector('img'), {
    y: -60,
    ease: 'none',
    scrollTrigger: { trigger: s, start: 'top bottom', end: 'bottom top', scrub: true },
  });
}
