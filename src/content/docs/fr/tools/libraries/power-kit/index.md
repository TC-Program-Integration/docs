---
title: "@tc-program-integration/power-kit"
sidebar:
  label: "Vue d'ensemble"
---

> **Pour :** développer des ressources web TypeScript/React pour applications pilotées par modèle Power Apps et définir des schémas Dataverse en code avec [`@tc-program-integration/power-kit`](https://github.com/TC-Program-Integration/power-kit) (`v2.5.1`). **Résultat :** adoption autonome sans dépôt modèle, comparaison avec les alternatives, vitrine interactive et référence complète.

`@tc-program-integration/power-kit` est une bibliothèque npm sous licence MIT distribuée sous forme de sources TypeScript et de feuilles de style CSS par composant sur trois sous-chemins : `/core`, `/ui` et `/schema-dsl`. Votre projet ne compile avec `esbuild` ou `Vite` que ce qu'il importe réellement—produisant des ressources web plates et le contrat `dist/schema.json` **sans configuration d'alias requise**.

## Deux façons d'adopter `power-kit`

- **Autonome dans tout dépôt TS / React (npm)** : installez `@tc-program-integration/power-kit` et importez directement `@tc-program-integration/power-kit/core`, `/ui` ou `/schema-dsl`. Adoptez uniquement la couche souhaitée (`/core` sans React ; `/schema-dsl` sans React ni `Xrm`). Publiez vos fichiers via `make.powerapps.com` ou `pac`—XrmToolBox reste facultatif.
- **Socle clé en main** : démarrez à partir de [`TC-Program-Integration/Power-Platform-Starter`](https://github.com/TC-Program-Integration/Power-Platform-Starter) pour disposer d'`esbuild`, d'un aperçu Dataverse simulé local, des harnais Vitest/Playwright et des alias courts `@core`, `@ui` et `@schema-dsl`.

## Pourquoi choisir `power-kit` ?

| Critère | Ressources web `power-kit` | Power Apps Component Framework (PCF) | Fluent UI + `Xrm.WebApi` bruts |
|---|---|---|---|
| Points d'entrée couverts | Boutons de commande, dialogues centrés, pages complètes et schéma en code | Lié uniquement aux contrôles d'un formulaire / vue | Tout écrire soi-même |
| Bilinguisme EN/FR et métadonnées | Intégré (cache `Metadata`, `LanguageProvider`, validation réactive) | Localisation manuelle par composant | Requêtes et libellés manuels |
| Accessibilité et adaptatif | Pièges à focus, feuilles mobiles, cartes `DataTable`, contraste élevé et focus fort | CSS et gestion du focus manuels | Partiel / à construire |
| Sécurité transactionnelle | `createThen()` avec annulation auto et lots atomiques `executeBatch()` | `Xrm.WebApi` brut uniquement | `Xrm.WebApi` brut uniquement |
| Poids compilé | CSS et JS par composant (*tree-shaking* : Chart.js et Scheduler isolés) | Runtime React/Fluent lourd par contrôle | Suite Fluent complète sans tri |

## Aperçu en 30 secondes

```tsx
import { useEffect, useState } from "react";
import { createThen, errorMessage } from "@tc-program-integration/power-kit/core";
import { Field, FormContext, Page, SaveBar, checkRequired, text, useSaveBar, useUiStrings, type FieldValue } from "@tc-program-integration/power-kit/ui";

const fieldSpecs = { topic: text({ id: "topic", label: { en: "Topic", fr: "Sujet" }, required: true }) };
// Aucun alias de chemin requis dès la v2.5.1
```

## Fiche du paquet

| Propriété | Valeur |
|---|---|
| Paquet npm | [`@tc-program-integration/power-kit`](https://www.npmjs.com/package/@tc-program-integration/power-kit) |
| Dépôt GitHub | [TC-Program-Integration/power-kit](https://github.com/TC-Program-Integration/power-kit) |
| Dernière version | `v2.5.1` (licence MIT) |
| Environnement requis | Node.js `>=24 <25`, TypeScript + `esbuild` ou `Vite` |
| Dépendances paires optionnelles | `react` (`^19.3.0`), `react-dom` (`^19.3.0`), `chart.js` (`^4.5.1`), `react-big-calendar` (`^1.20.0`), `@types/xrm` (`^9.0.97`) — installez uniquement ce que vous importez |
| Exports | `./core`, `./ui`, `./schema-dsl`, `./*` (alias courts `@core`/`@ui`/`@schema-dsl` facultatifs) |

## Architecture des modules

```mermaid
flowchart LR
  CORE["core/<br/>Sans React · Sans dépendance UI<br/>Xrm, API Web, métadonnées, lots, dialogues"]
  UI["ui/<br/>React 19 + CSS par composant<br/>Formulaires, tableaux, graphiques, calendrier, i18n"]
  SCHEMA["schema-dsl/<br/>Sans Xrm · Sans React · Sans Node<br/>Tables, colonnes, choix, validation"]

  UI -->|importe aides en relatif| CORE
  CORE --> WRJS["Ressources web plates<br/>command.js + page.js + page.css + page.html"]
  UI --> WRJS
  SCHEMA --> SJSON["dist/schema.json<br/>formatVersion: 1"]

  WRJS -->|make.powerapps.com, pac ou Web Resources Manager| DV["Dataverse dev / test / prod"]
  SJSON -->|Schema as Code| DV
```

## Plan de la documentation

| Page | Contenu |
|---|---|
| [Installation et configuration](/docs/fr/tools/libraries/power-kit/getting-started/) | Installation npm sans alias, `tsconfig.json`, `esbuild`/`Vite`, usage `/core` ou `/schema-dsl` seul et déploiement |
| [Vitrine interactive et galerie UI](/docs/fr/tools/libraries/power-kit/showcase/) | Terrain de jeu React en direct (Bureau/Mobile/Sombre/Contraste élevé/EN-FR) + galerie visuelle multi-thèmes |
| [Recettes et modèles](/docs/fr/tools/libraries/power-kit/recipes/) | Six recettes autonomes : script `@core`, formulaire choix/lookup, tableau de bord, projet unilingue, aperçu local et déploiement sans XrmToolBox |
| [API de base (`/core`)](/docs/fr/tools/libraries/power-kit/core-api/) | `getXrm()`, API Web Dataverse et cache de métadonnées, dialogues, `createThen`/`executeBatch`, client autonome, utilisateur, environnement et `serializeXml` |
| [UI : formulaires, mise en page et rétroaction](/docs/fr/tools/libraries/power-kit/ui-forms-and-layout/) | `FormContext`, `Field`, spécifications (`text`, `choice`, `lookup`…), `mountPage`, `Page`/`Section`/`Row`, `useSaveBar`, `SaveBar`, `Alert`, `Badge`, `Spinner`, `RecordPicker` |
| [UI : données, graphiques, dialogues et icônes](/docs/fr/tools/libraries/power-kit/ui-data-and-dialogs/) | `DataTable`, `ItemList`, `DescriptionList`, `Pagination`, `Chart`, `Modal`, `ConfirmDialog`, `MenuButton`, `SegmentedControl`, `Tabs` et les 24 icônes SVG |
| [UI : planificateur et grille d'équipe](/docs/fr/tools/libraries/power-kit/ui-scheduler/) | `SchedulerCalendar`, `TeamGrid`, `Toolbar`, `BacklogList`, `Legend`, arithmétique de jours sans fuseau, couleurs Outlook et déplacements clavier |
| [Bilinguisme, thèmes et accessibilité](/docs/fr/tools/libraries/power-kit/theming-and-accessibility/) | `LanguageProvider`, `LanguageSwitch`, `SettingsButton`, préférences thème/contraste/animation, jetons CSS `--pp-*`, crochets de transition et points de rupture |
| [DSL de schéma (`/schema-dsl`)](/docs/fr/tools/libraries/power-kit/schema-dsl/) | `defineProject`, `defineSchema`, `table`, les 14 constructeurs de colonnes, choix, raisons de statut, relations, `validate` et `serialize` |
| [FAQ et dépannage](/docs/fr/tools/libraries/power-kit/faq-and-troubleshooting/) | Dépendances paires, sans alias vs `@core` (`v2.5.0` vs `v2.5.1+`), cascade CSS, paquets IIFE, `Xrm`, CSP, taille et unilingue |
| [Tests et contribution](/docs/fr/tools/libraries/power-kit/testing-and-contributing/) | Simulation de `window.Xrm` et `chart.js` sous Vitest, `pnpm check`, conventions du dépôt et publication npm |
