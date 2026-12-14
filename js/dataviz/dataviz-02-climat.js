// Dataviz 02 — Climat : « du champ à l'assiette » (A09, IDDRI/ADEME, données 2012).
// Une piste horizontale posée sur la table : à chaque étape, un objet en papier et une bande
// dont la longueur est la part de l'étape dans l'empreinte carbone (9 px par point de %).
// Le méthane (A05, Insee 2018) est signalé au-dessus du champ.
//
// Contrat (README) :
//   render(el, data)                      → dessine l'état final, renvoie les nœuds
//   timeline(gsap, noeuds, { reduced, largeurVue }) → entrées au scroll, en pause (0 → fin de piste)
//   vie(gsap, noeuds, { reduced })        → petites animations en boucle, actives seulement à l'écran
//   noeuds.piste                          → l'élément à faire défiler horizontalement (en E5)

import { donnee } from '../lib/data.js';
import { nombre, noteSource } from '../lib/format.js';
import { el, svgAccessible } from '../lib/svg.js';
import { bandePapier, fremissement } from '../lib/paper.js';
import { stopEase, jitter } from '../lib/motion.js';

// Repère de la piste (px à l'échelle 1, d'après la maquette Figma « Climat — piste horizontale complète »)
const LARGEUR = 3100;
const HAUTEUR = 900;
const PX_PAR_POINT = 9; // longueur d'une bande = part (%) × 9 px
const FRISE = { y: 470, hauteur: 44, debut: 120, morceau: 260 };
const BANDE = { y: 598, hauteur: 26 };

const IMG = '../../assets/img/';

// Étapes dans l'ordre du parcours. `indice` = position de la valeur dans A09
// (production / transport / transformation / déplacements des ménages / distribution-restauration / domicile).
const ETAPES = [
  { cle: 'production', indice: 0, x: 160, libelle: 'Production agricole', couleur: 'var(--climat)' },
  { cle: 'transport', indice: 1, x: 980, libelle: 'Transport des marchandises' },
  { cle: 'transformation', indice: 2, x: 1380, libelle: 'Transformation' },
  { cle: 'distribution', indice: 4, x: 1760, libelle: 'Magasins et restaurants' },
  { cle: 'trajets', indice: 3, x: 2110, libelle: 'Trajets pour les courses et les repas dehors' },
  { cle: 'domicile', indice: 5, x: 2460, libelle: 'Cuisine et conservation à la maison' },
];

// Objets posés sur la table (x, y, largeur en px de piste). `etape` relie l'objet à son étape.
// Un objet « composé » est assemblé de pièces séparées (repère : pixels de la planche source),
// ce qui permet d'animer une partie seule (tête de la vache, couvercle, légumes).
const OBJETS = [
  { cle: 'champ', src: 'climat/champ.webp', x: 150, y: 205, l: 400, etape: 'production' },
  {
    cle: 'vache',
    x: 265,
    y: 140,
    l: 267,
    etape: 'production',
    pieces: [
      { cle: 'queue', src: 'climat/vache-queue.webp', x: 255, y: 40, w: 70, h: 196 },
      { cle: 'corps', src: 'climat/vache-corps.webp', x: 0, y: 0, w: 304, h: 342 },
      { cle: 'tete', src: 'climat/vache-tete.webp', x: -120, y: 170, w: 186, h: 166 },
    ],
  },
  { cle: 'camion', src: 'climat/camion.webp', x: 975, y: 255, l: 200, etape: 'transport' },
  { cle: 'usine', src: 'climat/usine.webp', x: 1375, y: 240, l: 200, etape: 'transformation' },
  {
    cle: 'panier',
    x: 1765,
    y: 262,
    l: 170,
    etape: 'distribution',
    pieces: [
      { cle: 'panier', src: 'climat/panier-vide.webp', x: 0, y: 0, w: 310, h: 326 },
      { cle: 'salade', src: 'climat/salade.webp', x: 115, y: 55, w: 139, h: 127 },
      { cle: 'carotte', src: 'climat/carotte.webp', x: 60, y: 95, w: 113, h: 125, rot: 35 },
      { cle: 'tomate', src: 'climat/tomate.webp', x: 150, y: 120, w: 78, h: 77 },
    ],
  },
  {
    cle: 'trajet',
    x: 2100,
    y: 250,
    l: 233,
    etape: 'trajets',
    entree: 'gauche', // la voiture arrive en roulant depuis la gauche de l'écran
    pieces: [
      { cle: 'voiture', src: 'climat/voiture.webp', x: 0, y: 0, w: 395, h: 389 },
      { cle: 'portiere', src: 'climat/voiture-portiere.webp', x: 0, y: 3, w: 405, h: 386 },
      { cle: 'sac', src: 'climat/sac-courses.webp', x: 330, y: 205, w: 130, h: 180 },
    ],
  },
  {
    cle: 'cuisiniere',
    x: 2460,
    y: 235,
    l: 165,
    etape: 'domicile',
    pieces: [
      { cle: 'cuisiniere', src: 'climat/cuisiniere-seule.webp', x: 0, y: 0, w: 292, h: 320 },
      { cle: 'casserole', src: 'climat/casserole.webp', x: 65, y: -30, w: 164, h: 128 },
      { cle: 'couvercle', src: 'climat/couvercle.webp', x: 90, y: -52, w: 128, h: 93 },
    ],
  },
  { cle: 'fourchette', src: 'climat/fourchette.webp', x: 2740, y: 250, l: 40, etape: 'fin' },
  { cle: 'assiette', src: 'assiette-lentilles.webp', x: 2790, y: 220, l: 250, etape: 'fin' },
  { cle: 'couteau', src: 'climat/couteau.webp', x: 3052, y: 250, l: 30, etape: 'fin' },
];

