---
title: "@tc-program-integration/power-kit"
sidebar:
  label: "Overview"
---

> **For:** building Power Apps model-driven web resources and Dataverse schemas in TypeScript and React using [`@tc-program-integration/power-kit`](https://github.com/TC-Program-Integration/power-kit) (`v2.5.1`). **Result:** standalone adoption without cloning any starter repo, comparison with alternatives, interactive UI playground, and full API reference.

`@tc-program-integration/power-kit` is an MIT-licensed npm package shipping uncompiled TypeScript and per-component CSS stylesheets across three modular sub-paths: `/core`, `/ui`, and `/schema-dsl`. Your application bundles only what it imports through `esbuild` or `Vite`—producing flat Power Platform web resources and declarative `dist/schema.json` contracts with **zero custom bundler aliases** required.

## Two ways to adopt

- **Standalone in any TS / React repo (npm)**: Install `@tc-program-integration/power-kit` directly and import from `@tc-program-integration/power-kit/core`, `/ui`, or `/schema-dsl`. Pick only the layer you need (`@core` needs zero React; `schema-dsl` needs zero React and zero `Xrm`). Upload built assets through `make.powerapps.com` or `pac`—XrmToolBox is optional.
- **Turnkey project template**: Start from [`TC-Program-Integration/Power-Platform-Starter`](https://github.com/TC-Program-Integration/Power-Platform-Starter) for pre-wired `esbuild`, local mock Dataverse preview, Playwright/Vitest test helpers, and short `@core` / `@ui` / `@schema-dsl` aliases.

## Why use `power-kit` vs. alternatives?

| Feature / criterion | `power-kit` Web Resources | Power Apps Component Framework (PCF) | Raw Fluent UI + `Xrm.WebApi` |
|---|---|---|---|
| Entry points covered | Form commands, centered dialogs, full-page dashboards & schema as code | Bound to individual form controls / datasets | Roll your own wrappers every time |
| Bilingual EN/FR + Dataverse choice/lookup metadata | Built-in (`Metadata` cache + `LanguageProvider` + reactive errors) | Custom localization per control | Manual queries & label wiring |
| Accessibility & responsive modes | Keyboard focus traps, bottom-sheet mobile modals, mobile `DataTable` cards, high contrast, strong focus | Manual CSS & focus management | Partial / DIY |
| Transactional safety | `createThen()` automatic rollback & single-changeset `executeBatch()` | Raw `Xrm.WebApi` only | Raw `Xrm.WebApi` only |
| Bundle size | Per-component CSS + JS tree shaking (Chart.js & Scheduler loaded only where imported) | Heavy React/Fluent runtime per control | Full Fluent bundle unless tuned |

## 30-second taste

```tsx
import { useEffect, useState } from "react";
import { createThen, errorMessage } from "@tc-program-integration/power-kit/core";
import { Field, FormContext, mountPage, Page, SaveBar, checkRequired, text, useSaveBar, useUiStrings, type FieldValue } from "@tc-program-integration/power-kit/ui";

const fieldSpecs = { topic: text({ id: "topic", label: { en: "Topic", fr: "Sujet" }, required: true }) };
// Zero custom path aliases needed in v2.5.1+
```

## Package at a glance

| Property | Value |
|---|---|
| npm package | [`@tc-program-integration/power-kit`](https://www.npmjs.com/package/@tc-program-integration/power-kit) |
| GitHub repository | [TC-Program-Integration/power-kit](https://github.com/TC-Program-Integration/power-kit) |
| Latest release | `v2.5.1` (MIT License) |
| Runtime & tooling | Node.js `>=24 <25`, TypeScript + `esbuild` or `Vite` |
| Optional peer dependencies | `react` (`^19.3.0`), `react-dom` (`^19.3.0`), `chart.js` (`^4.5.1`), `react-big-calendar` (`^1.20.0`), `@types/xrm` (`^9.0.97`) — install only what your project imports |
| Sub-path exports | `./core`, `./ui`, `./schema-dsl`, `./*` (short aliases `@core`, `@ui`, `@schema-dsl` optional) |

## How the modules fit together

```mermaid
flowchart LR
  CORE["core/<br/>Zero React · Zero UI dependencies<br/>Xrm, Web API, Metadata, Batch, Dialogs"]
  UI["ui/<br/>React 19 + per-component CSS<br/>Forms, Tables, Charts, Scheduler, i18n, A11y"]
  SCHEMA["schema-dsl/<br/>Zero Xrm · Zero React · Zero Node runtime<br/>Tables, Columns, Choices, Validation"]

  UI -->|imports helpers & events internally| CORE
  CORE --> WRJS["Flat web resources<br/>command.js + page.js + page.css + page.html"]
  UI --> WRJS
  SCHEMA --> SJSON["dist/schema.json<br/>formatVersion: 1"]

  WRJS -->|make.powerapps.com, pac, or Web Resources Manager| DV["Dataverse dev / test / prod"]
  SJSON -->|Schema as Code| DV
```

## Documentation map

| Page | Covers |
|---|---|
| [Install & bundler setup](/docs/tools/libraries/power-kit/getting-started/) | Installing from npm, zero-alias TypeScript/`esbuild`/`Vite` config, `@core`-only / `schema-dsl`-only setups, and deployment |
| [Interactive UI showcase & gallery](/docs/tools/libraries/power-kit/showcase/) | Live interactive React playground (Desktop/Mobile/Dark/High Contrast/EN-FR) + multi-theme visual screenshot gallery |
| [Recipes & patterns](/docs/tools/libraries/power-kit/recipes/) | Six standalone recipes: `@core` command script, dialog form + choices/lookups, dashboard page, single-language setup, local `Xrm` mock preview, non-XrmToolBox deploy |
| [Core API (`/core`)](/docs/tools/libraries/power-kit/core-api/) | `getXrm()`, Dataverse Web API & metadata cache, navigation/dialogs, `createThen`/`executeBatch`, standalone client, user & environment checks, `serializeXml` |
| [UI: forms, layout & feedback](/docs/tools/libraries/power-kit/ui-forms-and-layout/) | `FormContext`, `Field`, field specs (`text`, `choice`, `lookup`…), `mountPage`, `Page`/`Section`/`Row`, `useSaveBar`, `SaveBar`, `Alert`, `Badge`, `Spinner`, `RecordPicker` |
| [UI: data, charts, dialogs & icons](/docs/tools/libraries/power-kit/ui-data-and-dialogs/) | `DataTable`, `ItemList`, `DescriptionList`, `Pagination`, `Chart`, `Modal`, `ConfirmDialog`, `MenuButton`, `SegmentedControl`, `Tabs`, and all 24 SVG icons |
| [UI: scheduler & team grid](/docs/tools/libraries/power-kit/ui-scheduler/) | `SchedulerCalendar`, `TeamGrid`, `Toolbar`, `BacklogList`, `Legend`, day-string arithmetic, Outlook colours, travel bands, and keyboard drag/resize |
| [Bilingual i18n, theming & accessibility](/docs/tools/libraries/power-kit/theming-and-accessibility/) | `LanguageProvider`, `LanguageSwitch`, `SettingsButton`, themes/contrast/motion preferences, `--pp-*` CSS tokens, motion hooks, and responsive breakpoints |
| [Schema DSL (`/schema-dsl`)](/docs/tools/libraries/power-kit/schema-dsl/) | `defineProject`, `defineSchema`, `table`, all 14 column builders, choices, status reasons, relationships, `validate`, and `serialize` |
| [FAQ & troubleshooting](/docs/tools/libraries/power-kit/faq-and-troubleshooting/) | Optional peers, zero-alias vs `@core` alias (`v2.5.0` vs `v2.5.1+`), CSS cascade, IIFE builds, iframe `Xrm`, bundle sizing, and single-language apps |
| [Testing & contributing](/docs/tools/libraries/power-kit/testing-and-contributing/) | Mocking `window.Xrm` and `chart.js` in Vitest, local `pnpm check`, module conventions, and npm publishing |
