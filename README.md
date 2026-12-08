# Ce que cache ton assiette

Site onePage de visualisation de données sur l'impact de l'alimentation : climat, eau et santé.
Message : *ce que cache ton assiette compte, pour la planète et pour toi.*

Projet étudiant — BUT MMI 2, SAÉ 3.Crea.03 « Concevoir des visualisations de données pour le web et un support animé ».
Commanditaire fictif : ADEME. Réalisé par Eloi Chicoine et Gabriel Trottmann Barale (décembre 2026).

## Lancer le site en local

Le site est en HTML/CSS/JS sans étape de compilation. Il faut seulement un serveur local (les modules ES ne se chargent pas en `file://`) :

```bash
npx serve .          # ou : python3 -m http.server
```

- `index.html` : le site.
- `lab.html?dv=01-constat` : banc d'essai d'une dataviz seule, avec un curseur qui simule le scroll.

## Mettre à jour les données

Les chiffres viennent uniquement des CSV de `data/src/`. Après toute modification :

```bash
node scripts/build-data.mjs
```

Le script régénère `data/data.json` et **refuse** une donnée affichée qui serait absente, non numérique ou non vérifiée.

## Organisation du code

| Dossier | Rôle |
|---|---|
| `css/tokens.css` | Couleurs, typos, espacements, mouvement (source unique de la DA) |
| `css/base.css`, `css/scenes/` | Styles communs, puis un fichier par scène |
| `js/lib/` | Utilitaires partagés : données, formatage, SVG, stop-motion |
| `js/dataviz/` | Une dataviz par fichier : `render(el, data)` dessine l'état final, `timeline(gsap, noeuds, { reduced })` renvoie l'animation en pause |
| `js/scenes/` | Branche chaque dataviz sur le scroll (ScrollTrigger) |
| `data/` | CSV sources et `data.json` généré |
| `assets/` | Images (WebP) et animations Lottie |
| `vendor/` | Bibliothèques copiées localement (voir `vendor/VERSIONS.md`) |

Règles : animer seulement `transform` et `opacity` ; le papier bouge en stop-motion (12 i/s), les chiffres et textes restent fluides ; chaque dataviz reste lisible sans JavaScript et avec `prefers-reduced-motion`.

## Sources des données

Insee, IDDRI/ADEME, ADEME (Impact CO2, Agribalyse 3.2), SDES, FranceAgriMer, FAO, WWF, Santé publique France. La source, l'année et le périmètre de chaque chiffre sont affichés sous chaque dataviz et listés dans `data/src/`.

## Crédits et licences

- Code : © 2026 Eloi Chicoine et Gabriel Trottmann Barale.
- GSAP et ScrollTrigger (licence standard GSAP), Lenis (MIT), lottie-web (MIT).
- Polices : Fraunces et Instrument Sans (SIL Open Font License).
- **Usage de l'IA** : textures et objets en papier (aliments, assiette, poisson, tuiles) générés avec ChatGPT puis détourés et retravaillés ; aucune donnée n'est portée par une image générée. Assistance au code et à la recherche de données avec Claude.
- Projet pédagogique, sans lien officiel avec l'ADEME.
