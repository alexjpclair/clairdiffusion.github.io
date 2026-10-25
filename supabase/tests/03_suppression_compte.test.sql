-- Suppression différée du compte : désactivation, annulation, purge après 14 jours.
begin;
\ir 00_outils.psql
select plan(11);

create temp table ids (cle text primary key, id uuid);
grant select on ids to authenticated;
insert into ids values ('a', tests.creer_utilisateur('a@exemple.test'));
insert into ids values ('b', tests.creer_utilisateur('b@exemple.test'));

select tests.connecter((select id from ids where cle = 'a'));
insert into public.contacts (nom) values ('Contact de A');
select tests.connecter((select id from ids where cle = 'b'));
insert into public.contacts (nom) values ('Contact de B');

select tests.connecter((select id from ids where cle = 'a'));
select ok((select public.demander_suppression_compte()) > now() + interval '13 days',
  'La demande renvoie une date d''effacement à 14 jours');
select is((select count(*)::int from public.contacts), 0, 'Le compte désactivé ne voit plus ses données');
select throws_ok('insert into public.contacts (nom) values (''X'')', '42501', null,
  'Le compte désactivé ne peut plus créer de données');
select isnt((select suppression_demandee_le from public.profiles), null,
  'Le compte désactivé lit toujours son profil');

select lives_ok('select public.annuler_suppression_compte()', 'A annule sa demande');
select is((select count(*)::int from public.contacts), 1, 'Après annulation, A retrouve ses données');

select public.demander_suppression_compte();
select tests.administrer();
select is(public.purger_comptes_supprimes(), 0, 'Aucun effacement avant 14 jours');
update public.profiles set suppression_demandee_le = now() - interval '15 days'
  where id = (select id from ids where cle = 'a');
select is(public.purger_comptes_supprimes(), 1, 'Le compte est effacé après 14 jours');
select is((select count(*)::int from public.contacts where user_id = (select id from ids where cle = 'a')), 0,
  'Toutes les données de A sont effacées');
select is((select count(*)::int from public.contacts where user_id = (select id from ids where cle = 'b')), 1,
  'Les données de B sont intactes');
select is((select count(*)::int from cron.job where jobname = 'purger-comptes-supprimes'), 1,
  'La purge est planifiée chaque nuit');

select * from finish();
rollback;
