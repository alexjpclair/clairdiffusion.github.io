-- Schéma initial : profils, sociétés, contacts, tickets, suivis, filtres favoris.
-- Les énumérations sont des contraintes check pour rester faciles à faire évoluer.

create extension if not exists pg_trgm with schema extensions;
create extension if not exists unaccent with schema extensions;

-- Texte en minuscules et sans accents, pour la recherche et l'unicité des noms.
create function public.normaliser(t text)
returns text
language sql
immutable
parallel safe
set search_path = ''
as $$
  select lower(extensions.unaccent('extensions.unaccent'::regdictionary, coalesce(t, '')))
$$;

-- Limites de l'offre. null signifie illimité.
create function public.limite_offre(p_offre text, p_ressource text)
returns int
language sql
immutable
set search_path = ''
as $$
  select case
    when p_offre = 'gratuit' and p_ressource = 'contacts' then 200
    when p_offre = 'gratuit' and p_ressource = 'filtres_favoris' then 5
    when p_offre = 'gratuit' and p_ressource = 'tickets_ouverts' then 50
    else null
  end
$$;

create table public.profiles (
  id                     uuid primary key references auth.users (id) on delete cascade,
  nom_affiche            text check (char_length(nom_affiche) <= 100),
  offre                  text not null default 'gratuit' check (offre in ('gratuit', 'premium')),
  suppression_demandee_le timestamptz,
  dernier_numero_ticket  int not null default 0,
  created_at             timestamptz not null default now()
);

create table public.societes (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nom        text not null check (char_length(btrim(nom)) between 1 and 150),
  secteur    text check (char_length(secteur) <= 100),
  site_web   text check (char_length(site_web) <= 255 and site_web ~* '^https?://'),
  ville      text check (char_length(ville) <= 100),
  notes      text check (char_length(notes) <= 5000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Cible des clés étrangères composites : interdit tout rattachement entre utilisateurs.
  unique (id, user_id)
);
create unique index societes_user_nom_uniq on public.societes (user_id, public.normaliser(nom));

create table public.contacts (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null default auth.uid() references auth.users (id) on delete cascade,
  societe_id        uuid,
  -- Copie du nom de la société, maintenue par trigger, pour la recherche et le tri en base.
  societe_nom       text,
  prenom            text check (char_length(prenom) <= 100),
  nom               text not null check (char_length(btrim(nom)) between 1 and 100),
  fonction          text check (char_length(fonction) <= 150),
  email             text check (email = lower(email) and char_length(email) <= 254
                      and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  telephone         text check (telephone ~ '^\+[0-9]{6,15}$'),
  telephone_2       text check (telephone_2 ~ '^\+[0-9]{6,15}$'),
  ville             text check (char_length(ville) <= 100),
  origine           text check (char_length(origine) <= 150),
  notes             text check (char_length(notes) <= 5000),
  type              text not null default 'autre' check (type in (
                      'prospect', 'client', 'esn_recruteur', 'recruteur', 'fournisseur', 'partenaire',
                      'ancienne_mission', 'administration', 'banque', 'expertise_comptable', 'reseau', 'autre')),
  statut            text not null default 'a_qualifier'
                      check (statut in ('a_qualifier', 'actif', 'en_veille', 'inactif')),
  dernier_echange   date,
  prochaine_relance date,
  recherche         text generated always as (public.normaliser(
                      coalesce(nom, '') || ' ' || coalesce(prenom, '') || ' ' || coalesce(societe_nom, '')
                      || ' ' || coalesce(email, '') || ' ' || coalesce(fonction, ''))) stored,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  unique (id, user_id),
  foreign key (societe_id, user_id) references public.societes (id, user_id) on delete set null (societe_id)
);
create unique index contacts_user_email_uniq on public.contacts (user_id, email) where email is not null;
create index contacts_recherche_trgm on public.contacts using gin (recherche extensions.gin_trgm_ops);
create index contacts_user_nom on public.contacts (user_id, nom);
create index contacts_user_societe_nom on public.contacts (user_id, societe_nom);
create index contacts_user_echange on public.contacts (user_id, dernier_echange);
create index contacts_user_relance on public.contacts (user_id, prochaine_relance);
create index contacts_user_type_statut on public.contacts (user_id, type, statut);
create index contacts_societe on public.contacts (societe_id);
create index contacts_user_telephone on public.contacts (user_id, telephone);

create table public.tickets (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  numero       int not null default 0,
  societe_id   uuid not null,
  contact_id   uuid,
  titre        text not null check (char_length(btrim(titre)) between 1 and 200),
  description  text check (char_length(description) <= 10000),
  categorie    text not null default 'autre' check (categorie in (
                 'candidature', 'opportunite', 'mission', 'demande_client', 'administratif', 'autre')),
  statut       text not null default 'nouveau'
                 check (statut in ('nouveau', 'en_cours', 'en_attente', 'resolu', 'clos')),
  priorite     text not null default 'moyenne' check (priorite in ('basse', 'moyenne', 'haute', 'urgente')),
  -- Rang numérique pour trier par priorité en base.
  priorite_rang smallint generated always as (case priorite
                 when 'basse' then 1 when 'moyenne' then 2 when 'haute' then 3 else 4 end) stored,
  echeance     date,
  ouvert_le    timestamptz not null default now(),
  resolu_le    timestamptz,
  clos_le      timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (id, user_id),
  unique (user_id, numero),
  foreign key (societe_id, user_id) references public.societes (id, user_id) on delete restrict,
  foreign key (contact_id, user_id) references public.contacts (id, user_id) on delete set null (contact_id)
);
create index tickets_user_statut on public.tickets (user_id, statut);
create index tickets_user_societe on public.tickets (user_id, societe_id);
create index tickets_user_echeance on public.tickets (user_id, echeance);
create index tickets_user_maj on public.tickets (user_id, updated_at);
create index tickets_contact on public.tickets (contact_id);
create index tickets_titre_trgm on public.tickets using gin (public.normaliser(titre) extensions.gin_trgm_ops);

create table public.ticket_suivis (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  ticket_id  uuid not null,
  type       text not null default 'suivi' check (type in ('suivi', 'tache', 'solution')),
  contenu    text not null check (char_length(btrim(contenu)) between 1 and 10000),
  created_at timestamptz not null default now(),
  foreign key (ticket_id, user_id) references public.tickets (id, user_id) on delete cascade
);
create index ticket_suivis_ticket on public.ticket_suivis (ticket_id, created_at);

create table public.filtres_favoris (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nom        text not null check (char_length(btrim(nom)) between 1 and 60),
  criteres   jsonb not null default '{}' check (jsonb_typeof(criteres) = 'object'),
  created_at timestamptz not null default now(),
  unique (user_id, nom)
);
