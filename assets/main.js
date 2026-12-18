/* Ce que cache ton assiette — animations stop motion (GSAP + Lottie) */
/* au rechargement, toujours repartir du haut (sinon le navigateur restaure une position au milieu des scènes épinglées) */
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
if (!location.hash) window.scrollTo(0, 0);
addEventListener('beforeunload', () => window.scrollTo(0, 0));
addEventListener('load', () => { if (!location.hash) window.scrollTo(0, 0); });
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ST = n => `steps(${n})`;              // l'ease "stop motion" : n poses par mouvement
  const rnd = (a, b) => a + Math.random() * (b - a);

  /* ---------- mise à l'échelle : une scène = un écran 1440 × 900 de la maquette ---------- */
  const setScale = () => { const r = document.documentElement.style; r.setProperty('--kd', innerWidth / 1440); r.setProperty('--km', innerWidth / 390); r.setProperty('--kmv', innerWidth / 720); r.setProperty('--kmp', Math.min(innerWidth / 720, (innerHeight - 52) / 1420)); };
  const MOB = innerWidth < 760;   // mise en page mobile verticale (scènes de 720 de large)
  addEventListener('resize', () => { if ((innerWidth < 760) !== MOB) location.reload(); });
  const isMobile = () => innerWidth < 760;
  if (innerWidth < 760) document.querySelectorAll('.srcline details').forEach(d => d.removeAttribute('open'));
  setScale();

  /* ---------- papier déchiré : clip-path irrégulier sur chaque élément papier ---------- */
  function torn(el, amp = 5) {
    const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h) return;
    const st = 12, pts = [];
    const j = () => (Math.random() - .5) * amp;
    for (let x = 0; x <= w; x += st) pts.push([x, amp / 2 + j()]);
    for (let y = st; y <= h; y += st) pts.push([w - amp / 2 + j(), y]);
    for (let x = w; x >= 0; x -= st) pts.push([x, h - amp / 2 + j()]);
    for (let y = h; y >= st; y -= st) pts.push([amp / 2 + j(), y]);
    el.style.setProperty('--torn', `polygon(${pts.map(p => `${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`).join(',')})`);
  }

  /* ---------- titres en tuiles de papier (comme le composant Lettre-papier) ---------- */
  const COL = { climat: '#C2552B', eau: '#2F6E8E', sante: '#56743A', neutre: '#8C8478', encre: '#2A211C', accent: '#B8461B' };
  $$('[data-tiles]').forEach(h => {
    const cols = h.dataset.col.split(','), label = h.textContent;
    h.setAttribute('aria-label', label); h.textContent = '';
    let k = 0;
    h.dataset.tiles.split('|').forEach(line => {
      const row = document.createElement('span'); row.className = 'row'; row.setAttribute('aria-hidden', 'true');
      [...line].forEach(ch => {
        const t = document.createElement('span');
        if (ch === ' ') { t.className = 'tile sp'; t.style.width = 'calc(var(--ts) * .32px)'; row.append(t); return; }
        t.className = 'tile';
        t.style.cssText = `width:calc(var(--ts) * 1px);height:calc(var(--ts) * 1px);font-size:calc(var(--ts) * .6px);margin-right:calc(var(--ts) * .014px);--rb:${[0, -2, 1.5, -1, 2, -1.5][k % 6]}deg;rotate:var(--rb)`;
        const bg = document.createElement('i'), cn = cols[Math.min(k, cols.length - 1)];
        bg.style.backgroundImage = `url(assets/img/tv-${COL[cn] ? cn : 'climat'}-${String((k * 7 + h.textContent.length) % 11).padStart(2, '0')}.webp)`;   // tuile vierge du kit, forme déchirée variée
        const b = document.createElement('b'); b.textContent = ch;
        t.append(bg, b); row.append(t); k++;
      });
      h.append(row);
    });
  });
  const applyTorn = () => { $$('.foot .lbl').forEach(e => torn(e, 8)); $$('.lbl:not(.foot .lbl), .ticket, .ribbon, .kraft, .cal, .cal-head, .column:not(.small)').forEach(e => torn(e, 5)); };
  applyTorn();

  /* ---------- 03 : étapes du champ à l'assiette (A09, IDDRI/ADEME, % de 163 Mt, données 2012) — 9 px par point de % ---------- */
  const STEPS3 = [[160, 66.6, 'Production agricole'], [980, 13.5, 'Transport des marchandises'], [1380, 5.6, 'Transformation'],
    [1760, 4.7, 'Distribution (magasins)'], [2110, 5.1, 'Trajets pour les courses'], [2460, 4.5, 'Cuisine et conservation à la maison']];
  const MY3 = [170, 430, 780, 1100, 1430, 1760];  // haut de chaque étape (mobile)
  STEPS3.forEach(([x, v, l], i) => $('#bars').insertAdjacentHTML('beforeend',
    `<div class="a pill step" data-x="${x}" data-k="bar" style="--mx:345;--my:${MY3[i] + 230};--mw:${Math.max(8, Math.round(v * 5))};--x:${x};--y:600;--w:${Math.round(v * 9)};--h:30"><img src="assets/img/bande-climat-${i}.webp" alt=""></div>
     <p class="a big stepv step" data-x="${x}" data-k="val" style="--mx:345;--my:${MY3[i] + 270};--x:${x};--y:640"><span class="count" data-to="${v}" data-dec="1">${String(v).replace('.', ',')}</span> %</p>
     <p class="a ui stepl step" data-x="${x}" data-k="lbl" style="--mx:345;--my:${MY3[i] + 325};--x:${x};--y:690">${l}</p>`));


  /* ---------- 08 : classement + montagne de lentilles ---------- */
  const RANK = [['Bœuf', 28, 'entrecote'], ['Porc', 6.67, 'jambon'], ['Poulet', 4.56, 'poulet'], ['Riz', 2.01, 'riz'], ['Lentilles', .58, 'lentilles']];
  const rank = $('#rank');
  RANK.forEach(([n, v, img], i) => {
    const y = 240 + i * 104, w = Math.max(8, Math.round(v / 28 * (MOB ? 400 : 500)));
    rank.insertAdjacentHTML('beforeend',
      `<div class="a rankrow" style="--mx:40;--my:${820 + i * 104};--x:780;--y:${y};--w:640;--h:100">
        <div class="bar" style="left:0;width:${w}px"></div>
        <img class="rimg" src="assets/img/${img}.webp" alt="" style="position:absolute;left:${Math.max(w + 8, 112)}px;top:0;width:80px">
        <p class="big" style="position:absolute;left:${Math.max(w + 8, 112) + 88}px;top:24px;font-size:30px"><span class="count" data-to="${v}" data-dec="${v % 1 ? 2 : 0}">${String(v).replace('.', ',')}</span></p>
        <p class="serif" style="position:absolute;left:0;top:66px;font-size:18px;color:var(--ink)">${n}</p></div>`);
  });
  $$('#rank .bar').forEach(e => torn(e, 5));
  // tas de lentilles : 14 états (versement physique), changés cran par cran + grains qui tombent
  const heap = $('#heap'), heapImg = $('#heapImg'), HEAP = [];
  for (let i = 1; i <= 14; i++) { const im = new Image(); im.src = `assets/img/tas-lentilles-${String(i).padStart(2, '0')}.webp`; HEAP.push(im.src); }
  const setHeap = f => { f = Math.max(0, Math.min(14, Math.ceil(f))); heapImg.style.visibility = f ? 'visible' : 'hidden'; if (f) heapImg.src = HEAP[f - 1]; };
  for (let i = 0; i < 5; i++) { const g = new Image(); g.src = `assets/img/lentille-${i % 4}.webp`; g.alt = ''; g.className = 'grain'; g.style.left = (40 + i * 3) + '%'; heap.append(g); }
  setHeap(14);



  /* ---------- 10 : calendrier ---------- */
  const grid = $('#calGrid'); for (let i = 0; i < 21; i++) grid.append(document.createElement('span'));

  /* ---------- feuilles en papier kraft découpé (coins de l'accroche) : sprites webp (grain + fibres + tranche
     + nervure collée), chacune pivote autour de sa base ---------- */
  const LR = [163 / 437, 238 / 380, 127 / 411, 222 / 385, 268 / 299, 200 / 267];  // ratios des sprites feutre-0..5
  // bouquet en éventail : toutes les tiges partent du coin, grandes feuilles derrière, petites devant
  // [x de la base, rotation, hauteur en px, sprite]
  // éventail : toutes les tiges au même point, angles réguliers, feuilles longues ; les extérieures dessous, celles du centre dessus
  const fan = (x0, from, to, H, S) => { const n = H.length, m = (n - 1) / 2;
    return H.map((h, i) => [x0, from + (to - from) * i / (n - 1), h, S[i], Math.abs(i - m)]).sort((p, q) => q[4] - p[4]); };
  const LEAF = { l: fan(70, -12, 78, [270, 300, 320, 320, 300, 260], [3, 2, 0, 2, 0, 2]),     // ouvert vers le haut-droite
                 r: fan(260, 12, -78, [270, 300, 320, 320, 300, 260], [3, 2, 0, 2, 0, 2]) };  // miroir vers le haut-gauche
  $$('.leaves').forEach(box => {
    const side = box.dataset.side;
    box.innerHTML = LEAF[side].map(([x, r, h, s]) =>
      `<span class="pleaf" style="left:calc(${x}px * var(--ls));top:100%;height:calc(${h}px * var(--ls));width:calc(${(h * LR[s]).toFixed(1)}px * var(--ls));--lr:${r}deg"><img src="assets/img/feutre-${s}.webp" alt=""></span>`).join('');
  });



  /* étiquettes papier : sprites du kit (papier déchiré à frange blanche, comme les tuiles) — cf. CSS .lbl.paper */

  /* thermomètre : mercure (boule + jauge) en une pièce masquée ; le niveau suit le défilement de la section, par crans,
     de « vide » (jauge rentrée dans la boule) à 2,02 t (1 % au-dessus du trait 2 t) quand la section est centrée */
  const merc = $('#thermoMerc');
  const drawMerc = p => { if (!merc) return;
    const t = $('#thermo'), s = $('#seuil2'), W = t.offsetWidth, H = t.offsetHeight;
    const cx = W * 89.5 / 190, cy = H * 370 / 469, rb = W * 55 / 190, hw = W * 26.5 / 190;
    const line = s.offsetTop - t.offsetTop, full = cy - (cy - line) * 1.01, empty = cy - rb * .3;
    const top = empty + (full - empty) * p;              // sommet de la jauge (centre de son arrondi + rayon)
    const capY = top + hw, rectH = Math.max(0, cy - capY);
    const m = `radial-gradient(circle ${rb}px at ${cx}px ${cy}px, #000 98%, transparent 100%),` +
              `linear-gradient(#000, #000),` +
              `radial-gradient(circle ${hw}px at ${cx}px ${capY}px, #000 96%, transparent 100%)`;
    merc.style.webkitMaskImage = merc.style.maskImage = m;
    const ps = `0 0, ${cx - hw}px ${capY}px, 0 0`, sz = `100% 100%, ${hw * 2}px ${rectH}px, 100% 100%`;
    merc.style.webkitMaskPosition = merc.style.maskPosition = ps;
    merc.style.webkitMaskSize = merc.style.maskSize = sz;
  };
  let mercP = -1;
  const updMerc = () => { if (!merc) return;
    if (reduce) { if (mercP !== 1) drawMerc(mercP = 1); return; }
    const r = $('#s2').getBoundingClientRect(), vh = innerHeight;
    const start = vh * .85, end = vh / 2 - r.height / 2;      // haut de section à 85 % de l'écran → section centrée
    let p = Math.min(1, Math.max(0, (start - r.top) / (start - end)));
    p = Math.round(p * 14) / 14;                             // 14 crans : stop-motion
    if (p !== mercP) drawMerc(mercP = p);
  };
  addEventListener('scroll', updMerc, { passive: true }); addEventListener('resize', () => { mercP = -1; updMerc(); });
  addEventListener('load', () => { mercP = -1; updMerc(); }); updMerc();

  /* ---------- navigation par points ---------- */
  const scenes = $$('.scene');
  $('#dots').innerHTML = scenes.map(s => `<li><a href="#${s.id}" aria-label="${s.dataset.name}"></a></li>`).join('');

  /* ---------- Lottie ---------- */
  const L = {};
  [['goutte', '#lot-goutte', true], ['fumee', '#lot-fumee', true], ['vapeur', '#lot-vapeur', true], ['tampon', '#lot-tampon', false]]
    .forEach(([k, sel, loop]) => {
      if (!window.lottie || !window.LOTTIE || !$(sel)) return;
      L[k] = lottie.loadAnimation({ container: $(sel), renderer: 'svg', loop, autoplay: false, animationData: window.LOTTIE[k] });
    });

  /* ---------- interactions sans animation (utiles même en mouvement réduit) ---------- */

  const fmt = (v, dec = 0, sep) => { let s = (+v).toFixed(dec).replace('.', ','); if (sep) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ' '); return s; };
  const KNOB = { min: 14, max: (MOB ? 640 : 1100) - 80 - 14 }, STEPW = (KNOB.max - KNOB.min) / 6;
  function setMeals(n) {
    $('#gainVal').textContent = 214 * n;
    $('#gainTxt').textContent = n === 1 ? 'pour 1 repas bœuf remplacé chaque semaine' : `pour ${n} repas bœuf remplacés chaque semaine`;
    $('#knob').setAttribute('aria-valuenow', n);
    $$('#calGrid span').forEach((s, i) => s.classList.toggle('veg', i % 7 < n));
    const peas = $('#peas10'); peas.innerHTML = '';
    // emplacements dans l'assiette (centre 200,200 ; on évite le pain en haut à droite)
    const SPOTS = [[120, 250], [165, 280], [210, 300], [255, 285], [135, 205], [180, 235], [225, 255], [95, 165], [140, 160], [185, 190], [100, 290], [150, 320], [200, 335], [270, 245]];
    for (let i = 0; i < n * 2; i++) { const [cx, cy] = SPOTS[i], im = new Image(); im.src = 'assets/img/pois-chiches.webp'; im.alt = ''; im.style.left = cx - 28 + rnd(-4, 4) + 'px'; im.style.top = cy - 28 + rnd(-4, 4) + 'px'; im.style.rotate = rnd(-30, 30) + 'deg'; peas.append(im); }
  }
  setMeals(1);

  addEventListener('resize', () => { setScale(); applyTorn(); });
  if (!window.gsap || reduce) { $('#s4').classList.add('statique'); $('#s3').classList.add('statique'); }   // sans animation : poisson puis eau, l'un sous l'autre
  if (!window.gsap) { document.body.classList.remove('loading'); return; }  // sans GSAP : page statique lisible
  gsap.registerPlugin(ScrollTrigger, Draggable);
  if (!location.hash) ScrollTrigger.clearScrollMemory('manual');   // rechargement : repartir du haut

  /* curseur 1 → 7 repas (Draggable, clavier) */
  const knob = $('#knob'); let cur = 1;
  const goTo = (n, anim = true) => {
    n = Math.max(1, Math.min(7, n)); const changed = n !== cur; cur = n;
    gsap.to(knob, { x: (n - 1) * STEPW, duration: anim ? .25 : 0, ease: ST(3) }); setMeals(n);
    if (changed && !reduce) {
      gsap.fromTo('#fork10', { y: 0, rotation: 0 }, { y: 30, rotation: 8, duration: .25, ease: ST(2), yoyo: true, repeat: 1 });
      gsap.from('#gainVal', { y: -10, duration: .2, ease: ST(2) });
      gsap.from('#peas10 img', { y: -60, opacity: 0, duration: .3, ease: ST(3), stagger: .03 });
    }
  };
  Draggable.create(knob, { type: 'x', bounds: { minX: 0, maxX: STEPW * 6 }, inertia: false,
    onDragEnd() { goTo(Math.round(this.x / STEPW) + 1); }, onDrag() { const n = Math.round(this.x / STEPW) + 1; if (n !== cur) { cur = n; setMeals(n); } } });
  knob.addEventListener('keydown', e => {
    if (['ArrowRight', 'ArrowUp'].includes(e.key)) { goTo(cur + 1); e.preventDefault(); }
    if (['ArrowLeft', 'ArrowDown'].includes(e.key)) { goTo(cur - 1); e.preventDefault(); }
  });
  $$('.ticks li').forEach((li, i) => { li.style.cursor = 'pointer'; li.addEventListener('click', () => goTo(i + 1)); });

  /* 09 : survol / toucher d'une assiette */
  const clouds = $$('.cloud'), info = $('#mealInfo');
  // repère concret au survol : ce que pèse ce repas s'il revient chaque semaine pendant un an (valeur × 52, part du budget 2050 de 2 t)
  const MEAL_INFO = [
    'Repas bœuf : <strong class="c-climat">près de 6 fois</strong> le repas végétarien. Une fois par semaine pendant un an : <strong class="c-climat">258 kg CO₂e</strong>, soit 13 % du budget climat 2050.',
    'Repas poulet : <strong class="c-climat">1,7 fois</strong> le repas végétarien. Une fois par semaine pendant un an : <strong class="c-climat">76 kg CO₂e</strong>, soit 4 % du budget climat 2050.',
    'Repas végétarien : <strong style="color:var(--sante)">44 kg CO₂e</strong> par an à raison d’une fois par semaine. Remplacer un repas bœuf par celui-ci : <strong style="color:var(--sante)">−214 kg CO₂e par an</strong>.'
  ];
  $$('.meal').forEach(m => {
    const on = () => {
      const i = +m.dataset.meal;
      clouds.forEach((c, k) => gsap.to(c, { scale: k === i ? 1.25 : 1, opacity: k === i ? 1 : .35, duration: .3, ease: ST(3), overwrite: 'auto' }));
      $$('.meal').forEach(x => gsap.to(x, { y: x === m ? -10 : 0, duration: .2, ease: ST(2), overwrite: 'auto' }));
      $$('.mealLbl').forEach((l, k) => gsap.to(l, { opacity: k === i ? 1 : .4, scale: k === i ? 1.12 : 1, duration: .2, ease: ST(2), overwrite: 'auto' }));
      info.innerHTML = MEAL_INFO[i];
      gsap.fromTo(info, { y: 10, rotation: -1 }, { y: 0, rotation: 0, duration: .25, ease: ST(3) });
    };
    const off = () => { gsap.to(clouds, { scale: 1, opacity: 1, duration: .3, ease: ST(3) }); gsap.to('.meal', { y: 0, duration: .2, ease: ST(2) }); gsap.to('.mealLbl', { opacity: 1, scale: 1, duration: .2, ease: ST(2) }); };
    m.addEventListener('mouseenter', on); m.addEventListener('focus', on); m.addEventListener('click', on);
    m.addEventListener('mouseleave', off); m.addEventListener('blur', off);
  });

  // lottie en boucle : joués seulement quand la scène est visible
  const loopIn = (sec, key) => L[key] && ScrollTrigger.create({ trigger: sec, start: 'top bottom', end: 'bottom top', onToggle: s => s.isActive ? L[key].play() : L[key].pause() });

  if (reduce) {                           // mouvement réduit : tout est visible, Lottie figés
    Object.values(L).forEach(a => a.goToAndStop(a.totalFrames - 1, true));
    document.body.classList.remove('loading');
    return;
  }

  /* ---------- scroll fluide (Lenis), synchronisé avec ScrollTrigger ---------- */
  if (window.Lenis) {
    const lenis = new Lenis({ lerp: .1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    $$('#dots a').forEach(a => a.addEventListener('click', e => { e.preventDefault(); lenis.scrollTo(a.getAttribute('href'), { offset: -BAR() }); }));
  }

  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => document.querySelector('.topbar nav').style.setProperty('--prog', Math.round(s.progress * 40) / 40) });

  /* ---------- tremblé stop-motion (« boil ») : chaque objet papier a 3 poses figées
     et en change toutes les 2 images (12 i/s → 6 changements/s), avec un décalage propre :
     on voit le papier « reposé à la main » entre deux photos, pas une vibration continue ---------- */
  const boilers = $$('.boil, .kt, .tile:not(.sp), #s1 .ticket, #s1 .chip, .lbl.paper');
  boilers.forEach(b => {
    const big = b.offsetWidth > 280, A = big ? .6 : 1.6, T = big ? .8 : 1.6;
    b._poses = [0, 1, 2].map(() => [rnd(-A, A), rnd(-T, T), rnd(-T, T)]);
    b._i = Math.floor(rnd(0, 3)); b._skip = Math.floor(rnd(0, 2));
  });
  let frame = 0;
  let lastScroll = -1e9;                                   // le papier ne tremble que pendant le défilement
  addEventListener('scroll', () => { lastScroll = performance.now(); }, { passive: true });
  addEventListener('wheel', () => { lastScroll = performance.now(); }, { passive: true });
  addEventListener('touchmove', () => { lastScroll = performance.now(); }, { passive: true });
  setInterval(() => {
    if (performance.now() - lastScroll > 180) return;     // immobile : les papiers restent sur leur dernière pose
    frame++;
    boilers.forEach(b => {
      if ((frame + b._skip) % 2) return;
      b._i = (b._i + 1 + Math.floor(rnd(0, 2))) % 3; const [r, x, y] = b._poses[b._i];
      b.style.rotate = `calc(${r.toFixed(2)}deg + var(--rb, 0deg))`; b.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
    });
  }, 83);

  /* compteurs en paliers */
  const BAR = () => $('.topbar').offsetHeight;  // hauteur de la barre sticky : les scènes épinglées se calent dessous
  const count = (el, d = 1.2) => {
    const to = +el.dataset.to, dec = +(el.dataset.dec || 0), sep = el.dataset.sep, o = { v: 0 };
    el.textContent = fmt(to, dec, sep);  // retour de la prof : chiffres fixes, seuls les objets bougent
    return gsap.to(o, { duration: 0 });
  };
  const tl = (trigger, start = 'top 65%') => gsap.timeline({ scrollTrigger: { trigger, start, toggleActions: 'play none none reverse' } });
  // titres : tuiles dispersées qui se rassemblent en stop-motion (0,7 s par tuile, 0,04 s par lettre, 1,2 s max)
  const dropTiles = (sec, t) => { const tiles = $$('.tile:not(.sp)', sec), st = Math.min(.04, .5 / tiles.length);
    return t.from(tiles, { x: () => rnd(-260, 260), y: () => rnd(-200, 160), rotation: () => rnd(-80, 80), opacity: 0, duration: .7, ease: ST(5), stagger: st }, 0); };

  /* ---------- 01 ACCROCHE (maquette v1) ---------- */
  // A1 titre + A2 l'assiette se compose image par image + couverts
  const bits = $$('#plate1 .bit:not(.poulet)'), hero = $('#plate1 .hero'), poulet = $('#plate1 .poulet');
  const s1 = gsap.timeline({ delay: .2, paused: true });
  // l'accroche ne démarre qu'une fois ses images et les polices prêtes (5 s maximum)
  const heroReady = Promise.race([
    Promise.all([document.fonts ? document.fonts.ready : null, ...$$('#s1 img').map(i => i.decode ? i.decode().catch(() => {}) : null)]),
    new Promise(r => setTimeout(r, 5000))
  ]);
  heroReady.then(() => { document.body.classList.remove('loading'); s1.play(); ScrollTrigger.refresh(); if (!location.hash) window.scrollTo(0, 0); });
  s1.from('#s1 .kt', { x: () => rnd(-260, 260), y: () => rnd(-200, 160), rotation: () => rnd(-80, 80), opacity: 0, duration: .7, ease: ST(5), stagger: .04 }, 0);
  // A2 : l'assiette est déjà composée à la fin du chargement (plus d'aliments qui « se téléportent ») ; elle se pose juste en douceur
  gsap.set([...bits, poulet], { opacity: 0 });
  s1.from(['#plate1 .dish0', hero], { y: 24, rotation: -5, duration: .6, ease: 'power2.out' }, .1);
  s1
    .from('#s1 .sub', { y: 24, opacity: 0, duration: .35, ease: ST(4) }, .6)
    .from(['#s1 .ask', '#s1 .chip'], { y: 20, opacity: 0, duration: .25, ease: ST(3), stagger: .07 }, .9)
    .from('#s1 .hint', { opacity: 0, duration: .2, ease: ST(2) }, 2);
  gsap.to('#s1 .hint', { y: 8, duration: .5, ease: ST(2), yoyo: true, repeat: -1 });
  // feuilles : poussent depuis leur base à l'arrivée, puis se balancent en stop-motion (2 poses, rythmes décalés)
  $$('#s1 .pleaf').forEach((g, i) => {
    s1.from(g, { scale: 0, rotation: rnd(-30, 30), duration: .5, ease: ST(4) }, .3 + i * .06);
  });
  // feuilles : immobiles au repos, elles s'agitent seulement pendant le scroll (balancement lié au défilement, par crans)
  const lv = $$('#s1 .pleaf');
  const sway = gsap.timeline({ scrollTrigger: { trigger: '#s1', start: 'top top', end: 'bottom top', scrub: .5 } });
  lv.forEach((g, i) => {
    const a = rnd(5, 9) * (i % 2 ? 1 : -1), n = 4 + (i % 3);                 // amplitude et nombre d'allers-retours propres à chaque feuille
    sway.to(g, { keyframes: Array.from({ length: n }, (_, k) => ({ rotation: k % 2 ? -a * .7 : a })).concat({ rotation: 0 }), easeEach: ST(3), ease: 'none', duration: 1 }, 0);
  });

  // A3 : au scroll, l'assiette se soulève et les étiquettes cachées glissent de dessous
  const tuck = ['#t1', '#t2', '#t3'].map(id => { const t = $(id), p = $('#plate1'); return () => {
    const cx = p.offsetLeft + p.offsetWidth / 2, cy = p.offsetTop + p.offsetHeight / 2;
    return { x: (cx - (t.offsetLeft + t.offsetWidth / 2)) * .62, y: (cy - (t.offsetTop + t.offsetHeight / 2)) * .62 }; }; });
  gsap.timeline({ scrollTrigger: { trigger: '#s1', start: 'top top', end: '+=55%', scrub: .4, invalidateOnRefresh: true } })
    .to('#plate1', { y: -26, scale: 1.04, rotation: -5, ease: ST(6), duration: 1 }, 0)
    .from('#t1', { x: () => tuck[0]().x, y: () => tuck[0]().y, rotation: 0, scale: .85, ease: ST(6), duration: 1 }, 0)
    .from('#t2', { x: () => tuck[1]().x, y: () => tuck[1]().y, rotation: 0, scale: .85, ease: ST(6), duration: 1 }, .1)
    .from('#t3', { x: () => tuck[2]().x, y: () => tuck[2]().y, rotation: 0, scale: .85, ease: ST(6), duration: 1 }, .2);

  /* ---------- 02 CONSTAT ---------- */


  const s2 = tl('#s2'); dropTiles($('#s2'), s2);
  s2.from('#thermo', { y: 80, opacity: 0, duration: .4, ease: ST(4) }, .2)
    .to('.seuil', { x: 4, duration: .08, ease: ST(1), repeat: 9, yoyo: true }, 2.2)
    .from('#c21', { y: -70, rotation: -10, opacity: 0, duration: .35, ease: ST(4) }, .7)
    .add(count($('#c21 .count')), .8)
    .from('#c22', { y: -70, rotation: 8, opacity: 0, duration: .35, ease: ST(4) }, 1.4)
    .add(count($('#c22 .count')), 1.5)
    .from('#c23', { y: -70, rotation: -8, opacity: 0, duration: .35, ease: ST(4) }, 2)
    .add(count($('#c23 .count')), 2.1)
    .from('#plate2', { x: 300, rotation: 30, opacity: 0, duration: .8, ease: ST(7) }, .3);
  gsap.to('#plate2', { y: -50, ease: ST(8), scrollTrigger: { trigger: '#s2', start: 'top bottom', end: 'bottom top', scrub: .4 } });

  /* ---------- 03 CLIMAT : scène épinglée, la piste défile vers la droite au scroll et révèle chaque étape ---------- */
  const TW = 3100, SHIFT = TW - 1440, T3 = 10;
  const PL = MOB ? .7 : 1; // pins un peu plus courts sur mobile
  const s3 = MOB ? tl('#s3', 'top 70%') : gsap.timeline({ scrollTrigger: { trigger: '#s3', start: () => 'top ' + BAR(), end: '+=' + Math.round(SHIFT * 1.6 * PL), pin: true, scrub: .3 } });
  dropTiles($('#s3'), s3);
  const at3 = x => Math.max(.2, .5 + (T3 - 1) * (x - 1280) / SHIFT) + (x < 1280 ? x / 1280 * .4 : 0);
  if (MOB) $$('#s3 .step').forEach(e => {
    const k = e.dataset.k, t = gsap.timeline({ scrollTrigger: { trigger: e, start: 'top 82%', toggleActions: 'play none none reverse' } });
    if (k === 'bar') t.from(e, { scaleX: 0, transformOrigin: '0 50%', duration: .6, ease: ST(6) }, .2);
    else if (k === 'val') t.from(e, { y: -30, opacity: 0, duration: .25, ease: ST(3) }, .35);
    else if (k === 'lbl') t.from(e, { opacity: 0, duration: .2, ease: ST(2) }, .5);
    else t.from(e, { y: -120, rotation: () => rnd(-20, 20), opacity: 0, duration: .4, ease: ST(4) }, 0);
  });
  else {
  s3.to('#track3', { x: -SHIFT, duration: T3 - 1, ease: 'none' }, .5)
    .fromTo('#ribbon', { clipPath: 'inset(-12px 100% -12px -12px)' }, { clipPath: 'inset(-12px -12px -12px -12px)', duration: T3 - .5, ease: ST(40) }, 0)
    .to('#arr3', { opacity: 0, duration: .3, ease: ST(2) }, T3 - 1.2);
  // instant où un élément d'abscisse x entre dans l'écran (bord droit − 160 px)
  $$('#s3 .step').forEach(e => {
    const t = at3(+e.dataset.x), k = e.dataset.k;
    if (k === 'bar') s3.from(e, { scaleX: 0, duration: .6, ease: ST(6) }, t + .25);
    else if (k === 'val') { s3.from(e, { y: -30, opacity: 0, duration: .25, ease: ST(3) }, t + .45); s3.add(count($('.count', e), .6), t + .45); }
    else if (k === 'lbl') s3.from(e, { opacity: 0, duration: .2, ease: ST(2) }, t + .6);
    else s3.from(e, { y: -120, rotation: () => rnd(-20, 20), opacity: 0, duration: .4, ease: ST(4) }, t);
  });
  }
  if (!MOB) s3.set({}, {}, T3);
  gsap.to('#s3 .gaz3 img', { y: -6, scale: 1.04, duration: .4, ease: ST(2), yoyo: true, repeat: -1 });
  loopIn('#s3', 'fumee'); loopIn('#s3', 'vapeur');
  // pièces animées reprises de la v1 : la vache broute et bat de la queue, la voiture se gare (portière + sac), le couvercle se soulève
  const V = $('#vache3'), C = $('#cuis3'), A = $('#voit3');
  const tv3 = at3(2110) + .5;
  gsap.set($('.portiere', A), { opacity: 0 });
  const sv3 = MOB ? gsap.timeline({ scrollTrigger: { trigger: A, start: 'top 65%', toggleActions: 'play none none reverse' } }) : s3, tv = MOB ? .5 : tv3;
  sv3.set($('.portiere', A), { opacity: 1 }, tv).set($('.voiture', A), { opacity: 0 }, tv)
    .fromTo($('.sac', A), { y: -300, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .4, ease: ST(4) }, tv + .1);
  const vie3 = gsap.timeline({ paused: true });
  vie3.add(gsap.timeline({ repeat: -1, repeatDelay: .6 })
      .to($('.tete', V), { rotation: -7, y: 3, duration: .33, ease: ST(4), transformOrigin: '85% 15%' })
      .to($('.tete', V), { rotation: 0, y: 0, duration: .33, ease: ST(4) }, '+=.5'), 0)
    .add(gsap.timeline({ repeat: -1, yoyo: true }).fromTo($('.queue', V), { rotation: -10 }, { rotation: 12, duration: .5, ease: ST(6), transformOrigin: '50% 4%' }), 0)
    .add(gsap.timeline({ repeat: -1, repeatDelay: 1.2 })
      .to($('.couvercle', C), { y: -10, rotation: 6, duration: .25, ease: ST(3), transformOrigin: '20% 80%' })
      .to($('.couvercle', C), { y: 0, rotation: 0, duration: .17, ease: ST(2) }), 0)
    .add(gsap.timeline({ repeat: -1, repeatDelay: 2 })
      .to($('.pcs', A), { y: -2, duration: .17, ease: ST(1) }).to($('.pcs', A), { y: 0, duration: .17, ease: ST(1) }), 0);
  ScrollTrigger.create({ trigger: '#s3', start: 'top bottom', end: 'bottom top', onToggle: s => s.isActive ? vie3.play() : vie3.pause() });

  /* ---------- 04 POISSON + 05 EAU (une seule scène épinglée) ----------
     la vague arrive avec le thon → infos → la vague repart vers la droite , le thon sort,
     son dos bleu clair recouvre l'écran → une flaque s'ouvre au milieu → « L'eau cachée » se pose dessus */
  const swim = gsap.timeline({ repeat: -1, defaults: { duration: .32, ease: ST(2) } });
  swim.to('.thon .queue', { rotation: 14 }, 0).to('.thon .arriere', { rotation: 4 }, 0).to('.thon .tete', { rotation: -3 }, 0)
      .to('.thon .pect', { rotation: 10 }, 0).to(['.thon .pelv1', '.thon .pelv2'], { rotation: -12 }, 0)
      .to('.thon .queue', { rotation: -14 }, .32).to('.thon .arriere', { rotation: -4 }, .32).to('.thon .tete', { rotation: 3 }, .32)
      .to('.thon .pect', { rotation: -6 }, .32).to(['.thon .pelv1', '.thon .pelv2'], { rotation: 8 }, .32);
  gsap.to('#thon .fish', { y: 10, duration: .32, ease: ST(1), yoyo: true, repeat: -1 });
  const FL = $$('#flaque4 .fl');
  gsap.set(FL, { scale: 0, transformOrigin: '50% 51%' }); gsap.set('#flaque4', { visibility: 'visible' });
  const s4 = gsap.timeline({ scrollTrigger: { trigger: '#s4', start: () => 'top ' + BAR(), end: '+=' + Math.round(4200 * PL), pin: true, scrub: .3 } });
  // 1. arrivée par la gauche
  s4.fromTo('#waves4', { x: -1400 }, { x: 0, duration: 3, ease: ST(18) }, 0)
    .fromTo('#thon', { x: -1500 }, { x: 0, duration: 3, ease: ST(18) }, .2);
  // 2. les infos
  s4.from('#t4', { y: -40, opacity: 0, duration: .35, ease: ST(4) }, 2.6)
    .from('#c41', { y: -60, rotation: 10, opacity: 0, duration: .35, ease: ST(4) }, 2.9);
  // 3. la vague repart vers la droite ; le thon sort ; le dos bleu clair recouvre l'écran
  s4.to('#waves4', { x: 4100, duration: 4, ease: ST(26) }, 4.4)
    .to('#thon', { x: 1500, duration: 2.2, ease: ST(13) }, 4.4)
    .to(['#t4', '#c41'], { opacity: 0, duration: .2, ease: ST(2) }, 5.6);
  // 4. la flaque s'ouvre au milieu, de l'extérieur vers le centre
  FL.forEach((f, i) => s4.fromTo(f, { scale: 0, rotation: -8 + i * 3 }, { scale: 1, rotation: 0, duration: .7, ease: ST(6) }, 8.2 + i * .22));
  // 5. « L'eau cachée » se pose sur la flaque
  const T5 = 9.9, eau = $('#eau5'), t5 = $$('.tile:not(.sp)', eau);
  s4.from(t5, { x: () => rnd(-260, 260), y: () => rnd(-200, 160), rotation: () => rnd(-80, 80), opacity: 0, duration: .7, ease: ST(5), stagger: Math.min(.04, .5 / t5.length) }, T5)
    .from('#eau5 .lbl:not(#c51):not(#c52)', { opacity: 0, duration: .2, ease: ST(2) }, T5 + .3)
    .from(['#colBoeuf', '#colPain'], { opacity: 0, duration: .2, ease: ST(2) }, T5 + .3)
    .from('#steak5', { x: -300, rotation: -40, opacity: 0, duration: .6, ease: ST(5) }, T5 + .3)
    .from('#pain5', { y: 300, rotation: 30, opacity: 0, duration: .5, ease: ST(4) }, T5 + .5)
    .fromTo('#colPain .fill', { scaleY: 0 }, { scaleY: 1, duration: .1, ease: ST(1) }, T5 + 1)
    .fromTo('#colBoeuf .fill', { scaleY: 0 }, { scaleY: 1, duration: 2.4, ease: ST(20) }, T5 + 1)
    .from('#c51', { y: -60, rotation: -8, opacity: 0, duration: .35, ease: ST(4) }, T5 + 1).add(count($('#c51 .count'), 2.2), T5 + 1.1)
    .from('#c52', { y: -60, rotation: 8, opacity: 0, duration: .35, ease: ST(4) }, T5 + 1.2).add(count($('#c52 .count'), .3), T5 + 1.3);
  s4.set({}, {}, T5 + 3.6);

  /* ---------- 06 SANTÉ ---------- */
  // intro jouée à l'entrée (titre, assiette avec le saucisson), puis la suite est épinglée et suit le scroll
  const s6i = tl('#s6'); dropTiles($('#s6'), s6i);
  s6i.from('#plate6', { scale: .6, rotation: -30, opacity: 0, duration: .5, ease: ST(5) }, .1)
    .from('#sauc', { scale: .6, rotation: -30, opacity: 0, duration: .5, ease: ST(5) }, .1)
    .from('#s6 .arrow', { opacity: 0, duration: .2, ease: ST(2), stagger: .3 }, .7);
  const s6 = gsap.timeline({ scrollTrigger: { trigger: '#s6', start: () => 'top ' + BAR(), end: '+=' + Math.round(2600 * PL), pin: true, scrub: .3 } });
  // le saucisson reste un temps dans l'assiette, puis roule hors de la page (côté droit) ;
  // les légumineuses arrivent ensuite une par une à sa place
  s6.to('#sauc', { rotation: 8, duration: .12, ease: ST(1), repeat: 3, yoyo: true }, .2)
    .to('#sauc', { keyframes: [{ x: 60, y: 120, rotation: 120 }, { x: 150, y: 260, rotation: 300 }, { x: 420, y: 330, rotation: 560 }, { x: 1250, y: 330, rotation: 1300 }], duration: 2.2, ease: ST(24) }, .8)
    .from('#r2', { rotationY: -90, opacity: 0, duration: .4, ease: ST(4) }, 1);
  const LEG = [[440, 342, .55, 364 / 359], [408, 478, .56, 356 / 384], [478, 580, .62, 324 / 360]]; // centre visé (scène), échelle, ratio h/l de l'image
  $$('#s6 .leg').forEach((l, i) => {
    const P6 = $('#plate6'), [tx0, ty0, sc, rt] = LEG[i], tx = tx0 - 295 + P6.offsetLeft, ty = ty0 - 215 + P6.offsetTop, w = l.offsetWidth,
      cx = l.offsetLeft + w / 2, cy = l.offsetTop + w * rt / 2,
      dx = tx - cx, dy = ty - cy, t0 = 3.2 + i * .9;
    s6.to(l, { keyframes: [{ x: dx * .3, y: dy * .3 - 90, rotation: -12, scale: .9 }, { x: dx * .7, y: dy * .7 - 70, rotation: 8, scale: .75 }, { x: dx, y: dy, rotation: 0, scale: sc }], duration: .7, ease: ST(6) }, t0)
      .to(l, { y: dy + 6, duration: .1, ease: ST(1), yoyo: true, repeat: 1 }, t0 + .7);
  });
  s6.from('#r1', { rotationY: 90, opacity: 0, duration: .4, ease: ST(4) }, 3.3)
    .set({}, {}, 6.6); // temps d'arrêt sur l'assiette finale avant de repartir

  /* ---------- 07 GASPILLAGE : tout finit dans la poubelle ---------- */
  const k = () => innerWidth / 1440;
  const toBin = el => { const a = el.getBoundingClientRect(), b = $('#bin').getBoundingClientRect(); return { x: (b.left + b.width * .5 - a.left - a.width / 2) / k(), y: (b.top + b.height * .05 - a.top - a.height / 2) / k() }; };
  // intro jouée à l'entrée, puis la scène est épinglée : le couvercle s'ouvre, tout tombe dedans, il se referme
  // cible calculée sur la mise en page (offset*), pas sur l'écran : indépendante du scroll et des animations en cours
  const BIN_RIM = .39; // dans l'ouverture de la poubelle ouverte (fraction de sa hauteur) ; le bord avant est à .437
  const pos = el => { let x = el.offsetWidth / 2, y = el.offsetHeight / 2; for (let e = el; e && !e.classList.contains('stage'); e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return { x, y }; };
  const rim = el => { const b = $('#binOpen'), p = pos(el); return { x: b.offsetLeft + b.offsetWidth / 2 - p.x, y: b.offsetTop + b.offsetHeight * BIN_RIM - p.y }; };
  const s7i = tl('#s7', 'top 55%'); dropTiles($('#s7'), s7i);
  s7i.from('#tray', { x: -300, duration: .5, ease: ST(5) }, .1).from('#barq', { y: -200, opacity: 0, duration: .4, ease: ST(4) }, .3)
    .from('#bin', { y: 200, opacity: 0, duration: .4, ease: ST(4) }, .4)
    .from('#s7 .arrow', { opacity: 0, duration: .2, ease: ST(2), stagger: .2 }, .6);
  const s7 = gsap.timeline({ scrollTrigger: { trigger: '#s7', start: () => 'top ' + BAR(), end: '+=' + Math.round(2800 * PL), pin: true, scrub: .3 } });
  s7.add(() => L.tampon && L.tampon.goToAndPlay(0, true), .3)
    .to('#bin', { opacity: 0, duration: .01 }, .7).to(['#binOpen', '#binFront'], { opacity: 1, duration: .01 }, .7);
  $$('#tray .rest').forEach((r, i) => s7.to(r, { keyframes: [{ y: -80, rotation: 30 }, { x: () => rim(r).x / 2, y: () => rim(r).y - 160 }, { x: () => rim(r).x, y: () => rim(r).y - 30, rotation: 120, scale: .5 }, { y: () => rim(r).y + 90, scale: .4, opacity: 0 }], duration: .9, ease: ST(5) }, 1 + i * .6));
  s7.to(['#barq', '#dlc', '#lot-tampon'], { keyframes: [{ y: -60 }, { x: () => rim($('#barq')).x / 2, y: () => rim($('#barq')).y - 110 }, { x: () => rim($('#barq')).x, y: () => rim($('#barq')).y - 30, rotation: 90, scale: .4 }, { y: () => rim($('#barq')).y + 110, scale: .3, opacity: 0 }], duration: 1.1, ease: ST(6) }, 2.9)
    .to(['#binOpen', '#binFront'], { opacity: 0, duration: .01 }, 4.2).to('#bin', { opacity: 1, duration: .01 }, 4.2)
    .to('#bin', { rotation: 3, duration: .1, ease: ST(1), repeat: 5, yoyo: true }, 4.4)
    .from('#c71', { y: 80, rotation: 6, opacity: 0, duration: .35, ease: ST(4) }, 4.5).add(count($('#c71 .count'), 1), 4.6)
    .set({}, {}, 6.4); // temps d'arrêt avant de repartir

  /* ---------- 08 BILAN : la balance s'équilibre ---------- */
  const fleau = $('.balance .fleau'), panG = $('.panG'), panD = $('.panD'), Lh = 252;
  const follow = () => { const t = gsap.getProperty(fleau, 'rotation') * Math.PI / 180; gsap.set(panG, { y: -Math.sin(t) * Lh }); gsap.set(panD, { y: Math.sin(t) * Lh }); };
  gsap.set(fleau, { rotation: -14 }); follow();
  const heapImgs = $$('#heap .grain'), ratio = { v: 1 }, fill = { f: 0 }, FILL = 14 * .1 + .3;
  setHeap(0); gsap.set(heapImgs, { opacity: 0 });
  const s8 = tl('#s8'); dropTiles($('#s8'), s8);
  s8.from('#balance', { y: 120, opacity: 0, duration: .4, ease: ST(4) }, .1)
    .to(fill, { f: 14, duration: FILL, ease: 'none', onUpdate: () => setHeap(fill.f) }, .6)
    .fromTo(heapImgs, { y: 0, opacity: 1 }, { y: 170, duration: .28, ease: ST(3), stagger: { each: .07, repeat: 3 } }, .55)
    .set(heapImgs, { opacity: 0 }, .6 + FILL)
    .to(fleau, { rotation: 0, duration: FILL, ease: ST(9), onUpdate: follow }, .6)
    .from('#c81', { y: 50, opacity: 0, duration: .3, ease: ST(3) }, .5)
    .from('#rank .bar', { scaleX: 0, duration: .6, ease: ST(6), stagger: .15 }, .8)
    .from('#rank .rimg', { y: -60, opacity: 0, duration: .3, ease: ST(3), stagger: .15 }, 1);
  $$('#rank .count').forEach((c, i) => s8.add(count(c, .8), 1 + i * .15));

  /* ---------- 09 LEVIERS ---------- */
  const s9 = tl('#s9'); dropTiles($('#s9'), s9);
  s9.from('.meal', { y: 300, rotation: () => rnd(-40, 40), duration: .5, ease: ST(5), stagger: .15 }, .1)
    .from('.cloud', { scale: 0, transformOrigin: '50% 100%', duration: .5, ease: ST(5), stagger: .15 }, .6)
    .from('.mealLbl', { y: 50, opacity: 0, duration: .3, ease: ST(3), stagger: .12 }, .8)
    .from('#arr9', { opacity: 0, duration: .2, ease: ST(2) }, 1.2);
  gsap.to('.cloud img', { y: -6, scale: 1.04, duration: .4, ease: ST(2), yoyo: true, repeat: -1, stagger: .2 });
  gsap.to('#arr9', { x: -8, y: 8, duration: .3, ease: ST(2), yoyo: true, repeat: -1 });

  /* ---------- 10 APPEL ---------- */
  const s10 = tl('#s10'); dropTiles($('#s10'), s10);
  s10.from('#plate10', { scale: .5, rotation: 30, opacity: 0, duration: .5, ease: ST(5) }, .1)
     .from('#fork10', { x: -200, duration: .4, ease: ST(4) }, .3)
     .from('#cal', { y: -300, rotation: 15, opacity: 0, duration: .5, ease: ST(5) }, .3)
     .from('#calGrid span', { scale: 0, duration: .2, ease: ST(2), stagger: .02 }, .7)
     .from('#gain', { y: 60, opacity: 0, duration: .3, ease: ST(3) }, .8)
     .from('.slider', { scaleX: 0, transformOrigin: '0 50%', duration: .4, ease: ST(5) }, .9);

  /* points de navigation */
  // section courante = la dernière dont le haut a passé le milieu de l'écran (fonctionne aussi avec les scènes épinglées)
  let curI = -1;
  const pickScene = () => { let i = 0; scenes.forEach((s, k) => { if (s.getBoundingClientRect().top <= innerHeight / 2) i = k; });
    if (i === curI) return; curI = i; $$('#dots a').forEach((a, j) => a.classList.toggle('on', j === i)); $('#crumbCur').textContent = scenes[i].dataset.name; };
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: pickScene, onRefresh: pickScene });

  let lastW = innerWidth;
  addEventListener('resize', () => { if (innerWidth === lastW) return; lastW = innerWidth; ScrollTrigger.refresh(); });
})();

/* mobile portrait : invite à tourner le téléphone, une fois, en quittant l'accroche */
(() => {
  const h = document.querySelector('.rotate-hint'); if (!h) return;
  const on = () => { if (scrollY < innerHeight * .8 || innerWidth >= 760 || innerWidth > innerHeight) return;
    removeEventListener('scroll', on); h.classList.add('on'); setTimeout(() => h.classList.remove('on'), 4500); };
  addEventListener('scroll', on, { passive: true });
})();
