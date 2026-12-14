// Scène 6 — le bilan (maquette v2), sur la nappe vichy :
// 1. une balance en papier : l'entrecôte fait basculer le fléau, des paquets de lentilles tombent du haut
//    de l'écran sur l'autre plateau sans le faire remonter (illustration qualitative, pas de « ×48 » :
//    le rapport bœuf / lentilles est retiré tant que l'unité Agribalyse n'est pas confirmée, cf. NOTE-A20) ;
// 2. un classement en barres strictement proportionnelles (A18-A21, kg CO2e par kg), qui arrivent par
//    le bord gauche de l'écran ; chaque aliment sort de derrière le bout de sa barre.

import {
  titreSection,
  fondPapier,
  sprite,
  entreePapier,
  surgirDe,
  compteur,
  auDessusDeLaSection,
  NBSP,
} from './commun.js';
import { donnee } from '../lib/data.js';
import { nombre } from '../lib/format.js';
import { bandePapier } from '../lib/paper.js';
import { el as svgEl } from '../lib/svg.js';
import { stopEase } from '../lib/motion.js';

const L = 520; // longueur de la plus grande barre (bœuf), en unités SVG
const ANGLE = -11; // inclinaison du fléau vers le bœuf (degrés)
const BRAS = 252 / 720; // demi-longueur du fléau rapportée à la largeur de la balance (maquette)

