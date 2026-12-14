// Scène 0 — accroche : « TON ASSIETTE compte, pour la planète et pour toi. »
// L'assiette se soulève au défilement et laisse glisser 3 étiquettes cachées dessous (climat, eau, santé).

import { titreSection, fondPapier, image, sprite, NBSP } from './commun.js';
import { PICTOS } from '../lib/pictos.js';
import { stopEase } from '../lib/motion.js';

const ETIQUETTES = [
  { cle: 'gaz', mot: 'climat', couleur: 'var(--climat)', fin: { x: -250, y: 150, r: -12 } },
  { cle: 'goutte', mot: 'eau', couleur: 'var(--eau)', fin: { x: 20, y: 250, r: 4 } },
  { cle: 'coeur', mot: 'santé', couleur: 'var(--sante)', fin: { x: 250, y: 130, r: 10 } },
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
    <p class="accroche__suite"><span aria-hidden="true">↓</span> Descends sous l’assiette</p>`;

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
  const fourchette = sprite('fourchette', 'accroche__fourchette');
  const cuillere = image('aliments/cuillere.webp', 'accroche__cuillere');
  table.append(assiette, fourchette, cuillere);
  // Feuilles de roquette dans les coins, à moitié hors de la page (parallaxe au défilement)
  const feuilles = ['hg', 'bg', 'bd', 'hd'].map((coin) =>
    image('aliments/roquette.webp', `accroche__feuille accroche__feuille--${coin}`),
  );
  s.append(...feuilles);

  if (reduced) {
    etiquettes.forEach((et, i) =>
      gsap.set(et, { x: ETIQUETTES[i].fin.x, y: ETIQUETTES[i].fin.y, rotation: ETIQUETTES[i].fin.r }),
    );
    return;
  }
  // Arrivée : l'assiette se pose en paliers, les couverts glissent depuis les bords de l'écran,
  // les feuilles entrent par les coins
  gsap.from(assiette, { scale: 0.9, rotation: 8, autoAlpha: 0, duration: 0.6, ease: stopEase(0.6), delay: 0.2 });
  gsap.from(fourchette, {
    x: () => -fourchette.getBoundingClientRect().right - 40,
    rotation: -25,
    duration: 0.7,
    ease: stopEase(0.7),
    delay: 0.5,
  });
  gsap.from(cuillere, {
    x: () => window.innerWidth - cuillere.getBoundingClientRect().left + 40,
    rotation: 30,
    duration: 0.7,
    ease: stopEase(0.7),
    delay: 0.6,
  });
  feuilles.forEach((f, i) => {
    const [dx, dy] = [
      [-1, -1],
      [-1, 1],
      [1, 1],
      [1, -1],
    ][i];
    gsap.from(f, {
      x: dx * 260,
      y: dy * 260,
      rotation: dx * 40,
      duration: 0.6,
      ease: stopEase(0.6),
      delay: 0.3 + i * 0.1,
    });
    gsap.to(f.querySelector('img'), {
      y: dy * -80,
      rotation: dx * 12,
      ease: 'none',
      scrollTrigger: { trigger: s, start: 'top top', end: 'bottom top', scrub: true },
    });
  });
  // Au défilement : l'assiette se soulève, les étiquettes glissent de dessous
  const tl = gsap.timeline({ scrollTrigger: { trigger: s, start: 'top top', end: '+=70%', scrub: 0.4 } });
  tl.to(assiette, { y: -70, scale: 1.06, rotation: -7, duration: 0.5, ease: stopEase(0.5) }, 0);
  etiquettes.forEach((et, i) => {
    const f = ETIQUETTES[i].fin;
    tl.fromTo(
      et,
      { x: 0, y: 0, rotation: 0 },
      { x: f.x, y: f.y, rotation: f.r, duration: 0.6, ease: stopEase(0.6) },
      0.15 + i * 0.1,
    );
  });
  void NBSP;
}
