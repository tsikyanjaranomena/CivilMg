import { addDays, format } from 'date-fns';
import { fr } from 'date-fns/locale';

/** « 2026-12-05 » → Date locale (sans décalage de fuseau, contrairement à new Date('2026-12-05')). */
function versDateLocale(jour: string): Date {
  const [annee, mois, j] = jour.slice(0, 10).split('-').map(Number);
  return new Date(annee, (mois ?? 1) - 1, j ?? 1);
}

/** Jour local (AAAA-MM-JJ) d'un horodatage ISO, ex. un created_at. */
export function jourLocal(horodatage: string): string {
  return format(new Date(horodatage), 'yyyy-MM-dd');
}

/** En-tête de section : « Aujourd'hui », « Demain », « Hier », sinon « Samedi 5 décembre ». */
export function libelleJour(jour: string | null | undefined, maintenant = new Date()): string {
  if (!jour) return 'Date à fixer';
  const cle = jour.slice(0, 10);
  if (cle === format(maintenant, 'yyyy-MM-dd')) return "Aujourd'hui";
  if (cle === format(addDays(maintenant, 1), 'yyyy-MM-dd')) return 'Demain';
  if (cle === format(addDays(maintenant, -1), 'yyyy-MM-dd')) return 'Hier';
  const date = versDateLocale(cle);
  const libelle = format(date, date.getFullYear() === maintenant.getFullYear() ? 'EEEE d MMMM' : 'EEEE d MMMM yyyy', {
    locale: fr,
  });
  return libelle.charAt(0).toUpperCase() + libelle.slice(1);
}

export interface GroupeJour<T> {
  titre: string;
  elements: T[];
}

/**
 * Regroupe une liste déjà triée par jour, en gardant son ordre : chaque
 * section suit la première apparition de son jour.
 */
export function grouperParJour<T>(
  elements: T[],
  jourDe: (element: T) => string | null | undefined,
  maintenant = new Date(),
): GroupeJour<T>[] {
  const groupes = new Map<string, T[]>();
  for (const element of elements) {
    const titre = libelleJour(jourDe(element), maintenant);
    groupes.set(titre, [...(groupes.get(titre) ?? []), element]);
  }
  return [...groupes.entries()].map(([titre, liste]) => ({ titre, elements: liste }));
}
