---
title: "@tc-program-integration/power-kit"
sidebar:
  label: "Vue d'ensemble"
---

> **Pour :** développer des ressources web TypeScript/React pour applications pilotées par modèle Power Apps et définir des schémas Dataverse en code avec [`@tc-program-integration/power-kit`](https://github.com/TC-Program-Integration/power-kit). **Résultat :** documentation officielle complète de l'API, de l'assemblage, des composants UI, de l'accessibilité et du DSL de schéma (version `2.5.0`).

`@tc-program-integration/power-kit` est une bibliothèque npm sous licence MIT distribuée sous forme de sources TypeScript et de feuilles de style CSS par composant sur trois sous-chemins : `@core`, `@ui` et `@schema-dsl`. Votre projet ne compile avec esbuild ou Vite que ce qu'il importe réellement, afin de produire des ressources web autonomes et le contrat `dist/schema.json`.

## Fiche du paquet

| Propriété | Valeur |
|---|---|
| Paquet npm | [`@tc-program-integration/power-kit`](https://www.npmjs.com/package/@tc-program-integration/power-kit) |
| Dépôt GitHub | [TC-Program-Integration/power-kit](https://github.com/TC-Program-Integration/power-kit) |
| Dernière version | `v2.5.0` (licence MIT) |
| Environnement requis | Node.js `>=24 <25`, TypeScript + esbuild ou Vite |
| Dépendances paires | `react` (`^19.3.0`), `react-dom` (`^19.3.0`), `chart.js` (`^4.5.1`), `react-big-calendar` (`^1.20.0`), optionnel `@types/xrm` (`^9.0.97`) |
| Exports | `./core` (`@core`), `./ui` (`@ui`), `./schema-dsl` (`@schema-dsl`), `./*` |

## Architecture des modules

Chaque couche respecte des frontières strictes : le cœur n'importe jamais React ni le DOM UI, et le DSL de schéma n'importe jamais `Xrm`, React ni Node.js :

```mermaid
flowchart LR
  CORE["core/ (@core)<br/>Sans React · Sans dépendance UI<br/>Xrm, API Web, métadonnées, lots, dialogues"]
  UI["ui/ (@ui)<br/>React 19 + CSS par composant<br/>Formulaires, tableaux, graphiques, calendrier, i18n"]
  SCHEMA["schema-dsl/ (@schema-dsl)<br/>Sans Xrm · Sans React · Sans Node<br/>Tables, colonnes, choix, validation"]

  UI -->|importe aides et événements| CORE
  CORE --> WRJS["Ressources web plates<br/>command.js + page.js + page.css + page.html"]
  UI --> WRJS
  SCHEMA --> SJSON["dist/schema.json<br/>formatVersion: 1"]

  WRJS -->|Web Resources Manager| DV["Dataverse dev / test"]
  SJSON -->|Schema as Code| DV
```

## Sources brutes TypeScript et CSS par composant

Contrairement aux bibliothèques précompilées, `@tc-program-integration/power-kit` publie ses fichiers `.ts`, `.tsx` et `.css` bruts (`"sideEffects": ["**/*.css"]` dans `package.json`) :

- **CSS ciblé par composant** : chaque composant importe `../tokens.css` ainsi que sa propre feuille de style (`./field.css`, `./table.css`, etc.). L'assembleur n'embarque que le CSS des composants utilisés par chaque page, placé avant les styles propres à la page.
- **Aucune surcharge involontaire** : les dépendances lourdes (`chart.js` dans `ui/chart/` et `react-big-calendar` dans `ui/scheduler/`) ne sont intégrées que dans les pages qui importent explicitement `Chart` ou `SchedulerCalendar`.
- **Typage unifié** : le mappage des alias `@core`, `@ui` et `@schema-dsl` dans `tsconfig.json` assure la vérification TypeScript conjointe de votre code et du kit.

:::note[Outils complémentaires et flux Python]
- Écriture de flux infonuagiques Power Automate en Python : consultez [`power-flowkit`](/docs/fr/tools/libraries/power-flowkit/).
- Déploiement de `dist/schema.json` et des ressources web vers Dataverse dev/test : consultez [Schema as Code](/docs/fr/tools/plugins/schema-as-code/) et [Web Resources Manager](/docs/fr/tools/plugins/web-resources-manager/).
:::

## Plan de la documentation

| Page | Contenu |
|---|---|
| [Installation et configuration](/docs/fr/tools/libraries/power-kit/getting-started/) | Installation npm, alias obligatoires, `tsconfig.json`, script `esbuild` autonome et exemple complet |
| [API de base (`@core`)](/docs/fr/tools/libraries/power-kit/core-api/) | `getXrm()`, API Web Dataverse et cache de métadonnées, dialogues, `createThen`/`executeBatch`, client autonome, utilisateur, environnement et `serializeXml` |
| [UI : formulaires, mise en page et rétroaction](/docs/fr/tools/libraries/power-kit/ui-forms-and-layout/) | `FormContext`, `Field`, spécifications (`text`, `choice`, `lookup`…), `mountPage`, `Page`/`Section`/`Row`, `useSaveBar`, `SaveBar`, `Alert`, `Badge`, `Spinner`, `RecordPicker` |
| [UI : données, graphiques, dialogues et icônes](/docs/fr/tools/libraries/power-kit/ui-data-and-dialogs/) | `DataTable`, `ItemList`, `DescriptionList`, `Pagination`, `Chart`, `Modal`, `ConfirmDialog`, `MenuButton`, `SegmentedControl`, `Tabs` et les 24 icônes SVG |
| [UI : planificateur et grille d'équipe](/docs/fr/tools/libraries/power-kit/ui-scheduler/) | `SchedulerCalendar`, `TeamGrid`, `Toolbar`, `BacklogList`, `Legend`, arithmétique de jours sans fuseau, couleurs Outlook et déplacements clavier |
| [Bilinguisme, thèmes et accessibilité](/docs/fr/tools/libraries/power-kit/theming-and-accessibility/) | `LanguageProvider`, `LanguageSwitch`, `SettingsButton`, préférences thème/contraste/animation, jetons CSS `--pp-*`, crochets de transition et points de rupture |
| [DSL de schéma (`@schema-dsl`)](/docs/fr/tools/libraries/power-kit/schema-dsl/) | `defineProject`, `defineSchema`, `table`, les 14 constructeurs de colonnes, choix, raisons de statut, relations, `validate` et `serialize` |
| [Tests et contribution](/docs/fr/tools/libraries/power-kit/testing-and-contributing/) | Simulation de `window.Xrm` et `chart.js` sous Vitest, `pnpm check`, conventions du dépôt et publication npm |
