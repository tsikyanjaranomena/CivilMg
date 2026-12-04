import { create } from 'zustand';

export type TypeToast = 'succes' | 'erreur' | 'info';

export interface Toast {
  id: number;
  type: TypeToast;
  message: string;
}

export interface DemandeConfirmation {
  titre: string;
  message?: string;
  libelleConfirmer?: string;
  libelleAnnuler?: string;
  /** Action irréversible ou sensible : bouton de confirmation en rouge. */
  destructif?: boolean;
  repondre: (confirme: boolean) => void;
}

interface RetoursState {
  toast: Toast | null;
  confirmation: DemandeConfirmation | null;
  afficherToast: (type: TypeToast, message: string) => void;
  masquerToast: (id: number) => void;
  ouvrirConfirmation: (demande: DemandeConfirmation) => void;
  fermerConfirmation: () => void;
}

let compteur = 0;

/** État des retours visuels (toasts, feuille de confirmation) affichés par <HoteRetours />. */
export const useRetoursStore = create<RetoursState>((set) => ({
  toast: null,
  confirmation: null,
  afficherToast: (type, message) => set({ toast: { id: ++compteur, type, message } }),
  masquerToast: (id) => set((etat) => (etat.toast?.id === id ? { toast: null } : etat)),
  ouvrirConfirmation: (demande) =>
    set((etat) => {
      // Une seule feuille à la fois : une demande précédente restée ouverte vaut « annuler ».
      etat.confirmation?.repondre(false);
      return { confirmation: demande };
    }),
  fermerConfirmation: () => set({ confirmation: null }),
}));
