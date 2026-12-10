// Dataviz 01 bis — question avant la piste Climat (cahier §4 bis, validée le 10 déc. 2026).
// « Dans l'empreinte carbone de ce que tu manges, qu'est-ce qui pèse le plus ? »
// Au clic, la feuille crème se déchire en deux en stop-motion (12 i/s, 0,8 s) et révèle la feuille
// Climat avec l'explication. Même explication pour les deux choix, seule l'accroche change.
//
// Contrat :
//   render(el, data, { graine })               → dessine les deux feuilles, renvoie les nœuds
//   timeline(gsap, noeuds, { reduced, graine }) → la déchirure, en pause (construite au moment du clic,
//                                                 car le tracé dépend de la taille de la feuille)
//   brancher(gsap, noeuds, { reduced })         → boutons, déchirure automatique au défilement ;
//                                                 renvoie { dechirer(choix), reinitialiser(), etat }
// Garde-fous : réponse présente dans le DOM dès le départ (sous la feuille), vrais <button> avec
// aria-pressed, zone de réponse en aria-live, aucun épinglage, rien de bloqué plus de 1,2 s.

import { donnee } from '../lib/data.js';
import { nombre, noteSource } from '../lib/format.js';
import { aleatoire, cheminBande } from '../lib/paper.js';
import { el as svgEl } from '../lib/svg.js';
import { MOTION, jitter } from '../lib/motion.js';

const NBSP = ' ';
const QUESTION = `Dans l’empreinte carbone de ce que tu manges, qu’est-ce qui pèse le plus${NBSP}?`;
const CHOIX = {
  transport: { libelle: 'Le transport', accroche: 'Pas tout à fait.', rappel: 'le transport' },
  production: { libelle: 'La production', accroche: 'Bien vu.', rappel: 'la production' },
};
const DUREE = 0.8; // déchirure : 0,8 s maximum (cahier §4 bis)

/** Bouton en papier déchiré : fond SVG généré (couleur accent + frange), vrai <button> par-dessus. */
function bouton(cle, graine) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'dv-question__bouton';
  b.dataset.choix = cle;
  b.setAttribute('aria-pressed', 'false');
  const svg = svgEl('svg', {
    viewBox: '0 0 240 60',
    preserveAspectRatio: 'none',
    'aria-hidden': 'true',
    class: 'dv-question__bouton-papier',
  });
  const contour = (g, amplitude) =>
    cheminBande({ x: 4, y: 4, largeur: 232, hauteur: 52, graine: g, amplitude, pas: 9, boutsDechires: true });
  svgEl('path', { d: contour(graine + 1, 2.6), fill: 'var(--shadow)', transform: 'translate(2 3)' }, svg);
  svgEl('path', { d: contour(graine + 1, 2.6), fill: 'var(--fringe)' }, svg);
  svgEl(
    'path',
    {
      d: cheminBande({
        x: 7,
        y: 7,
        largeur: 226,
        hauteur: 46,
        graine: graine + 2,
        amplitude: 1.8,
        pas: 9,
        boutsDechires: true,
      }),
      fill: 'var(--accent)',
    },
    svg,
  );
  const texte = document.createElement('span');
  texte.textContent = CHOIX[cle].libelle;
  b.append(svg, texte);
  return b;
}

export function render(conteneur, data, { graine = Math.floor(Math.random() * 1e9) } = {}) {
  const a09 = donnee(data, 'A09');
  const a26 = donnee(data, 'A26');
  const [production, transport] = a09.valeurs; // ordre A09 : production / transport / …
  const [transportMin, transportMax] = a26.valeurs;

  const bloc = document.createElement('div');
  bloc.className = 'dv-question';
  bloc.innerHTML = `
    <div class="dv-question__feuille">
      <div class="dv-question__contenu">
        <p class="dv-question__amorce">Avant d’avancer, une question.</p>
        <h2 class="dv-question__question" id="dv-question-titre"></h2>
        <div class="dv-question__boutons" role="group" aria-labelledby="dv-question-titre"></div>
        <p class="dv-question__indice">Pas d’avis${NBSP}? Continue à descendre, la réponse s’affichera.</p>
      </div>
    </div>
    <div class="dv-question__dessous">
      <div class="dv-question__reponse" aria-live="polite" tabindex="-1">
        <p class="dv-question__rappel"></p>
        <p class="dv-question__accroche"></p>
        <h3 class="dv-question__titre">La production, de loin.</h3>
        <p class="dv-question__texte"></p>
        <p class="dataviz__source dv-question__source"></p>
        <p class="dv-question__suite"><span aria-hidden="true">↓ </span>Climat${NBSP}: du champ à l’assiette</p>
      </div>
    </div>`;
  bloc.querySelector('.dv-question__question').textContent = QUESTION;
  bloc.querySelector('.dv-question__texte').textContent =
    `${nombre(production, 1)}${NBSP}% de l’empreinte de notre alimentation vient des champs et des élevages. ` +
    `Le transport des marchandises n’en pèse que ${nombre(transport, 1)}${NBSP}%. ` +
    `Pour un produit, le transport compte en général pour ${nombre(transportMin)} à ${nombre(transportMax)}${NBSP}%.`;
  noteSource(bloc.querySelector('.dv-question__source'), [
    { donnee: a09, sujet: 'Sources' },
    { donnee: a26, sujet: 'Transport d’un produit' },
  ]);
  const groupe = bloc.querySelector('.dv-question__boutons');
  const boutons = ['transport', 'production'].map((cle, i) => {
    const b = bouton(cle, graine + i * 10);
    groupe.append(b);
    return b;
  });

  conteneur.append(bloc);
  return {
    bloc,
    feuille: bloc.querySelector('.dv-question__feuille'),
    reponse: bloc.querySelector('.dv-question__reponse'),
    rappel: bloc.querySelector('.dv-question__rappel'),
    accroche: bloc.querySelector('.dv-question__accroche'),
    boutons,
    graine,
  };
}

