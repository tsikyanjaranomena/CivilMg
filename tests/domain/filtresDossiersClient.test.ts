import { describe, expect, it } from 'vitest';

import { compterParFiltre, filtrerDossiers, normaliserRecherche } from '@/domain/filtresDossiersClient';

const dossiers = [
  { id: '1', reference: 'ACT-2026-12', statut: 'SOUMIS', type_acte: 'naissance', nomPersonne: 'Rakotoarisoa Hélène' },
  { id: '2', reference: 'ACT-2026-8', statut: 'PRET', type_acte: 'naissance', nomPersonne: 'Rabe Lova' },
  { id: '3', reference: 'ACT-2026-3', statut: 'LIVRE', type_acte: 'deces', nomPersonne: 'Randria Paul' },
  { id: '4', reference: 'ACT-2026-1', statut: 'ANNULE', type_acte: 'naissance', nomPersonne: '' },
];

const ids = (liste: { id: string }[]) => liste.map((d) => d.id);

describe('normaliserRecherche', () => {
  it('ignore accents, casse et espaces superflus', () => {
    expect(normaliserRecherche('  HÉlène   Rakoto ')).toBe('helene rakoto');
  });
});

describe('filtrerDossiers', () => {
  it('« Tous » sans recherche renvoie tout, dans le même ordre', () => {
    expect(ids(filtrerDossiers(dossiers, 'tous', ''))).toEqual(['1', '2', '3', '4']);
  });

  it('filtre par étape', () => {
    expect(ids(filtrerDossiers(dossiers, 'en_cours', ''))).toEqual(['1']);
    expect(ids(filtrerDossiers(dossiers, 'pret', ''))).toEqual(['2']);
    expect(ids(filtrerDossiers(dossiers, 'termine', ''))).toEqual(['3']);
    expect(ids(filtrerDossiers(dossiers, 'clos', ''))).toEqual(['4']);
  });

  it('cherche par nom sans accents, par référence ou par type d’acte', () => {
    expect(ids(filtrerDossiers(dossiers, 'tous', 'helene'))).toEqual(['1']);
    expect(ids(filtrerDossiers(dossiers, 'tous', 'act-2026-8'))).toEqual(['2']);
    expect(ids(filtrerDossiers(dossiers, 'tous', 'décès'))).toEqual(['3']);
  });

  it('exige que chaque mot soit trouvé, et combine recherche et filtre', () => {
    expect(ids(filtrerDossiers(dossiers, 'tous', 'rabe lova'))).toEqual(['2']);
    expect(ids(filtrerDossiers(dossiers, 'tous', 'rabe paul'))).toEqual([]);
    expect(ids(filtrerDossiers(dossiers, 'termine', 'rabe'))).toEqual([]);
  });
});

describe('compterParFiltre', () => {
  it('compte les dossiers de chaque pastille en tenant compte de la recherche', () => {
    expect(compterParFiltre(dossiers, '')).toEqual({ tous: 4, en_cours: 1, pret: 1, termine: 1, clos: 1 });
    expect(compterParFiltre(dossiers, 'naissance')).toEqual({ tous: 3, en_cours: 1, pret: 1, termine: 0, clos: 1 });
  });
});
