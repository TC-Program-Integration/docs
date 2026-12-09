---
title: "Reference"
---

> **For:** looking up exact formats, APIs, command flags, configurations and conventions.
> **Result:** you find the precise signature, file format or option you need without reading a full guide.

The guides in earlier sections (such as [Build a feature](/docs/guide/4-build/build-a-feature/) and
[Build a flow](/docs/guide/5-flows/build-a-flow/)) walk through step-by-step implementations.
Project-level formats live below, while the full official documentation for the open-source TypeScript (`@tc-program-integration/power-kit`), Python (`power-flowkit`), and XrmToolBox tools lives in [Tools](/docs/tools/).

## Reference topics

```mermaid
flowchart TD
  REF["Reference & Libraries"]
  PROJECT["Project & Setup<br/>commands, config, conventions, glossary"]
  WEB["Web Resources & Mock Dataverse<br/>summary, feature files, mock engine"]
  PK["@tc-program-integration/power-kit (npm)<br/>core API, React UI kit, schema-dsl"]
  PF["power-flowkit (PyPI)<br/>flowkit, actions, checks, packaging"]
  TOOLS["XrmToolBox Tools & CLI<br/>plugins, xtb CLI, OrgChart sync"]

  REF --> PROJECT
  REF --> WEB
  REF --> PK
  REF --> PF
  REF --> TOOLS
```

### [Project & Setup](/docs/guide/8-reference/project/commands/)

| Page | What it covers |
|---|---|
| [Commands](/docs/guide/8-reference/project/commands/) | Every `pnpm`, `setup.cmd`, and `uv` command, its options and prerequisites |
| [Configuration](/docs/guide/8-reference/project/configuration/) | Configuration file formats: `webresources.config.mjs`, `flows.links.json`, `dist/deploy.json`, etc. |
| [Conventions](/docs/guide/8-reference/project/conventions/) | Naming rules, code style, git commit discipline, and architecture invariants |
| [Glossary](/docs/guide/8-reference/project/glossary/) | Power Platform, Dataverse, and repository terminology defined |

### [Web Resources & Mock Dataverse](/docs/guide/8-reference/web-resources/core-and-ui-components/)

| Page | What it covers |
|---|---|
| [Core & UI quick summary](/docs/guide/8-reference/web-resources/core-and-ui-components/) | Concise team summary of `@core`, `@ui`, and `mock-data.json` |
| [Feature files](/docs/guide/8-reference/web-resources/feature-files/) | Anatomy of a feature folder: `config.ts`, `schema.ts`, `formState.ts`, page components |
| [Mock Dataverse](/docs/guide/8-reference/web-resources/mock-dataverse/) | Offline local mock Dataverse engine, test helpers, and seed data format |

### [`@tc-program-integration/power-kit` (TypeScript / npm)](/docs/tools/libraries/power-kit/)

| Page | What it covers |
|---|---|
| [Core API (`@core`)](/docs/tools/libraries/power-kit/core-api/) | `getXrm()`, Dataverse Web API helpers, `Metadata` cache, dialogs, `createThen`, `executeBatch`, standalone client |
| [UI: forms, layout & feedback](/docs/tools/libraries/power-kit/ui-forms-and-layout/) | Form specs (`text`, `choice`, `lookup`…), `Field`, `FormContext`, `Page`, `SaveBar`, `Alert`, `Badge`, `Spinner` |
| [UI: data, charts, dialogs & icons](/docs/tools/libraries/power-kit/ui-data-and-dialogs/) | `DataTable`, `ItemList`, `DescriptionList`, `Pagination`, `Chart`, `Modal`, `ConfirmDialog`, `Tabs`, and icons |
| [UI: scheduler & team grid](/docs/tools/libraries/power-kit/ui-scheduler/) | `SchedulerCalendar`, `TeamGrid`, day-string arithmetic, and drag/keyboard scheduling |
| [Bilingual i18n, theming & accessibility](/docs/tools/libraries/power-kit/theming-and-accessibility/) | `LanguageProvider`, `SettingsButton`, dark/high-contrast themes, `--pp-*` CSS tokens, and responsive hooks |
| [Schema DSL (`@schema-dsl`)](/docs/tools/libraries/power-kit/schema-dsl/) | TypeScript DSL for defining tables, columns, choices, status reasons, keys, and relationships in `schema/*.ts` |

