-- Isolation stricte des données : chaque utilisateur ne voit et ne modifie que ses lignes.
-- Un compte dont la suppression est demandée perd l'accès à ses données (désactivation immédiate),
-- mais garde la lecture de son profil pour pouvoir annuler la demande.

-- Vrai si l'utilisateur connecté a un profil sans demande de suppression en cours.
create function public.compte_actif()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and suppression_demandee_le is null
  )
$$;
revoke execute on function public.compte_actif() from public, anon;
grant execute on function public.compte_actif() to authenticated;

alter table public.profiles enable row level security;
alter table public.societes enable row level security;
alter table public.contacts enable row level security;
alter table public.tickets enable row level security;
alter table public.ticket_suivis enable row level security;
alter table public.filtres_favoris enable row level security;

-- Aucun accès anonyme.
revoke all on public.profiles, public.societes, public.contacts, public.tickets,
  public.ticket_suivis, public.filtres_favoris from anon;

-- profiles : lecture et modification du seul nom affiché. Création et suppression par le serveur.
revoke all on public.profiles from authenticated;
grant select on public.profiles to authenticated;
grant update (nom_affiche) on public.profiles to authenticated;

create policy profiles_select on public.profiles
  for select to authenticated
  using (id = (select auth.uid()));

create policy profiles_update on public.profiles
  for update to authenticated
  using (id = (select auth.uid()) and (select public.compte_actif()))
  with check (id = (select auth.uid()));

-- Tables métier : mêmes quatre politiques sur chacune.
do $$
declare
  t text;
begin
  foreach t in array array['societes', 'contacts', 'tickets', 'ticket_suivis', 'filtres_favoris'] loop
    execute format(
      'create policy %1$s_select on public.%1$I for select to authenticated
         using (user_id = (select auth.uid()) and (select public.compte_actif()))', t);
    execute format(
      'create policy %1$s_insert on public.%1$I for insert to authenticated
         with check (user_id = (select auth.uid()) and (select public.compte_actif()))', t);
    execute format(
      'create policy %1$s_update on public.%1$I for update to authenticated
         using (user_id = (select auth.uid()) and (select public.compte_actif()))
         with check (user_id = (select auth.uid()))', t);
    execute format(
      'create policy %1$s_delete on public.%1$I for delete to authenticated
         using (user_id = (select auth.uid()) and (select public.compte_actif()))', t);
  end loop;
end
$$;

-- Les colonnes calculées par le serveur ne sont pas modifiables directement.
revoke insert, update on public.contacts from authenticated;
grant insert (societe_id, prenom, nom, fonction, email, telephone, telephone_2, ville, origine, notes,
  type, statut, dernier_echange, prochaine_relance) on public.contacts to authenticated;
grant update (societe_id, prenom, nom, fonction, email, telephone, telephone_2, ville, origine, notes,
  type, statut, dernier_echange, prochaine_relance) on public.contacts to authenticated;

revoke insert, update on public.tickets from authenticated;
grant insert (societe_id, contact_id, titre, description, categorie, statut, priorite, echeance)
  on public.tickets to authenticated;
grant update (societe_id, contact_id, titre, description, categorie, statut, priorite, echeance)
  on public.tickets to authenticated;

-- Un suivi est un journal : il ne se modifie pas, il se supprime.
revoke update on public.ticket_suivis from authenticated;
revoke insert on public.ticket_suivis from authenticated;
grant insert (ticket_id, type, contenu) on public.ticket_suivis to authenticated;

revoke insert, update on public.societes from authenticated;
grant insert (nom, secteur, site_web, ville, notes) on public.societes to authenticated;
grant update (nom, secteur, site_web, ville, notes) on public.societes to authenticated;

revoke insert, update on public.filtres_favoris from authenticated;
grant insert (nom, criteres) on public.filtres_favoris to authenticated;
grant update (nom, criteres) on public.filtres_favoris to authenticated;
