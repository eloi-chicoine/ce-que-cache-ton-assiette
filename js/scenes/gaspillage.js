// Scène 5 bis — le gaspillage (maquette v2) : plateau → barquette jamais ouverte → poubelle.
// Au défilement, les restes du plateau puis la barquette basculent dans la poubelle et disparaissent
// derrière sa face avant ; d'autres restes tombent du haut de l'écran. Le tampon DLC s'imprime en paliers.
// A36 gaspillage alimentaire comestible (SDES 2024 : 56 kg/hab/an) ; X12 part à domicile (34 %).
// 153 g/jour est calculé (56 kg / 365), pas une donnée publiée.

import {
  titreSection,
  fondPapier,
  sprite,
  image,
  entreePapier,
  fente,
  compteur,
  auDessusDeLaSection,
  NBSP,
} from './commun.js';
import { donnee } from '../lib/data.js';
import { nombre } from '../lib/format.js';
import { stopEase } from '../lib/motion.js';

export function init(ctx) {
  const { gsap, data, reduced } = ctx;
  const a36 = donnee(data, 'A36');
  const x12 = donnee(data, 'X12');
  const kgAn = Number(a36.valeurTexte.match(/([\d,]+)\s*kg/)[1].replace(',', '.'));
  const partMaison = Number(x12.valeurTexte.match(/([\d,]+)\s*%/)[1].replace(',', '.'));
  const gJour = Math.round((kgAn * 1000) / 365);

  const s = document.getElementById('gaspillage');
  s.innerHTML = `
    <h2 class="titre-section" id="titre-gaspillage">Le gaspillage</h2>
    <div class="gaspi__scene">
      <div class="gaspi__plateau-zone"></div>
      <span class="gaspi__fleche" aria-hidden="true">→</span>
      <div class="gaspi__barquette-zone"></div>
      <span class="gaspi__fleche" aria-hidden="true">→</span>
      <div class="gaspi__poubelle-zone"></div>
    </div>
    <div class="gaspi__fente">
      <article class="etiquette-v2 etiquette-v2--grande gaspi__chiffre">
        <p class="etiquette-v2__nombre"><span class="gaspi__n">${nombre(kgAn)}</span>${NBSP}kg${NBSP}/${NBSP}an</p>
        <p class="etiquette-v2__texte">de nourriture encore mangeable jetée par personne, soit ${gJour}${NBSP}g par jour, dont ${nombre(partMaison)}${NBSP}% à la maison.</p>
      </article>
    </div>`;
  titreSection(ctx, s.querySelector('h2'), 'neutre', 20);
  fondPapier(s.querySelector('.gaspi__chiffre'), { graine: 120, ratio: [700, 210] });
  compteur(ctx, s.querySelector('.gaspi__n'), kgAn);

  const plateauZone = s.querySelector('.gaspi__plateau-zone');
  const plateau = sprite('plateau-ru', 'gaspi__plateau');
  const restes = [
    sprite('pain', 'gaspi__reste gaspi__reste--pain'),
    sprite('petits-pois', 'gaspi__reste gaspi__reste--pois'),
    sprite('carottes', 'gaspi__reste gaspi__reste--carottes'),
  ];
  plateauZone.append(plateau, ...restes);
  const barquetteZone = s.querySelector('.gaspi__barquette-zone');
  const barquette = sprite('barquette', 'gaspi__barquette');
  const dlc = sprite('etiquette-dlc', 'gaspi__dlc');
  barquetteZone.append(barquette, dlc);
  const poubelleZone = s.querySelector('.gaspi__poubelle-zone');
  const poubelle = sprite('poubelle', 'gaspi__poubelle');
  const chutes = ['carottes', 'roquette', 'pain'].map((nom, i) => sprite(nom, `gaspi__chute gaspi__chute--${i}`));
  poubelleZone.append(...chutes, poubelle); // la poubelle passe devant : les restes disparaissent derrière

  const scene = s.querySelector('.gaspi__scene');
  entreePapier(ctx, plateauZone, { trigger: scene, depuis: 'gauche', start: 'top 95%', end: 'top 45%' });
  entreePapier(ctx, barquetteZone, { trigger: scene, depuis: 'bas', start: 'top 90%', end: 'top 40%' });
  entreePapier(ctx, poubelle, { trigger: scene, depuis: 'droite', start: 'top 95%', end: 'top 45%' });
  fente(ctx, s.querySelector('.gaspi__chiffre'), {
    trigger: s.querySelector('.gaspi__fente'),
    start: 'top 95%',
    end: 'top 60%',
  });
  if (reduced) return;

  // Tampon DLC : tombe de haut, s'écrase en 3 paliers
  gsap.fromTo(
    dlc,
    { scale: 2.4, autoAlpha: 0, rotation: -18 },
    {
      scale: 1,
      autoAlpha: 1,
      rotation: -6,
      ease: 'steps(3)',
      scrollTrigger: { trigger: scene, start: 'top 45%', end: 'top 35%', scrub: 0.4 },
    },
  );
  // Tout finit dans la poubelle : vecteur vers l'ouverture de la poubelle, recalculé au rafraîchissement
  const versPoubelle = (el, axe) => {
    const a = el.getBoundingClientRect();
    const b = poubelle.getBoundingClientRect();
    const tx = gsap.getProperty(el, 'x');
    const ty = gsap.getProperty(el, 'y');
    return axe === 'x'
      ? b.left + b.width / 2 - (a.left + a.width / 2) + tx
      : b.top + b.height * 0.25 - (a.top + a.height / 2) + ty;
  };
  const tl = gsap.timeline({
    scrollTrigger: { trigger: scene, start: 'top 30%', end: 'bottom 20%', scrub: 0.4, invalidateOnRefresh: true },
  });
  // Restes : ils tombent du bord haut de la section (zone masquée) et disparaissent derrière la poubelle
  gsap.set(chutes, { autoAlpha: 0 }); // invisibles tant que leur chute n'a pas commencé
  chutes.forEach((c, i) => {
    const t = i * 0.12;
    tl.fromTo(c, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01, immediateRender: false }, t)
      .fromTo(
        c,
        { y: () => auDessusDeLaSection(c, s), rotation: () => gsap.utils.random(-90, 90) },
        { y: 0, rotation: 0, duration: 0.5, ease: stopEase(0.5), immediateRender: true },
        t,
      )
      .to(c, { y: 180, duration: 0.3, ease: 'steps(4)' }, t + 0.5); // puis s'enfonce derrière la poubelle
  });
  [...restes, barquette, dlc].forEach((el, i) => {
    tl.to(
      el,
      {
        keyframes: [
          { y: () => versPoubelle(el, 'y') - 160, x: () => versPoubelle(el, 'x') * 0.6, rotation: 30 },
          { x: () => versPoubelle(el, 'x'), y: () => versPoubelle(el, 'y') + 140, rotation: 70, scale: 0.6 },
        ],
        duration: 0.7,
        ease: stopEase(0.7),
      },
      0.3 + i * 0.15,
    );
  });
  // Les restes passent derrière la poubelle : on monte la poubelle au-dessus de toute la scène
  gsap.set(poubelleZone, { zIndex: 5 });
}
