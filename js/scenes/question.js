// Scène 1 bis — la question avant la piste Climat (dataviz-01b-question), déclenchée au clic.

import { render, brancher } from '../dataviz/dataviz-01b-question.js';

export function init({ gsap, data, reduced }) {
  const s = document.getElementById('question');
  const n = render(s, data);
  return brancher(gsap, n, { reduced });
}
