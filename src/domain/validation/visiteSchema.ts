import { z } from 'zod';

export const STATUTS_VISITE = [
  'a_planifier',
  'planifiee',
  'effectuee',
  'client_absent',
  'echec',
  'reportee',
] as const;
export type StatutVisite = (typeof STATUTS_VISITE)[number];

/**
 * Créneaux proposés au notaire. `finHeure` sert à refuser un créneau déjà
 * terminé (ex. « Matin » choisi pour aujourd'hui alors qu'il est 15h).
 */
export const CRENEAUX_VISITE = [
  { libelle: 'Matin (8h – 12h)', finHeure: 12 },
  { libelle: 'Après-midi (14h – 17h)', finHeure: 17 },
] as const;

/**
 * Normalise une heure saisie au format « 9h00 » / « 14h30 ».
 * Accepte « 9 », « 9h », « 09h00 », « 9:30 », « 9 h 30 ». Renvoie null si invalide.
 */
export function normaliserHeure(saisie: string): string | null {
  const compacte = saisie.trim().toLowerCase().replace(/\s/g, '');
  const correspondance = /^(\d{1,2})(?:[h:](\d{2})?)?$/.exec(compacte);
  if (!correspondance) return null;
  const heures = Number(correspondance[1]);
  const minutes = Number(correspondance[2] ?? '0');
  if (heures > 23 || minutes > 59) return null;
  return `${heures}h${String(minutes).padStart(2, '0')}`;
}

export type ResultatRendezVous = { ok: true; creneau: string } | { ok: false; erreur: string };

/**
 * Vérifie qu'un rendez-vous (date AAAA-MM-JJ + créneau ou heure précise) est
 * bien formé et pas déjà passé, en heure locale de l'appareil. Renvoie le
 * créneau normalisé (« 9 » devient « 9h00 ») à enregistrer.
 */
export function validerRendezVous(date: string, creneau: string, maintenant: Date = new Date()): ResultatRendezVous {
  const partiesDate = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date.trim());
  if (!partiesDate) return { ok: false, erreur: 'Date invalide. Format attendu : AAAA-MM-JJ.' };
  const [annee, mois, jour] = partiesDate.slice(1).map(Number);
  const jourChoisi = new Date(annee, mois - 1, jour);
  // Rejette les dates impossibles (2026-02-30 deviendrait le 2 mars).
  if (jourChoisi.getFullYear() !== annee || jourChoisi.getMonth() !== mois - 1 || jourChoisi.getDate() !== jour) {
    return { ok: false, erreur: 'Cette date n’existe pas.' };
  }

  const aujourdhui = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate());
  if (jourChoisi < aujourdhui) return { ok: false, erreur: 'Cette date est déjà passée.' };

  const creneauConnu = CRENEAUX_VISITE.find((c) => c.libelle === creneau);
  if (creneauConnu) {
    const fin = new Date(annee, mois - 1, jour, creneauConnu.finHeure);
    if (fin <= maintenant) return { ok: false, erreur: 'Ce créneau est déjà passé. Choisissez un autre jour ou une autre heure.' };
    return { ok: true, creneau: creneauConnu.libelle };
  }

  const heure = normaliserHeure(creneau);
  if (!heure) return { ok: false, erreur: 'Heure invalide. Format attendu : 9h00 ou 14h30.' };
  const [heures, minutes] = heure.split('h').map(Number);
  if (new Date(annee, mois - 1, jour, heures, minutes) <= maintenant) {
    return { ok: false, erreur: 'Cette heure est déjà passée.' };
  }
  return { ok: true, creneau: heure };
}

/** Planification d'une visite (formulaire responsable). */
export const planificationVisiteSchema = z.object({
  datePlanifiee: z.string().date('Date invalide.'),
  creneau: z.string().min(1, 'Le créneau est requis.'),
});
export type PlanificationVisiteValues = z.infer<typeof planificationVisiteSchema>;

/**
 * Compte rendu de visite saisi par le responsable. Le verrou métier réel
 * (passage à EN_TRAITEMENT impossible sans vérification concluante + la
 * procuration récupérée) est appliqué par visiteAutoriseTraitement().
 */
export const compteRenduVisiteSchema = z
  .object({
    statut: z.enum(STATUTS_VISITE),
    compteRendu: z.string().max(2000).optional(),
    verificationConcluante: z.boolean().optional(),
    procurationRecuperee: z.boolean(),
    motifEchec: z.string().max(500).optional(),
  })
  .superRefine((valeurs, ctx) => {
    if (valeurs.statut === 'effectuee') {
      if (!valeurs.compteRendu?.trim()) {
        ctx.addIssue({
          code: 'custom',
          path: ['compteRendu'],
          message: 'Le compte rendu est requis quand la visite est effectuée.',
        });
      }
      if (valeurs.verificationConcluante === undefined) {
        ctx.addIssue({
          code: 'custom',
          path: ['verificationConcluante'],
          message: 'Précisez si la vérification est concluante.',
        });
      }
    }
    if ((valeurs.statut === 'client_absent' || valeurs.statut === 'echec') && !valeurs.motifEchec?.trim()) {
      ctx.addIssue({
        code: 'custom',
        path: ['motifEchec'],
        message: 'Le motif est requis.',
      });
    }
  });
export type CompteRenduVisiteValues = z.infer<typeof compteRenduVisiteSchema>;
