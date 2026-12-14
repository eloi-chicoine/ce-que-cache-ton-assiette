// Outils partagés par les scènes du site (E5) : titres en tuiles, fonds de papier déchiré,
// entrées en stop-motion pilotées par le défilement, images.

import { titrePapier, assembler } from '../lib/titre-papier.js';
import { cheminBande } from '../lib/paper.js';
import { el as svgEl } from '../lib/svg.js';
import { stopEase, jitter } from '../lib/motion.js';

export const NBSP = ' ';
const IMG = new URL('../../assets/img/', import.meta.url).href;
export const img = (chemin) => IMG + chemin;

/** Titre de section en tuiles, assemblé quand il atteint 70 % de l'écran (tokens §5). */
export function titreSection({ gsap, ScrollTrigger, reduced }, h, couleur, graine = 1) {
  titrePapier(h, { couleur, graine });
  const tl = assembler(gsap, h, { reduced });
  if (reduced) return tl;
  ScrollTrigger.create({ trigger: h, start: 'top 70%', once: true, onEnter: () => tl.play() });
  gsap.set(h.querySelectorAll('.titre-papier__tuile'), { opacity: 0 });
  tl.eventCallback('onStart', () => gsap.set(h.querySelectorAll('.titre-papier__tuile'), { opacity: 1 }));
  return tl;
}

/**
 * Fond de papier déchiré (ombre décalée + frange + aplat) glissé derrière un bloc HTML.
 * Le bloc doit être en position relative ; le fond s'étire à sa taille.
 */
export function fondPapier(bloc, { couleur = 'var(--fringe)', graine = 1, ratio = [400, 260] } = {}) {
  const [W, H] = ratio;
  const svg = svgEl('svg', {
    viewBox: `-6 -6 ${W + 12} ${H + 12}`,
    preserveAspectRatio: 'none',
    'aria-hidden': 'true',
    class: 'fond-papier',
  });
  const contour = (g, a, m) =>
    cheminBande({
      x: m,
      y: m,
      largeur: W - 2 * m,
      hauteur: H - 2 * m,
      graine: g,
      amplitude: a,
      pas: 10,
      boutsDechires: true,
    });
  svgEl('path', { d: contour(graine, 3, 0), fill: 'var(--shadow)', transform: 'translate(3 4)' }, svg);
  svgEl('path', { d: contour(graine, 3, 0), fill: 'var(--fringe)' }, svg);
  svgEl('path', { d: contour(graine + 5, 2, 5), fill: couleur }, svg);
  bloc.prepend(svg);
  return svg;
}

/** Image décorative (alt vide), dans un calque qui peut être animé séparément. */
export function image(src, classe = '', { largeur } = {}) {
  const calque = document.createElement('div');
  calque.className = `objet ${classe}`.trim();
  const i = document.createElement('img');
  i.src = img(src);
  i.alt = '';
  i.decoding = 'async';
  if (largeur) calque.style.width = largeur;
  calque.append(i);
  return calque;
}

/** Position verticale dans le document, sans tenir compte des transformations en cours. */
function hautDocument(el) {
  if (!(el instanceof HTMLElement)) {
    // SVG : pas d'offsetTop, on se cale sur le parent HTML
    const p = el.parentElement;
    return hautDocument(p) + el.getBoundingClientRect().top - p.getBoundingClientRect().top;
  }
  let y = 0;
  for (let n = el; n; n = n.offsetParent) y += n.offsetTop;
  return y;
}
function gaucheDocument(el) {
  if (!(el instanceof HTMLElement)) {
    const p = el.parentElement;
    return gaucheDocument(p) + el.getBoundingClientRect().left - p.getBoundingClientRect().left;
  }
  let x = 0;
  for (let n = el; n; n = n.offsetParent) x += n.offsetLeft;
  return x;
}

/**
 * Entrée en stop-motion d'éléments papier depuis l'extérieur de l'écran, pilotée par le défilement
 * avec un léger retard (scrub 0,4). `depuis` : 'haut' | 'bas' | 'gauche' | 'droite'.
 * Le point de départ est calculé pour que l'élément soit réellement hors de l'écran au moment où
 * l'animation commence (et pas seulement décalé d'une hauteur d'écran, ce qui le ferait apparaître
 * dans la section précédente). Recalculé à chaque rafraîchissement de ScrollTrigger.
 */
export function entreePapier(
  { gsap, reduced },
  cibles,
  { trigger, depuis = 'haut', start = 'top 80%', end = 'top 30%', decalage = 0.15 } = {},
) {
  const liste = gsap.utils.toArray(cibles);
  if (reduced || !liste.length) return null;
  const declencheur = trigger ?? liste[0];
  const fraction = (parseFloat(start.split(' ')[1]) || 80) / 100; // « top 80% » → 0,8
  const r = gsap.utils.random;
  const vertical = depuis === 'haut' || depuis === 'bas';
  const taille = (c) =>
    c instanceof HTMLElement
      ? [c.offsetWidth, c.offsetHeight]
      : [c.getBoundingClientRect().width, c.getBoundingClientRect().height];
  const horsEcran = (c) => {
    const [lw, lh] = taille(c);
    if (vertical) {
      // haut de l'élément dans l'écran au moment où l'animation démarre
      const haut = fraction * window.innerHeight + (hautDocument(c) - hautDocument(declencheur));
      return depuis === 'haut' ? -(haut + lh + 60) : window.innerHeight - haut + 60;
    }
    const gauche = gaucheDocument(c);
    return depuis === 'gauche' ? -(gauche + lw + 60) : window.innerWidth - gauche + 60;
  };
  const tl = gsap.timeline({
    scrollTrigger: { trigger: declencheur, start, end, scrub: 0.4, invalidateOnRefresh: true },
  });
  liste.forEach((c, i) => {
    const axe = vertical ? 'y' : 'x';
    // Invisible tant que son entrée n'a pas commencé (sinon il resterait visible plus haut dans la page)
    tl.fromTo(c, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.001, immediateRender: true }, i * decalage);
    tl.fromTo(
      c,
      { [axe]: () => horsEcran(c), rotation: r(-14, 14) },
      { [axe]: 0, rotation: 0, duration: 0.6, ease: stopEase(0.6), immediateRender: true },
      i * decalage,
    ).add(jitter(gsap, c, 0.17), i * decalage + 0.6);
  });
  return tl;
}

