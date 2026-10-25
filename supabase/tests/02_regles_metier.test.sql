-- Limites de l'offre, numérotation et dates des tickets, copie du nom de société, unicité.
begin;
\ir 00_outils.psql
select plan(22);

create temp table ids (cle text primary key, id uuid);
grant select on ids to authenticated;
insert into ids values ('a', tests.creer_utilisateur('a@exemple.test'));
insert into ids values ('b', tests.creer_utilisateur('b@exemple.test'));

select tests.connecter((select id from ids where cle = 'a'));

-- Limite des contacts (200 en offre gratuite).
select lives_ok('insert into public.contacts (nom) select ''Contact '' || g from generate_series(1, 200) g',
  'A crée 200 contacts');
select throws_ok('insert into public.contacts (nom) values (''Contact 201'')', 'P0001', 'LIMITE_OFFRE_ATTEINTE',
  'Le 201e contact est refusé en offre gratuite');
select tests.administrer();
update public.profiles set offre = 'premium' where id = (select id from ids where cle = 'a');
select tests.connecter((select id from ids where cle = 'a'));
select lives_ok('insert into public.contacts (nom) values (''Contact 201'')', 'L''offre premium lève la limite');
select tests.administrer();
update public.profiles set offre = 'gratuit' where id = (select id from ids where cle = 'a');
select tests.connecter((select id from ids where cle = 'a'));

-- Limite des filtres favoris (5).
select lives_ok('insert into public.filtres_favoris (nom) select ''Filtre '' || g from generate_series(1, 5) g',
  'A crée 5 filtres favoris');
select throws_ok('insert into public.filtres_favoris (nom) values (''Filtre 6'')', 'P0001', 'LIMITE_OFFRE_ATTEINTE',
  'Le 6e filtre favori est refusé');

-- Limite des tickets ouverts (50), tickets clos non comptés.
insert into public.societes (nom) values ('Acme');
select lives_ok($$insert into public.tickets (titre, societe_id)
  select 'Ticket ' || g, (select id from public.societes where nom = 'Acme') from generate_series(1, 50) g$$,
  'A ouvre 50 tickets');
select throws_ok($$insert into public.tickets (titre, societe_id) values ('Ticket 51', (select id from public.societes where nom = 'Acme'))$$,
  'P0001', 'LIMITE_OFFRE_ATTEINTE', 'Le 51e ticket ouvert est refusé');
update public.tickets set statut = 'clos' where numero = 1;
select lives_ok($$insert into public.tickets (titre, societe_id) values ('Ticket 51', (select id from public.societes where nom = 'Acme'))$$,
  'Un ticket clos libère une place');
select throws_ok('update public.tickets set statut = ''en_cours'' where numero = 1', 'P0001', 'LIMITE_OFFRE_ATTEINTE',
  'Rouvrir un ticket au-delà de la limite est refusé');

-- Numérotation propre à chaque utilisateur.
select is((select max(numero) from public.tickets), 51, 'Les tickets de A sont numérotés de 1 à 51');
select tests.connecter((select id from ids where cle = 'b'));
insert into public.societes (nom) values ('Acme');
insert into public.tickets (titre, societe_id) values ('Premier de B', (select id from public.societes where nom = 'Acme'));
select is((select numero from public.tickets), 1, 'Le premier ticket de B porte le numéro 1');

-- Dates selon le statut.
update public.tickets set statut = 'resolu';
select isnt((select resolu_le from public.tickets), null, 'La résolution est datée');
update public.tickets set statut = 'clos';
select isnt((select clos_le from public.tickets), null, 'La clôture est datée');
update public.tickets set statut = 'en_cours';
select is((select row(resolu_le, clos_le)::text from public.tickets), '(,)', 'La réouverture efface les dates');

-- Copie du nom de société dans les contacts et recherche.
insert into public.contacts (nom, societe_id, email)
  values ('Martin', (select id from public.societes where nom = 'Acme'), 'martin@acme.test');
select is((select societe_nom from public.contacts), 'Acme', 'Le contact reçoit le nom de sa société');
update public.societes set nom = 'Électricité Générale';
select is((select societe_nom from public.contacts), 'Électricité Générale', 'Le renommage est propagé');
select is((select count(*)::int from public.contacts where recherche like '%' || public.normaliser('electricite') || '%'), 1,
  'La recherche ignore les accents et inclut la société');
select throws_ok('delete from public.societes', '23503', null,
  'Une société qui a des tickets ne peut pas être supprimée');
delete from public.tickets;
delete from public.societes;
select is((select row(societe_id, societe_nom)::text from public.contacts), '(,)',
  'La suppression de la société détache ses contacts');

-- Unicité.
select throws_ok('insert into public.contacts (nom, email) values (''Doublon'', ''martin@acme.test'')', '23505', null,
  'Un email ne peut exister qu''une fois par utilisateur');
select tests.connecter((select id from ids where cle = 'a'));
select throws_ok('insert into public.societes (nom) values (''ACME'')', '23505', null,
  'Le nom de société est unique par utilisateur, sans tenir compte de la casse');
select tests.administrer();
update public.profiles set offre = 'premium' where id = (select id from ids where cle = 'a');
select tests.connecter((select id from ids where cle = 'a'));
select lives_ok('insert into public.contacts (nom, email) values (''Martin'', ''martin@acme.test'')',
  'Le même email peut exister chez un autre utilisateur');

select * from finish();
rollback;