### [`power-flowkit` (Python / PyPI)](/docs/tools/libraries/power-flowkit/)

| Page | What it covers |
|---|---|
| [`power-flowkit` overview](/docs/tools/libraries/power-flowkit/) | Architecture and map of the official Python `flowkit` documentation |
| [Flows & triggers](/docs/tools/libraries/power-flowkit/flows-and-triggers/) | `Flow`, deterministic workflow IDs, trigger helpers, `trigger_options`, and `load_flow()` |
| [Actions, control flow & options](/docs/tools/libraries/power-flowkit/actions-and-control/) | `chain`, variables, loops, condition builders, `with_options`, `try_catch`, `catch`, and `terminate_*` |
| [Expressions & static checker](/docs/tools/libraries/power-flowkit/expressions-and-checks/) | Workflow definition expression syntax, OData filters, common traps, and all 15 `check()` rules |
| [Module layout & contributing](/docs/tools/libraries/power-flowkit/contributing/) | Internal module structure of `src/flowkit/` and check commands for contributors |

### [Tools](/docs/tools/)

| Page | What it covers |
|---|---|
| [Open-source tools](/docs/tools/) | All open-source repositories: XrmToolBox CLI fork, GUI/CLI plugins, `XrmTools.UI`, `power-kit`, and `power-flowkit` |
| [XrmToolBox tools](/docs/guide/8-reference/tools/overview/) | Team starter integration, setup commands, and shared safety rules for dev and test |
| [Schema as Code](/docs/tools/plugins/schema-as-code/) | Synchronizes `dist/schema.json` table and column definitions to Dataverse |
| [Web Resources Manager](/docs/tools/plugins/web-resources-manager/) | Pushes, creates, and publishes compiled web resource bundles from `webresources.links.xml` |
| [Command Buttons](/docs/tools/plugins/command-buttons/) | Synchronizes command bar buttons defined in `dist/deploy.json` into model-driven apps |
| [Flows as Code](/docs/tools/plugins/flows-as-code/) | Pushes cloud flow definitions from `flows.links.json`, creates connections, and views run history |
| [Solution Delta](/docs/tools/plugins/solution-delta/) | Pushes git-changed forms and views from a `pac`-unpacked solution folder |
| [OrgChart Manager Sync](/docs/guide/8-reference/tools/orgchart-manager-sync/) | Previews and applies user manager hierarchy from company OrgChart into Dataverse |
| [OrgChart Sync (CLI)](/docs/guide/8-reference/tools/orgchart-sync/) | Command-line crawler and sync plan generator behind OrgChart Manager Sync |

## Quick lookup

| I need to... | Read |
|---|---|
| Look up command flags or setup parameters | [Commands](/docs/guide/8-reference/project/commands/) |
| Inspect the schema of a config file | [Configuration](/docs/guide/8-reference/project/configuration/) |
| Verify project coding rules before code review | [Conventions](/docs/guide/8-reference/project/conventions/) |
| Understand a term or acronym | [Glossary](/docs/guide/8-reference/project/glossary/) |
| Query or mutate Dataverse records in React | [Core API (`@core`)](/docs/tools/libraries/power-kit/core-api/) |
| Pick an existing UI form input or button | [UI: forms, layout & feedback](/docs/tools/libraries/power-kit/ui-forms-and-layout/) |
| Pick a grid, dialog, or chart component | [UI: data, charts, dialogs & icons](/docs/tools/libraries/power-kit/ui-data-and-dialogs/) |
| Check the required exports for a new feature | [Feature files](/docs/guide/8-reference/web-resources/feature-files/) |
| Use mock Dataverse in unit or preview tests | [Mock Dataverse](/docs/guide/8-reference/web-resources/mock-dataverse/) |
| Define a new table, column, or lookup in TypeScript | [Schema DSL (`@schema-dsl`)](/docs/tools/libraries/power-kit/schema-dsl/) |
| Author a Power Automate flow in Python | [`power-flowkit` (Python)](/docs/tools/libraries/power-flowkit/) |
| Add retry policies or trigger conditions to a flow | [Actions, control flow & options](/docs/tools/libraries/power-flowkit/actions-and-control/) |
| Write a Power Automate expression | [Expressions & static checker](/docs/tools/libraries/power-flowkit/expressions-and-checks/) |
| Deploy web resources, buttons, schema, or flows | [XrmToolBox tools](/docs/guide/8-reference/tools/overview/) |
