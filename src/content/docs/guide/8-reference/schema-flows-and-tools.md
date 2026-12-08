---
title: "@schema-dsl, flowkit and XrmToolBox tools"
---

> **For:** the constructors of the TypeScript schema DSL, the Python classes and functions of `flowkit`, and the file contracts of the XrmToolBox tools.
> **Result:** a complete reference for modelling data, automating flows and deploying to dev.

## 1. `@schema-dsl` (`schema/`)

The schema is written with the builders of `@schema-dsl`. Their full list and options are in [Schema DSL](/docs/guide/8-reference/schema/schema-dsl/).

| Builder | Usage |
|---|---|
| `defineProject({ key, id, publisherFrom, solution })` | The project: its publisher, prefix and solution |
| `defineSchema(project, { tables, choices, manyToMany, existing })` | Assembles and validates the schema; the default export of `schema/index.ts` |
| `table("nopspi_Request", options)` | Declares a Dataverse table |
| `text`, `memo`, `wholeNumber`, `decimal`, `money`, `yesNo`, `date`, `choice`, `multiChoice`, `lookup`, `file`, `image`, ... | Typed column builders (one per column type) |
| `globalChoice(project, name, display, values)`, `localChoice(...)` | Option sets shared by columns, or owned by one column |
| `validate(schema)`, `serialize(schema, generatedBy)` | Used by the build to check the schema and write `dist/schema.json` |

## 2. `flowkit` (`src/flowkit/`)

| Element | Bilingual parameters and role |
|---|---|
| `Flow(name, *, name_fr=None, trigger, environment_variables=(), ...)` | Defines a Power Automate flow; `name_fr` generates `<LocalizedName languagecode="1036" ... />` and `nameFr` in `flows.json` |
| `EnvironmentVariable(schema_name, display_name, *, display_name_fr=None, description=None, description_fr=None, default_value=None)` | Defines a typed environment variable with `1033` and `1036` labels |
| `Solution(unique_name, display_name, *, display_name_fr=None, publisher_display_name_fr=None, ...)` | Packages the flows and variables into an unmanaged and a managed solution `.zip`, with a bilingual `Solution.xml` |
| `dataverse_trigger(...)` | The trigger on row creation, update or deletion in Dataverse (see [Flow patterns](/docs/guide/5-flows/flow-patterns/)) |
| `dataverse.*`, `office365.*`, `teams.*`, `http.*` | Typed actions for the standard connectors (the connector modules under `src/flowkit/connectors/`) |
| `condition`, `switch`, `foreach`, `do_until`, `scope`, `try_catch`, `terminate_failed` | Flow control and structured error handling (`src/flowkit/actions/control.py`, `errors.py`) |
| `choice_lookup(columns, ...)` | Reads the integer values of choices without magic numbers ([Flow expressions](/docs/guide/8-reference/flows/flow-expressions/)) |
| `.expression` / `.interpolated` on an environment variable | Reads an environment variable in a flow expression |

## 3. XrmToolBox tool contracts

Full tool & CLI documentation: [Open-source tools](/docs/tools/).

| Tool | Input produced by the repository | What is pushed to dev/test |
|---|---|---|
| [**Schema as Code**](/docs/tools/plugins/schema-as-code/) | `dist/schema.json` (`pnpm schema:build`) | Tables, columns, relationships and `1033`/`1036` choices |
| [**Web Resources Manager**](/docs/tools/plugins/web-resources-manager/) | `dist/` + `webresources.links.xml` (`pnpm build`) | `.html`, `.js`, `.css` and `.svg` web resources linked to the solution |
| [**Command Buttons**](/docs/tools/plugins/command-buttons/) | `dist/deploy.json` (`pnpm build`) | Command bar buttons with English (`1033`) and French (`1036`) labels and tooltips |
| [**Flows as Code**](/docs/tools/plugins/flows-as-code/) | `flows/out/*/flow.json` and `flows/out/flows.json` (`pnpm flows:build`) | Power Automate cloud flows and run tracking |
| [**Solution Delta**](/docs/tools/plugins/solution-delta/) | `pac`-unpacked solution git folder | Git-changed forms (`systemform`) and views (`savedquery`) |
| [**OrgChart Manager Sync**](/docs/guide/8-reference/tools/orgchart-manager-sync/) | Entra ID → Dataverse hierarchy sync | Controlled update of user managers |
