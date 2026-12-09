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
const OBJETS = [
  { cle: 'champ', src: 'climat/champ.webp', x: 150, y: 205, l: 400, etape: 'production' },
  { cle: 'vache', src: 'climat/vache.webp', x: 300, y: 150, l: 205, etape: 'production' },
  { cle: 'camion', src: 'climat/camion.webp', x: 975, y: 255, l: 200, etape: 'transport' },
  { cle: 'usine', src: 'climat/usine.webp', x: 1375, y: 240, l: 200, etape: 'transformation' },
  { cle: 'panier', src: 'climat/panier.webp', x: 1755, y: 250, l: 190, etape: 'distribution' },
  // Provisoire : petit panier de la maquette, remplacé par la voiture (planche de pièces en cours).
  { cle: 'trajet', src: 'climat/panier.webp', x: 2110, y: 285, l: 125, etape: 'trajets', provisoire: true },
  { cle: 'cuisiniere', src: 'climat/cuisiniere.webp', x: 2455, y: 225, l: 180, etape: 'domicile' },
  { cle: 'assiette', src: 'assiette-lentilles.webp', x: 2800, y: 215, l: 270, etape: 'fin' },
];

// Nuages de méthane au-dessus du champ (remplacés par l'animation Lottie des bulles)
const NUAGES = [
  { src: 'climat/nuage-l.webp', x: 600, y: 105, l: 120 },
  { src: 'climat/nuage-m.webp', x: 560, y: 175, l: 82 },
  { src: 'climat/nuage-s.webp', x: 625, y: 228, l: 52 },
];

const FUMEES = [
  { objet: 'usine', etape: 'transformation', x: 1503, y: 205 },
  { objet: 'cuisiniere', etape: 'domicile', x: 2515, y: 185 },
];

const pct = (v, total) => `${(v / total) * 100}%`;

/** Image positionnée dans le repère de la piste (en %, donc elle suit l'échelle). */
function image(parent, { src, x, y, l }, classe) {
  const img = document.createElement('img');
  img.src = new URL(IMG + src, import.meta.url).href;
  img.alt = '';
  img.decoding = 'async';
  img.className = classe;
  Object.assign(img.style, { left: pct(x, LARGEUR), top: pct(y, HAUTEUR), width: pct(l, LARGEUR) });
  parent.append(img);
  return img;
}

