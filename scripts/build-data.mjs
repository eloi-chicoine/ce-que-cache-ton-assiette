// Génère data/data.json à partir des CSV de data/src/ (source unique des chiffres).
// Usage : node scripts/build-data.mjs
// Le script échoue si une donnée utilisée par une dataviz est absente, non numérique
// ou marquée « non revérifié » / « INCERTAIN » dans le CSV.

import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = join(root, 'data', 'src');

// Données affichées sur le site : à tenir à jour quand une dataviz en ajoute une.
// UTILISEES : chiffres tracés ou comptés (valeur numérique obligatoire).
// UTILISEES_TEXTE : données citées en toutes lettres (repères, « moins de 2 sur 10 ») : vérification seule.
const UTILISEES = ['A01', 'A02', 'A03', 'A05', 'A09', 'A17', 'A18', 'A19', 'A20', 'A21', 'A26', 'A31', 'A41', 'X01', 'X08', 'X13', 'X21', 'S02', 'S04'];
const UTILISEES_TEXTE = ['S01', 'S03', 'A36', 'X12'];

/** Découpe une ligne CSV (séparateur « ; », champs entre guillemets possibles). */
function parseLigne(ligne) {
  const champs = [];
  let courant = '';
  let entreGuillemets = false;
  for (let i = 0; i < ligne.length; i++) {
    const c = ligne[i];
    if (c === '"') {
      if (entreGuillemets && ligne[i + 1] === '"') { courant += '"'; i++; }
      else entreGuillemets = !entreGuillemets;
    } else if (c === ';' && !entreGuillemets) {
      champs.push(courant.trim());
      courant = '';
    } else courant += c;
  }
  champs.push(courant.trim());
  return champs;
}

/**
 * « 66,6 / 13,5 / 5,6 » → [66.6, 13.5, 5.6] ; « 34 (18 Gt) » → [34] + précision « 18 Gt ».
 * Renvoie null si la valeur est textuelle (« près de la moitié… »).
 */
function parseValeur(brut) {
  let precision = null;
  let texte = brut;
  const paren = texte.match(/^(.*?)\s*\(([^()]*)\)\s*$/);
  if (paren) { texte = paren[1]; precision = paren[2]; }
  // Séparateurs admis : « / » (série), « sur » (part d'un total, ex. « 250 sur ≈500 »)
  // et « à » (fourchette, ex. « 6 à 14 » → [6, 14]).
  // Un « ≈ » et une unité collée au nombre (« 7,9 Mt ») sont tolérés.
  const morceaux = texte.split(/ \/ | sur | à /).map((m) => m.replace(/\s/g, '').replace(/^≈/, ''));
  const nombre = /^([-+]?\d+(?:,\d+)?)[A-Za-z%]*$/;
  if (!morceaux.every((m) => nombre.test(m))) return { valeurs: null, precision: null };
  return { valeurs: morceaux.map((m) => Number(m.match(nombre)[1].replace(',', '.'))), precision };
}

const donnees = {};
for (const fichier of readdirSync(srcDir).filter((f) => f.endsWith('.csv')).sort()) {
  const [entete, ...lignes] = readFileSync(join(srcDir, fichier), 'utf8').trim().split('\n');
  const cles = parseLigne(entete);
  for (const ligne of lignes) {
    const champs = parseLigne(ligne);
    // Un « ; » non protégé par des guillemets décale toutes les colonnes : on refuse la ligne.
    if (champs.length !== cles.length) {
      console.error(`${fichier} : ${champs.length} colonnes au lieu de ${cles.length} → « ${ligne.slice(0, 40)}… »`);
      process.exit(1);
    }
    const r = Object.fromEntries(champs.map((v, i) => [cles[i], v]));
    if (!r.id || r.id.startsWith('NOTE-')) continue;
    const { valeurs, precision } = parseValeur(r.valeur);
    donnees[r.id] = {
      indicateur: r.indicateur,
      valeurTexte: r.valeur,
      valeurs,
      precision,
      unite: r.unite,
      annee: r.annee,
      perimetre: r.perimetre,
      sources: r.source_primaire_url.split(' ; ').filter(Boolean),
      fiabilite: r.fiabilite,
      verification: r.verification,
      fichier,
    };
  }
}

const erreurs = [];
for (const id of UTILISEES) {
  const d = donnees[id];
  if (!d) { erreurs.push(`${id} : absente des CSV`); continue; }
  if (!d.valeurs) erreurs.push(`${id} : valeur non numérique (« ${d.valeurTexte} »)`);
  if (/non revérifié|INCERTAIN/i.test(d.verification)) erreurs.push(`${id} : non vérifiée (${d.verification})`);
}
for (const id of UTILISEES_TEXTE) {
  const d = donnees[id];
  if (!d) erreurs.push(`${id} : absente des CSV`);
  else if (/non revérifié|INCERTAIN/i.test(d.verification)) erreurs.push(`${id} : non vérifiée (${d.verification})`);
}
if (erreurs.length) {
  console.error('Données refusées :\n- ' + erreurs.join('\n- '));
  process.exit(1);
}

const sortie = { genere: new Date().toISOString().slice(0, 10), utilisees: [...UTILISEES, ...UTILISEES_TEXTE], donnees };
writeFileSync(join(root, 'data', 'data.json'), JSON.stringify(sortie, null, 2) + '\n');
console.log(`data.json : ${Object.keys(donnees).length} données, ${UTILISEES.length} utilisées et contrôlées.`);