/** Compteur fluide déclenché quand l'élément entre à l'écran ; le nombre final est déjà dans le HTML. */
export function compteur(
  { gsap, ScrollTrigger, reduced },
  el,
  valeur,
  { decimales = 0, prefixe = '', suffixe = '' } = {},
) {
  if (reduced) return;
  const fmt = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: decimales, maximumFractionDigits: decimales });
  const etat = { v: 0 };
  const final = el.textContent;
  ScrollTrigger.create({
    trigger: el,
    start: 'top 85%',
    once: true,
    onEnter: () =>
      gsap.to(etat, {
        v: valeur,
        duration: 1.2,
        ease: 'power2.out',
        onUpdate: () => (el.textContent = prefixe + fmt.format(etat.v) + suffixe),
        onComplete: () => (el.textContent = final),
      }),
  });
}

/** Paliers de stop-motion « sur place » (petit tremblé à l'arrivée), pour un élément déjà en place. */
export function poser(gsap, cibles, duree = 0.25) {
  return jitter(gsap, cibles, duree);
}

/** Sprite de la maquette v2 (assets/img/v2/<nom>.webp), dans un calque animable. */
export function sprite(nom, classe = '') {
  return image(`v2/${nom}.webp`, classe);
}

/**
 * Entrée par le côté le plus proche : chaque élément arrive du bord gauche ou droit de l'écran
 * selon la moitié où il se pose (les éléments centraux alternent). Même mécanique que entreePapier.
 */
export function entreeCotes(ctx, cibles, opts = {}) {
  const liste = ctx.gsap.utils.toArray(cibles);
  const gauche = [];
  const droite = [];
  liste.forEach((c, i) => {
    const r = c.getBoundingClientRect();
    const milieu = r.left + r.width / 2;
    const centre = window.innerWidth / 2;
    if (Math.abs(milieu - centre) < 40) (i % 2 ? droite : gauche).push(c);
    else (milieu < centre ? gauche : droite).push(c);
  });
  return [
    entreePapier(ctx, gauche, { ...opts, depuis: 'gauche' }),
    entreePapier(ctx, droite, { ...opts, depuis: 'droite' }),
  ];
}

/**
 * Sortie d'une zone cachée : l'élément part du centre d'un « cache » posé devant lui
 * (assiette, poubelle, bande de papier…), réduit, puis glisse jusqu'à sa place en paliers.
 * Le cache doit être au-dessus dans l'empilement (z-index) : on ne voit l'élément qu'en sortant.
 */
export function surgirDe(
  { gsap, reduced },
  cibles,
  cache,
  { trigger, start = 'top 75%', end = 'top 30%', decalage = 0.12, echelle = 0.55 } = {},
) {
  const liste = gsap.utils.toArray(cibles);
  if (reduced || !liste.length) return null;
  const centre = (e) => {
    // centre sans transformations : on remonte la chaîne offsetParent
    let x = e.offsetWidth / 2;
    let y = e.offsetHeight / 2;
    for (let n = e; n; n = n.offsetParent) {
      x += n.offsetLeft;
      y += n.offsetTop;
    }
    return { x, y };
  };
  const tl = gsap.timeline({
    scrollTrigger: { trigger: trigger ?? cache, start, end, scrub: 0.4, invalidateOnRefresh: true },
  });
  liste.forEach((c, i) => {
    const t = i * decalage;
    tl.fromTo(
      c,
      {
        x: () => centre(cache).x - centre(c).x,
        y: () => centre(cache).y - centre(c).y,
        scale: echelle,
        rotation: gsap.utils.random(-25, 25),
      },
      { x: 0, y: 0, scale: 1, rotation: 0, duration: 0.6, ease: stopEase(0.6), immediateRender: true },
      t,
    ).add(jitter(gsap, c, 0.17), t + 0.6);
  });
  return tl;
}

/** Fente : l'élément monte depuis l'intérieur d'un conteneur à overflow masqué (bande de papier). */
export function fente({ gsap, reduced }, cibles, { trigger, start = 'top 80%', end = 'top 45%', decalage = 0.1 } = {}) {
  const liste = gsap.utils.toArray(cibles);
  if (reduced || !liste.length) return null;
  const tl = gsap.timeline({ scrollTrigger: { trigger: trigger ?? liste[0], start, end, scrub: 0.4 } });
  liste.forEach((c, i) =>
    tl.fromTo(
      c,
      { yPercent: 110 },
      { yPercent: 0, duration: 0.5, ease: stopEase(0.5), immediateRender: true },
      i * decalage,
    ),
  );
  return tl;
}

/** Décalage vertical qui place un élément juste au-dessus du bord haut de sa section (masquée par overflow: clip). */
export function auDessusDeLaSection(el, section) {
  // taille réservée même si l'image n'est pas encore chargée (largeur fixée en CSS)
  return -(hautDocument(el) - hautDocument(section) + Math.max(el.offsetHeight, el.offsetWidth * 1.2) + 60);
}
