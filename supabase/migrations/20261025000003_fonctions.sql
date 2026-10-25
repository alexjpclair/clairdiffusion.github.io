-- Triggers et fonctions : profils, horodatage, copies dénormalisées, numérotation des tickets,
-- limites de l'offre, suppression différée des comptes.

-- Création du profil à la création du compte Auth.
create function public.creer_profil()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end
$$;

create trigger creer_profil
  after insert on auth.users
  for each row execute function public.creer_profil();

-- Horodatage de modification.
create function public.maj_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end
$$;

create trigger maj_updated_at before update on public.societes
  for each row execute function public.maj_updated_at();
create trigger maj_updated_at before update on public.contacts
  for each row execute function public.maj_updated_at();
create trigger maj_updated_at before update on public.tickets
  for each row execute function public.maj_updated_at();

-- Copie du nom de la société dans le contact.
create function public.contacts_copier_societe()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.societe_id is null then
    new.societe_nom := null;
  else
    select s.nom into new.societe_nom from public.societes s where s.id = new.societe_id;
  end if;
  return new;
end
$$;

create trigger contacts_copier_societe
  before insert or update of societe_id on public.contacts
  for each row execute function public.contacts_copier_societe();

-- Propagation du renommage d'une société à ses contacts.
-- security definer : la colonne societe_nom n'est pas modifiable par l'utilisateur.
create function public.societes_propager_nom()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.contacts set societe_nom = new.nom where societe_id = new.id and user_id = new.user_id;
  return null;
end
$$;

create trigger societes_propager_nom
  after update of nom on public.societes
  for each row when (old.nom is distinct from new.nom)
  execute function public.societes_propager_nom();

-- La suppression d'une société met societe_id à null (clé étrangère), ce qui déclenche
-- contacts_copier_societe et efface la copie du nom.

-- Contrôle d'une limite de l'offre, sous verrou par utilisateur pour éviter les insertions concurrentes.
create function public.verifier_limite(p_user_id uuid, p_ressource text, p_nombre_actuel_sql text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_limite int;
  v_nombre int;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text || ':' || p_ressource, 0));
  select public.limite_offre(p.offre, p_ressource) into v_limite from public.profiles p where p.id = p_user_id;
  if v_limite is null then
    return;
  end if;
  execute p_nombre_actuel_sql into v_nombre using p_user_id;
  if v_nombre >= v_limite then
    raise exception 'LIMITE_OFFRE_ATTEINTE'
      using errcode = 'P0001',
            detail = p_ressource,
            hint = format('L''offre gratuite est limitée à %s pour cette ressource.', v_limite);
  end if;
end
$$;
revoke execute on function public.verifier_limite(uuid, text, text) from public, anon, authenticated;

create function public.limite_contacts()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.verifier_limite(new.user_id, 'contacts',
    'select count(*) from public.contacts where user_id = $1');
  return new;
end
$$;

create trigger limite_contacts before insert on public.contacts
  for each row execute function public.limite_contacts();

create function public.limite_filtres_favoris()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.verifier_limite(new.user_id, 'filtres_favoris',
    'select count(*) from public.filtres_favoris where user_id = $1');
  return new;
end
$$;

create trigger limite_filtres_favoris before insert on public.filtres_favoris
  for each row execute function public.limite_filtres_favoris();

-- Tickets : limite des tickets ouverts (non clos), à la création et à la réouverture.
create function public.limite_tickets_ouverts()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.statut <> 'clos' and (tg_op = 'INSERT' or old.statut = 'clos') then
    perform public.verifier_limite(new.user_id, 'tickets_ouverts',
      'select count(*) from public.tickets where user_id = $1 and statut <> ''clos''');
  end if;
  return new;
end
$$;

create trigger limite_tickets_ouverts before insert or update of statut on public.tickets
  for each row execute function public.limite_tickets_ouverts();

-- Tickets : numéro séquentiel par utilisateur, attribué par le serveur.
create function public.tickets_numeroter()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles set dernier_numero_ticket = dernier_numero_ticket + 1
    where id = new.user_id
    returning dernier_numero_ticket into new.numero;
  return new;
end
$$;

create trigger tickets_numeroter before insert on public.tickets
  for each row execute function public.tickets_numeroter();

-- Tickets : dates de résolution et de clôture selon le statut, comme dans GLPI.
create function public.tickets_dates_statut()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.statut in ('resolu', 'clos') then
    new.resolu_le := coalesce(case when tg_op = 'UPDATE' then old.resolu_le end, now());
  else
    new.resolu_le := null;
  end if;
  if new.statut = 'clos' then
    new.clos_le := coalesce(case when tg_op = 'UPDATE' then old.clos_le end, now());
  else
    new.clos_le := null;
  end if;
  return new;
end
$$;

create trigger tickets_dates_statut before insert or update of statut on public.tickets
  for each row execute function public.tickets_dates_statut();

-- Quotas de l'utilisateur connecté, pour l'affichage.
create function public.mes_quotas()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'offre', p.offre,
    'contacts', jsonb_build_object(
      'utilises', (select count(*) from public.contacts),
      'limite', public.limite_offre(p.offre, 'contacts')),
    'filtres_favoris', jsonb_build_object(
      'utilises', (select count(*) from public.filtres_favoris),
      'limite', public.limite_offre(p.offre, 'filtres_favoris')),
    'tickets_ouverts', jsonb_build_object(
      'utilises', (select count(*) from public.tickets where statut <> 'clos'),
      'limite', public.limite_offre(p.offre, 'tickets_ouverts')))
  from public.profiles p
  where p.id = auth.uid()
$$;
revoke execute on function public.mes_quotas() from public, anon;
grant execute on function public.mes_quotas() to authenticated;

-- Suppression différée du compte : demande, annulation, purge après 14 jours.
create function public.demander_suppression_compte()
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_date timestamptz;
begin
  if auth.uid() is null then
    raise exception 'NON_AUTHENTIFIE' using errcode = '42501';
  end if;
  update public.profiles set suppression_demandee_le = coalesce(suppression_demandee_le, now())
    where id = auth.uid()
    returning suppression_demandee_le into v_date;
  return v_date + interval '14 days';
end
$$;
revoke execute on function public.demander_suppression_compte() from public, anon;
grant execute on function public.demander_suppression_compte() to authenticated;

create function public.annuler_suppression_compte()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'NON_AUTHENTIFIE' using errcode = '42501';
  end if;
  update public.profiles set suppression_demandee_le = null where id = auth.uid();
end
$$;
revoke execute on function public.annuler_suppression_compte() from public, anon;
grant execute on function public.annuler_suppression_compte() to authenticated;

-- Effacement définitif : la suppression du compte Auth efface toutes les données par cascade.
create function public.purger_comptes_supprimes()
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_nombre int;
begin
  delete from auth.users u
    using public.profiles p
    where p.id = u.id and p.suppression_demandee_le < now() - interval '14 days';
  get diagnostics v_nombre = row_count;
  return v_nombre;
end
$$;
revoke execute on function public.purger_comptes_supprimes() from public, anon, authenticated;

create extension if not exists pg_cron with schema pg_catalog;

select cron.schedule('purger-comptes-supprimes', '17 3 * * *', 'select public.purger_comptes_supprimes()');
