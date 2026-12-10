// Scène 1 — le constat : trois tickets de papier qui se posent en paliers, compteurs fluides.
// A02 empreinte par habitant (Insee 2018), A03 part dans l'empreinte (Insee 2018),
// A41 part des systèmes alimentaires dans les GES mondiaux (FAO, 2015).

import { titreSection, fondPapier, image, entreePapier, compteur, NBSP } from './commun.js';
import { donnee } from '../lib/data.js';
import { nombre, noteSource } from '../lib/format.js';

export function init(ctx) {
  const { data } = ctx;
  const a02 = donnee(data, 'A02');
  const a03 = donnee(data, 'A03');
  const a41 = donnee(data, 'A41');
  const totalHab = a03.indicateur.match(/total ([\d,]+) t/)?.[1];

  const tickets = [
    {
      d: a02,
      valeur: a02.valeurs[0],
      dec: 2,
      suffixe: `${NBSP}t`,
      texte: 'de CO2e par personne et par an : l’empreinte de ce que mange un Français.',
    },
    {
      d: a03,
      valeur: a03.valeurs[0],
      dec: 0,
      suffixe: `${NBSP}%`,
      texte: `de l’empreinte carbone d’un Français vient de son alimentation${totalHab ? ` (sur ${totalHab}${NBSP}t par an au total)` : ''}.`,
    },
    {
      d: a41,
      valeur: a41.valeurs[0],
      dec: 0,
      suffixe: `${NBSP}%`,
      texte: 'des gaz à effet de serre de la planète viennent des systèmes alimentaires.',
    },
  ];

  const s = document.getElementById('constat');
  s.innerHTML = `<h2 class="titre-section" id="titre-constat">Le constat</h2>
    <div class="constat__table"><div class="constat__tickets"></div></div>`;
  titreSection(ctx, s.querySelector('h2'), 'accent', 8);

  const zone = s.querySelector('.constat__tickets');
  const elements = tickets.map((t, i) => {
    const a = document.createElement('article');
    a.className = `ticket ticket--${i + 1}`;
    a.innerHTML = `<p class="ticket__nombre">${nombre(t.valeur, t.dec)}${t.suffixe}</p>
      <p class="ticket__texte"></p><p class="ticket__source"></p>`;
    a.querySelector('.ticket__texte').textContent = t.texte;
    noteSource(a.querySelector('.ticket__source'), [t.d]);
    fondPapier(a, { graine: 70 + i, ratio: [360, 220] });
    zone.append(a);
    compteur(ctx, a.querySelector('.ticket__nombre'), t.valeur, { decimales: t.dec, suffixe: t.suffixe });
    return a;
  });
  const assiette = image('assiette-lentilles.webp', 'constat__assiette');
  s.querySelector('.constat__table').append(assiette);

  entreePapier(ctx, elements, { trigger: zone, depuis: 'bas', start: 'top 95%', end: 'top 35%', decalage: 0.25 });
  entreePapier(ctx, assiette, { trigger: zone, depuis: 'haut', start: 'top 95%', end: 'top 40%' });
}
