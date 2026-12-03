---
title: "@schema-dsl, flowkit and XrmToolBox tools"
---

> **For:** the constructors of the TypeScript schema DSL, the Python classes and functions of `flowkit`, and the file contracts of the XrmToolBox tools.
> **Result:** a complete reference for modelling data, automating flows and deploying to dev.

## 1. `@schema-dsl` (`schema/`)

| Constructor | Usage |
|---|---|
| `label(en, fr?)` | Creates a localized label (`1033` + `1036` when `fr` is given) |
| `choiceSet(name, displayName, options)` | Declares a global or local option set with integer values and bilingual labels |
| `table(logicalName, definition)` | Declares a Dataverse table (`displayName`, `pluralName`, `primaryColumn`, `columns`) |
| `column.string`, `memo`, `integer`, `decimal`, `money`, `boolean`, `dateOnly`, `dateTime`, `choice`, `lookup` | Typed column constructors |
| `schema({ publisherPrefix, tables, choiceSets })` | Assembles and validates the schema exported to `schema/out/schema.json` |

## 2. `flowkit` (`flows/lib/flowkit/`)

| Element | Bilingual parameters and role |
|---|---|
| `Flow(name, *, name_fr=None, trigger, environment_variables=(), ...)` | Defines a Power Automate flow; `name_fr` generates `<LocalizedName languagecode="1036" ... />` and `nameFr` in `flows.json` |
| `EnvironmentVariable(schema_name, display_name, *, display_name_fr=None, description=None, description_fr=None, default_value=None)` | Defines a typed environment variable with `1033` and `1036` labels |
| `Solution(unique_name, display_name, *, display_name_fr=None, publisher_display_name_fr=None, ...)` | Packages the flows and variables into an unmanaged and a managed solution `.zip`, with a bilingual `Solution.xml` |
| `Recurrence`, `DataverseTrigger` | Scheduled triggers, or triggers on row creation, update or deletion in Dataverse |
| `dataverse.*`, `office365.*`, `teams.*`, `http.*` | Typed actions for the standard connectors |
| `if_`, `switch`, `for_each`, `until`, `scope`, `try_catch`, `terminate` | Flow control and structured error handling |
| `expr.*`, `env(var)`, `choice_lookup(table, column)` | Safe Power Automate expressions, and reading the integer values of choices without magic numbers |

## 3. XrmToolBox tool contracts

| Tool | Input produced by the repository | What is pushed to dev/test |
|---|---|---|
| **Schema as Code** | `schema/out/schema.json` (`pnpm schema:build`) | Tables, columns, relationships and `1033`/`1036` choices |
| **Web Resources Manager** | `dist/` + `webresources.links.xml` (`pnpm build`) | `.html`, `.js`, `.css` and `.svg` web resources linked to the solution |
| **Command Buttons** | `dist/deploy.json` (`pnpm build`) | Command bar buttons with English (`1033`) and French (`1036`) labels and tooltips |
| **Flows as Code** | `flows/out/*/flow.json` and `flows/out/flows.json` (`pnpm flows:build`) | Power Automate cloud flows and run tracking |
| **OrgChart Manager Sync** | Entra ID → Dataverse hierarchy sync | Controlled update of user managers |
