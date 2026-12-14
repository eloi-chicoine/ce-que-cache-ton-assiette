// Scène 3 — l'eau cachée (maquette v2) : une colonne d'eau en papier, graduée tous les 25 L, dont la
// hauteur totale = l'empreinte eau quotidienne d'un Français (≈ 500 L, X08) et le remplissage = la part
// « mangée » (250 L). Fond : 6 nappes de papier concentriques en parallaxe. L'entrecôte et le pain
// entrent par les bords de l'écran ; la carte X01 (agriculture, SDES) arrive par la droite, jamais additionnée.

import { titreSection, fondPapier, sprite, image, entreePapier, compteur, NBSP } from './commun.js';
import { donnee } from '../lib/data.js';
import { nombre } from '../lib/format.js';
import { aleatoire } from '../lib/paper.js';
import { el as svgEl } from '../lib/svg.js';

const PAS = 25; // une graduation = 25 L (choix graphique, pas une donnée)

/** Fond : 6 nappes d'eau en papier, concentriques et irrégulières (clair au bord, foncé au centre). */
function fondEau(conteneur) {
  const nappes = [];
  const r = aleatoire(31);
  for (let i = 0; i < 6; i++) {
    const svg = svgEl('svg', {
      viewBox: '0 0 1600 1000',
      preserveAspectRatio: 'xMidYMid slice',
      class: 'eau__nappe',
      'aria-hidden': 'true',
    });
    const rx = 900 - i * 120;
    const ry = 620 - i * 80;
    const pts = [];
    for (let a = 0; a < Math.PI * 2; a += 0.08) {
      const k = 1 + 0.06 * Math.sin(a * 3 + i) + (r() * 2 - 1) * 0.008;
      pts.push([800 + Math.cos(a) * rx * k, 500 + Math.sin(a) * ry * k]);
    }
    const d = 'M' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L') + 'Z';
    if (i) svgEl('path', { d, fill: 'var(--fringe)', transform: 'translate(0 -5)', opacity: 0.7 }, svg);
    svgEl('path', { d, fill: `var(--eau-${i + 1})` }, svg);
    conteneur.prepend(svg);
    nappes.push(svg);
  }
  return nappes.reverse();
}

/** Colonne graduée : contour papier translucide, eau qui monte (scaleY), une graduation par PAS litres. */
function colonne(total, rempli) {
  const H = 600;
  const n = Math.round(total / PAS);
  const svg = svgEl('svg', { viewBox: `0 0 170 ${H + 20}`, class: 'eau__colonne', 'aria-hidden': 'true' });
  svgEl('rect', { x: 14, y: 14, width: 150, height: H, fill: 'var(--shadow)' }, svg);
  svgEl(
    'rect',
    { x: 10, y: 10, width: 150, height: H, fill: 'rgba(251,247,239,.35)', stroke: 'var(--fringe)', 'stroke-width': 4 },
    svg,
  );
  const h = (H * rempli) / total;
  const eau = svgEl(
    'rect',
    { x: 14, y: 10 + H - h, width: 142, height: h - 4, fill: 'var(--eau-2)', class: 'eau__remplissage' },
    svg,
  );
  for (let i = 1; i < n; i++) {
    const y = 10 + H - (H * i) / n;
    svgEl('path', { d: `M14 ${y} h${i % 4 ? 18 : 36}`, stroke: 'var(--fringe)', 'stroke-width': 2, opacity: 0.9 }, svg);
  }
  return { svg, eau };
}

export function init(ctx) {
  const { gsap, data, reduced } = ctx;
  const x08 = donnee(data, 'X08');
  const x01 = donnee(data, 'X01');
  const [mangee, totale] = x08.valeurs;

  const s = document.getElementById('eau');
  s.innerHTML = `
    <div class="eau__contenu">
      <h2 class="titre-section" id="titre-eau">L’eau cachée</h2>
      <div class="eau__scene">
        <div class="eau__colonne-zone">
          <p class="eau__echelle"><span>1 trait = ${PAS}${NBSP}L</span></p>
        </div>
        <article class="etiquette-v2 etiquette-v2--grande eau__chiffre">
          <p class="etiquette-v2__nombre"><span class="eau__n">${nombre(mangee)}</span>${NBSP}L</p>
          <p class="etiquette-v2__texte">d’eau « mangée » chaque jour par personne, sur ≈${NBSP}${nombre(totale)}${NBSP}L d’empreinte eau totale.</p>
        </article>
        <article class="etiquette-v2 eau__carte">
          <p class="etiquette-v2__nombre"><span class="eau__n2">${nombre(x01.valeurs[0])}</span>${NBSP}%</p>
          <p class="etiquette-v2__texte">de l’eau consommée en France (prélevée et non rendue) sert à l’agriculture.</p>
        </article>
      </div>
    </div>`;
  const nappes = fondEau(s);
  titreSection(ctx, s.querySelector('h2'), 'eau', 12);
  s.querySelectorAll('.etiquette-v2').forEach((e, i) => fondPapier(e, { graine: 90 + i, ratio: [420, 210] }));

  const zone = s.querySelector('.eau__colonne-zone');
  const { svg, eau } = colonne(totale, mangee);
  const calque = document.createElement('div');
  calque.className = 'eau__colonne-calque';
  calque.append(svg);
  zone.prepend(calque);
  const scene = s.querySelector('.eau__scene');
  const viande = sprite('entrecote', 'eau__viande');
  const pain = image('aliments/pain.webp', 'eau__pain');
  scene.append(viande, pain);

  compteur(ctx, s.querySelector('.eau__n'), mangee);
  compteur(ctx, s.querySelector('.eau__n2'), x01.valeurs[0]);

  // La colonne monte du bas de l'écran, l'entrecôte arrive par la gauche, le pain par la droite.
  entreePapier(ctx, calque, { trigger: scene, depuis: 'bas', start: 'top 100%', end: 'top 45%' });
  entreePapier(ctx, viande, { trigger: scene, depuis: 'gauche', start: 'top 80%', end: 'top 35%' });
  entreePapier(ctx, pain, { trigger: scene, depuis: 'droite', start: 'top 70%', end: 'top 30%' });
  entreePapier(ctx, s.querySelector('.eau__chiffre'), {
    trigger: scene,
    depuis: 'droite',
    start: 'top 85%',
    end: 'top 40%',
  });
  entreePapier(ctx, s.querySelector('.eau__carte'), { depuis: 'droite', start: 'top 100%', end: 'top 60%' });
  if (reduced) return;
  gsap.set(eau, { scaleY: 0, transformOrigin: '50% 100%' });
  gsap.to(eau, {
    scaleY: 1,
    ease: 'steps(10)',
    scrollTrigger: { trigger: scene, start: 'top 40%', end: 'center 40%', scrub: 0.4 },
  });
  // Parallaxe des nappes : les plus centrales bougent le plus
  nappes.forEach((n, i) =>
    gsap.fromTo(
      n,
      { y: 20 * i },
      { y: -20 * i, ease: 'none', scrollTrigger: { trigger: s, start: 'top bottom', end: 'bottom top', scrub: true } },
    ),
  );
}
