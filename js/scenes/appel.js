// Scène 8 — +1 repas (maquette v2) : un curseur en papier de 1 à 7 repas végétariens par semaine
// (input range natif, accessible au clavier). Le gain se recalcule en direct :
// (bœuf − végétarien) × 52 semaines × n, d'après A17. Chaque repas choisi coche un jour du calendrier.
// Pied de page : toutes les sources réellement affichées, plus les notes de calcul (seul endroit du site
// où figurent les sources).

import { titreSection, fondPapier, image, sprite, entreePapier, NBSP } from './commun.js';
import { donnee, affichees } from '../lib/data.js';
import { nombre, organisme } from '../lib/format.js';
import { el as svgEl } from '../lib/svg.js';
import { stopEase } from '../lib/motion.js';

const JOURS = ['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim'];
const SEMAINES = 52;

/** Cercle d'encre tracé à la main autour d'un jour. */
function cercle() {
  const svg = svgEl('svg', { viewBox: '0 0 60 60', class: 'appel__cercle', 'aria-hidden': 'true' });
  const trace = svgEl(
    'path',
    {
      d: 'M30 6C48 5 56 18 54 32 52 48 38 56 24 53 10 50 4 38 7 24 10 12 22 6 36 9',
      fill: 'none',
      stroke: 'var(--accent)',
      'stroke-width': 4,
      'stroke-linecap': 'round',
      'stroke-dasharray': 180,
      'stroke-dashoffset': 180,
    },
    svg,
  );
  return { svg, trace };
}

