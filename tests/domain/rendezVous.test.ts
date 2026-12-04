import { describe, expect, it } from 'vitest';

import { normaliserHeure, validerRendezVous } from '@/domain/validation/visiteSchema';

// Mercredi 18 novembre 2026, 15h00 (heure locale).
const MAINTENANT = new Date(2026, 10, 18, 15, 0);
const MATIN = 'Matin (8h – 12h)';
const APRES_MIDI = 'Après-midi (14h – 17h)';

describe('normaliserHeure', () => {
  it.each([
    ['9', '9h00'],
    ['9h', '9h00'],
    ['09h00', '9h00'],
    ['9:30', '9h30'],
    ['9 h 30', '9h30'],
    ['14H05', '14h05'],
    ['0h00', '0h00'],
  ])('« %s » devient « %s »', (saisie, attendu) => {
    expect(normaliserHeure(saisie)).toBe(attendu);
  });

  it.each(['', 'midi', '24h00', '9h60', '9h5', '930', '9h30m'])('refuse « %s »', (saisie) => {
    expect(normaliserHeure(saisie)).toBeNull();
  });
});

describe('validerRendezVous', () => {
  it('refuse une date passée', () => {
    expect(validerRendezVous('2026-11-17', '10h00', MAINTENANT)).toEqual({ ok: false, erreur: 'Cette date est déjà passée.' });
  });

  it('refuse une date mal formée ou impossible', () => {
    expect(validerRendezVous('17/11/2026', '10h00', MAINTENANT).ok).toBe(false);
    expect(validerRendezVous('2027-02-30', '10h00', MAINTENANT).ok).toBe(false);
  });

  it('refuse une heure précise déjà passée aujourd’hui', () => {
    expect(validerRendezVous('2026-11-18', '10', MAINTENANT).ok).toBe(false);
    expect(validerRendezVous('2026-11-18', '15h00', MAINTENANT).ok).toBe(false);
  });

  it('accepte une heure à venir aujourd’hui et la normalise', () => {
    expect(validerRendezVous('2026-11-18', '16', MAINTENANT)).toEqual({ ok: true, creneau: '16h00' });
  });

  it('refuse le créneau du matin aujourd’hui à 15h, accepte l’après-midi encore en cours', () => {
    expect(validerRendezVous('2026-11-18', MATIN, MAINTENANT).ok).toBe(false);
    expect(validerRendezVous('2026-11-18', APRES_MIDI, MAINTENANT)).toEqual({ ok: true, creneau: APRES_MIDI });
  });

  it('accepte n’importe quelle heure valide un jour futur', () => {
    expect(validerRendezVous('2026-11-19', '8h30', MAINTENANT)).toEqual({ ok: true, creneau: '8h30' });
    expect(validerRendezVous('2026-11-19', MATIN, MAINTENANT).ok).toBe(true);
  });

  it('refuse une heure mal formée', () => {
    expect(validerRendezVous('2026-11-19', 'vers midi', MAINTENANT)).toEqual({
      ok: false,
      erreur: 'Heure invalide. Format attendu : 9h00 ou 14h30.',
    });
  });
});
