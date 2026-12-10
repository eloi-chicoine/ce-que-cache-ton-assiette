// Pictos papier (Figma, composant « Picto papier », grille 24 px), exportés en SVG le 10 déc. 2026.
// La couleur suit `color` en CSS (currentColor) ; les réserves restent crème.

const R = '#FBF7EF';
const svg = (contenu) =>
  `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true" focusable="false">${contenu}</svg>`;

export const PICTOS = {
  gaz: svg(
    `<path d="M7 19.5C5.86 19.5 4.76 19.07 3.93 18.29 3.09 17.51 2.59 16.44 2.51 15.3 2.43 14.16 2.79 13.04 3.51 12.15 4.24 11.27 5.27 10.69 6.4 10.54 6.48 9.27 6.99 8.06 7.86 7.12 8.73 6.19 9.89 5.58 11.16 5.41 12.42 5.24 13.71 5.52 14.79 6.19 15.87 6.86 16.69 7.89 17.1 9.1 18.48 9.05 19.82 9.54 20.84 10.48 21.85 11.42 22.45 12.72 22.5 14.1 22.55 15.48 22.06 16.82 21.12 17.84 20.18 18.85 18.88 19.45 17.5 19.5H7Z" fill="currentColor"/><circle cx="19.5" cy="4.5" r="1.6" fill="currentColor"/><circle cx="15.8" cy="3.2" r="1" fill="currentColor"/>`,
  ),
  goutte: svg(
    `<path d="M12 2.5C9 7 5.5 10.6 5.5 14.6 5.5 16.32 6.18 17.98 7.4 19.2 8.62 20.42 10.28 21.1 12 21.1 13.72 21.1 15.38 20.42 16.6 19.2 17.82 17.98 18.5 16.32 18.5 14.6 18.5 10.6 15 7 12 2.5Z" fill="currentColor"/><path d="M9 14.5C9 15.23 9.25 15.94 9.73 16.49 10.21 17.04 10.88 17.4 11.6 17.5" stroke-width="1.4" stroke-linecap="round" stroke="${R}"/>`,
  ),
  coeur: svg(
    `<path d="M12 20.5 4.3 12.9C3.46 11.88 3.07 10.57 3.2 9.25 3.33 7.94 3.98 6.74 5 5.9 6.02 5.06 7.33 4.67 8.64 4.8 9.96 4.93 11.16 5.58 12 6.6 12.84 5.58 14.04 4.93 15.36 4.8 16.67 4.67 17.98 5.06 19 5.9 20.02 6.74 20.67 7.94 20.8 9.25 20.93 10.57 20.54 11.88 19.7 12.9L12 20.5Z" fill="currentColor"/>`,
  ),
  epi: svg(
    `<path d="M11.3 22V9h1.4v13h-1.4Z" fill="currentColor"/><ellipse cx="12" cy="4.6" rx="1.6" ry="2.6" fill="currentColor"/><ellipse cx="9.3" cy="9" rx="1.2" ry="2.3" transform="rotate(-35 9.3 9)" fill="currentColor"/><ellipse cx="14.7" cy="9" rx="1.2" ry="2.3" transform="rotate(35 14.7 9)" fill="currentColor"/><ellipse cx="9.3" cy="13.6" rx="1.2" ry="2.3" transform="rotate(-35 9.3 13.6)" fill="currentColor"/><ellipse cx="14.7" cy="13.6" rx="1.2" ry="2.3" transform="rotate(35 14.7 13.6)" fill="currentColor"/>`,
  ),
  lentille: svg(
    `<ellipse cx="8.5" cy="13" rx="5.5" ry="4.6" fill="currentColor"/><ellipse cx="16.5" cy="10" rx="4.5" ry="3.8" fill="currentColor"/><ellipse cx="15.5" cy="17.5" rx="3.4" ry="2.8" fill="currentColor"/><path d="M5.5 12C5.78 11.46 6.22 11.02 6.75 10.73 7.29 10.45 7.9 10.33 8.5 10.4" stroke-width="1.2" stroke-linecap="round" stroke="${R}"/>`,
  ),
  camion: svg(
    `<rect x="7" y="2" width="10" height="13" rx="1" fill="currentColor"/><rect x="7.6" y="16" width="8.8" height="6" rx="1.6" fill="currentColor"/><rect x="9" y="18.6" width="6" height="1.6" rx=".6" fill="${R}"/><rect x="5.6" y="4" width="1.2" height="3" rx=".5" fill="currentColor"/><rect x="17.2" y="4" width="1.2" height="3" rx=".5" fill="currentColor"/><rect x="5.6" y="10" width="1.2" height="3" rx=".5" fill="currentColor"/><rect x="17.2" y="10" width="1.2" height="3" rx=".5" fill="currentColor"/>`,
  ),
  assiette: svg(
    `<circle cx="12" cy="12" r="9.5" fill="currentColor"/><circle cx="12" cy="12" r="6.6" fill="${R}"/><circle cx="12" cy="12" r="5.4" fill="currentColor"/>`,
  ),
  calendrier: svg(
    `<rect x="3" y="4.5" width="18" height="17" rx="2" fill="currentColor"/><rect x="7" y="2.5" width="1.6" height="4.4" rx=".8" fill="currentColor"/><rect x="15.4" y="2.5" width="1.6" height="4.4" rx=".8" fill="currentColor"/><rect x="5" y="9" width="14" height="10.5" rx="1" fill="${R}"/><circle cx="14.8" cy="14.2" r="2.6" stroke-width="1.4" stroke="currentColor"/><path d="M8 14.2h2.6M9.3 12.9v2.6" stroke-width="1.4" stroke-linecap="round" stroke="currentColor"/>`,
  ),
};
