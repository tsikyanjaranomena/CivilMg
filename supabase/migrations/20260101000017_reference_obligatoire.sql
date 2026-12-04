-- Toute demande a un numéro de dossier : le trigger generer_reference le
-- remplit avant chaque insertion (les triggers BEFORE passent avant le
-- contrôle NOT NULL, donc les insertions existantes ne changent pas).
-- On l'inscrit dans le schéma pour que les types générés le sachent aussi.

-- Précaution : une base où une référence aurait été vidée à la main reçoit
-- un numéro neuf plutôt que de faire échouer la migration.
update public.demandes
set reference = 'ACT-' || extract(year from created_at)::int || '-' || nextval('public.demandes_compteur_seq')
where reference is null;

alter table public.demandes alter column reference set not null;

-- Même formule que le trigger, en valeur par défaut : les types générés
-- savent ainsi que la colonne est facultative à l'insertion. Le trigger reste
-- en place pour une insertion qui passerait explicitement reference = NULL.
alter table public.demandes alter column reference
  set default ('ACT-' || extract(year from now())::int || '-' || nextval('public.demandes_compteur_seq'));
