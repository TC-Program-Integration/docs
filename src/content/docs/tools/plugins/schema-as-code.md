---
title: "Schema as Code"
---

> **Reference.** [TC-Program-Integration/SchemaAsCode](https://github.com/TC-Program-Integration/SchemaAsCode) (`v0.5.3` + CLI workflow, MIT license): creates and updates Dataverse tables, columns, global/local choices, status reasons, relationships, and alternate keys from `dist/schema.json` instead of editing metadata manually in the maker portal.

- **Plugin repository:** [TC-Program-Integration/SchemaAsCode](https://github.com/TC-Program-Integration/SchemaAsCode)
- **Download / package:** [`SchemaAsCode-v0.5.3.zip`](https://github.com/TC-Program-Integration/SchemaAsCode/releases/latest) · NuGet ID `TCProgramIntegration.SchemaAsCode`
- **Compatibility:** GUI works in upstream XrmToolBox and the fork; CLI workflow (`xtb run schema-as-code`) uses [TC-Program-Integration/XrmToolBox](/docs/tools/xrmtoolbox-cli/overview/).
- **Schema contract:** generate `dist/schema.json` with [Schema DSL (`@tc-program-integration/power-kit/schema-dsl`)](/docs/tools/libraries/power-kit/schema-dsl/) in any Node project, or start from [TC-Program-Integration/Power-Platform-Starter](https://github.com/TC-Program-Integration/Power-Platform-Starter).

## Guided 4-step UI

Schema as Code uses a 4-step guided workflow (**Get schema → Check → Review → Update**), with the **Theme** toggle (5 themes + Follow Windows), environment safety chip, inline deletes policy indicator, clickable summary tiles (*Ready to push*, *Confirm / delete*, *Blocked / invalid*, *All differences*), search/table filters, field-by-field diffs (`old -> new`), and post-push log inspection.

## States

| State | Meaning | What to do |
|---|---|---|
| *Ready* | Can be pushed cleanly; ticked by default | Push ticked changes |
| *Same* | Matches Dataverse already (hidden unless **Show unchanged** is enabled) | None |
| *Adopt* | Component exists in Dataverse outside this solution | Tick to add it to the solution (without unrequested subcomponents) |
| *Needs confirmation* | Irreversible change or solution claim (`ClaimSolution`, date behavior change, key columns changed) | Tick and type environment name to confirm |
| *Delete candidate* | Present in the schema's solution, absent from `schema.json` | See [Deletes](#deletes) |
| *Take out of solution* | Absent from `schema.json`, but shared with another unmanaged solution | Removes from this solution only; nothing deleted |
| *Blocked* | Unsupported Dataverse mutation or waiting on a blocked dependency | Check details pane for the fix |
| *Invalid* | Problem in `dist/schema.json` itself | Fix schema source, rebuild, reload (`F5`) |

To rename a column safely, add the new column with `"previously": "<old schema name>"` in `schema.json` — Schema as Code creates the new column while leaving the old one intact until you remove it after migrating data. Also automatically ignores `"searchable": true` on file/image columns since Dataverse enforces `IsValidForAdvancedFind = false` on them.

### Input format (`dist/schema.json`)

```json
{
  "format": "schema-as-code",
  "formatVersion": 1,
  "generatedBy": "contoso-app 1.0.0",
  "project": { "key": "contoso", "id": "3f9a2c1e-7b4d-4e8a-9c6f-2d1e0b5a8c74" },
  "publisher": { "uniqueName": "contosopublisher", "prefix": "contoso", "optionPrefix": 12345 },
  "solution": { "uniqueName": "contoso_schema", "display": { "1033": "Contoso", "1036": "Contoso" } },
  "languages": [1033, 1036],
  "existing": { "tables": [{ "logicalName": "contact", "primaryId": "contactid", "entitySetName": "contacts" }], "choices": [] },
  "choices": [],
  "tables": [{ "schemaName": "contoso_CallbackRequest", "logicalName": "contoso_callbackrequest", "entitySetName": "contoso_callbackrequests", "ownership": "user", "columns": [] }],
  "relationships": []
}
```

Use [`@tc-program-integration/power-kit/schema-dsl`](/docs/tools/libraries/power-kit/schema-dsl/) (`validate()` + `serialize()`) to generate compliant `dist/schema.json` files without hand-writing JSON.

## Apply sequence

1. Re-reads Dataverse right before applying so externally altered components are skipped safely.
2. Applies in dependency order: solution / `ClaimSolution`, `Adopt`, global choices, tables, columns, status reasons, relationships, keys, updates, `PublishXmlRequest`, and finally confirmed deletes + a second publish.
3. Failures skip only dependent changes and continue applying independent items cleanly; **More > Publish again** re-publishes schema tables and choices without re-pushing.

Each managed schema stamps `Schema as Code: <key> (<id>)` on the target solution's description so one schema never accidentally modifies another schema's solution.

## Deletes

Deletions are **off by default per environment** until toggled via **Deletes: allowed** / **More > Allow deletes here**:

- Only unmanaged custom components inside the schema's solution and matching the project's prefix are ever offered as delete candidates (Microsoft/system columns and shared components outside the prefix are never deleted; components in another unmanaged solution are only removed from this solution).
- Before any deletion runs, Schema as Code counts live Dataverse rows holding data (reporting exact count or `50,000+`) and requires you to **type the environment's name** to confirm.

## Safety rules

Refuses production environments, environments labelled `PROD` in XrmToolBox, and any environment where the schema's solution is managed. Requires every language declared in `schema.json` to be enabled in Dataverse before pushing labels. Never runs scripts from the repo — it only reads `dist/schema.json`. See [Install plugins & shared safety rules](/docs/tools/plugins/install-and-safety/).

## CLI (`xtb run schema-as-code`)

Run headlessly or interactively (`-i`) with `XrmToolBox.Cli.exe` (`xtb`). Omitting a subcommand runs `validate` by default:

```powershell
xtb run schema-as-code -- validate --repo C:\repo
xtb run schema-as-code -c MyDevOrg -- scan --repo C:\repo
xtb run schema-as-code -c MyDevOrg -- push --repo C:\repo --env-type dev
```

| Subcommand | Aliases | Requires connection | Options |
|---|---|---|---|
| `validate` | — | No | `-r`, `--repo <dir>` (default `.`) |
| `scan` | `plan` | Yes | `-r`, `--repo <dir>` |
| `push` | `apply` | Yes | `-r`, `--repo <dir>`, `-d`, `--allow-deletes`, `--include "<name>;<name>"`, `--env-type <dev\|prod>` |

`--include` also ticks the changes named (by name or path), so an *Adopt* or a delete, never ticked by default, can be pushed without the window. A delete still needs `--allow-deletes` and the typed confirmation (`--confirm-text <environment>`).

Supports `--json` / `--format json`, `--non-interactive`, and `--yes`. In `--non-interactive` mode, missing `--env-type dev` (on unclassified environments), `--env-type prod`, disabled deletes when delete actions are requested, or unconfirmed `NeedsConfirmation` items without `--yes` fail closed (exit code `5`).

## Install and build

- **Install:** see [Install plugins & shared safety rules](/docs/tools/plugins/install-and-safety/) to extract `SchemaAsCode.dll`.
- **Build from source:** clone with submodules (`git clone --recurse-submodules https://github.com/TC-Program-Integration/SchemaAsCode.git`), provide `XrmToolBox.Extensibility.dll` from [TC-Program-Integration/XrmToolBox](/docs/tools/xrmtoolbox-cli/overview/), then run `dotnet build SchemaAsCode.sln -c Release -m:1` and `dotnet run --project tools/checks/SchemaChecks.csproj -c Release` (`131` checks across 7 suites).
