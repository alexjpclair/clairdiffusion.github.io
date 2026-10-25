# CRM CLAIR DIFFUSION

Cadre du projet validé en phase 1. Ce fichier fait foi pour toute session de développement.

## Rôle et langue

Développeur full-stack senior. Réponses, documentation et messages de commit en français, style sobre, sans emoji ni symbole décoratif.

## Vision

Application SaaS (PWA) pour les personnes qui cherchent un emploi ou des clients : freelances, indépendants, candidats. Chaque utilisateur gère son propre annuaire de contacts professionnels, ses sociétés et ses dossiers (tickets) par société, sur le modèle du cycle de vie GLPI.

Éditeur : CLAIR DIFFUSION, entreprise individuelle, Lyon.

## Décisions

| Sujet | Décision |
|---|---|
| Modèle | Freemium. Champ `offre` (gratuit, premium) sur le profil, sans paiement au MVP. |
| Offre gratuite | 200 contacts, 5 filtres favoris, 50 tickets ouverts (tickets clos non comptés). Limites appliquées côté serveur. |
| Diffusion | PWA installable (Android, iOS, ordinateur), sans store. |
| Cible année 1 | Moins de 100 utilisateurs. Simplicité et sécurité avant tout. |
| Inscriptions | Sur invitation uniquement. Inscription publique désactivée dans Supabase, invitations depuis le tableau de bord Supabase. |
| Confirmation email | Obligatoire. |
| Configuration Auth | Fermer les inscriptions par `[auth] enable_signup = false` (tableau de bord : « Allow new users to sign up » désactivé). Ne jamais désactiver le fournisseur Email, sinon la connexion est aussi bloquée. |
| Suppression de compte | Différée : désactivation immédiate, effacement définitif après 14 jours (tâche planifiée). |
| Dépôt | Dépôt GitHub dédié `crm-clairdiffusion`. CI par GitHub Actions. |
| Adresse de production | `crm.clairdiffusion.fr`, fichiers statiques chez o2switch. |
| Backend | Supabase, région UE (Paris), offre gratuite au départ. Pas de sauvegarde automatique ni d'activité garantie : pause après 7 jours d'inactivité. |
| E-mails d'authentification | SMTP o2switch, expéditeur en `@clairdiffusion.fr`. |
| Polices | Sora (titres) et Inter (texte), auto-hébergées via Fontsource. Aucun appel à Google Fonts. |
| Unicité | Email unique par utilisateur, en base. Doublon de téléphone détecté seulement à l'import. |
| Téléphones | Numéros français normalisés en +33. Numéros étrangers conservés s'ils commencent par +. |
| Tickets | Dans le MVP, avec journal des suivis. |

## Stack

- Frontend : React 19, Vite 8, TypeScript 6, Tailwind CSS 4, shadcn/ui (style new-york, paquet `radix-ui`), icônes Phosphor (`@phosphor-icons/react`, style regular), react-router 8, vite-plugin-pwa.
- Données côté client : `@supabase/supabase-js`, `@tanstack/react-query`.
- Formulaires : `react-hook-form` et `zod`, messages d'erreur en ligne.
- Import : `papaparse` (CSV), `libphonenumber-js` (téléphones).
- Backend : Supabase (PostgreSQL, Auth, RLS, pg_cron), CLI Supabase pour le local, pgTAP pour les tests SQL.
- Tests frontend : Vitest, Testing Library, jsdom.
- Toutes les versions sont figées (`save-exact`). Aucune dépendance ajoutée hors de cette liste sans accord explicite.
- Utiliser npm 11 ou plus (npm 10 échoue sur la résolution des dépendances de Vitest 5).

## Charte graphique

- Primaire : bleu roi #1D4ED8 (token `primary`). Accent : teal #0F766E (token `secondary`). Le token `accent` garde la convention shadcn de surface de survol.
- Neutres : gris froids (slate), fond clair, bordures discrètes.
- Rayon des cartes : 0,75 rem (`--radius`).
- Thème clair par défaut, thème sombre par classe `.dark` sur `html`.
- Toutes les couleurs sont dans `src/styles/tokens.css`, mappées dans `@theme inline` de `src/styles/globals.css`. Aucune couleur en dur dans un composant.
- Contrastes WCAG AA vérifiés automatiquement par `tests/contrastes.test.ts`. Tout nouveau token texte/fond y est ajouté.
- Cibles tactiles de 44 px minimum sur pointeur grossier (variante `pointer-coarse:`).
- Navigation basse sur mobile, latérale sur ordinateur.
- Les composants générés par la CLI shadcn sont relus : import de `cn` depuis `@/lib/utils`, icônes Phosphor, couleurs par tokens, cibles tactiles. La CLI ajoute parfois un paquet `cn` parasite : le retirer.