export function render(conteneur, data) {
  const a09 = donnee(data, 'A09');
  const a05 = donnee(data, 'A05');
  const methane = a05.valeurs[1]; // CO2 / CH4 / N2O
  const total = a09.unite.match(/[\d,]+/)?.[0] ?? '163,3';

  const figure = document.createElement('figure');
  figure.className = 'dataviz dv-climat';
  figure.innerHTML = `
    <p class="sr-only">Part de chaque étape, du champ à l'assiette, dans l'empreinte carbone de l'alimentation en France
      (${total} Mt CO2e, ${a09.annee}).</p>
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
      couleur: e.couleur ?? 'var(--neutre)',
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
  const objets = OBJETS.map((o) => ({ ...o, img: image(piste, o, `dv-climat__objet dv-climat__objet--${o.cle}`) }));
  const nuages = NUAGES.map((n) => image(piste, n, 'dv-climat__objet dv-climat__nuage'));

  // Fumée de l'usine et vapeur de la casserole : 2 bouffées de papier dans un calque
  // qui entre avec son objet (elles n'apparaissent jamais avant lui)
  FUMEES.forEach((f) => {
    const calque = document.createElement('div');
    calque.className = 'dv-climat__fumee';
    Object.assign(calque.style, { left: pct(f.x, LARGEUR), top: pct(f.y, HAUTEUR), width: pct(40, LARGEUR) });
    [0, 1].forEach(() => image(calque, { src: 'climat/nuage-s.webp', x: 0, y: 0, l: LARGEUR }, 'dv-climat__bouffee'));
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
    `Part de chaque étape dans l'empreinte carbone de l'alimentation en France (${total} Mt CO2e).`,
  );

  conteneur.append(figure);
  return { figure, piste, frise, etapes, objets, nuages, noteMethane, largeur: LARGEUR };
}

/** Moment (0 → 1 du défilement) où une abscisse de piste atteint `repere` de la largeur visible. */
function instant(x, largeurPisteVue, largeurVue, repere) {
  const course = largeurPisteVue - largeurVue;
  if (course <= 0) return 0;
  return Math.min(1, Math.max(0, (x * (largeurPisteVue / LARGEUR) - repere * largeurVue) / course));
}

export function timeline(gsap, n, { reduced = false, largeurVue = window.innerWidth } = {}) {
  const tl = gsap.timeline({ paused: true, defaults: { overwrite: 'auto' } });
  if (reduced) return tl.set({}, {}, 1);

  const D = 10; // durée totale de référence : la timeline est pilotée par le scroll (scrub)
  const largeurPisteVue = n.piste.getBoundingClientRect().width || LARGEUR;
  const quand = (x, repere, ordre = 0) => Math.max(instant(x, largeurPisteVue, largeurVue, repere) * D, ordre * 0.25);
  const objetsDe = (cle) => n.objets.filter((o) => o.etape === cle).map((o) => o.img);

  // État de départ : rien sur la table
  gsap.set(n.frise, { opacity: 0, y: -14 });
  gsap.set(
    n.objets.map((o) => o.img),
    { opacity: 0, y: -40, transformOrigin: '50% 100%' },
  );
  gsap.set(n.nuages, { opacity: 0, scale: 0.4 });
  gsap.set(
    n.etapes.map((e) => e.bande),
    { scaleX: 0, transformOrigin: '0% 50%' },
  );
  gsap.set(
    n.etapes.map((e) => e.bloc),
    { opacity: 0 },
  );
  gsap.set(n.noteMethane, { opacity: 0 });

  // Frise : chaque morceau se pose juste avant d'entrer dans le champ de vision (on ne voit jamais sa fin)
  n.frise.forEach((morceau, i) => {
    const x = FRISE.debut + i * (FRISE.morceau - 14);
    const t = quand(x, 1.05, i * 0.15);
    tl.to(morceau, { opacity: 1, y: 0, duration: 0.25, ease: stopEase(0.25) }, t).add(jitter(gsap, morceau, 0.25), t);
  });

  // Étapes : l'objet se pose, la bande se déroule, le chiffre compte, le libellé apparaît
  n.etapes.forEach((e, i) => {
    const t = quand(e.x, 0.7, i);
    const objets = objetsDe(e.cle);
    tl.to(objets, { opacity: 1, y: 0, duration: 0.33, ease: stopEase(0.33), stagger: 0.12 }, t)
      .add(jitter(gsap, objets, 0.33), t)
      .to(e.bande, { scaleX: 1, duration: 0.6, ease: stopEase(0.6) }, t + 0.2)
      .to(e.bloc, { opacity: 1, duration: 0.15 }, t + 0.2)
      .fromTo(
        e.nombre,
        { textContent: 0 },
        {
          textContent: e.valeur,
          duration: 0.6,
          ease: 'power2.out',
          modifiers: { textContent: (v) => nombre(Number(v), 1) },
        },
        t + 0.2,
      );
  });

  // Méthane, au-dessus du champ
  const tm = quand(560, 0.7, 1);
  tl.to(n.nuages, { opacity: 1, scale: 1, duration: 0.33, ease: stopEase(0.33), stagger: 0.1 }, tm).to(
    n.noteMethane,
    { opacity: 1, duration: 0.2 },
    tm + 0.3,
  );

  // Assiette en fin de piste
  const ta = quand(2800, 0.85, ETAPES.length);
  tl.to(objetsDe('fin'), { opacity: 1, y: 0, duration: 0.33, ease: stopEase(0.33) }, ta).add(
    jitter(gsap, objetsDe('fin'), 0.33),
    ta,
  );

  return tl.set({}, {}, D);
}

/** Petites animations « de vie », en boucle, actives seulement quand l'élément est à l'écran. */
export function vie(gsap, n, { reduced = false } = {}) {
  if (reduced) return { detruire() {} };
  const r = gsap.utils.random;
  const boucles = [];
  const ajouter = (cible, tl) => boucles.push({ cible, tl });
  const objet = (cle) => n.objets.find((o) => o.cle === cle)?.img;

  // Bords de papier qui frémissent (alternance de variantes, opacité seulement)
  n.frise.forEach((m) => ajouter(m, fremissement(gsap, [m])));
  n.etapes.forEach((e) => ajouter(e.bande, fremissement(gsap, [e.bande])));

  // Vache : balancement de broutage (en attendant les pièces tête / queue)
  ajouter(
    objet('vache'),
    gsap
      .timeline({ repeat: -1, paused: true, repeatRefresh: true })
      .to(objet('vache'), {
        rotation: () => r(-1.5, 1.5),
        duration: 0.5,
        ease: 'steps(2)',
        transformOrigin: '40% 100%',
      })
      .to(objet('vache'), { rotation: 0, duration: 0.5, ease: 'steps(2)' }),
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
  n.nuages.forEach((nuage, i) =>
    ajouter(
      nuage,
      gsap
        .timeline({ repeat: -1, yoyo: true, paused: true, delay: i * 0.3 })
        .to(nuage, { y: -10 - i * 3, scale: 1.06, duration: 1.2, ease: 'steps(6)' }),
    ),
  );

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
  ['panier', 'trajet', 'usine', 'cuisiniere', 'assiette', 'champ'].forEach((cle) => {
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
