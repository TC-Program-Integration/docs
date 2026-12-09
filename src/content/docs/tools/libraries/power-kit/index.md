---
title: "@tc-program-integration/power-kit"
sidebar:
  label: "Overview"
---

> **For:** building Power Apps model-driven web resources and Dataverse schema-as-code definitions in TypeScript and React using [`@tc-program-integration/power-kit`](https://github.com/TC-Program-Integration/power-kit). **Result:** complete API, bundler, UI component, accessibility, and schema reference for version `2.5.0`.

`@tc-program-integration/power-kit` is an MIT-licensed npm package shipping uncompiled TypeScript and per-component CSS stylesheets across three modular sub-paths: `@core`, `@ui`, and `@schema-dsl`. Your application bundles only what it imports through esbuild or Vite, producing flat Power Platform web resource assets and declarative `dist/schema.json` contracts.

## Package at a glance

| Property | Value |
|---|---|
| npm package | [`@tc-program-integration/power-kit`](https://www.npmjs.com/package/@tc-program-integration/power-kit) |
| GitHub repository | [TC-Program-Integration/power-kit](https://github.com/TC-Program-Integration/power-kit) |
| Latest release | `v2.5.0` (MIT License) |
| Runtime & tooling | Node.js `>=24 <25`, TypeScript + esbuild or Vite |
| Peer dependencies | `react` (`^19.3.0`), `react-dom` (`^19.3.0`), `chart.js` (`^4.5.1`), `react-big-calendar` (`^1.20.0`), optional `@types/xrm` (`^9.0.97`) |
| Sub-path exports | `./core` (`@core`), `./ui` (`@ui`), `./schema-dsl` (`@schema-dsl`), `./*` |

## How the modules fit together

Each layer obeys strict dependency boundaries so non-UI consumers never pull in React or the DOM, and Node schema builds never pull in `Xrm`:

```mermaid
flowchart LR
  CORE["core/ (@core)<br/>Zero React · Zero UI dependencies<br/>Xrm, Web API, Metadata, Batch, Dialogs"]
  UI["ui/ (@ui)<br/>React 19 + CSS stylesheets<br/>Forms, Tables, Charts, Scheduler, i18n, A11y"]
  SCHEMA["schema-dsl/ (@schema-dsl)<br/>Zero Xrm · Zero React · Zero Node runtime<br/>Tables, Columns, Choices, Validation"]

  UI -->|imports helpers & events| CORE
  CORE --> WRJS["Flat web resources<br/>command.js + page.js + page.css + page.html"]
  UI --> WRJS
  SCHEMA --> SJSON["dist/schema.json<br/>formatVersion: 1"]

  WRJS -->|Web Resources Manager| DV["Dataverse dev / test"]
  SJSON -->|Schema as Code| DV
```

## Source-first TypeScript & CSS tree shaking

Unlike pre-transpiled component libraries, `@tc-program-integration/power-kit` exports raw `.ts`, `.tsx`, and `.css` files (`"sideEffects": ["**/*.css"]` in `package.json`):

- **Per-component CSS**: Every UI component imports `../tokens.css` and its own stylesheet (for example `./field.css`, `./table.css`). Your bundler collects stylesheets only for the components a given web resource entry point imports, ahead of the page's own override CSS.
- **No accidental heavyweight bundles**: Heavy peer dependencies (`chart.js` in `ui/chart/` and `react-big-calendar` in `ui/scheduler/`) are only included in pages that explicitly import `Chart` or `SchedulerCalendar`.
- **Single-source TypeScript checking**: Because projects map `@core`, `@ui`, and `@schema-dsl` directly in `tsconfig.json`, compiler diagnostics and autocomplete cover your application and kit code together.

:::note[Companion tools and Python flows]
- Authoring Power Automate cloud flows as Python: see [`power-flowkit`](/docs/tools/libraries/power-flowkit/).
- Pushing `dist/schema.json` and web resources to Dataverse dev/test: see [Schema as Code](/docs/tools/plugins/schema-as-code/) and [Web Resources Manager](/docs/tools/plugins/web-resources-manager/).
:::

## Documentation map

| Page | Covers |
|---|---|
| [Install & bundler setup](/docs/tools/libraries/power-kit/getting-started/) | Installing from npm, required path aliases, `tsconfig.json`, standalone `esbuild` script, and starter example |
| [Core API (`@core`)](/docs/tools/libraries/power-kit/core-api/) | `getXrm()`, Dataverse Web API & metadata cache, navigation/dialogs, `createThen`/`executeBatch`, standalone client, user & environment checks, `serializeXml` |
| [UI: forms, layout & feedback](/docs/tools/libraries/power-kit/ui-forms-and-layout/) | `FormContext`, `Field`, field specs (`text`, `choice`, `lookup`…), `mountPage`, `Page`/`Section`/`Row`, `useSaveBar`, `SaveBar`, `Alert`, `Badge`, `Spinner`, `RecordPicker` |
| [UI: data, charts, dialogs & icons](/docs/tools/libraries/power-kit/ui-data-and-dialogs/) | `DataTable`, `ItemList`, `DescriptionList`, `Pagination`, `Chart`, `Modal`, `ConfirmDialog`, `MenuButton`, `SegmentedControl`, `Tabs`, and all 24 SVG icons |
| [UI: scheduler & team grid](/docs/tools/libraries/power-kit/ui-scheduler/) | `SchedulerCalendar`, `TeamGrid`, `Toolbar`, `BacklogList`, `Legend`, day-string arithmetic, Outlook colours, travel bands, and keyboard drag/resize |
| [Bilingual i18n, theming & accessibility](/docs/tools/libraries/power-kit/theming-and-accessibility/) | `LanguageProvider`, `LanguageSwitch`, `SettingsButton`, themes/contrast/motion preferences, `--pp-*` CSS tokens, motion hooks, and responsive breakpoints |
| [Schema DSL (`@schema-dsl`)](/docs/tools/libraries/power-kit/schema-dsl/) | `defineProject`, `defineSchema`, `table`, all 14 column builders, choices, status reasons, relationships, `validate`, and `serialize` |
| [Testing & contributing](/docs/tools/libraries/power-kit/testing-and-contributing/) | Mocking `window.Xrm` and `chart.js` in Vitest, local `pnpm check`, module conventions, and npm publishing |