## Modèle de données

Migrations : `20261025000001_schema.sql` (tables), `20261025000002_rls.sql` (RLS et droits par colonne), `20261025000003_fonctions.sql` (triggers, limites, quotas, suppression de compte). Après toute migration : `npm run db:reset` puis `npm run db:types` (écrit `src/types/database.ts`, jamais édité à la main).

- `profiles` : id (utilisateur Auth), nom_affiche, offre (gratuit, premium), suppression_demandee_le, dernier_numero_ticket, created_at. L'utilisateur ne peut modifier que `nom_affiche`.
- `societes` : id, user_id, nom (1 à 150 caractères, unique par utilisateur sans tenir compte des accents ni de la casse), secteur, site_web, ville, notes, created_at, updated_at.
- `contacts` : id, user_id, societe_id (facultatif), societe_nom, prenom, nom (obligatoire), fonction, email (unique par utilisateur, en minuscules), telephone, telephone_2 (format `+` suivi de chiffres), ville, origine, notes, type, statut, dernier_echange, prochaine_relance, recherche, created_at, updated_at.
  - `societe_nom` : copie du nom de la société, maintenue par trigger, non modifiable par l'utilisateur. Sert au tri et à la recherche en base.
  - `recherche` : colonne générée, `normaliser()` de nom, prénom, société, email et fonction, avec index trigramme. La requête de recherche normalise aussi le terme saisi.
  - type : prospect, client, esn_recruteur, recruteur, fournisseur, partenaire, ancienne_mission, administration, banque, expertise_comptable, reseau, autre.
  - statut : a_qualifier, actif, en_veille, inactif.
- `tickets` : id, user_id, numero (séquentiel par utilisateur, attribué par le serveur), societe_id (obligatoire), contact_id (facultatif), titre, description, categorie, statut, priorite, priorite_rang (colonne générée, pour le tri), echeance, ouvert_le, resolu_le, clos_le, created_at, updated_at.
  - categorie : candidature, opportunite, mission, demande_client, administratif, autre.
  - statut : nouveau, en_cours, en_attente, resolu, clos. `resolu_le` et `clos_le` sont posés par trigger selon le statut ; la réouverture les efface.
  - priorite : basse, moyenne, haute, urgente.
- `ticket_suivis` : id, user_id, ticket_id, type (suivi, tache, solution), contenu, created_at. Un suivi ne se modifie pas : il se crée ou se supprime.
- `filtres_favoris` : id, user_id, nom (1 à 60 caractères, unique par utilisateur), criteres (objet JSON : recherche, type, statut, tri, ordre), created_at.
- Libellés et tons des badges centralisés dans `src/constants/`, jamais en dur dans un composant.
- Énumérations en contraintes `check` (pas de type `enum`).

### Règles appliquées par la base

Ces règles sont garanties côté serveur. Le client les affiche, il ne les remplace jamais.

- Limites de l'offre gratuite : erreur `LIMITE_OFFRE_ATTEINTE` (code `P0001`), ressource concernée dans `details` (contacts, filtres_favoris, tickets_ouverts). Message traduit dans `src/lib/erreurs.ts`.
- Suppression d'une société : refusée tant qu'elle a des tickets (`on delete restrict`, code `23503`). Ses contacts sont seulement détachés (`societe_id` remis à null).
- Suppression d'un contact : ses tickets sont conservés, `contact_id` remis à null. Suppression d'un ticket : ses suivis sont supprimés.
- Doublon (nom de société, email de contact, nom de filtre) : code `23505`, affiché en erreur en ligne sur le champ.
- Droits par colonne : seules les colonnes métier sont modifiables. Un INSERT ou UPDATE contenant `user_id`, `numero`, `societe_nom`, `offre` ou une date de ticket échoue (code `42501`). Ne jamais envoyer `user_id` : il prend la valeur `auth.uid()` par défaut.
- Clés étrangères composites (`societe_id`, `user_id`), (`contact_id`, `user_id`), (`ticket_id`, `user_id`) : aucun rattachement possible entre deux utilisateurs.

