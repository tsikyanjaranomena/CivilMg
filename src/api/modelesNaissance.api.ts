import { normaliserInfos, type InfosNaissance, type ModeleNaissance } from '@/domain/modelesNaissance';
import { supabase } from '@/lib/supabase';
import type { Database } from '@/types/database.types';

type LigneModele = Database['public']['Tables']['modeles_naissance']['Row'];

/** Chaîne vide côté formulaire ↔ NULL côté base. */
function versColonnes(titre: string, infos: InfosNaissance) {
  const n = normaliserInfos(infos);
  return {
    titre: titre.trim(),
    nom: n.nom || null,
    lieu_naissance: n.lieuEvenement || null,
    nom_pere: n.nomPere || null,
    nom_mere: n.nomMere || null,
  };
}

function versModele(ligne: LigneModele): ModeleNaissance {
  return {
    id: ligne.id,
    titre: ligne.titre,
    misAJourLe: ligne.updated_at,
    infos: normaliserInfos({
      nom: ligne.nom ?? undefined,
      lieuEvenement: ligne.lieu_naissance ?? undefined,
      nomPere: ligne.nom_pere ?? undefined,
      nomMere: ligne.nom_mere ?? undefined,
    }),
  };
}

/** Code Postgres d'une violation d'unicité (titre déjà utilisé sur ce compte). */
export function estTitreEnDouble(erreur: unknown): boolean {
  return typeof erreur === 'object' && erreur !== null && (erreur as { code?: string }).code === '23505';
}

export async function listerModelesNaissance(profileId: string): Promise<ModeleNaissance[]> {
  const { data, error } = await supabase
    .from('modeles_naissance')
    .select('*')
    .eq('profile_id', profileId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data.map(versModele);
}

export async function creerModeleNaissance(
  profileId: string,
  titre: string,
  infos: InfosNaissance,
): Promise<ModeleNaissance> {
  const { data, error } = await supabase
    .from('modeles_naissance')
    .insert({ profile_id: profileId, ...versColonnes(titre, infos) })
    .select('*')
    .single();
  if (error) throw error;
  return versModele(data);
}

export async function modifierModeleNaissance(id: string, titre: string, infos: InfosNaissance): Promise<ModeleNaissance> {
  const { data, error } = await supabase
    .from('modeles_naissance')
    .update(versColonnes(titre, infos))
    .eq('id', id)
    .select('*')
    .single();
  if (error) throw error;
  return versModele(data);
}

export async function supprimerModeleNaissance(id: string): Promise<void> {
  const { error } = await supabase.from('modeles_naissance').delete().eq('id', id);
  if (error) throw error;
}
