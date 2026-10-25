-- Isolation des données entre utilisateurs (RLS, droits par colonne, clés composites).
begin;
\ir 00_outils.psql
select plan(32);

create temp table ids (cle text primary key, id uuid);
grant select on ids to authenticated, anon;

insert into ids values ('a', tests.creer_utilisateur('a@exemple.test'));
insert into ids values ('b', tests.creer_utilisateur('b@exemple.test'));

-- Données de A, créées en tant que A.
select tests.connecter((select id from ids where cle = 'a'));
insert into public.societes (nom) values ('Société A');
insert into public.contacts (nom, email, societe_id)
  values ('Durand', 'durand@a.test', (select id from public.societes where nom = 'Société A'));
insert into public.tickets (titre, societe_id)
  values ('Candidature A', (select id from public.societes where nom = 'Société A'));
insert into public.ticket_suivis (ticket_id, contenu)
  values ((select id from public.tickets limit 1), 'Premier échange');
insert into public.filtres_favoris (nom) values ('Mes clients');
select tests.administrer();
insert into ids select 'societe_a', id from public.societes;
insert into ids select 'contact_a', id from public.contacts;
insert into ids select 'ticket_a', id from public.tickets;

-- B ne voit rien de A.
select tests.connecter((select id from ids where cle = 'b'));
select is((select count(*)::int from public.societes), 0, 'B ne lit pas les sociétés de A');
select is((select count(*)::int from public.contacts), 0, 'B ne lit pas les contacts de A');
select is((select count(*)::int from public.tickets), 0, 'B ne lit pas les tickets de A');
select is((select count(*)::int from public.ticket_suivis), 0, 'B ne lit pas les suivis de A');
select is((select count(*)::int from public.filtres_favoris), 0, 'B ne lit pas les filtres de A');
select is((select array_agg(id) from public.profiles), array[(select id from ids where cle = 'b')],
  'B ne lit que son propre profil');

-- B ne modifie rien de A.
with r as (update public.societes set nom = 'Piratée' returning 1)
  select is(count(*)::int, 0, 'B ne modifie pas les sociétés de A') from r;
with r as (update public.contacts set nom = 'Piraté' returning 1)
  select is(count(*)::int, 0, 'B ne modifie pas les contacts de A') from r;
with r as (update public.tickets set titre = 'Piraté' returning 1)
  select is(count(*)::int, 0, 'B ne modifie pas les tickets de A') from r;
with r as (update public.filtres_favoris set nom = 'Piraté' returning 1)
  select is(count(*)::int, 0, 'B ne modifie pas les filtres de A') from r;
with r as (update public.profiles set nom_affiche = 'Piraté'
  where id = (select id from ids where cle = 'a') returning 1)
  select is(count(*)::int, 0, 'B ne modifie pas le profil de A') from r;

-- B ne supprime rien de A.
with r as (delete from public.ticket_suivis returning 1)
  select is(count(*)::int, 0, 'B ne supprime pas les suivis de A') from r;
with r as (delete from public.tickets returning 1)
  select is(count(*)::int, 0, 'B ne supprime pas les tickets de A') from r;
with r as (delete from public.contacts returning 1)
  select is(count(*)::int, 0, 'B ne supprime pas les contacts de A') from r;
with r as (delete from public.societes returning 1)
  select is(count(*)::int, 0, 'B ne supprime pas les sociétés de A') from r;
with r as (delete from public.filtres_favoris returning 1)
  select is(count(*)::int, 0, 'B ne supprime pas les filtres de A') from r;

-- B ne peut pas se rattacher aux données de A.
select throws_ok(
  format('insert into public.contacts (nom, societe_id) values (%L, %L)', 'X', (select id from ids where cle = 'societe_a')),
  '23503', null, 'B ne rattache pas un contact à une société de A');
select throws_ok(
  format('insert into public.tickets (titre, societe_id) values (%L, %L)', 'X', (select id from ids where cle = 'societe_a')),
  '23503', null, 'B ne crée pas de ticket sur une société de A');
select throws_ok(
  format('insert into public.ticket_suivis (ticket_id, contenu) values (%L, %L)', (select id from ids where cle = 'ticket_a'), 'X'),
  '23503', null, 'B n''ajoute pas de suivi à un ticket de A');

-- B ne peut pas écrire au nom de A ni toucher aux colonnes réservées.
select throws_ok(
  format('insert into public.contacts (user_id, nom) values (%L, %L)', (select id from ids where cle = 'a'), 'X'),
  '42501', null, 'B ne crée pas de contact au nom de A');
select throws_ok('update public.profiles set offre = ''premium''', '42501', null,
  'B ne change pas sa propre offre');
select throws_ok('update public.tickets set numero = 99', '42501', null,
  'Le numéro de ticket n''est pas modifiable');
select throws_ok('update public.contacts set societe_nom = ''X''', '42501', null,
  'La copie du nom de société n''est pas modifiable');
select throws_ok('update public.ticket_suivis set contenu = ''X''', '42501', null,
  'Un suivi n''est pas modifiable');
select throws_ok('select public.purger_comptes_supprimes()', '42501', null,
  'B ne lance pas la purge des comptes');
select throws_ok('select public.verifier_limite(gen_random_uuid(), ''contacts'', ''select 1'')', '42501', null,
  'B n''appelle pas la fonction interne de limite');

-- Un visiteur non connecté n'accède à rien.
select tests.deconnecter();
select throws_ok('select * from public.contacts', '42501', null, 'Anonyme : pas d''accès aux contacts');
select throws_ok('select * from public.profiles', '42501', null, 'Anonyme : pas d''accès aux profils');
select throws_ok('select public.mes_quotas()', '42501', null, 'Anonyme : pas d''accès aux quotas');

-- Les données de A sont intactes.
select tests.connecter((select id from ids where cle = 'a'));
select is((select nom from public.contacts), 'Durand', 'Le contact de A est intact');
select is((select count(*)::int from public.ticket_suivis), 1, 'Le suivi de A est intact');
select is((select (public.mes_quotas() -> 'contacts' ->> 'utilises')::int), 1, 'Quotas de A corrects');

select * from finish();
rollback;
