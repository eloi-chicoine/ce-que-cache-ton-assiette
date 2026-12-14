// Scène 2 — Climat : la piste horizontale « du champ à l'assiette » (dataviz-02-climat),
// section épinglée ; la piste suit le défilement sans retard, les éléments papier avec scrub 0,4.

import { render, timeline, vie } from '../dataviz/dataviz-02-climat.js';
import { titrePapier, assembler } from '../lib/titre-papier.js';

export function init({ gsap, ScrollTrigger, data, reduced }) {
  const s = document.getElementById('climat');
  const h2 = document.createElement('h2');
  h2.id = 'titre-climat';
  h2.textContent = 'Climat';
  titrePapier(h2, { couleur: 'climat', graine: 3 });
  const n = render(s, data, { titre: h2 });
  // Légende de lecture (les sources sont regroupées dans le pied de page)
  const legende = document.createElement('p');
  legende.className = 'climat__legende';
  legende.textContent =
    'Longueur de chaque bande = part de l’étape dans l’empreinte carbone de notre alimentation. La production pèse plus que tout le reste réuni.';
  s.append(legende);
  vie(gsap, n, { reduced });
  const titreTl = assembler(gsap, h2, { reduced });
  ScrollTrigger.create({ trigger: s, start: 'top 70%', once: true, onEnter: () => titreTl.play() });

  if (reduced) {
    s.classList.add('climat--defilant'); // la piste se lit en faisant défiler la zone horizontalement
    legende.textContent += ' Fais défiler la piste vers la droite →';
    return;
  }
  const course = () => Math.max(0, n.piste.getBoundingClientRect().width - s.clientWidth);
  const fin = () => '+=' + Math.max(course(), 1) * 1.15;
  let tl;
  ScrollTrigger.create({
    trigger: s,
    start: 'top top',
    end: fin,
    pin: true,
    scrub: true,
    invalidateOnRefresh: true,
    animation: gsap.to(n.piste, { x: () => -course(), ease: 'none' }),
  });
  const monter = () => {
    tl?.scrollTrigger?.kill();
    tl?.kill();
    gsap.set(n.piste, { x: 0 });
    tl = timeline(gsap, n, { reduced, largeurVue: s.clientWidth, hauteurVue: window.innerHeight });
    ScrollTrigger.create({ trigger: s, start: 'top top', end: fin, scrub: 0.4, animation: tl });
  };
  monter();
  ScrollTrigger.addEventListener('refreshInit', () => gsap.set(n.piste, { x: 0 }));
}
