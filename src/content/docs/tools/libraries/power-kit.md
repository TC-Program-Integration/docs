---
title: "@tc-program-integration/power-kit"
sidebar:
  label: "power-kit (npm)"
---

> **For:** using `@tc-program-integration/power-kit` (`v2.5.0`, MIT license) in Power Apps model-driven web resources and schema-as-code projects. **Result:** installed package with typed Core helpers, bilingual React UI components, and the Dataverse Schema DSL.

[`@tc-program-integration/power-kit`](https://github.com/TC-Program-Integration/power-kit) ships TypeScript source and CSS (bundled by your project's esbuild step rather than pre-compiled) across three sub-paths:

| Folder | Imported as | What it provides | Full reference |
|---|---|---|---|
| `core/` | `@core` | `Xrm` context, Dataverse Web API client, metadata helpers, dialogs, rollback-safe saving | [Core API](/docs/guide/8-reference/web-resources/core-api/) |
| `ui/` | `@ui` | Bilingual (English / French) React form inputs, layout, save bar, tables, modals, scheduler | [UI components](/docs/guide/8-reference/web-resources/ui-components/), [Lists, tables, charts, dialogs](/docs/guide/8-reference/web-resources/ui-components-data/) |
| `schema-dsl/` | `@schema-dsl` | TypeScript builders that declare Dataverse tables, columns, choices, relationships, and keys (`dist/schema.json`) | [Schema DSL](/docs/guide/8-reference/schema/schema-dsl/) |

## Install

Requires **Node 24** and **pnpm** (or npm):

```powershell
pnpm add @tc-program-integration/power-kit
```

Configure `tsconfig.json` and your bundler aliases (`@core`, `@ui`, `@schema-dsl`) to point at `node_modules/@tc-program-integration/power-kit/core`, `.../ui`, and `.../schema-dsl`, and compile with esbuild so each page receives its bundled script and CSS.

## Additional references & development

- **Repository & license:** [TC-Program-Integration/power-kit](https://github.com/TC-Program-Integration/power-kit) · MIT License
- **Testing & mock Dataverse:** see [Mock Dataverse](/docs/guide/8-reference/web-resources/mock-dataverse/) and [Define the schema](/docs/guide/4-build/define-the-schema/) in the shared guide.
- **Contribute or test changes locally:** clone the repository and run `pnpm install` then `pnpm check` (runs formatting, ESLint, TypeScript checks, and unit tests with coverage).
