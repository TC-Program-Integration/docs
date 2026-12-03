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
  ui["src/ui/ (@ui)<br/>Kit de formulaires et composants React bilingues (champs, modales, tableaux, graphiques, calendrier)"]
  core["src/core/ (@core)<br/>Accès Xrm, Web API, métadonnées, transactions avec annulation, dialogues (aucun React)"]
  feature --> ui
  feature --> core
  ui --> core
```

*`src/core/` n'importe jamais React ni `@ui` — un test automatisé vérifie cette frontière à chaque exécution.*

| Dossier | Alias | Contenu |
|---|---|---|
| `src/core/` | `@core` | Enveloppes typées autour de `Xrm` (`WebApi`, `Metadata`, `openDialog`, `runTransaction`, `currentUserLanguage`, `logger`) |
| `src/ui/` | `@ui` | Fournisseurs (`LanguageProvider`, `ThemeProvider`, `FormProvider`), champs de formulaire, mise en page, tableaux, graphiques, modales et planificateur |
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

- `kit.json` énumère les dossiers et outils communs à tous les projets (`src/core`, `src/ui`, `flows/lib/flowkit`, `tools`, `docs/theme`, etc.).
- Un projet dérivé récupère les nouveautés du gabarit avec `pnpm kit:update` et renvoie une amélioration générique avec `pnpm kit:push --pr` (voir [Maintenir le kit et la documentation](/docs/fr/guide/7-maintain/maintain-the-kit-and-docs/)).
- Aucun fichier de code, de test, d'outil ou de flux ne dépasse **175 lignes** (`test/unit/file-length.test.ts`).
