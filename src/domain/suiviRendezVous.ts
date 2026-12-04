import { differenceInCalendarDays, format } from 'date-fns';
import { fr } from 'date-fns/locale';

import { CRENEAUX_VISITE, normaliserHeure } from '@/domain/validation/visiteSchema';

/**
 * Tolérance après une heure précise avant de considérer la visite en retard :
 * le notaire est peut-être simplement en route.
 */
export const TOLERANCE_HEURE_PRECISE_MIN = 60;

/** « 2026-12-05 » → Date locale à minuit. */
function jourLocal(date: string): Date {
  const [annee, mois, jour] = date.slice(0, 10).split('-').map(Number);
  return new Date(annee, (mois ?? 1) - 1, jour ?? 1);
}

type CreneauAnalyse =
  | { type: 'creneau'; court: string; debutHeure: number; finHeure: number }
  | { type: 'heure'; heures: number; minutes: number; texte: string }
  | { type: 'inconnu' };

function analyserCreneau(creneau: string | null): CreneauAnalyse {
  if (!creneau) return { type: 'inconnu' };
  const connu = CRENEAUX_VISITE.find((c) => c.libelle === creneau);
  if (connu) {
    const debut = Number(/(\d{1,2})h/.exec(connu.libelle)?.[1] ?? 0);
    return { type: 'creneau', court: connu.libelle.split(' (')[0], debutHeure: debut, finHeure: connu.finHeure };
  }
  const heure = normaliserHeure(creneau);
  if (!heure) return { type: 'inconnu' };
  const [heures, minutes] = heure.split('h').map(Number);
  return { type: 'heure', heures, minutes, texte: heure };
}

/** Heure affichée dans la colonne de gauche des visites : « 10h00 », « Matin », « — ». */
export function heureCourte(creneau: string | null): string {
  const c = analyserCreneau(creneau);
  if (c.type === 'heure') return c.texte;
  if (c.type === 'creneau') return c.court;
  return '—';
}

/**
 * Moment à partir duquel une visite planifiée non clôturée est « en retard » :
 * fin du créneau, heure précise + tolérance, ou fin de journée si inconnu.
 */
export function limiteVisite(date: string, creneau: string | null): Date {
  const jour = jourLocal(date);
  const c = analyserCreneau(creneau);
  if (c.type === 'creneau') return new Date(jour.getFullYear(), jour.getMonth(), jour.getDate(), c.finHeure);
  if (c.type === 'heure') {
    return new Date(
      jour.getFullYear(),
      jour.getMonth(),
      jour.getDate(),
      c.heures,
      c.minutes + TOLERANCE_HEURE_PRECISE_MIN,
    );
  }
  return new Date(jour.getFullYear(), jour.getMonth(), jour.getDate() + 1);
}

export function estEnRetard(date: string | null, creneau: string | null, maintenant = new Date()): boolean {
  if (!date) return false;
  return limiteVisite(date, creneau) <= maintenant;
}

function duree(minutes: number): string {
  if (minutes < 60) return `${Math.max(1, minutes)} min`;
  const heures = Math.floor(minutes / 60);
  return `${heures} h`;
}

/**
 * Libellé du retard d'une visite non clôturée :
 * « Prévue à 10h00 · 5 h de retard », « Prévue ce matin · créneau terminé »,
 * « Prévue hier matin », « Prévue lundi 30 nov. · il y a 3 j ».
 */
export function libelleRetard(date: string, creneau: string | null, maintenant = new Date()): string {
  const jour = jourLocal(date);
  const ecartJours = differenceInCalendarDays(maintenant, jour);
  const c = analyserCreneau(creneau);

  if (ecartJours <= 0) {
    if (c.type === 'heure') {
      const debut = new Date(jour.getFullYear(), jour.getMonth(), jour.getDate(), c.heures, c.minutes);
      const minutes = Math.floor((maintenant.getTime() - debut.getTime()) / 60000);
      return `Prévue à ${c.texte} · ${duree(minutes)} de retard`;
    }
    if (c.type === 'creneau') {
      const moment = c.court === 'Matin' ? 'ce matin' : 'cet après-midi';
      return `Prévue ${moment} · créneau terminé à ${c.finHeure}h`;
    }
    return "Prévue aujourd'hui";
  }

  const precision =
    c.type === 'heure' ? ` à ${c.texte}` : c.type === 'creneau' ? (c.court === 'Matin' ? ' matin' : ' après-midi') : '';
  if (ecartJours === 1) return `Prévue hier${precision}`;
  return `Prévue ${format(jour, 'EEEE d MMM', { locale: fr })}${precision} · il y a ${ecartJours} j`;
}

/** « Depuis aujourd'hui », « Depuis hier », « Attend depuis 3 j ». */
export function libelleAttente(depuis: string, maintenant = new Date()): string {
  const jours = differenceInCalendarDays(maintenant, new Date(depuis));
  if (jours <= 0) return "Depuis aujourd'hui";
  if (jours === 1) return 'Depuis hier';
  return `Attend depuis ${jours} j`;
}
