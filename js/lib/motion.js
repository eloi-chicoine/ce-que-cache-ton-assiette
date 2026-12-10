// Règles de mouvement communes (cahier de conception §2, tokens §5).
// Le papier bouge en paliers (stop-motion) ; le texte et les chiffres restent fluides.

const css = getComputedStyle(document.documentElement);
const token = (nom) => parseFloat(css.getPropertyValue(nom));

export const MOTION = {
  fps: token('--stop-fps') || 12,
  jitterRot: token('--stop-jitter-rot') || 1.5,
  jitterPx: token('--stop-jitter-px') || 1,
  lag: token('--lag') || 0.4,
  counter: token('--counter-duration') || 1.2,
};

/** true si l'utilisateur a demandé moins d'animations : pas de paliers ni de tremblé. */
export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Ease en paliers à 12 i/s pour une durée donnée (ex. 0,5 s → steps(6)). */
export function stopEase(duree) {
  if (reducedMotion()) return 'none';
  return `steps(${Math.max(1, Math.round(duree * MOTION.fps))})`;
}

/**
 * Tremblé du papier : petites rotations et décalages aléatoires, un par palier,
 * qui se terminent exactement à l'état de repos (la donnée finale n'est jamais faussée).
 */
export function jitter(gsap, cibles, duree) {
  const tl = gsap.timeline();
  if (reducedMotion()) return tl;
  const paliers = Math.max(1, Math.round(duree * MOTION.fps));
  const r = gsap.utils.random;
  for (let i = 0; i < paliers; i++) {
    tl.set(
      cibles,
      {
        rotation: () => r(-MOTION.jitterRot, MOTION.jitterRot),
        x: () => r(-MOTION.jitterPx, MOTION.jitterPx),
        y: () => r(-MOTION.jitterPx, MOTION.jitterPx),
      },
      i / MOTION.fps,
    );
  }
  tl.set(cibles, { rotation: 0, x: 0, y: 0 }, duree);
  return tl;
}

/** Compteur fluide (jamais en paliers), formaté en français. */
export function counter(gsap, element, valeur, { decimales = 0, suffixe = '' } = {}) {
  const fmt = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: decimales, maximumFractionDigits: decimales });
  const etat = { v: 0 };
  return gsap.to(etat, {
    v: valeur,
    duration: reducedMotion() ? 0 : MOTION.counter,
    ease: 'power2.out',
    onUpdate: () => {
      element.textContent = fmt.format(etat.v) + suffixe;
    },
  });
}
