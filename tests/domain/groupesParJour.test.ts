import { describe, expect, it } from 'vitest';

import { grouperParJour, libelleJour } from '@/domain/groupesParJour';

const maintenant = new Date(2026, 11, 2, 10, 0); // mercredi 2 décembre 2026

describe('libelleJour', () => {
  it('nomme aujourd’hui, demain et hier', () => {
    expect(libelleJour('2026-12-02', maintenant)).toBe("Aujourd'hui");
    expect(libelleJour('2026-12-03', maintenant)).toBe('Demain');
    expect(libelleJour('2026-12-01', maintenant)).toBe('Hier');
  });

  it('écrit les autres jours en toutes lettres, avec l’année si elle diffère', () => {
    expect(libelleJour('2026-12-05', maintenant)).toBe('Samedi 5 décembre');
    expect(libelleJour('2025-11-28', maintenant)).toBe('Vendredi 28 novembre 2025');
  });

  it('gère une date absente', () => {
    expect(libelleJour(null, maintenant)).toBe('Date à fixer');
  });
});

describe('grouperParJour', () => {
  it('regroupe en gardant l’ordre de la liste (plus récent d’abord pour « à appeler »)', () => {
    const demandes = [
      { id: 'a', jour: '2026-12-02' },
      { id: 'b', jour: '2026-12-02' },
      { id: 'c', jour: '2026-12-01' },
      { id: 'd', jour: '2026-11-28' },
    ];
    const groupes = grouperParJour(demandes, (d) => d.jour, maintenant);
    expect(groupes.map((g) => [g.titre, g.elements.map((e) => e.id)])).toEqual([
      ["Aujourd'hui", ['a', 'b']],
      ['Hier', ['c']],
      ['Samedi 28 novembre', ['d']],
    ]);
  });

  it('suit l’ordre chronologique pour les visites prévues', () => {
    const visites = [
      { id: '1', jour: '2026-12-02' },
      { id: '2', jour: '2026-12-03' },
      { id: '3', jour: '2026-12-07' },
    ];
    expect(grouperParJour(visites, (v) => v.jour, maintenant).map((g) => g.titre)).toEqual([
      "Aujourd'hui",
      'Demain',
      'Lundi 7 décembre',
    ]);
  });
});
