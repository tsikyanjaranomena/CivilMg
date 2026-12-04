import { useRetoursStore, type DemandeConfirmation } from '@/stores/retoursStore';

/**
 * Retours visuels intégrés à l'app, à la place des boîtes d'alerte du système :
 * un toast discret pour informer, une feuille en bas d'écran pour confirmer.
 * Utilisables partout (composants, callbacks, fonctions utilitaires).
 */
export const notifier = {
  succes: (message: string) => useRetoursStore.getState().afficherToast('succes', message),
  erreur: (message: string) => useRetoursStore.getState().afficherToast('erreur', message),
  info: (message: string) => useRetoursStore.getState().afficherToast('info', message),
};

/** Ouvre la feuille de confirmation ; résout `true` si l'utilisateur confirme. */
export function confirmer(options: Omit<DemandeConfirmation, 'repondre'>): Promise<boolean> {
  return new Promise((resoudre) => {
    useRetoursStore.getState().ouvrirConfirmation({ ...options, repondre: resoudre });
  });
}
