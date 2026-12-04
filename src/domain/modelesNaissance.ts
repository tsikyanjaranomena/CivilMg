import { z } from 'zod';

import type { PersonneValues } from '@/domain/validation/demandeSchema';

/**
 * Infos de naissance enregistrées par le client (« Moi », « Grande sœur Lily »…)
 * pour pré-remplir ses prochaines demandes. On ne garde que ce qui se répète
 * d'un enfant à l'autre (fratrie, jumeaux) : nom de famille, lieu de naissance
 * et noms des parents. Prénoms et date se saisissent à chaque demande.
 */
export interface InfosNaissance {
  nom: string;
  lieuEvenement: string;
  nomPere: string;
  nomMere: string;
}

export interface ModeleNaissance {
  id: string;
  titre: string;
  infos: InfosNaissance;
  misAJourLe: string;
}

export const TITRE_MODELE_MAX = 40;

export const titreModeleSchema = z
  .string()
  .trim()
  .min(1, 'Donnez un nom à ces informations.')
  .max(TITRE_MODELE_MAX, `${TITRE_MODELE_MAX} caractères maximum.`);

/** Formulaire de l'écran Profil : tous les champs sont facultatifs sauf le titre. */
export const modeleNaissanceSchema = z
  .object({
    titre: titreModeleSchema,
    nom: z.string(),
    lieuEvenement: z.string(),
    nomPere: z.string(),
    nomMere: z.string(),
  })
  .refine(({ titre: _titre, ...infos }) => !infosVides(infos), {
    message: 'Renseignez au moins une information.',
    path: ['nom'],
  });
export type ModeleNaissanceFormValues = z.infer<typeof modeleNaissanceSchema>;

export const INFOS_VIDES: InfosNaissance = { nom: '', lieuEvenement: '', nomPere: '', nomMere: '' };

export const CHAMPS_MODELE: (keyof InfosNaissance)[] = ['nom', 'lieuEvenement', 'nomPere', 'nomMere'];

export function normaliserInfos(infos: Partial<Record<keyof InfosNaissance, string | undefined>>): InfosNaissance {
  const resultat = { ...INFOS_VIDES };
  for (const champ of CHAMPS_MODELE) resultat[champ] = (infos[champ] ?? '').trim();
  return resultat;
}

/** Ne retient, des valeurs de l'étape 2, que les champs enregistrables. */
export function extraireInfos(valeurs: Partial<PersonneValues> & { nomPere?: string; nomMere?: string }): InfosNaissance {
  return normaliserInfos(valeurs);
}

export function infosVides(infos: Partial<Record<keyof InfosNaissance, string | undefined>>): boolean {
  const normalisees = normaliserInfos(infos);
  return CHAMPS_MODELE.every((champ) => normalisees[champ] === '');
}

export function memesInfos(a: InfosNaissance, b: InfosNaissance): boolean {
  const na = normaliserInfos(a);
  const nb = normaliserInfos(b);
  return CHAMPS_MODELE.every((champ) => na[champ].toLowerCase() === nb[champ].toLowerCase());
}

/**
 * Le modèle dont les infos correspondent exactement au formulaire. Sert à la
 * fois à éviter les doublons et à savoir quelle puce afficher comme choisie :
 * dès que le client modifie un champ pré-rempli, plus aucune ne l'est.
 */
export function trouverModeleIdentique(infos: InfosNaissance, modeles: ModeleNaissance[]): ModeleNaissance | undefined {
  if (infosVides(infos)) return undefined;
  return modeles.find((m) => memesInfos(m.infos, infos));
}

export function titreDejaPris(titre: string, modeles: ModeleNaissance[], saufId?: string): boolean {
  const cible = titre.trim().toLowerCase();
  return modeles.some((m) => m.id !== saufId && m.titre.trim().toLowerCase() === cible);
}

/** Titre proposé par défaut : le premier prénom de l'enfant, sinon son nom de famille. */
export function suggererTitre(infos: InfosNaissance, prenoms?: string): string {
  const prenom = (prenoms ?? '').trim().split(/\s+/)[0] ?? '';
  return (prenom || infos.nom.trim()).slice(0, TITRE_MODELE_MAX);
}

/** Ligne de résumé affichée sous le titre d'un modèle. */
export function resumerModele(infos: InfosNaissance): string {
  const parents = [infos.nomPere, infos.nomMere].filter(Boolean).join(' & ');
  return [infos.nom, parents, infos.lieuEvenement].filter(Boolean).join(' · ') || '—';
}
