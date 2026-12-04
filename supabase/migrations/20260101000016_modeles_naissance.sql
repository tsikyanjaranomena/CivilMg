-- Infos de naissance enregistrées par un client (« Moi », « Grande sœur Lily »…)
-- pour pré-remplir ses prochaines demandes d'acte de naissance : frères et
-- sœurs (mêmes parents), jumeaux (mêmes parents, date et lieu).
-- Liées au compte, modifiables à tout moment depuis l'onglet Profil.
-- Ce ne sont que des aides à la saisie : une demande copie les valeurs dans
-- personnes_concernees, elle ne référence jamais un modèle.

create table public.modeles_naissance (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  titre text not null check (char_length(btrim(titre)) between 1 and 40),
  nom text,
  prenoms text,
  date_naissance date,
  lieu_naissance text,
  nom_pere text,
  nom_mere text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Un modèle sans aucune info n'aurait rien à pré-remplir.
  constraint modeles_naissance_au_moins_une_info
    check (num_nonnulls(nom, prenoms, date_naissance, lieu_naissance, nom_pere, nom_mere) > 0)
);

-- Deux modèles du même compte ne peuvent pas porter le même nom (casse ignorée).
create unique index modeles_naissance_titre_unique
  on public.modeles_naissance (profile_id, lower(btrim(titre)));

create trigger set_updated_at before update on public.modeles_naissance
  for each row execute function public.set_updated_at();

alter table public.modeles_naissance enable row level security;

-- Données privées du client : le responsable n'en a pas besoin (il voit déjà
-- les infos copiées dans chaque demande).
create policy modeles_naissance_select on public.modeles_naissance
  for select using (profile_id = auth.uid());

create policy modeles_naissance_insert on public.modeles_naissance
  for insert with check (profile_id = auth.uid());

create policy modeles_naissance_update on public.modeles_naissance
  for update using (profile_id = auth.uid()) with check (profile_id = auth.uid());

create policy modeles_naissance_delete on public.modeles_naissance
  for delete using (profile_id = auth.uid());
