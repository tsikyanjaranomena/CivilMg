import { describe, expect, it } from 'vitest';

import { estEnRetard, heureCourte, libelleAttente, libelleRetard } from '@/domain/suiviRendezVous';

// Jeudi 3 décembre 2026, 15h00 (heure locale).
const MAINTENANT = new Date(2026, 11, 3, 15, 0);
const MATIN = 'Matin (8h – 12h)';
const APRES_MIDI = 'Après-midi (14h – 17h)';

describe('estEnRetard', () => {
  it('signale une visite d’un jour passé, quel que soit le créneau', () => {
    expect(estEnRetard('2026-12-02', APRES_MIDI, MAINTENANT)).toBe(true);
    expect(estEnRetard('2026-11-28', '9h00', MAINTENANT)).toBe(true);
    expect(estEnRetard('2026-12-02', null, MAINTENANT)).toBe(true);
  });

  it('signale un créneau du jour déjà terminé, pas celui en cours', () => {
    expect(estEnRetard('2026-12-03', MATIN, MAINTENANT)).toBe(true);
    expect(estEnRetard('2026-12-03', APRES_MIDI, MAINTENANT)).toBe(false);
  });

  it('laisse une heure de tolérance après une heure précise', () => {
    expect(estEnRetard('2026-12-03', '10h00', MAINTENANT)).toBe(true);
    expect(estEnRetard('2026-12-03', '14h30', MAINTENANT)).toBe(false);
    expect(estEnRetard('2026-12-03', '14h00', MAINTENANT)).toBe(true);
  });

  it('ne signale ni une visite à venir ni une visite sans date', () => {
    expect(estEnRetard('2026-12-04', MATIN, MAINTENANT)).toBe(false);
    expect(estEnRetard(null, MATIN, MAINTENANT)).toBe(false);
  });
});

describe('libelleRetard', () => {
  it('décrit un retard du jour', () => {
    expect(libelleRetard('2026-12-03', '10h00', MAINTENANT)).toBe('Prévue à 10h00 · 5 h de retard');
    expect(libelleRetard('2026-12-03', MATIN, MAINTENANT)).toBe('Prévue ce matin · créneau terminé à 12h');
  });

  it('décrit un retard d’hier ou plus ancien', () => {
    expect(libelleRetard('2026-12-02', MATIN, MAINTENANT)).toBe('Prévue hier matin');
    expect(libelleRetard('2026-12-02', '9h30', MAINTENANT)).toBe('Prévue hier à 9h30');
    expect(libelleRetard('2026-11-30', APRES_MIDI, MAINTENANT)).toBe('Prévue lundi 30 nov. après-midi · il y a 3 j');
  });
});

describe('heureCourte', () => {
  it('abrège le créneau pour la colonne horaire', () => {
    expect(heureCourte('10h00')).toBe('10h00');
    expect(heureCourte(MATIN)).toBe('Matin');
    expect(heureCourte(APRES_MIDI)).toBe('Après-midi');
    expect(heureCourte(null)).toBe('—');
  });
});

describe('libelleAttente', () => {
  it('indique depuis quand le client attend l’appel', () => {
    expect(libelleAttente('2026-12-03T08:00:00', MAINTENANT)).toBe("Depuis aujourd'hui");
    expect(libelleAttente('2026-12-02T18:00:00', MAINTENANT)).toBe('Depuis hier');
    expect(libelleAttente('2026-11-30T09:00:00', MAINTENANT)).toBe('Attend depuis 3 j');
  });
});
