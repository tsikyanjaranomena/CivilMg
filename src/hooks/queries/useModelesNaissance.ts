import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  creerModeleNaissance,
  listerModelesNaissance,
  modifierModeleNaissance,
  supprimerModeleNaissance,
} from '@/api/modelesNaissance.api';
import type { InfosNaissance } from '@/domain/modelesNaissance';
import { useSessionStore } from '@/stores/sessionStore';

function cle(userId: string | undefined) {
  return ['modeles-naissance', userId] as const;
}

/** Infos de naissance enregistrées sur le compte connecté. */
export function useModelesNaissance() {
  const userId = useSessionStore((s) => s.session?.user.id);

  return useQuery({
    queryKey: cle(userId),
    queryFn: () => listerModelesNaissance(userId!),
    enabled: !!userId,
    staleTime: 60_000,
  });
}

export function useModelesNaissanceMutations() {
  const userId = useSessionStore((s) => s.session?.user.id);
  const queryClient = useQueryClient();
  // Non attendu : l'écran appelant peut revenir en arrière avant que la liste
  // rechargée ne le fasse se re-rendre (ex. modèle supprimé → redirection).
  const rafraichir = () => {
    void queryClient.invalidateQueries({ queryKey: cle(userId) });
  };

  const creer = useMutation({
    mutationFn: ({ titre, infos }: { titre: string; infos: InfosNaissance }) => {
      if (!userId) throw new Error('Session expirée.');
      return creerModeleNaissance(userId, titre, infos);
    },
    onSuccess: rafraichir,
  });

  const modifier = useMutation({
    mutationFn: ({ id, titre, infos }: { id: string; titre: string; infos: InfosNaissance }) =>
      modifierModeleNaissance(id, titre, infos),
    onSuccess: rafraichir,
  });

  const supprimer = useMutation({
    mutationFn: (id: string) => supprimerModeleNaissance(id),
    onSuccess: rafraichir,
  });

  return { creer, modifier, supprimer };
}