// Nuages de méthane au-dessus du champ (remplacés par l'animation Lottie des bulles)
const NUAGES = [
  { src: 'climat/nuage-l.webp', x: 600, y: 105, l: 120 },
  { src: 'climat/nuage-m.webp', x: 560, y: 175, l: 82 },
  { src: 'climat/nuage-s.webp', x: 625, y: 228, l: 52 },
];

const FUMEES = [
  { objet: 'usine', etape: 'transformation', x: 1503, y: 205, src: 'climat/nuage-s.webp' },
  { objet: 'cuisiniere', etape: 'domicile', x: 2525, y: 190, src: 'climat/vapeur-s.webp' },
];

const pct = (v, total) => `${(v / total) * 100}%`;

/**
 * Image positionnée dans le repère de la piste (en %, donc elle suit l'échelle).
 * Elle est enveloppée dans un calque : l'entrée au scroll déplace le calque,
 * la petite animation de vie déplace l'image, sans conflit entre les deux.
 */
function image(parent, { src, x, y, l }, classe) {
  const calque = document.createElement('div');
  calque.className = classe;
  Object.assign(calque.style, { left: pct(x, LARGEUR), top: pct(y, HAUTEUR), width: pct(l, LARGEUR) });
  const img = document.createElement('img');
  img.src = new URL(IMG + src, import.meta.url).href;
  img.alt = '';
  img.decoding = 'async';
  calque.append(img);
  parent.append(calque);
  return calque;
}

/** Objet assemblé de pièces : un calque positionné sur la piste, les pièces en % de ce calque. */
function objetCompose(parent, { x, y, l, pieces }, classe) {
  const minX = Math.min(...pieces.map((p) => p.x));
  const minY = Math.min(...pieces.map((p) => p.y));
  const W = Math.max(...pieces.map((p) => p.x + p.w)) - minX;
  const H = Math.max(...pieces.map((p) => p.y + p.h)) - minY;
  const calque = document.createElement('div');
  calque.className = `${classe} dv-climat__compose`;
  Object.assign(calque.style, {
    left: pct(x, LARGEUR),
    top: pct(y, HAUTEUR),
    width: pct(l, LARGEUR),
    aspectRatio: `${W} / ${H}`,
  });
  calque.pieces = {};
  for (const p of pieces) {
    const img = document.createElement('img');
    img.src = new URL(IMG + p.src, import.meta.url).href;
    img.alt = '';
    img.decoding = 'async';
    img.className = `dv-climat__piece dv-climat__piece--${p.cle}`;
    Object.assign(img.style, {
      left: pct(p.x - minX, W),
      top: pct(p.y - minY, H),
      width: pct(p.w, W),
      rotate: p.rot ? `${p.rot}deg` : '',
    });
    calque.append(img);
    calque.pieces[p.cle] = img;
  }
  parent.append(calque);
  return calque;
}

