// Scène 7 — +1 repas : retour au calme. L'assiette végétarienne se compose image par image,
// un jour du calendrier est entouré, puis le chiffre calculé (A17) et l'appel à l'action.
// Pied de page : liste des sources générée depuis data.json.

import { titreSection, fondPapier, image, entreePapier, NBSP } from './commun.js';
import { donnee } from '../lib/data.js';
import { nombre, noteSource, organisme } from '../lib/format.js';
import { el as svgEl } from '../lib/svg.js';

const JOURS = ['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim'];
const SEMAINES = 52;

export function init(ctx) {
  const { gsap, data, reduced } = ctx;
  const a17 = donnee(data, 'A17');
  const [, vegetarien, , , boeuf] = a17.valeurs;
  const gainAn = (boeuf - vegetarien) * SEMAINES;

  const s = document.getElementById('appel');
  s.innerHTML = `
    <h2 class="titre-section" id="titre-appel">+1 repas</h2>
    <p class="appel__sous-titre">végétarien de plus par semaine.</p>
    <div class="appel__table">
      <div class="appel__assiette" aria-hidden="true"></div>
      <div class="appel__calendrier" aria-hidden="true"><div class="appel__jours"></div></div>
      <div class="appel__texte">
        <p class="appel__phrase">Bon pour toi, léger pour la planète.</p>
        <p>Remplacer chaque semaine un repas au bœuf par un repas végétarien${NBSP}: jusqu’à <strong>${nombre(gainAn)}${NBSP}kg CO2e</strong> de moins par an.</p>
        <p class="dataviz__source appel__source"></p>
        <a class="bouton-papier appel__cta" href="#accroche"><span>Revoir le parcours</span></a>
      </div>
    </div>`;
  titreSection(ctx, s.querySelector('h2'), 'accent', 28);
  noteSource(s.querySelector('.appel__source'), [{ donnee: a17, sujet: 'Repas types' }]);
  s.querySelector('.appel__source').prepend(
    `Calcul${NBSP}: (${nombre(boeuf, 2)} − ${nombre(vegetarien, 2)}) kg × ${SEMAINES} semaines. `,
  );
  fondPapier(s.querySelector('.appel__cta'), { couleur: 'var(--accent)', graine: 140, ratio: [260, 60] });

  // Assiette qui se compose : assiette vide, puis lentilles, carottes, roquette, pain
  const zone = s.querySelector('.appel__assiette');
  const couches = [
    'aliments/assiette-vide.webp',
    'aliments/lentilles.webp',
    'aliments/carottes.webp',
    'aliments/roquette.webp',
    'aliments/pain.webp',
  ].map((src, i) => image(src, `appel__couche appel__couche--${i}`));
  zone.append(...couches);

  // Calendrier en papier : 7 jours, un jour entouré à l'encre
  const cal = s.querySelector('.appel__calendrier');
  fondPapier(cal, { graine: 150, ratio: [300, 260] });
  const jours = cal.querySelector('.appel__jours');
  JOURS.forEach((j) => jours.append(Object.assign(document.createElement('span'), { textContent: j })));
  const cercle = svgEl('svg', { viewBox: '0 0 60 60', class: 'appel__cercle' });
  const trace = svgEl(
    'path',
    {
      d: 'M30 6C48 5 56 18 54 32 52 48 38 56 24 53 10 50 4 38 7 24 10 12 22 6 36 9',
      fill: 'none',
      stroke: 'var(--accent)',
      'stroke-width': 4,
      'stroke-linecap': 'round',
    },
    cercle,
  );
  jours.children[2].append(cercle);

  if (!reduced) {
    entreePapier(ctx, couches, { trigger: zone, depuis: 'haut', start: 'top 85%', end: 'center 45%', decalage: 0.25 });
    const longueur = 180;
    gsap.set(trace, { strokeDasharray: longueur, strokeDashoffset: longueur });
    gsap.to(trace, {
      strokeDashoffset: 0,
      ease: 'steps(6)',
      scrollTrigger: { trigger: cal, start: 'top 75%', end: 'top 45%', scrub: 0.4 },
    });
  }

  // Pied de page : toutes les sources utilisées, générées depuis data.json
  const pied = document.getElementById('pied');
  const ids = data.utilisees.filter((id) => data.donnees[id]);
  const vus = new Map();
  ids.forEach((id) => {
    const d = data.donnees[id];
    const url = d.sources[0];
    if (!vus.has(url)) vus.set(url, { url, org: organisme(url), ids: [] });
    vus.get(url).ids.push(id);
  });
  pied.innerHTML = `
    <p class="pied__mention">Projet étudiant BUT MMI · données ADEME, Insee, Santé publique France. Réalisé par Eloi Chicoine et Gabriel Trottmann Barale (2026). Projet pédagogique, sans lien officiel avec l’ADEME.</p>
    <h2 class="pied__titre">Sources</h2>
    <ul class="pied__sources"></ul>
    <p class="pied__ia">Textures et objets en papier générés avec ChatGPT puis détourés ; aucune donnée n’est portée par une image générée.</p>`;
  const ul = pied.querySelector('ul');
  vus.forEach(({ url, org, ids: liste }) => {
    const li = document.createElement('li');
    const a = Object.assign(document.createElement('a'), { href: url, textContent: org, rel: 'noopener' });
    li.append(a, ` — ${liste.map((id) => data.donnees[id].indicateur.split(' (')[0]).join(' ; ')}`);
    ul.append(li);
  });
}
