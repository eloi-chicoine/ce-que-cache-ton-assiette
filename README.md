# Ce que cache ton assiette

Site onePage de visualisation de données sur l'impact de l'alimentation : climat, eau, santé et gaspillage.
Message : *ton assiette compte, pour la planète et pour toi.*

**Site en ligne : https://eloi-chicoine.github.io/ce-que-cache-ton-assiette/**

Réalisé par Eloi Chicoine et Gabriel Trottmann Barale (décembre 2026), SAÉ 3.Crea.03, BUT MMI 2. Commanditaire fictif : ADEME.

## Lancer le site en local

HTML, CSS et JavaScript sans étape de compilation. Ouvrir avec un petit serveur local :

```bash
python3 -m http.server   # puis http://localhost:8000
```

## Organisation

| Fichier / dossier | Rôle |
|---|---|
| `index.html` | Le site : 9 scènes (Accroche, Constat, Climat, Poisson · Eau cachée, Santé, Gaspillage, Bilan, Leviers, +1 repas), sources sous chaque scène, pied de page |
| `assets/style.css` | Mise en page, direction artistique papier découpé, version mobile |
| `assets/main.js` | Animations GSAP (ScrollTrigger, Draggable), défilement Lenis, animations Lottie |
| `assets/lottie-data.js`, `assets/lottie/` | Animations Lottie (fumée de l'usine, vapeur de la cuisinière, tampon DLC) |
| `assets/img/` | Images WebP en papier découpé, logos |
| `assets/rf-logo.css` | Bloc-marque République française (extrait du DSFR) |
| `vendor/` | GSAP, ScrollTrigger, Draggable, Lenis, lottie-web copiés localement (voir `vendor/VERSIONS.md`) |
| `archives/` | Première version du projet (structure par modules, banc d'essai des dataviz), conservée pour le dossier, non utilisée par le site |

## Principes techniques

- Chaque scène est une maquette 1440 × 900 mise à l'échelle de l'écran ; sous 760 px, les scènes sont recomposées en colonne (positions mobiles dans les variables `--mx`, `--my`, `--mw`, `--mh`).
- Scènes épinglées au scroll (Climat, Poisson · Eau cachée, Santé, Gaspillage) ; le papier bouge en stop-motion (`steps()`), les chiffres restent fixes.
- `prefers-reduced-motion` : tout est affiché sans animation.

## Sources des données

Insee (2018), IDDRI / ADEME (données 2012), ADEME Impact CO2 et Agribalyse 3.2, Nos Gestes Climat (ADEME), Water Footprint Network, SDES (2026), Santé publique France (PNNS). La source et le calcul de chaque chiffre sont affichés sous la scène concernée.

## Crédits et licences

- Code : © 2026 Eloi Chicoine et Gabriel Trottmann Barale.
- GSAP, ScrollTrigger et Draggable (licence standard GSAP), Lenis (MIT), lottie-web (MIT).
- Polices : Fraunces, Instrument Sans et Playfair Display (SIL Open Font License, Google Fonts).
- **Usage de l'IA** : une partie des objets en papier découpé (dont la poubelle ouverte et les assiettes bœuf et poulet) générée avec ChatGPT puis retravaillée ; aucune donnée n'est portée par une image générée. Assistance au code et à la vérification des données avec Claude.
- Projet pédagogique, sans lien officiel avec l'ADEME ni l'État.
