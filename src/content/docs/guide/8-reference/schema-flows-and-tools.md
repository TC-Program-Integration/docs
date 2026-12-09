---
title: "@schema-dsl, flowkit and XrmToolBox tools"
---

> **For:** the constructors of `@schema-dsl`, the Python classes and functions of `flowkit`, and the file contracts of the XrmToolBox tools.
> **Result:** a quick summary linking to the official library and plugin documentation.

## 1. `@schema-dsl` (`schema/`)

The schema is written with the builders of `@schema-dsl`. Full official reference: [Schema DSL (`@schema-dsl`)](/docs/tools/libraries/power-kit/schema-dsl/).

| Builder | Usage |
|---|---|
| `defineProject({ key, id, publisherFrom, solution, languages? })` | The project: its publisher, prefix, and solution |
| `defineSchema(project, { tables, choices?, manyToMany?, existing? })` | Assembles the schema; default export of `schema/index.ts` |
| `table("contoso_Request", options)` | Declares a Dataverse table (`display`, `plural`, `description`, `ownership`, `primary`, `columns`, optional `keys`, `status`) |
| `text`, `memo`, `wholeNumber`, `bigNumber`, `decimal`, `money`, `float`, `yesNo`, `date`, `choice`, `multiChoice`, `lookup`, `customer`, `file`, `image` | Typed column builders |
| `globalChoice(...)`, `localChoice(...)`, `existingChoice(...)` | Reusable or column-scoped option sets |
| `validate(schema)`, `serialize(schema, generatedBy)` | Used by `pnpm schema:build` / `pnpm build` to check the schema and write `dist/schema.json` |

## 2. `power-flowkit` / `flowkit` (Python)

Full official reference: [`power-flowkit` (Python)](/docs/tools/libraries/power-flowkit/).

| Element | Bilingual parameters and role |
|---|---|
| `Flow(name, key, trigger, actions, name_fr=None, description="", ...)` | Defines a Power Automate cloud flow; `name_fr` writes `<LocalizedName languagecode="1036" ... />` and `nameFr` in `flows.json` |
| `EnvironmentVariable(schema_name, display_name, type="String", default=None, description="", display_name_fr=None, description_fr=None)` | Defines a typed environment variable with `1033` and optional `1036` labels |
| `Solution(unique_name, display_name, publisher, prefix, option_prefix, display_name_fr=None, publisher_display_name=None, publisher_display_name_fr=None, ...)` | Packages flows and environment variables into an unmanaged Dataverse solution `.zip` and per-flow `flow.json` files |
| `dataverse_trigger(...)`, `recurrence(...)`, `manual_trigger(...)`, `http_request_trigger(...)` | Cloud flow trigger helpers (see [Flows & triggers](/docs/tools/libraries/power-flowkit/flows-and-triggers/)) |
| `list_rows`, `add_row`, `update_row`, `delete_row`, `send_email`, `post_teams_message`, `sharepoint_items`, `get_user` | Flat-imported connector actions from `flowkit` ([Connectors & choice lookups](/docs/tools/libraries/power-flowkit/connectors-and-choices/)) |
| `condition`, `switch`, `foreach`, `do_until`, `scope`, `try_catch`, `terminate_failed`, `terminate_with_list`, `catch` | Flow control and structured error handling ([Actions, control flow & options](/docs/tools/libraries/power-flowkit/actions-and-control/)) |
| `choice_lookup(columns, ...)` / `require_choice_values(...)` | Reads dynamic Choice integer values from `stringmaps` without magic numbers |
| `.expression` / `.interpolated` on `EnvironmentVariable` | Generates `@parameters(...)` / `@{parameters(...)}` workflow expressions ([Expressions & static checker](/docs/tools/libraries/power-flowkit/expressions-and-checks/)) |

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
