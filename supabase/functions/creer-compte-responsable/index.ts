// Edge Function : crée un compte responsable. Appelée par un responsable
// connecté via supabase.functions.invoke, qui transmet automatiquement son token.
//
// Aucune auto-inscription responsable n'existe côté app (par design) : seul
// un compte responsable déjà actif peut en créer un autre, via cette
// fonction qui est la seule à disposer de la clé service_role.
//
// L'app se connecte par téléphone + mot de passe : le compte est créé avec le
// numéro (confirmé d'office), comme une inscription client. E-mail facultatif.
import { createClient } from 'npm:@supabase/supabase-js@2';

// Copie de src/domain/validation/telephone.ts (une Edge Function ne peut pas
// importer le code de l'app) : garder les deux en phase.
function normaliserTelephone(valeur: string): string {
  const plus = valeur.trim().startsWith('+');
  const chiffres = valeur.replace(/\D/g, '');
  if (plus) return `+${chiffres}`;
  if (chiffres.startsWith('00261')) return `+${chiffres.slice(2)}`;
  if (chiffres.startsWith('261') && chiffres.length === 12) return `+${chiffres}`;
  return chiffres;
}
const estTelephoneValide = (v: string) => /^(0|\+261)3[2-9]\d{7}$/.test(normaliserTelephone(v));
const versFormatInternational = (v: string) => {
  const n = normaliserTelephone(v);
  return n.startsWith('0') ? `+261${n.slice(1)}` : n;
};
const versFormatLocal = (v: string) => normaliserTelephone(v).replace(/^\+261/, '0');

function erreur(message: string, status = 400) {
  return new Response(JSON.stringify({ erreur: message }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req) => {
  const authHeader = req.headers.get('Authorization');
  if (!authHeader) return new Response('Non autorisé', { status: 401 });

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const supabaseAppelant = createClient(supabaseUrl, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: authHeader } },
  });

  const {
    data: { user },
    error: erreurUtilisateur,
  } = await supabaseAppelant.auth.getUser();
  if (erreurUtilisateur || !user) return new Response('Non autorisé', { status: 401 });

  const supabaseAdmin = createClient(supabaseUrl, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

  const { data: profilAppelant } = await supabaseAdmin.from('profiles').select('role').eq('id', user.id).single();
  if (profilAppelant?.role !== 'responsable') {
    return new Response('Réservé aux responsables.', { status: 403 });
  }

  const { telephone, password, nom, email } = await req.json();
  if (!telephone || !password || !nom) return erreur('telephone, password et nom sont requis.');
  if (!estTelephoneValide(telephone)) return erreur('Numéro de téléphone malgache invalide.');
  if (String(password).length < 8) return erreur('Le mot de passe doit contenir au moins 8 caractères.');

  const { data: nouvelUtilisateur, error: erreurCreation } = await supabaseAdmin.auth.admin.createUser({
    phone: versFormatInternational(telephone),
    phone_confirm: true,
    password,
    ...(email ? { email, email_confirm: true } : {}),
    user_metadata: { nom, telephone: versFormatLocal(telephone) },
  });
  if (erreurCreation || !nouvelUtilisateur.user) {
    return erreur(erreurCreation?.message ?? 'Création impossible.');
  }

  const { error: erreurProfil } = await supabaseAdmin
    .from('profiles')
    .update({ role: 'responsable', nom, telephone: versFormatLocal(telephone) })
    .eq('id', nouvelUtilisateur.user.id);
  if (erreurProfil) return erreur(erreurProfil.message);

  return new Response(JSON.stringify({ id: nouvelUtilisateur.user.id, telephone: versFormatLocal(telephone) }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
});