export function render(conteneur, data, { titre } = {}) {
  const a09 = donnee(data, 'A09');
  const a05 = donnee(data, 'A05');
  const methane = a05.valeurs[1]; // CO2 / CH4 / N2O
  const total = a09.unite.match(/[\d,]+/)?.[0] ?? '163,3';

  const figure = document.createElement('figure');
  figure.className = 'dataviz dv-climat';
  figure.innerHTML = `
    <p class="sr-only">Part de chaque étape, du champ à l'assiette, dans l'empreinte carbone de l'alimentation en France
      (${total} Mt CO₂e, ${a09.annee}).</p>
    <div class="dv-climat__piste"></div>
    <figcaption class="dataviz__source dv-climat__source"></figcaption>`;
  const piste = figure.querySelector('.dv-climat__piste');
  piste.style.setProperty('--piste-l', LARGEUR);
  piste.style.setProperty('--piste-h', HAUTEUR);

  // 1. Papier (frise + bandes) en SVG, décoratif : les valeurs sont dans le texte HTML
  const svg = svgAccessible({ largeur: LARGEUR, hauteur: HAUTEUR, id: 'dv-climat', titre: '', description: '' });
  svg.setAttribute('aria-hidden', 'true');
  svg.removeAttribute('role');
  svg.classList.add('dv-climat__papier');
  piste.append(svg);

  const frise = [];
  for (let x = FRISE.debut, i = 0; x < LARGEUR; x += FRISE.morceau - 14, i++) {
    frise.push(
      bandePapier(svg, {
        x,
        y: FRISE.y,
        largeur: Math.min(FRISE.morceau, LARGEUR - x),
        hauteur: FRISE.hauteur,
        couleur: 'var(--paper-2, #ebe3d4)',
        graine: 100 + i,
        boutsDechires: true,
        classe: 'dv-climat__frise',
      }),
    );
  }

  const etapes = ETAPES.map((e, i) => {
    const valeur = a09.valeurs[e.indice];
    const bande = bandePapier(svg, {
      x: e.x,
      y: BANDE.y,
      largeur: valeur * PX_PAR_POINT,
      hauteur: BANDE.hauteur,
      couleur: e.couleur ?? 'var(--climat-2)', // même série que la production, en plus clair (gris = lu comme image cassée)
      graine: 10 + i,
      classe: 'dv-climat__bande',
    });
    bande.dataset.valeur = valeur;

    const bloc = document.createElement('div');
    bloc.className = 'dv-climat__etape';
    const suivant = ETAPES[i + 1]?.x ?? LARGEUR - 40;
    bloc.style.left = pct(e.x, LARGEUR);
    bloc.style.top = pct(BANDE.y + BANDE.hauteur + 18, HAUTEUR);
    bloc.style.setProperty('--etape-l', suivant - e.x - 30);
    bloc.innerHTML = `
      <p class="dv-climat__valeur"><span class="dv-climat__nombre">${nombre(valeur, 1)}</span>&nbsp;%</p>
      <p class="dv-climat__libelle">${e.libelle}</p>`;
    piste.append(bloc);
    return {
      ...e,
      valeur,
      bande,
      bloc,
      nombre: bloc.querySelector('.dv-climat__nombre'),
      libelle: bloc.querySelector('.dv-climat__libelle'),
    };
  });

  // 2. Objets en papier
  const objets = OBJETS.map((o) => {
    const classe = `dv-climat__objet dv-climat__objet--${o.cle}`;
    return { ...o, img: o.pieces ? objetCompose(piste, o, classe) : image(piste, o, classe) };
  });
  const nuages = NUAGES.map((n) => image(piste, n, 'dv-climat__objet dv-climat__nuage'));

  // Fumée de l'usine et vapeur de la casserole : 2 bouffées de papier dans un calque
  // qui entre avec son objet (elles n'apparaissent jamais avant lui)
  FUMEES.forEach((f) => {
    const calque = document.createElement('div');
    calque.className = 'dv-climat__fumee';
    Object.assign(calque.style, { left: pct(f.x, LARGEUR), top: pct(f.y, HAUTEUR), width: pct(40, LARGEUR) });
    [0, 1].forEach(() => image(calque, { src: f.src, x: 0, y: 0, l: LARGEUR }, 'dv-climat__bouffee'));
    objets.find((o) => o.cle === f.objet).img.after(calque);
    objets.push({ cle: `fumee-${f.objet}`, etape: f.etape, img: calque });
  });

  // 3. Note méthane
  const noteMethane = document.createElement('p');
  noteMethane.className = 'dv-climat__note';
  noteMethane.style.left = pct(730, LARGEUR);
  noteMethane.style.top = pct(140, HAUTEUR);
  noteMethane.innerHTML = `Méthane : <strong>${nombre(methane)}&nbsp;%</strong> des gaz à effet de serre de notre alimentation (${a05.annee})`;
  piste.append(noteMethane);

  // 4. Source et périmètre
  noteSource(
    figure.querySelector('figcaption'),
    [
      { donnee: a09, sujet: 'Source' },
      { donnee: a05, sujet: 'Méthane' },
    ],
    `Part de chaque étape dans l'empreinte carbone de l'alimentation en France (${total} Mt CO₂e).`,
  );

  // 5. Titre de section posé sur la table, en haut à gauche de la piste (maquette)
  if (titre) {
    titre.classList.add('dv-climat__titre');
    Object.assign(titre.style, { left: pct(85, LARGEUR), top: pct(50, HAUTEUR) });
    piste.append(titre);
  }

  conteneur.append(figure);
  return { figure, piste, titre, frise, etapes, objets, nuages, noteMethane, largeur: LARGEUR };
}

