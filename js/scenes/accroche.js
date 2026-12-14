// Scène 0 — accroche : « TON ASSIETTE compte, pour la planète et pour toi. »
// L'assiette se soulève au défilement et laisse glisser 3 étiquettes cachées dessous (climat, eau, santé).

import { titreSection, fondPapier, image, NBSP } from './commun.js';
import { PICTOS } from '../lib/pictos.js';
import { stopEase } from '../lib/motion.js';
import { chargerLottie } from '../lib/lottie.js';

// Positions finales en % du diamètre de l'assiette : les étiquettes se posent juste au bord
const ETIQUETTES = [
  { cle: 'gaz', mot: 'climat', couleur: 'var(--climat)', fin: { x: -0.52, y: 0.3, r: -8 } },
  { cle: 'goutte', mot: 'eau', couleur: 'var(--eau)', fin: { x: 0, y: 0.56, r: 3 } },
  { cle: 'coeur', mot: 'santé', couleur: 'var(--sante)', fin: { x: 0.52, y: 0.3, r: 7 } },
];
const ENTREES = [
  { cle: 'seul', libelle: 'seul·e' },
  { cle: 'famille', libelle: 'en famille' },
  { cle: 'ru', libelle: 'au RU' },
];

export function init(ctx) {
  const { gsap, reduced } = ctx;
  const s = document.getElementById('accroche');
  s.innerHTML = `
    <div class="accroche__texte">
      <h1 class="accroche__titre" id="titre-accroche">Ton assiette</h1>
      <p class="accroche__sous-titre">compte, pour la planète et pour toi.</p>
      <p class="accroche__question" id="accroche-question">Tu manges plutôt…</p>
      <div class="selecteur" role="group" aria-labelledby="accroche-question"></div>
    </div>
    <div class="accroche__table" aria-hidden="true"></div>
    <p class="accroche__suite"><span class="accroche__fleche" aria-hidden="true"></span> Descends sous l’assiette</p>`;
  // Flèche animée en Lottie (stop-motion 12 i/s) ; immobile si les animations sont réduites
  chargerLottie(s.querySelector('.accroche__fleche'), 'fleche', { loop: !reduced, autoplay: !reduced });

  titreSection(ctx, s.querySelector('h1'), 'accent', 4);

  const selecteur = s.querySelector('.selecteur');
  ENTREES.forEach((e, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'bouton-papier';
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML = `<span>${e.libelle}</span>`;
    fondPapier(b, { couleur: 'var(--accent)', graine: 30 + i, ratio: [240, 60] });
    b.addEventListener('click', () => {
      selecteur.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      document.documentElement.dataset.entree = e.cle;
      // Les scènes qui personnalisent leur contenu (leviers, +1 repas) écoutent ce choix
      document.dispatchEvent(new CustomEvent('entree', { detail: e.cle }));
    });
    selecteur.append(b);
  });

  const table = s.querySelector('.accroche__table');
  const etiquettes = ETIQUETTES.map((e, i) => {
    const et = document.createElement('div');
    et.className = 'etiquette';
    et.innerHTML = `<span class="etiquette__picto" style="color:${e.couleur}">${PICTOS[e.cle]}</span><span>${e.mot}</span>`;
    fondPapier(et, { graine: 50 + i, ratio: [200, 90] });
    table.append(et);
    return et;
  });
  const assiette = image('assiette-lentilles.webp', 'accroche__assiette');
  table.append(assiette);

  const d = () => assiette.offsetWidth;
  const fin = (i, axe) => ETIQUETTES[i].fin[axe] * d();
  if (reduced) {
    etiquettes.forEach((et, i) => gsap.set(et, { x: fin(i, 'x'), y: fin(i, 'y'), rotation: ETIQUETTES[i].fin.r }));
    return;
  }
  // Arrivée : l'assiette tombe sur la table en paliers
  gsap.from(assiette, { y: -window.innerHeight, rotation: -20, duration: 0.7, ease: stopEase(0.7), delay: 0.2 });
  // Au défilement : l'assiette se soulève, les étiquettes glissent de dessous
  // L'accroche reste épinglée pendant que les étiquettes sortent : pas d'écran à moitié vide
  const tl = gsap.timeline({
    scrollTrigger: { trigger: s, start: 'top top', end: '+=60%', pin: true, scrub: 0.4, invalidateOnRefresh: true },
  });
  tl.to(assiette, { y: -70, scale: 1.06, rotation: -7, duration: 0.5, ease: stopEase(0.5) }, 0);
  etiquettes.forEach((et, i) => {
    tl.fromTo(
      et,
      { x: 0, y: 0, rotation: 0 },
      { x: () => fin(i, 'x'), y: () => fin(i, 'y'), rotation: ETIQUETTES[i].fin.r, duration: 0.6, ease: stopEase(0.6) },
      0.15 + i * 0.1,
    );
  });
  void NBSP;
}