### Fonctions appelables par le client

- `mes_quotas()` : offre, usage et limite de chaque ressource.
- `demander_suppression_compte()` : renvoie la date d'effacement (demande plus 14 jours).
- `annuler_suppression_compte()`.
- `compte_actif()` : faux si une suppression est demandée. La RLS masque alors toutes les données : l'interface affiche l'état « compte désactivé » sans interroger les tables métier.
- Purge : `purger_comptes_supprimes()`, lancée par pg_cron chaque nuit à 03:17 UTC (tâche `purger-comptes-supprimes`), non appelable par le client.

## Fonctionnalités du MVP

1. Comptes : acceptation d'invitation (définition du mot de passe), connexion, mot de passe oublié, déconnexion, suppression de compte différée.
2. Isolation stricte : RLS sur toutes les tables, tests pgTAP prouvant qu'un utilisateur ne peut ni lire, ni créer au nom d'un autre, ni modifier, ni supprimer les données d'un autre.
3. Sociétés : liste, fiche (contacts et tickets ouverts), création, édition, suppression.
4. Contacts : liste paginée, recherche (nom, prénom, société, email, fonction), filtres (type, statut), tri (nom, société, dernier échange, prochaine relance), fiche, création, édition, suppression.
5. Filtres favoris : enregistrer, nommer, rappeler, supprimer.
6. Tickets : liste filtrable et triable, fiche, changement de statut et de priorité, journal des suivis.
7. Import CSV : UTF-8 avec ou sans BOM, séparateur détecté, correspondance des colonnes pré-remplie, aperçu de 10 lignes, normalisation des téléphones, doublons (email ou téléphone) ignorés ou mis à jour, rattachement ou création des sociétés, rapport final, limite de l'offre appliquée côté serveur.
8. PWA : manifest, icônes, service worker, installation.
9. Emplacements des pages légales (CGU, confidentialité, mentions légales), sans contenu rédigé.

Hors périmètre : relances automatiques, export, statistiques, paiement.

## Conventions techniques

- Composants courts, un par fichier.
- Recherche, filtres, tri, pagination et compteurs calculés en base, jamais en chargeant toutes les lignes.
- Schéma versionné par migrations SQL dans `supabase/migrations`.
- Fonctions SQL `security definer` uniquement si nécessaire, avec `set search_path = ''` et droits d'exécution retirés à `anon` et `public`.
- Politiques RLS écrites avec `(select auth.uid())`.
- Aucune erreur silencieuse : chaque échec est affiché à l'utilisateur.
- Avant chaque fin de tâche : `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` et `npm run db:test` verts.

## Sécurité et RGPD

- Aucun secret dans le dépôt : `.env.local` ignoré, `.env.example` documenté.
- Seule la clé publique Supabase côté client. La clé de service n'est jamais utilisée dans le frontend.
- Données hébergées dans l'UE. Signer le DPA Supabase et le mentionner dans la politique de confidentialité.
- Le service worker ne met jamais en cache les réponses de l'API Supabase.

## Tests