/** Moment (0 → 1 du défilement) où une abscisse de piste atteint `repere` de la largeur visible. */
function instant(x, largeurPisteVue, largeurVue, repere) {
  const course = largeurPisteVue - largeurVue;
  if (course <= 0) return 0;
  return Math.min(1, Math.max(0, (x * (largeurPisteVue / LARGEUR) - repere * largeurVue) / course));
}

export function timeline(
  gsap,
  n,
  { reduced = false, largeurVue = window.innerWidth, hauteurVue = window.innerHeight } = {},
) {
  const tl = gsap.timeline({ paused: true, defaults: { overwrite: 'auto' } });
  if (reduced) return tl.set({}, {}, 1);

  const D = 10; // durée totale de référence : la timeline est pilotée par le scroll (scrub)
  const r = gsap.utils.random;
  const piste = n.piste.getBoundingClientRect();
  const largeurPisteVue = piste.width || LARGEUR;
  const quand = (x, repere, ordre = 0) => Math.max(instant(x, largeurPisteVue, largeurVue, repere) * D, ordre * 0.25);
  const objetsDe = (cle) => n.objets.filter((o) => o.etape === cle).map((o) => o.img);

  // Distances pour qu'un élément démarre entièrement hors de l'écran (au-dessus ou en dessous),
  // en supposant la piste centrée verticalement dans la section épinglée.
  const marge = Math.max(0, (hauteurVue - piste.height) / 2) + 60;
  const dessus = (el) => -(el.getBoundingClientRect().bottom - piste.top + marge);
  const dessous = (el) => piste.bottom - el.getBoundingClientRect().top + marge;

  // Frise : chaque morceau monte du bas de l'écran et se pose juste avant d'être vu (on ne voit jamais sa fin)
  n.frise.forEach((morceau, i) => {
    const x = FRISE.debut + i * (FRISE.morceau - 14);
    const t = quand(x, 1.05, i * 0.15);
    gsap.set(morceau, { y: dessous(morceau), rotation: r(-5, 5) });
    tl.to(morceau, { y: 0, rotation: 0, duration: 0.5, ease: stopEase(0.5) }, t).add(
      jitter(gsap, morceau, 0.17),
      t + 0.5,
    );
  });

  // Étapes : l'objet descend du haut de l'écran en stop-motion et se pose, la bande monte du bas
  // roulée puis se déroule, le chiffre compte, le libellé apparaît.
  n.etapes.forEach((e, i) => {
    const t = quand(e.x, 0.95, i);
    const objets = objetsDe(e.cle);
    objets.forEach((o) =>
      gsap.set(o, { y: dessus(o), x: r(-60, 60), rotation: r(-14, 14), transformOrigin: '50% 100%' }),
    );
    gsap.set(e.bande, { y: dessous(e.bande), scaleX: 0.08, transformOrigin: '0% 50%' });
    gsap.set(e.bloc, { opacity: 0, y: 24 });
    tl.to(objets, { y: 0, x: 0, rotation: 0, duration: 0.7, ease: stopEase(0.7), stagger: 0.15 }, t)
      .add(jitter(gsap, objets, 0.25), t + 0.7)
      .to(e.bande, { y: 0, duration: 0.4, ease: stopEase(0.4) }, t + 0.35)
      .to(e.bande, { scaleX: 1, duration: 0.6, ease: stopEase(0.6) }, t + 0.8)
      .to(e.bloc, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }, t + 0.8)
      .fromTo(
        e.nombre,
        { textContent: 0 },
        {
          textContent: e.valeur,
          duration: 0.6,
          ease: 'power2.out',
          modifiers: { textContent: (v) => nombre(Number(v), 1) },
        },
        t + 0.8,
      );
  });

  // Panier : la salade, la carotte puis la tomate tombent dedans, une fois le panier posé
  const legumes = n.objets.find((o) => o.cle === 'panier').img.pieces;
  const tp = quand(ETAPES.find((e) => e.cle === 'distribution').x, 0.95, 3) + 0.75;
  // Invisibles tant qu'ils ne tombent pas (sinon la tomate flottait seule au-dessus du panier)
  gsap.set([legumes.salade, legumes.carotte, legumes.tomate], { y: -260, autoAlpha: 0 });
  tl.to([legumes.salade, legumes.carotte, legumes.tomate], { autoAlpha: 1, duration: 0.01, stagger: 0.2 }, tp).to(
    [legumes.salade, legumes.carotte, legumes.tomate],
    { y: 0, duration: 0.4, ease: stopEase(0.4), stagger: 0.2 },
    tp,
  );

  // Voiture : une fois garée, la portière s'ouvre et le sac de courses est posé
  const voiture = n.objets.find((o) => o.cle === 'trajet').img.pieces;
  const tv = quand(ETAPES.find((e) => e.cle === 'trajets').x, 0.95, 4) + 0.75;
  gsap.set(voiture.portiere, { opacity: 0 });
  gsap.set(voiture.sac, { y: -300 });
  tl.set(voiture.portiere, { opacity: 1 }, tv)
    .set(voiture.voiture, { opacity: 0 }, tv)
    .to(voiture.sac, { y: 0, duration: 0.4, ease: stopEase(0.4) }, tv + 0.1);

  // Méthane : les nuages entrent par le haut, au-dessus du champ
  const tm = quand(560, 0.95, 1) + 0.4;
  n.nuages.forEach((nuage) => gsap.set(nuage, { y: dessus(nuage), x: r(80, 200), rotation: r(-20, 20) }));
  gsap.set(n.noteMethane, { opacity: 0, y: 16 });
  tl.to(n.nuages, { y: 0, x: 0, rotation: 0, duration: 0.7, ease: stopEase(0.7), stagger: 0.12 }, tm).to(
    n.noteMethane,
    { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' },
    tm + 0.8,
  );

  // Assiette en fin de piste
  const assiette = objetsDe('fin');
  const ta = quand(2800, 1, ETAPES.length);
  assiette.forEach((o) => gsap.set(o, { y: dessus(o), rotation: r(-25, 25), transformOrigin: '50% 50%' }));
  tl.to(assiette, { y: 0, rotation: 0, duration: 0.7, ease: stopEase(0.7) }, ta).add(
    jitter(gsap, assiette, 0.25),
    ta + 0.7,
  );

  return tl.set({}, {}, D);
}

