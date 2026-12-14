// Animations Lottie du site (générées par scripts/build-lottie.py, formes vectorielles, 12 i/s).
// lottie-web « light » (renderer SVG) est chargé dans index.html ; les JSON sont dans assets/lottie/.

/** Charge une animation dans `el`. Renvoie l'instance Lottie, ou null si la bibliothèque manque. */
export async function chargerLottie(el, nom, { loop = false, autoplay = false } = {}) {
  if (!window.lottie) return null;
  const r = await fetch(new URL(`../../assets/lottie/${nom}.json`, import.meta.url));
  if (!r.ok) return null;
  return window.lottie.loadAnimation({
    container: el,
    renderer: 'svg',
    loop,
    autoplay,
    animationData: await r.json(),
    rendererSettings: { preserveAspectRatio: 'xMidYMid meet' },
  });
}

/** Pilote une animation Lottie par une valeur de 0 à 1 (ex. progression d'un ScrollTrigger). */
export function allerA(anim, progression) {
  if (!anim) return;
  const derniere = anim.totalFrames - 1;
  anim.goToAndStop(Math.round(Math.min(1, Math.max(0, progression)) * derniere), true);
}
