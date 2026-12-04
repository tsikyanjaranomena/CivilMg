import { Linking, Platform } from 'react-native';

import { notifier } from '@/lib/retours';

/**
 * Ouvre l'application Téléphone avec le numéro déjà composé, prêt à appeler.
 * Sur web, Linking.openURL ouvre un nouvel onglet (vide pour un lien tel:) :
 * on navigue directement sur le lien, ce qui déclenche le composeur sur
 * mobile ou l'application d'appel associée sur ordinateur.
 */
export function appelerNumero(telephone: string | null | undefined): void {
  const numero = (telephone ?? '').replace(/[^\d+]/g, '');
  if (!numero) return;
  const lien = `tel:${numero}`;

  if (Platform.OS === 'web') {
    window.location.href = lien;
    return;
  }
  Linking.openURL(lien).catch(() => notifier.erreur("Cet appareil ne peut pas passer d'appel."));
}