- `npm test` : tests Vitest. Le client Supabase est remplacé par la doublure `tests/mocks/supabase.ts` (aucun appel réseau).
- `npm run db:test` : tests pgTAP de l'isolation et des règles métier (`supabase/tests`, outils communs dans `00_outils.psql`).
- Parcours réels : Supabase local, emails lus dans Mailpit (http://127.0.0.1:54324), navigateur Chromium via Playwright.

## Règles d'accès dans l'application

- Routes publiques : `/legal/*`, `/connexion`, `/mot-de-passe-oublie`, `/definir-mot-de-passe`.
- Routes protégées : `/contacts`, `/societes`, `/tickets`, `/import`, `/compte`. Un visiteur sans session est redirigé vers `/connexion`, puis ramené à l'adresse demandée après connexion.
- `/connexion` et `/mot-de-passe-oublie` redirigent vers `/contacts` si une session existe.
- Un lien d'invitation ou de réinitialisation mène à `/definir-mot-de-passe` ; un lien expiré mène à `/connexion` avec le motif. La déconnexion renvoie vers `/connexion`.
- Le frontend ne filtre jamais par `user_id` pour la sécurité : la RLS s'en charge.

## Pièges connus

Installation :
- npm 10 échoue avec Vitest 5 (« Cannot read properties of null (reading 'edgesOut') »). Utiliser `npx -y npm@11 install ...` ou `npx -y npm@11 uninstall ...`.
- CLI shadcn (`npx shadcn@4.22.1 add ...`) : retirer le paquet `cn` parasite et relire `git diff package.json` ; déplacer les fichiers écrits dans un dossier littéral `@/` vers `src/components/ui/` ; remplacer l'import de `cn` par `@/lib/utils` ; remplacer les couleurs en dur (`bg-white`, `text-white`) par des tokens ; ajouter `pointer-coarse:h-11` sur les tailles touchables.
- jsdom 30 demande Node 22.22.2 ou plus. L'avertissement de moteur sous Node 22.22.0 n'est pas bloquant ; ne pas activer `engine-strict`.

Supabase local :
- Si `docker ps` échoue, démarrer le démon (`setsid dockerd > /tmp/dockerd.log 2>&1 &`) et attendre qu'il réponde.
- Démarrage allégé : `npx supabase start -x studio,imgproxy,storage-api,realtime,edge-runtime,logflare,vector,supavisor,postgres-meta`.
- Après un arrêt brutal, attendre que le conteneur `supabase_db` soit « healthy », puis `npm run db:reset`.
- `[auth] enable_signup = false` ferme l'inscription publique. `[auth.email] enable_signup` doit rester à `true`, sinon la connexion par email est bloquée (`email_provider_disabled`).
- Invitations locales par l'API admin (`POST /auth/v1/invite`) avec la clé de service, depuis le terminal uniquement. Emails lisibles dans Mailpit.
- `npx supabase status -o env` donne l'URL et les clés. Seules `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` vont dans `.env.local`.

Tests pgTAP :
- Chaque fichier commence par `begin`, `\ir 00_outils.psql`, `plan(n)` et finit par `rollback`. Données de test uniquement dans la transaction.
- Une requête de modification en CTE se place au niveau supérieur : `with r as (update ... returning 1) select is(count(*)::int, 0, 'libellé') from r;`.
- Un trigger qui écrit dans une table non modifiable par l'utilisateur doit être `security definer` (cas de `societes_propager_nom`).

Tests Vitest :
- `tests/contrastes.test.ts` lit `tokens.css` avec `__dirname` et `resolve` (`new URL` échoue sous jsdom).
- La doublure Supabase notifie les écouteurs à la déconnexion, comme le vrai client : garder ce comportement.
- `tests/rendu.tsx` fournit `afficher(chemin)` pour rendre l'application complète sur une adresse.

Parcours réels (Playwright) :
- Script `.cjs` hors du dépôt, `require('playwright')` et `chromium.launch()`. Ne jamais lancer `npx playwright install`.
- Servir le build sur le port 5173 (`npx vite build` puis `npx vite preview --port 5173 --strictPort`), sinon les liens des emails ne redirigent pas.
- Ne pas lancer `pkill -f "vite preview"` depuis un shell dont la commande contient cette chaîne : il se termine lui-même.

Production (Supabase offre gratuite) : pas de sauvegarde automatique. Prévoir un export manuel régulier et le rappeler à l'utilisateur.

## Méthode de travail

- Étapes courtes, chacune testable, avec un résumé en deux phrases : ce qui a changé, ce qui reste.
- L'utilisateur a levé l'obligation de validation préalable à chaque action (session du 25 octobre 2026). Les actions destructives ou visibles de l'extérieur (production, suppression de données) restent annoncées avant exécution.

## Étapes du MVP

| # | Étape | Heures |
|---|---|---|
| 0 | Socle et tokens | 4 |
| 1 | Supabase local, migrations, tests RLS | 8 |
| 2 | Coque, navigation, thème, pages légales | 4 |
| 3 | Authentification sur invitation | 5 |
| 4 | Sociétés | 6 |
| 5 | Contacts : liste, recherche, filtres, tri | 7 |
| 6 | Contacts : fiche et formulaire | 7 |
| 7 | Filtres favoris | 3 |
| 8 | Tickets | 9 |
| 9 | Suivis des tickets | 5 |
| 10 | Import CSV | 13 |
| 11 | Limites de l'offre, suppression différée | 4 |
| 12 | PWA | 4 |
| 13 | Recette, CI, déploiement | 6 |
