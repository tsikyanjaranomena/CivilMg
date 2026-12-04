import { describe, expect, it } from 'vitest';

import {
  INFOS_VIDES,
  extraireInfos,
  infosVides,
  modeleNaissanceSchema,
  resumerModele,
  suggererTitre,
  titreDejaPris,
  trouverModeleIdentique,
  type ModeleNaissance,
} from '@/domain/modelesNaissance';

const infosFratrie = {
  nom: 'Rakoto',
  lieuEvenement: 'Antananarivo',
  nomPere: 'Rakoto Jean',
  nomMere: 'Rasoa Marie',
};

const modeles: ModeleNaissance[] = [
  { id: 'a', titre: 'Grande sœur Lily', infos: infosFratrie, misAJourLe: '2026-01-01T00:00:00.000Z' },
];

describe('extraireInfos', () => {
  it("ne garde que nom de famille, lieu et parents (ni prénoms ni date)", () => {
    expect(
      extraireInfos({
        nom: '  Rakoto ',
        prenoms: 'Lily',
        dateEvenement: '2015-03-12',
        lieuEvenement: 'Tana',
        nomPere: 'Jean',
        pourSoiMeme: false,
      }),
    ).toEqual({ ...INFOS_VIDES, nom: 'Rakoto', lieuEvenement: 'Tana', nomPere: 'Jean' });
  });
});

describe('trouverModeleIdentique', () => {
  it('reconnaît des infos déjà enregistrées, sans tenir compte de la casse ni des espaces', () => {
    expect(trouverModeleIdentique({ ...infosFratrie, nom: ' rakoto ' }, modeles)?.id).toBe('a');
  });

  it('ne reconnaît plus le modèle dès qu’un champ pré-rempli est modifié', () => {
    expect(trouverModeleIdentique({ ...infosFratrie, nomMere: 'Rasoa' }, modeles)).toBeUndefined();
  });

  it('ne sélectionne rien quand le formulaire est vide', () => {
    expect(trouverModeleIdentique(INFOS_VIDES, [{ ...modeles[0], infos: INFOS_VIDES }])).toBeUndefined();
  });
});

describe('titreDejaPris', () => {
  it('compare sans tenir compte de la casse', () => {
    expect(titreDejaPris('grande SŒUR lily ', modeles)).toBe(true);
    expect(titreDejaPris('Moi', modeles)).toBe(false);
  });

  it('ignore le modèle en cours de modification', () => {
    expect(titreDejaPris('Grande sœur Lily', modeles, 'a')).toBe(false);
  });
});

describe('suggererTitre', () => {
  it("propose le premier prénom de l'enfant, sinon le nom de famille", () => {
    expect(suggererTitre(infosFratrie, 'Lily Hasina')).toBe('Lily');
    expect(suggererTitre(infosFratrie)).toBe('Rakoto');
  });
});

describe('modeleNaissanceSchema', () => {
  it('exige un titre et au moins une information', () => {
    expect(modeleNaissanceSchema.safeParse({ titre: '', ...infosFratrie }).success).toBe(false);
    expect(modeleNaissanceSchema.safeParse({ titre: 'Moi', ...INFOS_VIDES }).success).toBe(false);
  });

  it('accepte un modèle avec seulement les parents', () => {
    expect(
      modeleNaissanceSchema.safeParse({ titre: 'Fratrie', ...INFOS_VIDES, nomPere: 'Rakoto', nomMere: 'Rasoa' }).success,
    ).toBe(true);
  });
});

describe('utilitaires', () => {
  it('infosVides détecte un formulaire vide', () => {
    expect(infosVides({ ...INFOS_VIDES, nom: '   ' })).toBe(true);
    expect(infosVides(infosFratrie)).toBe(false);
  });

  it('resumerModele affiche nom, parents et lieu', () => {
    expect(resumerModele(infosFratrie)).toBe('Rakoto · Rakoto Jean & Rasoa Marie · Antananarivo');
  });
});