export function init(ctx) {
  const { gsap, data, reduced } = ctx;
  const a18 = donnee(data, 'A18');
  const a19 = donnee(data, 'A19');
  const a20 = donnee(data, 'A20');
  const a21 = donnee(data, 'A21');
  const aliments = [
    { nom: 'Bœuf', v: a18.valeurs[0], sprite: () => sprite('entrecote') },
    { nom: 'Porc', v: a19.valeurs[1], sprite: () => sprite('jambon') },
    { nom: 'Poulet', v: a19.valeurs[0], sprite: () => sprite('poulet') },
    { nom: 'Riz', v: a21.valeurs[2], sprite: () => sprite('riz') },
    { nom: 'Lentilles', v: a20.valeurs[0], sprite: () => sprite('lentilles') },
  ];
  const max = Math.max(...aliments.map((a) => a.v));

  const s = document.getElementById('bilan');
  s.innerHTML = `
    <h2 class="titre-section" id="titre-bilan">Le bilan</h2>
    <div class="bilan__scene">
      <div class="bilan__balance" aria-hidden="true"></div>
      <figure class="bilan__classement">
        <figcaption class="bilan__unite">kg de CO₂e émis pour 1${NBSP}kg d’aliment</figcaption>
        <ol class="bilan__barres"></ol>
      </figure>
    </div>
    <p class="bilan__phrase etiquette-v2">Le bœuf pèse bien plus lourd que tout le reste.</p>`;
  titreSection(ctx, s.querySelector('h2'), 'encre', 24);
  fondPapier(s.querySelector('.bilan__phrase'), { graine: 133, ratio: [520, 80] });
  fondPapier(s.querySelector('.bilan__unite'), { graine: 134, ratio: [420, 60] });

  // Classement : une ligne = barre + aliment qui sort de derrière le bout + valeur
  const ol = s.querySelector('.bilan__barres');
  const lignes = aliments.map((a, i) => {
    const li = document.createElement('li');
    li.className = 'bilan__ligne';
    const largeur = (a.v / max) * L;
    const svg = svgEl('svg', { viewBox: `0 0 ${L + 8} 44`, class: 'bilan__barre', 'aria-hidden': 'true' });
    bandePapier(svg, { x: 0, y: 6, largeur, hauteur: 32, couleur: 'var(--climat)', graine: 210 + i });
    const bout = document.createElement('div');
    bout.className = 'bilan__bout';
    bout.style.left = `calc(var(--barre) * ${(largeur / (L + 8)).toFixed(4)})`;
    const objet = a.sprite();
    objet.classList.add('bilan__aliment');
    bout.innerHTML = `<span class="bilan__valeur">${nombre(a.v, 2)}</span>`;
    bout.prepend(objet);
    li.innerHTML = `<span class="bilan__nom">${a.nom}</span><span class="visually-hidden">${NBSP}: ${nombre(a.v, 2)} kg CO₂e par kg</span>`;
    const piste = document.createElement('div');
    piste.className = 'bilan__piste';
    piste.append(svg, bout);
    li.prepend(piste);
    ol.append(li);
    compteur(ctx, bout.querySelector('.bilan__valeur'), a.v, { decimales: 2 });
    return { li, svg, objet, piste };
  });

  // Balance : socle, fléau, plateaux (gardent leur verticale), entrecôte, tas de lentilles
  const balance = s.querySelector('.bilan__balance');
  const pieces = {
    socle: sprite('balance-socle', 'balance__socle'),
    fleau: sprite('balance-fleau', 'balance__fleau'),
    plateauG: sprite('balance-plateau-g', 'balance__plateau balance__plateau--g'),
    plateauD: sprite('balance-plateau-d', 'balance__plateau balance__plateau--d'),
  };
  const boeuf = sprite('entrecote', 'balance__boeuf');
  const tas = Array.from({ length: 6 }, (_, i) => sprite('lentilles', `balance__lentilles balance__lentilles--${i}`));
  pieces.plateauG.append(boeuf);
  pieces.plateauD.append(...tas);
  balance.append(pieces.socle, pieces.plateauG, pieces.plateauD, pieces.fleau);

  const scene = s.querySelector('.bilan__scene');
  entreePapier(ctx, balance, { trigger: scene, depuis: 'gauche', start: 'top 95%', end: 'top 45%' });
  entreePapier(
    ctx,
    lignes.map((l) => l.piste),
    { trigger: ol, depuis: 'gauche', start: 'top 85%', end: 'top 35%', decalage: 0.12 },
  );
  lignes.forEach((l) => surgirDe(ctx, l.objet, l.piste, { trigger: ol, start: 'top 55%', end: 'top 25%' }));
  entreePapier(ctx, s.querySelector('.bilan__phrase'), { depuis: 'bas', start: 'top 100%', end: 'top 70%' });
  if (reduced) {
    gsap.set(pieces.fleau, { rotation: ANGLE });
    return;
  }
  // Le fléau penche vers le bœuf ; les plateaux suivent les bouts du fléau en restant verticaux
  const tl = gsap.timeline({
    scrollTrigger: { trigger: balance, start: 'top 45%', end: 'bottom 40%', scrub: 0.4, invalidateOnRefresh: true },
  });
  const dy = () => Math.sin((-ANGLE * Math.PI) / 180) * BRAS * balance.offsetWidth;
  tl.fromTo(
    boeuf,
    { y: () => auDessusDeLaSection(boeuf, s) },
    { y: 0, duration: 0.4, ease: stopEase(0.4), immediateRender: true },
    0,
  )
    .to(pieces.fleau, { rotation: ANGLE, duration: 0.4, ease: 'steps(5)' }, 0.4)
    .to(pieces.plateauG, { y: dy, duration: 0.4, ease: 'steps(5)' }, 0.4)
    .to(pieces.plateauD, { y: () => -dy(), duration: 0.4, ease: 'steps(5)' }, 0.4);
  // Paquets de lentilles : ils tombent du bord haut de la section (zone masquée), le fléau ne bouge plus
  gsap.set(tas, { autoAlpha: 0 }); // invisibles tant que leur chute n'a pas commencé
  tas.forEach((l, i) =>
    tl
      .fromTo(l, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01, immediateRender: false }, 0.85 + i * 0.12)
      .fromTo(
        l,
        { y: () => auDessusDeLaSection(l, s), rotation: () => gsap.utils.random(-40, 40) },
        { y: 0, rotation: 0, duration: 0.3, ease: 'steps(4)', immediateRender: true },
        0.85 + i * 0.12,
      ),
  );
}