export function init(ctx) {
  const { gsap, data, reduced } = ctx;
  const a17 = donnee(data, 'A17');
  const [, vegetarien, , , boeuf] = a17.valeurs;
  const gainRepas = (boeuf - vegetarien) * SEMAINES;

  const s = document.getElementById('appel');
  s.innerHTML = `
    <div class="appel__entete">
      <h2 class="titre-section" id="titre-appel">+1 repas</h2>
      <p class="appel__sous-titre">végétarien de plus par semaine.</p>
    </div>
    <div class="appel__scene">
      <div class="appel__assiette" aria-hidden="true"></div>
      <div class="appel__calendrier" aria-hidden="true"><div class="appel__agrafes"><i></i><i></i><i></i></div><div class="appel__jours"></div></div>
    </div>
    <div class="appel__gain etiquette-v2 etiquette-v2--grande">
      <p class="appel__nombre" aria-live="polite">−<span class="appel__n">${nombre(gainRepas)}</span>${NBSP}kg CO₂e${NBSP}/${NBSP}an</p>
      <p class="appel__texte">en remplaçant <span class="appel__nb">1 repas</span> au bœuf par un repas végétarien chaque semaine.</p>
    </div>
    <div class="appel__curseur">
      <label for="appel-repas" class="visually-hidden">Nombre de repas végétariens par semaine</label>
      <input id="appel-repas" type="range" min="1" max="7" step="1" value="1" />
      <div class="appel__crans" aria-hidden="true">${JOURS.map((_, i) => `<span>${i + 1}</span>`).join('')}</div>
    </div>
    <a class="bouton-papier appel__cta" href="#accroche"><span>Revoir le parcours</span></a>`;
  titreSection(ctx, s.querySelector('h2'), 'accent', 28);
  fondPapier(s.querySelector('.appel__gain'), { graine: 141, ratio: [700, 180] });
  fondPapier(s.querySelector('.appel__cta'), { couleur: 'var(--accent)', graine: 140, ratio: [260, 60] });

  // Assiette + fourchette (la fourchette arrive par le bord gauche)
  const zone = s.querySelector('.appel__assiette');
  const assiette = image('assiette-lentilles.webp', 'appel__plat');
  const fourchette = sprite('fourchette', 'appel__fourchette');
  zone.append(fourchette, assiette);

  // Calendrier : 7 jours, un cercle par repas choisi
  const cal = s.querySelector('.appel__calendrier');
  fondPapier(cal, { graine: 150, ratio: [320, 240] });
  const jours = cal.querySelector('.appel__jours');
  const cercles = JOURS.map((j) => {
    const span = Object.assign(document.createElement('span'), { textContent: j });
    const c = cercle();
    span.append(c.svg);
    jours.append(span);
    return c.trace;
  });

  // Curseur : rail et bouton en papier par-dessus l'input natif (qui garde le clavier et le focus)
  const curseur = s.querySelector('.appel__curseur');
  const input = curseur.querySelector('input');
  const rail = sprite('slider-rail', 'appel__rail');
  const bouton = sprite('slider-bouton', 'appel__bouton');
  curseur.prepend(rail);
  curseur.append(bouton);
  const n = s.querySelector('.appel__n');
  const nb = s.querySelector('.appel__nb');
  let dernier = 1;
  const maj = () => {
    const v = Number(input.value);
    gsap.to(bouton, { left: `${((v - 1) / 6) * 100}%`, duration: 0.25, ease: 'steps(3)' });
    nb.textContent = `${v}${NBSP}repas`;
    const etat = { x: gainRepas * dernier };
    gsap.to(etat, {
      x: gainRepas * v,
      duration: reduced ? 0 : 0.6,
      ease: 'power2.out',
      onUpdate: () => (n.textContent = nombre(etat.x)),
    });
    cercles.forEach((t, i) =>
      gsap.to(t, { strokeDashoffset: i < v ? 0 : 180, duration: reduced ? 0 : 0.4, ease: 'steps(5)' }),
    );
    dernier = v;
  };
  input.addEventListener('input', maj);
  gsap.set(bouton, { left: '0%' });

  const scene = s.querySelector('.appel__scene');
  entreePapier(ctx, assiette, { trigger: scene, depuis: 'bas', start: 'top 95%', end: 'top 45%' });
  entreePapier(ctx, fourchette, { trigger: scene, depuis: 'gauche', start: 'top 90%', end: 'top 40%' });
  entreePapier(ctx, cal, { trigger: scene, depuis: 'droite', start: 'top 95%', end: 'top 45%' });
  entreePapier(ctx, s.querySelector('.appel__gain'), { depuis: 'gauche', start: 'top 95%', end: 'top 60%' });
  entreePapier(ctx, curseur, { depuis: 'bas', start: 'top 100%', end: 'top 75%' });
  if (reduced) gsap.set(cercles[0], { strokeDashoffset: 0 });
  else
    gsap.to(cercles[0], {
      strokeDashoffset: 0,
      ease: stopEase(0.5),
      scrollTrigger: { trigger: cal, start: 'top 60%', end: 'top 35%', scrub: 0.4 },
    });

  // ---- Pied de page : sources des données affichées + notes de calcul ----
  const pied = document.getElementById('pied');
  const vus = new Map();
  [...affichees].forEach((id) => {
    const d = data.donnees[id];
    const url = d.sources[0];
    if (!vus.has(url)) vus.set(url, { url, org: organisme(url), lignes: [] });
    vus.get(url).lignes.push(`${d.indicateur.split(' (')[0]} (${d.annee})`);
  });
  pied.innerHTML = `
    <h2 class="pied__titre">Sources</h2>
    <ul class="pied__sources"></ul>
    <h3 class="pied__sous-titre">Calculs et précautions</h3>
    <ul class="pied__notes">
      <li>Gain annuel${NBSP}: (${nombre(boeuf, 2)} − ${nombre(vegetarien, 2)}) kg CO₂e × ${SEMAINES} semaines × nombre de repas remplacés.</li>
      <li>153${NBSP}g par jour${NBSP}= 56${NBSP}kg${NBSP}/${NBSP}365. « ${nombre(boeuf / vegetarien, 1)} fois moins »${NBSP}= ${nombre(boeuf, 2)}${NBSP}/${NBSP}${nombre(vegetarien, 2)}.</li>
      <li>Émissions par aliment (Agribalyse 3.2 via Impact CO2)${NBSP}: unité « kg CO₂e par kg » supposée, non écrite dans l’API.</li>
      <li>Empreinte eau (WWF 2025)${NBSP}: les types d’eau comptés ne sont pas précisés${NBSP}; elle n’est pas additionnée à la part agricole (SDES).</li>
    </ul>
    <p class="pied__mention">Projet étudiant BUT MMI · SAÉ 3.Crea.03 · 2026. Réalisé par Eloi Chicoine et Gabriel Trottmann Barale. Projet pédagogique, sans lien officiel avec l’ADEME. Illustrations en papier générées avec ChatGPT puis détourées${NBSP}; aucune donnée n’est portée par une image générée.</p>`;
  const ul = pied.querySelector('.pied__sources');
  vus.forEach(({ url, org, lignes }) => {
    const li = document.createElement('li');
    const a = Object.assign(document.createElement('a'), { href: url, textContent: org, rel: 'noopener' });
    li.append(a, ` · ${lignes.join(' ; ')}`);
    ul.append(li);
  });
}
