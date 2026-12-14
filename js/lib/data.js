// Chargement unique de data/data.json (généré par scripts/build-data.mjs).
// Les dataviz lisent leurs chiffres ici, par identifiant : aucun chiffre écrit en dur.

let cache;

export async function chargerDonnees(url = new URL('../../data/data.json', import.meta.url)) {
  cache ??= fetch(url).then((r) => {
    if (!r.ok) throw new Error(`data.json introuvable (${r.status})`);
    return r.json();
  });
  return cache;
}

/** Identifiants réellement lus par les scènes : le pied de page n'affiche que ces sources. */
export const affichees = new Set();

/** Récupère une donnée par id ; erreur explicite si elle n'existe pas. */
export function donnee(data, id) {
  const d = data.donnees[id];
  if (!d) throw new Error(`Donnée ${id} absente de data.json`);
  affichees.add(id);
  return d;
}
