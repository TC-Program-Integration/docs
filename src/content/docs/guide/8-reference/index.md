---
title: "Reference"
---

> **For:** looking up exact formats, APIs, command flags, configurations and conventions.
> **Result:** you find the precise signature, file format or option you need without reading a full guide.

The guides in earlier sections (such as [Build a feature](/docs/guide/4-build/build-a-feature/) and
[Build a flow](/docs/guide/5-flows/build-a-flow/)) walk through step-by-step implementations.
This reference section contains the technical specifications, options, and contract definitions.

## Reference topics

```mermaid
flowchart TD
  REF["Reference"]
  PROJECT["Project & Setup<br/>commands, config, conventions, glossary"]
  WEB["Web Resources & UI<br/>core API, components, mock Dataverse"]
  SCHEMA["Schema<br/>schema-dsl"]
  FLOWS["Flows<br/>flowkit, options, expressions"]
  TOOLS["Tools<br/>XrmToolBox plugins, sync CLI"]

  REF --> PROJECT
  REF --> WEB
  REF --> SCHEMA
  REF --> FLOWS
  REF --> TOOLS
```

### [Project & Setup](/docs/guide/8-reference/project/commands/)

| Page | What it covers |
|---|---|
| [Commands](/docs/guide/8-reference/project/commands/) | Every `pnpm`, `setup.cmd`, and `uv` command, its options and prerequisites |
| [Configuration](/docs/guide/8-reference/project/configuration/) | Configuration file formats: `webresources.config.mjs`, `flows.links.json`, `dist/deploy.json`, etc. |
| [Conventions](/docs/guide/8-reference/project/conventions/) | Naming rules, code style, git commit discipline, and architecture invariants |
| [Glossary](/docs/guide/8-reference/project/glossary/) | Power Platform, Dataverse, and repository terminology defined |

### [Web Resources & UI](/docs/guide/8-reference/web-resources/core-api/)

| Page | What it covers |
|---|---|
| [Core API](/docs/guide/8-reference/web-resources/core-api/) | `@microsoft/power-platform-core` runtime helpers: Dataverse Web API client, current user, lookups |
| [UI components](/docs/guide/8-reference/web-resources/ui-components/) | Form inputs, buttons, bilingual labels, and notification components |
| [Lists, tables, charts, dialogs](/docs/guide/8-reference/web-resources/ui-components-data/) | Data displays, modals, tabs, and complex layout components |
| [Feature files](/docs/guide/8-reference/web-resources/feature-files/) | Anatomy of a feature folder: `config.ts`, `schema.ts`, `formState.ts`, page components |
| [Mock Dataverse](/docs/guide/8-reference/web-resources/mock-dataverse/) | Offline local mock Dataverse engine, test helpers, and seed data format |

### [Schema](/docs/guide/8-reference/schema/schema-dsl/)

| Page | What it covers |
|---|---|
| [Schema DSL](/docs/guide/8-reference/schema/schema-dsl/) | TypeScript DSL for defining tables, columns, choices, keys, and relationships in `schema/*.ts` |

### [Flows](/docs/guide/8-reference/flows/flowkit/)

| Page | What it covers |
|---|---|
| [flowkit](/docs/guide/8-reference/flows/flowkit/) | Python DSL for Power Automate cloud flows: `Flow`, `chain`, triggers, and connector actions |
| [flowkit options](/docs/guide/8-reference/flows/flowkit-options/) | Action options (`retries`, `timeout`, `secure`), trigger options, and condition builders |
| [flowkit layout](/docs/guide/8-reference/flows/flowkit-layout/) | Internal module structure of `src/flowkit/` for contributors and maintainers |
| [Flow expressions](/docs/guide/8-reference/flows/flow-expressions/) | Power Automate workflow definition expressions syntax and built-in functions |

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
| Query or mutate Dataverse records in React | [Core API](/docs/guide/8-reference/web-resources/core-api/) |
| Pick an existing UI form input or button | [UI components](/docs/guide/8-reference/web-resources/ui-components/) |
| Pick a grid, dialog, or chart component | [Lists, tables, charts, dialogs](/docs/guide/8-reference/web-resources/ui-components-data/) |
| Check the required exports for a new feature | [Feature files](/docs/guide/8-reference/web-resources/feature-files/) |
| Use mock Dataverse in unit or preview tests | [Mock Dataverse](/docs/guide/8-reference/web-resources/mock-dataverse/) |
| Define a new table, column, or lookup in TypeScript | [Schema DSL](/docs/guide/8-reference/schema/schema-dsl/) |
| Author a Power Automate flow in Python | [flowkit](/docs/guide/8-reference/flows/flowkit/) |
| Add retry policies or trigger conditions to a flow | [flowkit options](/docs/guide/8-reference/flows/flowkit-options/) |
| Write a Power Automate expression | [Flow expressions](/docs/guide/8-reference/flows/flow-expressions/) |
| Deploy web resources, buttons, schema, or flows | [XrmToolBox tools](/docs/guide/8-reference/tools/overview/) |
