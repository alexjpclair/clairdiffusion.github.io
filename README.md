# CRM CLAIR DIFFUSION

Application web progressive de gestion de contacts professionnels, de sociétés et de dossiers par société, destinée aux freelances, indépendants et candidats.

## Prérequis

- Node.js 22 ou plus, npm 11 ou plus.
- Docker, pour la base Supabase locale.

## Installation

```bash
npm install
cp .env.example .env.local   # puis renseigner les valeurs
```

## Commandes

| Commande | Rôle |
|---|---|
| `npm run dev` | Serveur de développement |
| `npm run build` | Vérification des types et build de production dans `dist/` |
| `npm run lint` | Analyse ESLint |
| `npm test` | Tests Vitest |
| `npm run db:start` | Démarre Supabase en local (Docker) |
| `npm run db:reset` | Recrée la base locale à partir des migrations |
| `npm run db:test` | Tests pgTAP (isolation des données) |
| `npm run db:types` | Génère les types TypeScript du schéma |

Le cadre complet du projet est décrit dans `CLAUDE.md`.
