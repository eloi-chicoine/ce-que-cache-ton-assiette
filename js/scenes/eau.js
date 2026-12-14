// Scène 3 — l'eau cachée : 10 verres (1 verre = 25 L) se posent autour de l'assiette, gros chiffre 250 L.
// X08 empreinte eau de l'alimentation (WWF 2025, eau visible + cachée, types d'eau non précisés)
// X01 part de l'agriculture dans l'eau consommée en France (SDES) : présentée à part, jamais additionnée.

import { titreSection, fondPapier, image, entreePapier, surgirDe, compteur, NBSP } from './commun.js';
import { donnee } from '../lib/data.js';
import { nombre, noteSource } from '../lib/format.js';
import { aleatoire } from '../lib/paper.js';
import { el as svgEl } from '../lib/svg.js';

const LITRES_PAR_VERRE = 25; // unité de l'isotype (choix graphique, pas une donnée)

/** Fond : 6 nappes d'eau en papier, concentriques et irrégulières (clair au bord, foncé au centre). */
function fondEau(conteneur) {
  const svg = svgEl('svg', {
    viewBox: '0 0 1600 1000',
    preserveAspectRatio: 'xMidYMid slice',
    class: 'eau__fond',
    'aria-hidden': 'true',
  });
  const r = aleatoire(31);
  for (let i = 0; i < 6; i++) {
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
  }
  conteneur.prepend(svg);
}

/** Verre vu du dessus : bord papier, eau, reflet. */
function verre() {
  const v = svgEl('svg', { viewBox: '0 0 100 100', class: 'verre', 'aria-hidden': 'true' });
  svgEl('circle', { cx: 52, cy: 54, r: 44, fill: 'var(--shadow)' }, v);
  svgEl('circle', { cx: 50, cy: 50, r: 44, fill: 'var(--fringe)' }, v);
  svgEl('circle', { cx: 50, cy: 50, r: 36, fill: 'var(--eau-2)' }, v);
  svgEl('circle', { cx: 50, cy: 50, r: 30, fill: 'var(--eau-1)' }, v);
  svgEl(
    'path',
    { d: 'M30 40 A24 24 0 0 1 46 26', stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', fill: 'none' },
    v,
  );
  return v;
}

export function init(ctx) {
  const { data } = ctx;
  const x08 = donnee(data, 'X08');
  const x01 = donnee(data, 'X01');
  const [mangee, totale] = x08.valeurs;
  const nbVerres = Math.round(mangee / LITRES_PAR_VERRE);

  const s = document.getElementById('eau');
  s.innerHTML = `
    <div class="eau__contenu">
      <h2 class="titre-section" id="titre-eau">L’eau cachée</h2>
      <div class="eau__table">
        <div class="eau__assiette-zone" aria-hidden="true"></div>
        <div class="eau__chiffre">
          <p class="figure-chiffre eau__nombre">${nombre(mangee)}${NBSP}L</p>
          <p class="eau__texte">d’eau « mangée » chaque jour par personne, sur ≈${NBSP}${nombre(totale)}${NBSP}L d’empreinte eau totale.</p>
          <p class="eau__legende"><span class="eau__verre-legende" aria-hidden="true"></span> 1 verre = ${LITRES_PAR_VERRE}${NBSP}L</p>
          <p class="dataviz__source eau__source"></p>
        </div>
      </div>
      <article class="eau__carte">
        <p class="eau__carte-nombre">${nombre(x01.valeurs[0])}${NBSP}%</p>
        <p class="eau__carte-texte">de l’eau consommée en France (prélevée et non rendue aux milieux) sert à l’agriculture.</p>
        <p class="dataviz__source eau__carte-source"></p>
      </article>
    </div>`;
  fondEau(s);
  titreSection(ctx, s.querySelector('h2'), 'eau', 12);
  noteSource(s.querySelector('.eau__source'), [{ donnee: x08, sujet: 'Empreinte eau' }]);
  noteSource(s.querySelector('.eau__carte-source'), [x01]);
  fondPapier(s.querySelector('.eau__carte'), { graine: 90, ratio: [420, 200] });
  s.querySelector('.eau__verre-legende').append(verre());

  const zone = s.querySelector('.eau__assiette-zone');
  const assiette = image('aliments/assiette-vide.webp', 'eau__assiette'); // assiette vide : l'eau est « cachée »
  zone.append(assiette);
  const verres = [];
  for (let i = 0; i < nbVerres; i++) {
    const a = (i / nbVerres) * Math.PI * 2 - Math.PI / 2;
    const calque = document.createElement('div');
    calque.className = 'eau__verre';
    calque.style.left = `${50 + Math.cos(a) * 44}%`;
    calque.style.top = `${50 + Math.sin(a) * 44}%`;
    calque.append(verre());
    zone.append(calque);
    verres.push(calque);
  }
  compteur(ctx, s.querySelector('.eau__nombre'), mangee, { suffixe: `${NBSP}L` });
  // L'assiette arrive par la gauche ; les verres sortent de dessous l'assiette (zone cachée)
  entreePapier(ctx, assiette, { trigger: zone, depuis: 'gauche', start: 'top 90%', end: 'top 45%' });
  surgirDe(ctx, verres, assiette, { trigger: zone, start: 'top 50%', end: 'bottom 70%', decalage: 0.08, echelle: 0.4 });
  entreePapier(ctx, s.querySelector('.eau__carte'), { depuis: 'bas', start: 'top 100%', end: 'top 60%' });
}
