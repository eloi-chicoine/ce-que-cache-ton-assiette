// Scène 6 — tes leviers : section horizontale épinglée, 3 panneaux.
// 1. Simulateur de repas (A17, repas types ADEME / Agribalyse 3.2) : repas de départ au choix,
//    résultat « jusqu'à » ; 2. cantines (X13, objectifs EGalim) ; 3. vacances (X21, Insee 2023).

import { titreSection, fondPapier, image, NBSP } from './commun.js';
import { donnee } from '../lib/data.js';
import { nombre, noteSource } from '../lib/format.js';
import { bandePapier } from '../lib/paper.js';
import { el as svgEl } from '../lib/svg.js';
import { stopEase, jitter } from '../lib/motion.js';

// Ordre de A17 : végétalien / végétarien / poulet / porc / bœuf
const DEPARTS = [
  { cle: 'boeuf', libelle: 'Bœuf', indice: 4, sprite: 'aliments/steak.webp' },
  { cle: 'porc', libelle: 'Porc', indice: 3, sprite: 'aliments/jambon.webp' },
  { cle: 'poulet', libelle: 'Poulet', indice: 2, sprite: 'aliments/poulet.webp' },
];

function barreObjectif(parent, { valeur, objectif, couleur, graine }) {
  const L = 560;
  const svg = svgEl('svg', { viewBox: `-4 -14 ${L + 16} 70`, class: 'leviers__barre', 'aria-hidden': 'true' });
  svgEl(
    'rect',
    { x: 0, y: 8, width: L, height: 30, fill: 'none', stroke: 'var(--ink-2)', 'stroke-dasharray': '3 5' },
    svg,
  );
  const b = bandePapier(svg, { x: 0, y: 8, largeur: (valeur / 100) * L, hauteur: 30, couleur, graine });
  svgEl(
    'path',
    {
      d: `M${(objectif / 100) * L} -8 L${(objectif / 100) * L} 52`,
      stroke: 'var(--ink)',
      'stroke-width': 3,
      'stroke-linecap': 'round',
    },
    svg,
  );
  svgEl(
    'text',
    { x: (objectif / 100) * L + 6, y: -1, class: 'dataviz__label', text: `objectif ${nombre(objectif)}${NBSP}%` },
    svg,
  );
  parent.prepend(svg);
  return b;
}

