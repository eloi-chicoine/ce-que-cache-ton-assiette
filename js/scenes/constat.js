// Scène 1 — le constat (maquette v2) : un thermomètre de papier dont le tube = l'empreinte carbone
// totale d'un Français (9,2 t, A03) et la colonne rouge = la part de l'alimentation (2,02 t, A02 ; 22 %).
// Les étiquettes chiffrées arrivent par la droite, l'assiette glisse depuis le bord droit de l'écran.
// Les sources sont regroupées dans le pied de page.

import { titreSection, fondPapier, entreePapier, compteur, NBSP, sprite } from './commun.js';
import { donnee } from '../lib/data.js';
import { nombre } from '../lib/format.js';
import { stopEase } from '../lib/motion.js';

/**
 * Thermomètre en papier (sprites v2) : le canal du tube = toute l'empreinte (100 %),
 * la colonne rouge monte jusqu'à la part de l'alimentation. Hauteur exacte : la colonne est
 * découpée (clip) à `part` % du canal, depuis le bulbe.
 */
function thermometre(part) {
  const t = document.createElement('div');
  t.className = 'thermo';
  t.setAttribute('aria-hidden', 'true');
  t.style.setProperty('--part', part / 100);
  t.innerHTML = `<span class="thermo__bulbe"></span><span class="thermo__canal"><span class="thermo__colonne"></span></span>
    <span class="thermo__graduations">${Array.from({ length: 11 }, (_, i) => `<i style="bottom:${i * 10}%"></i>`).join('')}</span>
    <span class="thermo__cent">100${NBSP}%</span>`;
  const tube = sprite('thermometre-tube', 'thermo__tube');
  t.prepend(tube);
  const colonne = sprite('thermometre-colonne', 'thermo__colonne-img');
  t.querySelector('.thermo__colonne').append(colonne);
  return { svg: t, colonne: t.querySelector('.thermo__colonne'), bulbe: t.querySelector('.thermo__bulbe') };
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
  const { svg, colonne, bulbe } = thermometre(part); // svg = bloc HTML du thermomètre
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
  const assiette = sprite('assiette-heros', 'constat__assiette');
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