/** Tracé de la déchirure : marche aléatoire de haut en bas, légèrement en biais, grain fin. */
function tracer(W, H, graine) {
  const r = aleatoire(graine);
  const u = (a, b) => a + r() * (b - a);
  const amp = W * 0.035;
  const pts = [];
  let y = 0;
  let derive = 0;
  while (y < H) {
    const base = W * (0.56 - 0.12 * (y / H));
    derive = Math.max(-amp, Math.min(amp, derive + u(-amp * 0.25, amp * 0.25)));
    pts.push([base + derive + u(-2.5, 2.5), y]);
    y += u(5, 11);
  }
  pts.push([W * 0.44 + derive, H]);
  // Frange fibreuse : 6 à 14 px, avec des pointes intercalées
  const fibres = (sens) =>
    pts.flatMap(([x, py], i) => {
      const suivant = pts[i + 1];
      const p = [[x + sens * u(6, 14), py]];
      if (suivant) p.push([(x + suivant[0]) / 2 + sens * u(4, 16), (py + suivant[1]) / 2]);
      return p;
    });
  const chemin = (liste) => 'M' + liste.map(([x, py]) => `${x.toFixed(1)} ${py.toFixed(1)}`).join('L') + 'Z';
  const xs = pts.map(([x]) => x);
  return {
    gauche: chemin([[0, 0], ...pts, [0, H]]),
    droite: chemin([[W, 0], ...pts, [W, H]]),
    frangeGauche: chemin([[0, 0], ...fibres(1), [0, H]]),
    frangeDroite: chemin([[W, 0], ...fibres(-1), [W, H]]),
    xMin: Math.min(...xs),
    xMax: Math.max(...xs),
    basX: pts.at(-1)[0],
  };
}

/** Une moitié : frange + ombre (SVG) sous une copie visuelle de la feuille découpée en clip-path. */
function moitie(n, cote, t, W, H) {
  const m = document.createElement('div');
  m.className = `dv-question__moitie dv-question__moitie--${cote}`;
  m.setAttribute('aria-hidden', 'true');
  m.inert = true;
  const interieur = document.createElement('div');
  interieur.className = 'dv-question__moitie-interieur';
  const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: 'dv-question__frange' });
  const frange = cote === 'gauche' ? t.frangeGauche : t.frangeDroite;
  svgEl('path', { d: frange, fill: 'var(--shadow)', transform: 'translate(2 3)' }, svg);
  svgEl('path', { d: frange, fill: 'var(--fringe)' }, svg);
  const copie = n.feuille.cloneNode(true);
  copie.classList.add('dv-question__copie');
  copie.removeAttribute('style'); // la feuille d'origine peut déjà être masquée par GSAP
  copie.removeAttribute('id');
  copie.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id'));
  copie.style.clipPath = `path('${cote === 'gauche' ? t.gauche : t.droite}')`;
  interieur.append(svg, copie);
  m.append(interieur);
  n.bloc.append(m);
  return { m, interieur };
}

/**
 * Déchirure en stop-motion. Phase 1 (3 paliers) : la fente s'ouvre du haut, les moitiés pivotent
 * autour du bas de la déchirure. Phase 2 (7 paliers) : elles s'écartent et s'inclinent vers les bords.
 * En prefers-reduced-motion : simple fondu de la feuille.
 */
