// Scène 4 — ta santé (maquette v2) : les légumineuses (pois chiches, fèves, petits pois) arrivent du
// bord gauche de l'écran en roulant jusqu'à l'assiette ; le saucisson glisse hors de l'assiette et sort
// par le bas. Deux fiches punaisées : recto = le repère PNNS (S01, S03), verso = ce qu'on fait vraiment
// (S03 Esteban, S02). Elles se retournent quand on les atteint, et au survol / à la tabulation.

import { titreSection, fondPapier, image, sprite, entreePapier, NBSP } from './commun.js';
import { donnee } from '../lib/data.js';
import { nombre } from '../lib/format.js';
import { stopEase } from '../lib/motion.js';

export function init(ctx) {
  const { gsap, ScrollTrigger, data, reduced } = ctx;
  const s01 = donnee(data, 'S01');
  const s02 = donnee(data, 'S02');
  const s03 = donnee(data, 'S03');
  const [, charcuterie] = s01.valeurTexte.split(' / ').map((t) => t.replace('≤', '').trim());
  const legumesSecs = s03.valeurTexte.split(' (')[0]; // « moins de 2 sur 10 » (Esteban) : une seule méthode

  const s = document.getElementById('sante');
  s.innerHTML = `
    <h2 class="titre-section" id="titre-sante">Ta santé</h2>
    <div class="sante__scene">
      <div class="sante__assiette-zone"></div>
      <div class="sante__fiches">
        <button type="button" class="fiche" aria-pressed="false">
          <span class="fiche__face fiche__recto fiche--sante">
            <span class="fiche__titre">Légumineuses${NBSP}:</span>
            <span class="fiche__texte">au moins 2 fois par semaine.</span>
            <span class="fiche__indice">Repère santé · retourne la fiche</span>
          </span>
          <span class="fiche__face fiche__verso fiche--sante">
            <span class="fiche__titre">En vrai${NBSP}:</span>
            <span class="fiche__texte">${legumesSecs} adultes suivent ce repère.</span>
          </span>
        </button>
        <button type="button" class="fiche" aria-pressed="false">
          <span class="fiche__face fiche__recto fiche--accent">
            <span class="fiche__titre">Charcuterie${NBSP}:</span>
            <span class="fiche__texte">${charcuterie}${NBSP}g par semaine maximum.</span>
            <span class="fiche__indice">Repère santé · retourne la fiche</span>
          </span>
          <span class="fiche__face fiche__verso fiche--accent">
            <span class="fiche__titre">En vrai${NBSP}:</span>
            <span class="fiche__texte">${nombre(s02.valeurs[0])}${NBSP}% des 18-54 ans dépassent ce repère.</span>
          </span>
        </button>
      </div>
    </div>`;
  titreSection(ctx, s.querySelector('h2'), 'sante', 16);

  const fiches = [...s.querySelectorAll('.fiche')];
  fiches.forEach((f, i) => {
    f.querySelectorAll('.fiche__face').forEach((face) =>
      fondPapier(face, { couleur: 'var(--fringe)', graine: 160 + i, ratio: [520, 210] }),
    );
    const basculer = (etat) => {
      f.setAttribute('aria-pressed', String(etat));
      f.classList.toggle('fiche--retournee', etat);
    };
    f.addEventListener('click', () => basculer(f.getAttribute('aria-pressed') !== 'true'));
    f.addEventListener('mouseenter', () => basculer(true));
    if (!reduced) ScrollTrigger.create({ trigger: f, start: 'top 45%', once: true, onEnter: () => basculer(true) });
  });

  // Assiette au centre ; le saucisson est posé dessus, les légumineuses attendent hors de l'écran à gauche
  const zone = s.querySelector('.sante__assiette-zone');
  const assiette = image('aliments/assiette-vide.webp', 'sante__assiette');
  const carottes = sprite('carottes', 'sante__carottes');
  const saucisson = sprite('saucisson', 'sante__saucisson');
  const legumineuses = [
    sprite('pois-chiches', 'sante__leg sante__leg--1'),
    sprite('feves', 'sante__leg sante__leg--2'),
    sprite('petits-pois', 'sante__leg sante__leg--3'),
  ];
  zone.append(assiette, carottes, saucisson, ...legumineuses);

  entreePapier(ctx, [assiette, carottes, saucisson], {
    trigger: zone,
    depuis: 'gauche',
    start: 'top 100%',
    end: 'top 55%',
  });
  entreePapier(ctx, fiches, { trigger: zone, depuis: 'droite', start: 'top 85%', end: 'top 35%', decalage: 0.25 });
  if (reduced) {
    gsap.set(saucisson, { autoAlpha: 0 });
    return;
  }
  const tl = gsap.timeline({ scrollTrigger: { trigger: zone, start: 'top 55%', end: 'bottom 50%', scrub: 0.4 } });
  // Les légumineuses roulent depuis le bord gauche (trajectoire en arc, rotation, une à une)
  legumineuses.forEach((l, i) => {
    tl.fromTo(
      l,
      { x: () => -(l.getBoundingClientRect().right + 80), y: -120 + i * 40, rotation: -360, autoAlpha: 1 },
      {
        keyframes: [
          { x: () => -window.innerWidth * 0.18, y: -200 + i * 30, rotation: -180 },
          { x: 0, y: 0, rotation: 0 },
        ],
        duration: 0.6,
        ease: stopEase(0.6),
        immediateRender: true,
      },
      0.25 + i * 0.12,
    );
  });
  // Le saucisson glisse hors de l'assiette puis sort par le bord droit de l'écran (derrière les fiches)
  tl.to(
    saucisson,
    {
      keyframes: [
        { x: 140, y: 160, rotation: 30 },
        { x: () => window.innerWidth, y: 260, rotation: 120 },
      ],
      duration: 0.7,
      ease: stopEase(0.7),
    },
    0,
  );
}
