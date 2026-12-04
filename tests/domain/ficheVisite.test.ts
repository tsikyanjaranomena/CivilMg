import { describe, expect, it } from 'vitest';

import {
  echapperHtml,
  genererFicheVisite,
  nomFichierFicheVisite,
  type DonneesFicheVisite,
} from '@/domain/ficheVisite';

const base: DonneesFicheVisite = {
  reference: 'ACT-2026-12',
  typeActe: 'naissance',
  nombreCopies: 2,
  motif: null,
  personne: {
    nom: 'Rakoto',
    prenoms: 'Lily',
    dateEvenement: '2015-03-12',
    lieuEvenement: 'Antananarivo',
    nomPere: 'Rakoto Jean',
    nomMere: 'Rasoa Marie',
    pourSoiMeme: false,
  },
  demandeur: { nom: 'Rakoto Jean', telephone: '0341234567', cin: null },
  adresse: { fokontany: 'Analakely', district: 'Antananarivo I', pointsDeRepere: 'Portail bleu', telephone: '0341234567' },
  visite: { date: '2026-12-05', creneau: '9h – 11h' },
  imagesCIN: [],
  etude: { nom: 'Étude notariale', siege: 'Antaninarenina', telephone: '034 00 000 00' },
  dateImpression: new Date(2026, 11, 2),
};

describe('nomFichierFicheVisite', () => {
  it('nomme le PDF d’après la référence du dossier', () => {
    expect(nomFichierFicheVisite('ACT-2026-12')).toBe('ACT-2026-12_dossier-visite');
    expect(nomFichierFicheVisite(' ACT/2026 12 ')).toBe('ACT-2026-12_dossier-visite');
  });
});

describe('genererFicheVisite', () => {
  it('contient la fiche puis la procuration sur une nouvelle page', () => {
    const html = genererFicheVisite(base);
    expect(html).toContain('ACT-2026-12');
    expect(html).toContain('Fiche de visite');
    expect(html.indexOf('PROCURATION')).toBeGreaterThan(html.indexOf('Fiche de visite'));
    expect(html).toContain('page-break-before: always');
  });

  it("pré-remplit la procuration d'une naissance avec l'enfant et ses parents", () => {
    const html = genererFicheVisite(base);
    expect(html).toContain('<strong>2 copies</strong> de l\'acte de naissance de <strong>Rakoto Lily</strong>');
    expect(html).toContain('<strong>Rakoto Jean</strong> et de <strong>Rasoa Marie</strong>');
  });

  it('laisse une ligne à compléter quand une info manque (n° de CIN)', () => {
    const html = genererFicheVisite(base);
    expect(html).toMatch(/nationale n° <span class="blanc"/);
  });

  it('signale l’absence de CIN, ou intègre les photos jointes', () => {
    expect(genererFicheVisite(base)).toContain("n'a pas joint de photo de sa CIN");
    const avecPhotos = genererFicheVisite({
      ...base,
      imagesCIN: [{ libelle: 'CIN – recto', dataUri: 'data:image/jpeg;base64,AAAA' }],
    });
    expect(avecPhotos).toContain('src="data:image/jpeg;base64,AAAA"');
    expect(avecPhotos).not.toContain("n'a pas joint de photo");
  });

  it("formule l'objet d'un acte de décès sans parents", () => {
    const html = genererFicheVisite({ ...base, typeActe: 'deces', nombreCopies: 1 });
    expect(html).toContain("<strong>1 copie</strong> de l'acte de décès de <strong>Rakoto Lily</strong>, décédé(e) le");
    expect(html).not.toContain('enfant de');
  });

  it('échappe le texte saisi par le client', () => {
    const html = genererFicheVisite({ ...base, adresse: { ...base.adresse!, pointsDeRepere: '<script>x</script>' } });
    expect(html).not.toContain('<script>x</script>');
    expect(echapperHtml('<b>&"\'')).toBe('&lt;b&gt;&amp;&quot;&#39;');
  });
});
