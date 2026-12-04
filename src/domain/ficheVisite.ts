import { formaterDateFr } from '@/domain/dates';

/**
 * Document imprimé par le notaire avant sa visite : une fiche récapitulative
 * du dossier (avec les photos de la CIN si le client les a jointes), puis la
 * procuration pré-remplie que le client signera sur place.
 */
export interface DonneesFicheVisite {
  reference: string;
  typeActe: 'naissance' | 'deces';
  nombreCopies: number;
  motif?: string | null;
  personne: {
    nom: string;
    prenoms?: string | null;
    dateEvenement: string;
    lieuEvenement: string;
    nomPere?: string | null;
    nomMere?: string | null;
    pourSoiMeme: boolean;
  } | null;
  demandeur: { nom: string; telephone?: string | null; cin?: string | null } | null;
  adresse: {
    fokontany: string;
    district: string;
    pointsDeRepere: string;
    telephone: string;
  } | null;
  visite: { date?: string | null; creneau?: string | null } | null;
  imagesCIN: { libelle: string; dataUri: string }[];
  etude: { nom: string; siege: string; telephone: string };
  dateImpression: Date;
}

/** Nom du fichier PDF proposé à l'impression, ex. « ACT-2026-12_dossier-visite ». */
export function nomFichierFicheVisite(reference: string): string {
  const ref = reference.trim().replace(/[^A-Za-z0-9-]+/g, '-').replace(/^-+|-+$/g, '') || 'dossier';
  return `${ref}_dossier-visite`;
}

