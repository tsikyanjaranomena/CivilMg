import type { StatutDemande } from '@/domain/statuts/statutConfig';

/** Filtres proposés au client dans « Mes dossiers ». */
export const FILTRES_DOSSIERS_CLIENT = [
  { cle: 'tous', libelle: 'Tous', statuts: null },
  {
    cle: 'en_cours',
    libelle: 'En cours',
    statuts: ['BROUILLON', 'SOUMIS', 'PIECES_A_COMPLETER', 'VISITE_PLANIFIEE', 'VISITE_A_REPLANIFIER', 'EN_TRAITEMENT', 'EN_VALIDATION'],
  },
  { cle: 'pret', libelle: 'Acte prêt', statuts: ['PRET'] },
  { cle: 'termine', libelle: 'Terminés', statuts: ['LIVRE'] },
  { cle: 'clos', libelle: 'Annulés', statuts: ['ANNULE', 'REJETE'] },
] as const satisfies readonly { cle: string; libelle: string; statuts: readonly StatutDemande[] | null }[];

export type CleFiltreDossiers = (typeof FILTRES_DOSSIERS_CLIENT)[number]['cle'];

interface DossierFiltrable {
  reference: string;
  statut: string;
  type_acte: string;
  nomPersonne: string;
}

/** Minuscules sans accents ni espaces superflus : « Rakotoarisoa » se trouve en tapant « rakoto ». */
export function normaliserRecherche(texte: string): string {
  return texte
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function correspondAuFiltre(statut: string, cle: CleFiltreDossiers): boolean {
  const filtre = FILTRES_DOSSIERS_CLIENT.find((f) => f.cle === cle);
  if (!filtre?.statuts) return true;
  return (filtre.statuts as readonly string[]).includes(statut);
}

/**
 * Recherche sur la référence, le nom de la personne concernée et le type
 * d'acte (« naissance », « décès ») ; chaque mot tapé doit être trouvé.
 */
export function correspondALaRecherche(dossier: DossierFiltrable, recherche: string): boolean {
  const mots = normaliserRecherche(recherche).split(' ').filter(Boolean);
  if (mots.length === 0) return true;
  const texte = normaliserRecherche(
    [dossier.reference, dossier.nomPersonne, dossier.type_acte === 'naissance' ? 'naissance' : 'deces'].join(' '),
  );
  return mots.every((mot) => texte.includes(mot));
}

export function filtrerDossiers<T extends DossierFiltrable>(dossiers: T[], cle: CleFiltreDossiers, recherche: string): T[] {
  return dossiers.filter((d) => correspondAuFiltre(d.statut, cle) && correspondALaRecherche(d, recherche));
}

/** Nombre de dossiers par filtre (pour l'afficher dans chaque pastille), en tenant compte de la recherche. */
export function compterParFiltre(dossiers: DossierFiltrable[], recherche: string): Record<CleFiltreDossiers, number> {
  const trouves = dossiers.filter((d) => correspondALaRecherche(d, recherche));
  return Object.fromEntries(
    FILTRES_DOSSIERS_CLIENT.map((f) => [f.cle, trouves.filter((d) => correspondAuFiltre(d.statut, f.cle)).length]),
  ) as Record<CleFiltreDossiers, number>;
}
