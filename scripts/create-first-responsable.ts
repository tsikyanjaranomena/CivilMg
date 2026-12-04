/**
 * Crée le tout premier compte responsable, seul moyen de démarrer puisque
 * les comptes responsable ne peuvent normalement être créés que par un
 * responsable existant (aucune auto-inscription).
 *
 * L'app se connecte par numéro de téléphone + mot de passe : le compte est
 * donc créé avec le téléphone (confirmé d'office), comme une inscription
 * client. L'e-mail est facultatif.
 *
 * Nécessite SUPABASE_SERVICE_ROLE_KEY (clé secrète, jamais exposée à l'app
 * mobile) — Project Settings > API dans le dashboard Supabase.
 *
 * Usage :
 *   npm run create-first-responsable -- --telephone="034 12 345 67" --password=... --nom="Rakoto" [--email=...]
 */
import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

import {
  estTelephoneMalgacheValide,
  versFormatInternational,
  versFormatLocal,
} from '../src/domain/validation/telephone';
import type { Database } from '../src/types/database.types';

// Le reste du projet utilise .env.local (convention Expo), pas .env
// (défaut de dotenv) : on le charge explicitement.
config({ path: '.env.local' });

const USAGE =
  'Usage : npm run create-first-responsable -- --telephone="034 12 345 67" --password=... --nom="Rakoto" [--email=...]';

function lireArgument(nom: string): string | undefined {
  const prefixe = `--${nom}=`;
  const arg = process.argv.find((a) => a.startsWith(prefixe));
  return arg?.slice(prefixe.length);
}

async function main() {
  const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error('EXPO_PUBLIC_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont requis (.env.local).');
  }

  const telephone = lireArgument('telephone');
  const password = lireArgument('password');
  const nom = lireArgument('nom') ?? 'Responsable';
  const email = lireArgument('email');

  if (!telephone || !password) throw new Error(USAGE);
  if (!estTelephoneMalgacheValide(telephone)) {
    throw new Error(`Numéro invalide : « ${telephone} ». Format attendu : 034 12 345 67 ou +261 34 12 345 67.`);
  }
  if (password.length < 8) throw new Error('Le mot de passe doit contenir au moins 8 caractères.');

  const admin = createClient<Database>(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // Même format que l'inscription dans l'app : +261… pour Supabase Auth,
  // 03… dans les métadonnées (repris tel quel dans le profil par le trigger).
  const { data: utilisateur, error: erreurCreation } = await admin.auth.admin.createUser({
    phone: versFormatInternational(telephone),
    phone_confirm: true,
    password,
    ...(email ? { email, email_confirm: true } : {}),
    user_metadata: { nom, telephone: versFormatLocal(telephone) },
  });

  if (erreurCreation || !utilisateur.user) {
    throw erreurCreation ?? new Error('Création du compte impossible.');
  }

  // Le trigger gerer_nouvel_utilisateur() a déjà créé un profil "client" par
  // défaut : on le promeut immédiatement en "responsable". La clé
  // service_role contourne la RLS (qui interdirait normalement à quiconque
  // de s'auto-attribuer ce rôle), c'est pourquoi ce script ne doit jamais
  // tourner ailleurs qu'en local/CI avec la clé secrète.
  const { error } = await admin
    .from('profiles')
    .update({ nom, role: 'responsable', telephone: versFormatLocal(telephone) })
    .eq('id', utilisateur.user.id);

  if (error) throw error;

  console.log(
    `Compte responsable créé : ${versFormatLocal(telephone)} (id ${utilisateur.user.id}).\n` +
      `Connexion dans l'app avec ce numéro et le mot de passe choisi.`,
  );
}

main().catch((erreur) => {
  console.error(erreur instanceof Error ? erreur.message : erreur);
  process.exit(1);
});
