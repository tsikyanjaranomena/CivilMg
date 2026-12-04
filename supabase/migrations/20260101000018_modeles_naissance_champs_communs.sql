-- Une fiche d'infos de naissance ne garde que ce qui se répète d'un enfant à
-- l'autre : nom de famille, lieu de naissance, nom du père et de la mère.
-- Prénoms et date sont propres à chaque enfant : ils se saisissent à chaque demande.

alter table public.modeles_naissance drop constraint modeles_naissance_au_moins_une_info;

alter table public.modeles_naissance
  drop column prenoms,
  drop column date_naissance;

-- Une fiche qui ne contenait qu'un prénom ou une date n'a plus rien à pré-remplir.
delete from public.modeles_naissance
where num_nonnulls(nom, lieu_naissance, nom_pere, nom_mere) = 0;

alter table public.modeles_naissance
  add constraint modeles_naissance_au_moins_une_info
  check (num_nonnulls(nom, lieu_naissance, nom_pere, nom_mere) > 0);
