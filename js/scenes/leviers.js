// Scène 7 — tes leviers (maquette v2) : trois assiettes types sur une bande de papier kraft
// (A17, repas types ADEME / Agribalyse 3.2 : bœuf 4,97 · poulet 1,46 · végétarien 0,85 kg CO2e par repas).
// Au-dessus de chaque assiette, un nuage de CO2 dont l'aire est proportionnelle à l'impact ; il sort de
// derrière l'assiette. Survol / focus / tap : l'assiette active se détache, les deux autres s'atténuent.
// Les assiettes arrivent par les côtés (gauche, bas, droite).

import { titreSection, fondPapier, image, sprite, entreePapier, surgirDe, compteur, NBSP } from './commun.js';
import { donnee } from '../lib/data.js';
import { nombre } from '../lib/format.js';

export function init(ctx) {
  const { gsap, data, reduced } = ctx;
  const a17 = donnee(data, 'A17');
  const [, vegetarien, poulet, , boeuf] = a17.valeurs;
  const repas = [
    {
      cle: 'boeuf',
      nom: 'Repas avec bœuf',
      v: boeuf,
      couches: () => [
        image('aliments/assiette-vide.webp'),
        sprite('frites', 'plat__frites'),
        sprite('entrecote', 'plat__viande'),
        image('aliments/roquette.webp', 'plat__roquette'),
      ],
    },
    {
      cle: 'poulet',
      nom: 'Repas avec poulet',
      v: poulet,
      couches: () => [
        image('aliments/assiette-vide.webp'),
        sprite('riz', 'plat__riz'),
        sprite('brocoli', 'plat__brocoli'),
        image('aliments/carottes.webp', 'plat__carottes'),
        image('aliments/poulet.webp', 'plat__poulet'),
      ],
    },
    { cle: 'vege', nom: 'Repas végétarien', v: vegetarien, couches: () => [image('assiette-lentilles.webp')] },
  ];
  const max = Math.max(...repas.map((r) => r.v));

  const s = document.getElementById('leviers');
  s.innerHTML = `
    <h2 class="titre-section" id="titre-leviers">Tes leviers</h2>
    <p class="leviers__intro">Trois repas, trois nuages. Survole ou touche une assiette.</p>
    <div class="leviers__bande">
      <ul class="leviers__assiettes"></ul>
    </div>
    <p class="leviers__unite">kg de CO₂e par repas · le végétarien émet ${nombre(boeuf / vegetarien, 1)} fois moins que le repas au bœuf.</p>`;
  titreSection(ctx, s.querySelector('h2'), 'accent', 26);
  const ul = s.querySelector('.leviers__assiettes');

  const items = repas.map((r, i) => {
    const li = document.createElement('li');
    li.className = `leviers__repas leviers__repas--${r.cle}`;
    li.tabIndex = 0;
    li.setAttribute('aria-label', `${r.nom}${NBSP}: ${nombre(r.v, 2)} kg de CO₂e`);
    const nuage = image('climat/nuage-l.webp', 'leviers__nuage');
    nuage.style.setProperty('--echelle', Math.sqrt(r.v / max).toFixed(3)); // aire ∝ valeur
    const plat = document.createElement('div');
    plat.className = 'leviers__plat';
    plat.append(...r.couches());
    const etiquette = document.createElement('p');
    etiquette.className = `leviers__valeur${r.cle === 'vege' ? ' leviers__valeur--vege' : ''}`;
    etiquette.innerHTML = `<span class="leviers__n">${nombre(r.v, 2)}</span>${NBSP}kg`;
    fondPapier(etiquette, {
      couleur: r.cle === 'vege' ? 'var(--sante)' : 'var(--fringe)',
      graine: 230 + i,
      ratio: [220, 80],
    });
    li.append(nuage, plat, etiquette);
    ul.append(li);
    compteur(ctx, etiquette.querySelector('.leviers__n'), r.v, { decimales: 2 });
    return { li, nuage, plat, etiquette };
  });
  const fleche = document.createElement('span');
  fleche.className = 'leviers__fleche';
  fleche.setAttribute('aria-hidden', 'true');
  fleche.textContent = '↙';
  items[2].li.append(fleche);

  // Survol / focus / tap : une assiette active, les autres s'atténuent
  const activer = (actif) =>
    items.forEach((it) => {
      it.li.classList.toggle('est-actif', it === actif);
      it.li.classList.toggle('est-attenue', !!actif && it !== actif);
    });
  items.forEach((it) => {
    it.li.addEventListener('mouseenter', () => activer(it));
    it.li.addEventListener('focus', () => activer(it));
    it.li.addEventListener('click', () => activer(it.li.classList.contains('est-actif') ? null : it));
  });
  ul.addEventListener('mouseleave', () => activer(null));

  const bande = s.querySelector('.leviers__bande');
  entreePapier(ctx, items[0].plat, { trigger: bande, depuis: 'gauche', start: 'top 90%', end: 'top 40%' });
  entreePapier(ctx, items[1].plat, { trigger: bande, depuis: 'bas', start: 'top 90%', end: 'top 40%' });
  entreePapier(ctx, items[2].plat, { trigger: bande, depuis: 'droite', start: 'top 90%', end: 'top 40%' });
  entreePapier(
    ctx,
    items.map((it) => it.etiquette),
    { trigger: bande, depuis: 'bas', start: 'top 70%', end: 'top 30%', decalage: 0.15 },
  );
  items.forEach((it) =>
    surgirDe(ctx, it.nuage, it.plat, { trigger: bande, start: 'top 45%', end: 'top 15%', echelle: 0.2 }),
  );
  if (reduced) return;
  // L'assiette végétarienne « respire » pour guider vers l'appel
  gsap.to(items[2].plat, { scale: 1.035, duration: 0.6, ease: 'steps(4)', yoyo: true, repeat: -1, delay: 1 });
  gsap.to(fleche, { x: -8, y: 8, duration: 0.5, ease: 'steps(3)', yoyo: true, repeat: -1 });
}
