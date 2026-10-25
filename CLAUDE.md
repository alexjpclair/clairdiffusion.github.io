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

- `profiles` : id (utilisateur Auth), nom_affiche, offre (gratuit, premium), suppression_demandee_le, created_at. L'utilisateur ne peut modifier que `nom_affiche`.
- `societes` : id, user_id, nom (unique par utilisateur), secteur, site_web, ville, notes, created_at, updated_at.
- `contacts` : id, user_id, societe_id, prenom, nom (obligatoire), fonction, email, telephone, telephone_2, ville, origine, notes, type, statut, dernier_echange, prochaine_relance, created_at, updated_at.
  - type : prospect, client, esn_recruteur, recruteur, fournisseur, partenaire, ancienne_mission, administration, banque, expertise_comptable, reseau, autre.
  - statut : a_qualifier, actif, en_veille, inactif.
- `tickets` : id, user_id, numero (séquentiel par utilisateur), societe_id (obligatoire), contact_id, titre, description, categorie, statut, priorite, echeance, ouvert_le, resolu_le, clos_le, created_at, updated_at.
  - categorie : candidature, opportunite, mission, demande_client, administratif, autre.
  - statut : nouveau, en_cours, en_attente, resolu, clos.
  - priorite : basse, moyenne, haute, urgente.
- `ticket_suivis` : id, user_id, ticket_id, type (suivi, tache, solution), contenu, created_at.
- `filtres_favoris` : id, user_id, nom (obligatoire), criteres (JSON : recherche, type, statut, tri, ordre), created_at.
- Libellés et tons des badges centralisés dans `src/constants/`, jamais en dur dans un composant.
- Énumérations en contraintes `check` (pas de type `enum`).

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