export function init(ctx) {
  const { gsap, ScrollTrigger, data, reduced } = ctx;
  const a17 = donnee(data, 'A17');
  const x13 = donnee(data, 'X13');
  const x21 = donnee(data, 'X21');
  const [, vegetarien] = a17.valeurs;
  const objectifs = (x13.indicateur.match(/objectifs EGalim : (\d+) \/ (\d+)/) ?? []).slice(1).map(Number);
  const partTourisme = Number(
    String(x21.precision)
      .replace(',', '.')
      .replace(/[^\d.]/g, ''),
  );

  const s = document.getElementById('leviers');
  s.innerHTML = `
    <div class="leviers__piste">
      <section class="leviers__panneau leviers__panneau--repas" aria-labelledby="titre-leviers">
        <h2 class="titre-section" id="titre-leviers">Tes leviers</h2>
        <p class="leviers__question" id="leviers-depart">Ton repas de départ${NBSP}:</p>
        <div class="selecteur leviers__departs" role="group" aria-labelledby="leviers-depart"></div>
        <div class="leviers__tapis">
          <div class="leviers__plat leviers__plat--depart"><div class="leviers__assiette"></div><p class="etiquette-valeur"><b class="leviers__v-depart"></b> kg CO₂e par repas</p></div>
          <p class="leviers__fleche" aria-hidden="true">→</p>
          <div class="leviers__plat"><div class="leviers__assiette leviers__assiette--veg"></div><p class="etiquette-valeur"><b>${nombre(vegetarien, 2)}</b> kg CO₂e par repas<br><span>végétarien</span></p></div>
        </div>
        <p class="leviers__resultat" aria-live="polite"></p>
        <p class="dataviz__source leviers__source-repas"></p>
      </section>
      <section class="leviers__panneau leviers__panneau--cantine" aria-label="À la cantine">
        <p class="leviers__pour-toi" hidden>Pour toi, au RU</p>
        <h3 class="leviers__titre">À la cantine</h3>
        <p class="leviers__texte">La loi EGalim fixe des objectifs d’achats en restauration collective. On en est loin.</p>
        <figure class="leviers__ligne"><figcaption><strong>${nombre(x13.valeurs[0], 1)}${NBSP}%</strong> d’achats durables et de qualité</figcaption></figure>
        <figure class="leviers__ligne"><figcaption><strong>${nombre(x13.valeurs[1], 1)}${NBSP}%</strong> d’achats bio</figcaption></figure>
        <p class="leviers__texte">Au RU ou à la cantine, choisir le plat végétarien envoie un signal.</p>
        <p class="dataviz__source leviers__source-cantine"></p>
      </section>
      <section class="leviers__panneau" aria-label="En vacances">
        <h3 class="leviers__titre">En vacances</h3>
        <p class="figure-chiffre leviers__chiffre">${nombre(partTourisme, 1)}${NBSP}%</p>
        <p class="leviers__texte">de l’empreinte carbone du tourisme en France vient de ce qu’on mange en voyage (${nombre(x21.valeurs[0], 1)}${NBSP}Mt CO₂e).</p>
        <p class="dataviz__source leviers__source-tourisme"></p>
      </section>
    </div>`;
  titreSection(ctx, s.querySelector('h2'), 'accent', 24);
  noteSource(s.querySelector('.leviers__source-repas'), [{ donnee: a17, sujet: 'Repas types' }]);
  noteSource(s.querySelector('.leviers__source-cantine'), [x13]);
  noteSource(s.querySelector('.leviers__source-tourisme'), [x21]);
  s.querySelectorAll('.leviers__panneau').forEach((p, i) => i && fondPapier(p, { graine: 110 + i, ratio: [500, 600] }));

  // Barres cantine (objectif tracé à l'encre)
  const lignes = s.querySelectorAll('.leviers__ligne');
  const barres = [
    barreObjectif(lignes[0], { valeur: x13.valeurs[0], objectif: objectifs[0], couleur: 'var(--accent)', graine: 61 }),
    barreObjectif(lignes[1], { valeur: x13.valeurs[1], objectif: objectifs[1], couleur: 'var(--sante)', graine: 62 }),
  ];

  // Simulateur
  const plat = s.querySelector('.leviers__plat--depart .leviers__assiette');
  plat.append(
    image('aliments/assiette-vide.webp', 'leviers__fond'),
    image('aliments/roquette.webp', 'leviers__roquette'),
  );
  const viande = image(DEPARTS[0].sprite, 'leviers__viande');
  plat.append(viande);
  s.querySelector('.leviers__assiette--veg').append(image('assiette-lentilles.webp', 'leviers__fond'));
  const vDepart = s.querySelector('.leviers__v-depart');
  const resultat = s.querySelector('.leviers__resultat');
  const departs = s.querySelector('.leviers__departs');
  const etat = { v: a17.valeurs[DEPARTS[0].indice] };

  function choisir(d, anime = true) {
    departs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cle === d.cle)));
    const v = a17.valeurs[d.indice];
    // Comparaison avec l'assiette affichée (végétarien), pas avec le végétalien
    const ratio = v / vegetarien;
    resultat.innerHTML = `En passant au végétarien${NBSP}: <strong>${nombre(v - vegetarien, 2)}${NBSP}kg CO₂e</strong> de moins par repas, soit ${nombre(ratio, 1)}${NBSP}fois moins.`;
    if (!anime || reduced) {
      vDepart.textContent = nombre(v, 2);
      viande.querySelector('img').src = new URL(`../../assets/img/${d.sprite}`, import.meta.url).href;
      etat.v = v;
      return;
    }
    gsap.to(etat, { v, duration: 0.6, ease: 'power2.out', onUpdate: () => (vDepart.textContent = nombre(etat.v, 2)) });
    gsap
      .timeline()
      .to(viande, { y: -220, rotation: 25, duration: 0.25, ease: stopEase(0.25) })
      .add(() => (viande.querySelector('img').src = new URL(`../../assets/img/${d.sprite}`, import.meta.url).href))
      .to(viande, { y: 0, rotation: 0, duration: 0.33, ease: stopEase(0.33) })
      .add(jitter(gsap, viande, 0.17));
  }
  DEPARTS.forEach((d, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'bouton-papier';
    b.dataset.cle = d.cle;
    b.innerHTML = `<span>${d.libelle}</span>`;
    fondPapier(b, { couleur: 'var(--accent)', graine: 80 + i, ratio: [200, 60] });
    b.addEventListener('click', () => choisir(d));
    departs.append(b);
  });
  choisir(DEPARTS[0], false);

  // Choix « au RU » dans l'accroche : la carte Cantine est mise en avant
  const cantine = s.querySelector('.leviers__panneau--cantine');
  document.addEventListener('entree', (e) => {
    const ru = e.detail === 'ru';
    cantine.classList.toggle('leviers__panneau--pour-toi', ru);
    cantine.querySelector('.leviers__pour-toi').hidden = !ru;
  });

  const piste = s.querySelector('.leviers__piste');
  // Mobile : les panneaux s'empilent (le défilement horizontal les faisait se chevaucher)
  if (reduced || window.matchMedia('(max-width: 699px)').matches) {
    s.classList.add('leviers--vertical');
    return;
  }
  gsap.set(barres, { scaleX: 0, transformOrigin: '0% 50%' });
  const course = () => Math.max(0, piste.scrollWidth - s.clientWidth);
  const pan = gsap.to(piste, { x: () => -course(), ease: 'none' });
  ScrollTrigger.create({
    trigger: s,
    start: 'top top',
    end: () => '+=' + course() * 1.1,
    pin: true,
    scrub: true,
    invalidateOnRefresh: true,
    animation: pan,
  });
  ScrollTrigger.create({
    trigger: lignes[0],
    containerAnimation: pan,
    start: 'left 80%',
    once: true,
    onEnter: () => gsap.to(barres, { scaleX: 1, duration: 0.6, ease: stopEase(0.6), stagger: 0.2 }),
  });
}