/** Petites animations « de vie », en boucle, actives seulement quand l'élément est à l'écran. */
export function vie(gsap, n, { reduced = false } = {}) {
  if (reduced) return { detruire() {} };
  const r = gsap.utils.random;
  const boucles = [];
  const ajouter = (cible, tl) => boucles.push({ cible, tl });
  const objet = (cle) => n.objets.find((o) => o.cle === cle)?.img.firstElementChild;

  // Bords de papier qui frémissent (alternance de variantes, opacité seulement)
  n.frise.forEach((m) => ajouter(m, fremissement(gsap, [m])));
  n.etapes.forEach((e) => ajouter(e.bande, fremissement(gsap, [e.bande])));

  // Vache : la tête broute, la queue bat (pièces séparées)
  const vache = n.objets.find((o) => o.cle === 'vache').img.pieces;
  ajouter(
    vache.tete,
    gsap
      .timeline({ repeat: -1, paused: true, repeatDelay: 0.6 })
      .to(vache.tete, { rotation: -7, y: 3, duration: 0.33, ease: 'steps(4)', transformOrigin: '85% 15%' })
      .to(vache.tete, { rotation: 0, y: 0, duration: 0.33, ease: 'steps(4)' }, '+=0.5'),
  );
  ajouter(
    vache.queue,
    gsap
      .timeline({ repeat: -1, yoyo: true, paused: true })
      .fromTo(
        vache.queue,
        { rotation: -10 },
        { rotation: 12, duration: 0.5, ease: 'steps(6)', transformOrigin: '50% 4%' },
      ),
  );

  // Panier : les légumes se tassent de temps en temps
  const panier = n.objets.find((o) => o.cle === 'panier').img.pieces;
  ajouter(
    panier.tomate,
    gsap
      .timeline({ repeat: -1, paused: true, repeatDelay: 1.4 })
      .to(panier.tomate, { y: -6, duration: 0.17, ease: 'steps(2)' })
      .to(panier.tomate, { y: 0, duration: 0.17, ease: 'steps(2)' })
      .to(panier.carotte, { y: -4, x: 2, duration: 0.17, ease: 'steps(2)' }, '+=0.3')
      .to(panier.carotte, { y: 0, x: 0, duration: 0.17, ease: 'steps(2)' }),
  );

  // Voiture garée : petit roulis, la portière bat de temps en temps
  const auto = n.objets.find((o) => o.cle === 'trajet').img.pieces;
  ajouter(
    auto.voiture,
    gsap
      .timeline({ repeat: -1, paused: true, repeatDelay: 2 })
      .set(auto.portiere, { opacity: 0 })
      .set(auto.voiture, { opacity: 1 })
      .to([auto.voiture, auto.portiere], { y: -2, duration: 0.17, ease: 'steps(1)' })
      .to([auto.voiture, auto.portiere], { y: 0, duration: 0.17, ease: 'steps(1)' })
      .set(auto.portiere, { opacity: 1 }, '+=1.2')
      .set(auto.voiture, { opacity: 0 }),
  );

  // Cuisine : le couvercle se soulève sous la vapeur
  const cuisine = n.objets.find((o) => o.cle === 'cuisiniere').img.pieces;
  ajouter(
    cuisine.couvercle,
    gsap
      .timeline({ repeat: -1, paused: true, repeatDelay: 1.2 })
      .to(cuisine.couvercle, { y: -10, rotation: 6, duration: 0.25, ease: 'steps(3)', transformOrigin: '20% 80%' })
      .to(cuisine.couvercle, { y: 0, rotation: 0, duration: 0.17, ease: 'steps(2)' }),
  );

  // Camion : la caisse tressaute
  ajouter(
    objet('camion'),
    gsap
      .timeline({ repeat: -1, paused: true, repeatRefresh: true })
      .to(objet('camion'), { y: () => r(-1.5, 0), x: () => r(-1, 1), duration: 0.17, ease: 'steps(1)' })
      .to(objet('camion'), { y: 0, x: 0, duration: 0.17, ease: 'steps(1)' }),
  );

  // Nuages de méthane : montent et gonflent (remplacé par la Lottie)
  n.nuages.forEach((calque, i) => {
    const nuage = calque.firstElementChild;
    ajouter(
      nuage,
      gsap
        .timeline({ repeat: -1, yoyo: true, paused: true, delay: i * 0.3 })
        .to(nuage, { y: -10 - i * 3, scale: 1.06, duration: 1.2, ease: 'steps(6)' }),
    );
  });

  // Fumée de l'usine et vapeur de la casserole : bouffées de papier qui montent
  n.figure.querySelectorAll('.dv-climat__fumee').forEach((calque) => {
    [...calque.children].forEach((b, k) =>
      ajouter(
        calque,
        gsap
          .timeline({ repeat: -1, paused: true, delay: k * 0.6 })
          .fromTo(
            b,
            { opacity: 0, y: 0, scale: 0.5 },
            { opacity: 1, y: -25, scale: 0.8, duration: 0.6, ease: 'steps(7)' },
          )
          .to(b, { opacity: 0, y: -55, scale: 1.1, duration: 0.6, ease: 'steps(7)' }),
      ),
    );
  });

  // Le reste respire très légèrement (sera remplacé par les animations de pièces séparées)
  ['usine', 'assiette', 'champ', 'fourchette', 'couteau'].forEach((cle) => {
    const img = objet(cle);
    ajouter(
      img,
      gsap
        .timeline({ repeat: -1, paused: true, repeatRefresh: true })
        .to(img, { rotation: () => r(-0.6, 0.6), duration: 0.5, ease: 'steps(1)', transformOrigin: '50% 100%' }),
    );
  });

  // Pause hors de l'écran : seules les boucles visibles tournent
  const io = new IntersectionObserver(
    (entrees) => {
      entrees.forEach((en) =>
        boucles.filter((b) => b.cible === en.target).forEach((b) => (en.isIntersecting ? b.tl.play() : b.tl.pause())),
      );
    },
    { rootMargin: '0px 200px' },
  );
  boucles.forEach((b) => io.observe(b.cible));

  return {
    detruire() {
      io.disconnect();
      boucles.forEach((b) => b.tl.kill());
    },
  };
}