export function echapperHtml(texte: string | null | undefined): string {
  return (texte ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Valeur connue, ou une ligne pointillée à compléter à la main. */
function valeurOuBlanc(valeur: string | null | undefined, largeur = 14): string {
  const propre = (valeur ?? '').trim();
  return propre ? `<strong>${echapperHtml(propre)}</strong>` : `<span class="blanc" style="min-width:${largeur}em"></span>`;
}

function ligne(libelle: string, valeur: string | null | undefined): string {
  return `<tr><th>${echapperHtml(libelle)}</th><td>${valeur?.trim() ? echapperHtml(valeur) : '—'}</td></tr>`;
}

function nomComplet(nom?: string | null, prenoms?: string | null): string {
  return [nom, prenoms].filter((p) => p && p.trim()).join(' ');
}

function dateLongue(date: Date): string {
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function genererFicheVisite(d: DonneesFicheVisite): string {
  const naissance = d.typeActe === 'naissance';
  const acte = naissance ? 'acte de naissance' : 'acte de décès';
  const p = d.personne;
  const nomPersonne = p ? nomComplet(p.nom, p.prenoms) : '';
  const copies = `${d.nombreCopies} copie${d.nombreCopies > 1 ? 's' : ''}`;
  const visite = d.visite?.date
    ? `${formaterDateFr(d.visite.date)}${d.visite.creneau ? ` · ${d.visite.creneau}` : ''}`
    : 'À fixer';

  const blocCIN = d.imagesCIN.length
    ? `<div class="cin">${d.imagesCIN
        .map((img) => `<figure><img src="${img.dataUri}" alt=""/><figcaption>${echapperHtml(img.libelle)}</figcaption></figure>`)
        .join('')}</div>`
    : `<p class="note">Le client n'a pas joint de photo de sa CIN : vérifier l'original et en faire une copie sur place.</p>`;

  const objet = p
    ? naissance
      ? `de l'acte de naissance de ${valeurOuBlanc(nomPersonne)}, né(e) le ${valeurOuBlanc(
          p.dateEvenement ? formaterDateFr(p.dateEvenement) : '',
          8,
        )} à ${valeurOuBlanc(p.lieuEvenement)}, enfant de ${valeurOuBlanc(p.nomPere)} et de ${valeurOuBlanc(p.nomMere)}`
      : `de l'acte de décès de ${valeurOuBlanc(nomPersonne)}, décédé(e) le ${valeurOuBlanc(
          p.dateEvenement ? formaterDateFr(p.dateEvenement) : '',
          8,
        )} à ${valeurOuBlanc(p.lieuEvenement)}`
    : `de l'${acte} de ${valeurOuBlanc('')}`;

  return `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"/>
<title>${echapperHtml(nomFichierFicheVisite(d.reference))}</title>
<style>
  @page { size: A4; margin: 18mm 16mm; }
  * { box-sizing: border-box; }
  body { font-family: Helvetica, Arial, sans-serif; color: #14213D; font-size: 11pt; line-height: 1.45; margin: 0; }
  header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #1E56A0; padding-bottom: 6px; margin-bottom: 14px; }
  header h1 { font-size: 17pt; margin: 0; color: #1E56A0; }
  header .ref { text-align: right; font-size: 10pt; color: #5B6475; }
  header .ref strong { display: block; font-size: 14pt; color: #14213D; }
  h2 { font-size: 11pt; text-transform: uppercase; letter-spacing: .05em; color: #5B6475; margin: 16px 0 6px; }
  table { width: 100%; border-collapse: collapse; }
  th, td { text-align: left; padding: 5px 8px; border-bottom: 1px solid #E1E6EF; vertical-align: top; }
  th { width: 34%; font-weight: 600; color: #5B6475; }
  .cin { display: flex; gap: 12px; }
  .cin figure { flex: 1; margin: 0; }
  .cin img { width: 100%; border: 1px solid #E1E6EF; border-radius: 6px; }
  .cin figcaption { font-size: 9pt; color: #5B6475; text-align: center; margin-top: 3px; }
  .note { background: #FFF6E5; border-left: 3px solid #C27803; padding: 8px 10px; margin: 0; }
  .cases li { list-style: none; margin: 4px 0; }
  .cases li::before { content: ''; display: inline-block; width: 12px; height: 12px; border: 1.5px solid #14213D; margin-right: 8px; vertical-align: -2px; }
  .cases { padding: 0; }
  .procuration { page-break-before: always; break-before: page; }
  .procuration h1 { text-align: center; font-size: 18pt; letter-spacing: .15em; margin: 10px 0 26px; }
  .procuration p { text-align: justify; margin: 0 0 14px; line-height: 2; }
  .blanc { display: inline-block; border-bottom: 1px dotted #14213D; height: 1em; vertical-align: baseline; }
  .signatures { display: flex; justify-content: space-between; margin-top: 40px; }
  .signatures div { width: 45%; text-align: center; }
  .signatures .zone { height: 70px; }
  footer { margin-top: 18px; font-size: 9pt; color: #5B6475; }
</style></head>
<body>
<section>
  <header>
    <div><h1>Fiche de visite</h1><div>${echapperHtml(d.etude.nom)}</div></div>
    <div class="ref">Dossier<strong>${echapperHtml(d.reference)}</strong>Imprimé le ${dateLongue(d.dateImpression)}</div>
  </header>

  <h2>Demande</h2>
  <table>
    ${ligne('Acte demandé', `${naissance ? 'Acte de naissance' : 'Acte de décès'} · ${copies}`)}
    ${ligne('Motif', d.motif)}
    ${ligne('Visite', visite)}
  </table>

  <h2>Demandeur</h2>
  <table>
    ${ligne('Nom', d.demandeur?.nom)}
    ${ligne('Téléphone', d.demandeur?.telephone)}
    ${ligne('Concerné par l’acte', p ? (p.pourSoiMeme ? 'Oui, l’acte le concerne' : 'Non, pour un proche') : null)}
  </table>

  <h2>${naissance ? 'Enfant' : 'Personne décédée'}</h2>
  <table>
    ${ligne('Nom et prénoms', nomPersonne)}
    ${ligne(naissance ? 'Né(e) le' : 'Décédé(e) le', p?.dateEvenement ? formaterDateFr(p.dateEvenement) : null)}
    ${ligne('Lieu', p?.lieuEvenement)}
    ${naissance ? ligne('Père', p?.nomPere) + ligne('Mère', p?.nomMere) : ''}
  </table>

  <h2>Adresse de la visite</h2>
  <table>
    ${ligne('Fokontany', d.adresse ? `${d.adresse.fokontany}, ${d.adresse.district}` : null)}
    ${ligne('Points de repère', d.adresse?.pointsDeRepere)}
    ${ligne('Téléphone sur place', d.adresse?.telephone)}
  </table>

  <h2>Carte d'identité du demandeur</h2>
  ${blocCIN}

  <h2>À faire pendant la visite</h2>
  <ul class="cases">
    <li>Vérifier les informations ci-dessus avec le client</li>
    <li>Vérifier l'original de la CIN</li>
    <li>Faire signer la procuration (page suivante)</li>
    <li>Percevoir les frais de visite</li>
  </ul>
</section>

<section class="procuration">
  <h1>PROCURATION</h1>
  <p>
    Je soussigné(e) ${valeurOuBlanc(d.demandeur?.nom, 18)},
    titulaire de la carte d'identité nationale n° ${valeurOuBlanc(d.demandeur?.cin, 12)}
    délivrée le ${valeurOuBlanc('', 8)} à ${valeurOuBlanc('', 12)},
    demeurant à ${valeurOuBlanc(d.adresse ? `${d.adresse.fokontany}, ${d.adresse.district}` : '', 18)},
    téléphone ${valeurOuBlanc(d.demandeur?.telephone ?? d.adresse?.telephone, 10)},
  </p>
  <p>
    donne par la présente procuration à Maître ${valeurOuBlanc('', 16)}, notaire,
    ${echapperHtml(d.etude.nom)}, ${echapperHtml(d.etude.siege)},
    pour demander et retirer en mon nom, auprès du centre d'état civil compétent,
    <strong>${echapperHtml(copies)}</strong> ${objet}.
  </p>
  <p>
    Le mandataire pourra, à cet effet, signer tous registres et pièces, et généralement faire le nécessaire.
  </p>
  <p>Fait à ${valeurOuBlanc('', 12)}, le ${valeurOuBlanc('', 10)}</p>
  <div class="signatures">
    <div>Le mandant<br/><em>(« Bon pour procuration » et signature)</em><div class="zone"></div></div>
    <div>Le mandataire<div class="zone"></div></div>
  </div>
  <footer>Dossier ${echapperHtml(d.reference)} · ${echapperHtml(d.etude.nom)} · ${echapperHtml(d.etude.telephone)}</footer>
</section>
</body></html>`;
}