export function timeline(gsap, n, { reduced = false, graine = n.graine } = {}) {
  const tl = gsap.timeline({ paused: true });
  n.bloc.querySelectorAll('.dv-question__moitie').forEach((m) => m.remove());
  if (reduced) {
    return tl.to(n.feuille, { autoAlpha: 0, duration: 0.3, ease: 'none' });
  }
  const W = n.feuille.clientWidth;
  const H = n.feuille.clientHeight;
  const t = tracer(W, H, graine);
  const g = moitie(n, 'gauche', t, W, H);
  const d = moitie(n, 'droite', t, W, H);
  const mobile = W < 600;
  const bord = mobile ? 22 : W * 0.12; // largeur de feuille qui reste visible au bord de l'écran
  const milieu = (t.xMin + t.xMax) / 2; // la déchirure est en biais : on cale son milieu
  const dxG = -(milieu + 14 - bord);
  const dxD = W - bord - (milieu - 14);
  const pivot = `${t.basX}px ${H}px`;
  const pas = (duree) => `steps(${Math.max(1, Math.round(duree * MOTION.fps))})`;

  gsap.set([g.m, d.m], { autoAlpha: 0, x: 0, rotation: 0, transformOrigin: pivot });
  tl.set([g.m, d.m], { autoAlpha: 1 }, 0)
    .set(n.feuille, { autoAlpha: 0 }, 0)
    // 1. la fente s'ouvre (0,25 s)
    .to(g.m, { rotation: -1.4, duration: 0.25, ease: pas(0.25) }, 0)
    .to(d.m, { rotation: 1.4, duration: 0.25, ease: pas(0.25) }, 0)
    // 2. les moitiés s'écartent et s'inclinent (0,55 s)
    .to(g.m, { x: dxG, rotation: mobile ? -1.5 : -4, duration: DUREE - 0.25, ease: pas(DUREE - 0.25) }, 0.25)
    .to(d.m, { x: dxD, rotation: mobile ? 1.5 : 4, duration: DUREE - 0.25, ease: pas(DUREE - 0.25) }, 0.25)
    .add(jitter(gsap, [g.interieur, d.interieur], DUREE - 0.25), 0.25);
  return tl;
}

/** Branche les boutons et la déchirure automatique ; renvoie de quoi piloter la scène (lab, E5). */
export function brancher(gsap, n, { reduced = false } = {}) {
  const etat = { choix: null, dechiree: false, tl: null };

  function dechirer(choix, { instantane = false } = {}) {
    if (etat.dechiree) return;
    etat.dechiree = true;
    etat.choix = choix;
    n.bloc.classList.add('dv-question--dechiree');
    if (choix) {
      n.bloc.classList.add('dv-question--repondu');
      n.boutons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.choix === choix)));
      n.rappel.textContent = `Ta réponse${NBSP}: ${CHOIX[choix].rappel}`;
      n.accroche.textContent = CHOIX[choix].accroche;
    }
    etat.tl = timeline(gsap, n, { reduced });
    if (instantane) etat.tl.progress(1);
    else etat.tl.play();
    // Les boutons disparaissent avec la feuille : le focus passe à la réponse
    if (choix) n.reponse.focus({ preventScroll: true });
  }

  n.boutons.forEach((b) => b.addEventListener('click', () => dechirer(b.dataset.choix)));

  // Passage sans répondre : la feuille se déchire quand elle sort de l'écran par le haut
  const io = new IntersectionObserver(([entree]) => {
    if (!entree.isIntersecting && entree.boundingClientRect.top < 0) dechirer(null, { instantane: true });
  });
  io.observe(n.bloc);

  // Si la taille change après la déchirure, on recalcule l'état final (tracé et écartement en px).
  // ResizeObserver se déclenche aussi à l'observation : on ignore tant que la taille ne change pas.
  let attente;
  let taille = `${n.bloc.clientWidth}x${n.bloc.clientHeight}`;
  const ro = new ResizeObserver(() => {
    const t = `${n.bloc.clientWidth}x${n.bloc.clientHeight}`;
    if (t === taille) return;
    taille = t;
    if (!etat.dechiree) return;
    clearTimeout(attente);
    attente = setTimeout(() => {
      etat.tl?.kill();
      etat.tl = timeline(gsap, n, { reduced });
      etat.tl.progress(1);
    }, 150);
  });
  ro.observe(n.bloc);

  function reinitialiser() {
    etat.tl?.kill();
    etat.dechiree = false;
    etat.choix = null;
    n.bloc.querySelectorAll('.dv-question__moitie').forEach((m) => m.remove());
    n.bloc.classList.remove('dv-question--dechiree', 'dv-question--repondu');
    gsap.set(n.feuille, { clearProps: 'all' });
    n.boutons.forEach((b) => b.setAttribute('aria-pressed', 'false'));
    n.rappel.textContent = '';
    n.accroche.textContent = '';
  }

  return {
    dechirer,
    reinitialiser,
    etat,
    detruire() {
      io.disconnect();
      ro.disconnect();
      etat.tl?.kill();
    },
  };
}
