import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import { Platform } from 'react-native';

import { echapperHtml } from '@/domain/ficheVisite';

/**
 * Imprime un document HTML. `nomFichier` (sans extension) est le nom proposé
 * dans l'explorateur de fichiers quand on choisit « Enregistrer en PDF »,
 * ex. ACT-2026-12_dossier-visite.pdf.
 *
 * `preparerHtml` est appelé après l'ouverture de l'impression : sur web, la
 * fenêtre doit s'ouvrir pendant le clic (sinon le bloqueur de fenêtres
 * l'arrête), le temps de télécharger les photos vient ensuite.
 */
export async function imprimerDocument(nomFichier: string, preparerHtml: () => Promise<string>): Promise<void> {
  if (Platform.OS === 'web') {
    await imprimerSurWeb(nomFichier, preparerHtml);
    return;
  }

  // expo-print nomme le document d'après le fichier imprimé : on génère le
  // PDF, on lui donne le bon nom, puis on imprime ce fichier.
  const { uri } = await Print.printToFileAsync({ html: await preparerHtml() });
  const pdf = new File(Paths.cache, `${nomFichier}.pdf`);
  if (pdf.exists) pdf.delete();
  new File(uri).move(pdf);
  await Print.printAsync({ uri: pdf.uri });
}

/**
 * Les navigateurs proposent le titre de la page imprimée comme nom de PDF :
 * le document s'ouvre dans sa propre fenêtre, dont le titre est le nom voulu.
 */
async function imprimerSurWeb(nomFichier: string, preparerHtml: () => Promise<string>): Promise<void> {
  const fenetre = window.open('', '_blank');
  if (!fenetre) throw new Error('Autorisez les fenêtres pop-up pour ce site afin d’imprimer.');

  fenetre.document.write(
    `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"/><title>${echapperHtml(nomFichier)}</title></head>` +
      '<body style="font-family:Helvetica,Arial,sans-serif;color:#5B6475;display:flex;align-items:center;justify-content:center;height:90vh">' +
      'Préparation du document…</body></html>',
  );
  fenetre.document.close();

  let html: string;
  try {
    html = await preparerHtml();
  } catch (erreur) {
    fenetre.close();
    throw erreur;
  }

  fenetre.document.open();
  fenetre.document.write(html);
  fenetre.document.close();
  fenetre.document.title = nomFichier;

  // Attendre que les images (photos de la CIN) soient prêtes avant d'imprimer.
  await Promise.all(
    Array.from(fenetre.document.images).map((img) =>
      img.complete
        ? Promise.resolve()
        : new Promise<void>((ok) => {
            img.addEventListener('load', () => ok(), { once: true });
            img.addEventListener('error', () => ok(), { once: true });
          }),
    ),
  );

  fenetre.addEventListener('afterprint', () => fenetre.close(), { once: true });
  fenetre.focus();
  fenetre.print();
}

/** Télécharge une image et la renvoie en data URI, pour qu'elle soit intégrée au document imprimé. */
export async function imageEnDataUri(url: string): Promise<string> {
  const reponse = await fetch(url);
  const blob = await reponse.blob();
  return new Promise((resoudre, rejeter) => {
    const lecteur = new FileReader();
    lecteur.onloadend = () => resoudre(lecteur.result as string);
    lecteur.onerror = () => rejeter(lecteur.error);
    lecteur.readAsDataURL(blob);
  });
}
