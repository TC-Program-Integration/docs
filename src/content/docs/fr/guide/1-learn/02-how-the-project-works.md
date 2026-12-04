---
title: "Comment fonctionne le projet"
---

> **Pour :** comprendre la structure du dépôt avant de modifier du code. **Résultat :** vous savez où vit
> chaque responsabilité, comment l'aperçu simulé remplace Dataverse sur votre poste et comment le kit partagé se met à jour.

## Les trois couches TypeScript / React

Le code frontal dans `src/` est divisé en trois couches strictes :

```mermaid
flowchart TB
  feature["src/features/nom/<br/>Une fonctionnalité métier : config, champs, règles, page React, commande"]
  ui["packages/power-kit/ui/ (@ui)<br/>Kit de formulaires et composants React bilingues (champs, modales, tableaux, graphiques, calendrier)"]
  core["packages/power-kit/core/ (@core)<br/>Accès Xrm, Web API, métadonnées, transactions avec annulation, dialogues (aucun React)"]
  feature --> ui
  feature --> core
  ui --> core
```

*`packages/power-kit/core/` n'importe jamais React ni `@ui` — un test automatisé vérifie cette frontière à chaque exécution.*

| Dossier | Alias | Contenu |
|---|---|---|
| `packages/power-kit/core/` | `@core` | Enveloppes typées autour de `Xrm` (`WebApi`, `Metadata`, `openDialog`, `runTransaction`, `currentUserLanguage`, `logger`) |
| `packages/power-kit/ui/` | `@ui` | Fournisseurs (`LanguageProvider`, `ThemeProvider`, `FormProvider`), champs de formulaire, mise en page, tableaux, graphiques, modales et planificateur |
| `src/features/<nom>/` | — | Une fonctionnalité générée par `pnpm new:feature`, isolée des autres fonctionnalités |
| `schema/` | `@schema-dsl` | Définition déclarative des tables, colonnes et choix bilingues en TypeScript (`pnpm schema:build` -> `schema/out/schema.json`) |
| `flows/` | `flowkit` | Flux Power Automate écrits en Python, testés hors ligne avec `pytest` et compilés en solutions ou JSON |
| `tools/` | — | Compilation `esbuild`, serveur d'aperçu local (`localhost:5600`), générateur de fonctionnalités, requêtes `pac` en lecture seule |
| `test/` | `@test` | Tests unitaires/composants Vitest, tests navigateur Playwright et vérifications Dataverse |

## Travailler hors ligne avec le Dataverse simulé

Vous n'avez pas besoin d'une connexion Dataverse pour développer ou lancer les tests :

- `pnpm dv:preview quick-task` démarre un serveur local sur [http://localhost:5600](http://localhost:5600) qui injecte un objet
  `window.Xrm` simulé (`tools/preview/mock-xrm.js`) alimenté par `tools/preview/mock-data.json`.
- La barre supérieure de l'aperçu permet d'inspecter les appels Web API, de basculer le thème et de changer la
  langue utilisateur Dataverse entre **English (1033)** et **Français (1036)** (ou via `?lang=fr` dans l'URL).
- Dans Vitest, `installMockDataverse()` (`test/helpers/mockDataverse.ts`) installe la même simulation en mémoire.

## Le kit partagé (`kit.json`)

Ce dépôt sert à la fois de **gabarit de départ** (*starter*) et de source du **kit partagé** :

- Le socle (`@core`), le kit d'interface (`@ui`) et les constructeurs de schéma (`@schema-dsl`) forment le paquet npm `@tc-program-integration/power-kit`, dont la source est `packages/power-kit/` dans le gabarit ; un projet l'installe comme toute dépendance.
- `kit.json` énumère les autres fichiers communs à tous les projets (`flows/lib/flowkit`, `tools`, les aides de test, les configurations).
- Un projet dérivé récupère les nouveautés du gabarit avec `pnpm kit:update` et renvoie une amélioration générique avec `pnpm kit:push --pr` (voir [Maintenir le kit et la documentation](/docs/fr/guide/7-maintain/maintain-the-kit-and-docs/)).
- Aucun fichier de code, de test, d'outil ou de flux ne dépasse **175 lignes** (`test/unit/file-length.test.ts`).
