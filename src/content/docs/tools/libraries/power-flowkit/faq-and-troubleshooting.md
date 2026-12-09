---
title: "FAQ & troubleshooting"
sidebar:
  label: "FAQ & troubleshooting"
---

> **For:** solving common setup, connector, expression, and solution-packaging questions when adopting `power-flowkit` independently.

## Finding your publisher unique name, prefix, and option prefix

`Solution(...)` requires your Dataverse publisher's **unique name** (letters/digits/underscore — no spaces), **prefix** (2–8 lowercase alphanumeric chars), and **option_prefix** (integer). You do **not** need `Power-Platform-Starter` or `pnpm dv:q` to find them:

- **Option A — Power Apps Maker portal**:
  1. Go to [make.powerapps.com](https://make.powerapps.com) > **Solutions** > open any existing solution (or click **Settings > Publishers**).
  2. Click your publisher to view **Name** (this is `unique_name`, e.g. `contosopublisher`), **Prefix** (`contoso`), and **Choice value prefix** (`option_prefix`, e.g. `12345`).
- **Option B — Dataverse Web API (in browser while signed into Power Apps)**:
  Open `<your-org-url>/api/data/v9.2/publishers?$select=uniquename,friendlyname,customizationprefix,customizationoptionvalueprefix&$filter=isreadonly eq false`.
- **Option C — Power Platform CLI**:
  Export or inspect any solution's `Other/Solution.xml` (`<Publisher><UniqueName>`, `<CustomizationPrefix>`, `<CustomizationOptionValuePrefix>`).

## Finding any connector's `operation_id` and parameter names (Peek code)

`connector(connection, operation, parameters)` supports **every** Microsoft and custom Power Automate connector, not just the typed helpers (`send_email`, `list_rows`, `post_teams_message`):

1. Drop the action into a temporary scratch flow in the Power Automate designer and fill in sample inputs.
2. Open the action's menu (`...`) > **Peek code**.
3. Copy `"inputs.host.apiId"` (e.g. `shared_approvals`), `"inputs.host.operationId"` (e.g. `CreateAndWaitForApproval`), and every key under `"inputs.parameters"`.
4. Paste them verbatim into `connector("shared_approvals", "CreateAndWaitForApproval", { ... })`.

## Do I need XrmToolBox or `Power-Platform-Starter`?

No. `power-flowkit` depends solely on Python's standard library (`>=3.10`). `Solution.build()` writes a standard unmanaged Dataverse solution `.zip` that imports through `make.powerapps.com` or `pac solution import`. [Flows as Code](/docs/tools/plugins/flows-as-code/) is strictly an optional productivity booster for fast in-place dev/test JSON updates without running full solution imports.

## Managed solutions for test/production

`power-flowkit` always emits an **unmanaged** `.zip` (intended for importing into your **Dev** environment). Promote from Dev → Test → Production using your normal ALM pipeline:

- Export the unmanaged solution from Dev as **Managed** (`pac solution export --managed` or Power Platform Pipelines / GitHub Actions).
- Because `Flow` assigns deterministic UUIDv5 workflow IDs and uses `EnvironmentVariable` + `connectionReferences`, re-importing upgrades flows cleanly without duplicating them.

## `empty()` crashes at runtime on choice, number, and Yes/No columns

Power Automate's `empty(x)` function accepts only **strings, arrays, and objects**. Calling `empty()` (or `flowkit.is_empty()`) on an integer Choice column, currency/decimal/integer column, or boolean Yes/No column fails at run time.

- Use `is_null(expr)` / `equals(expr, None)` for numbers, choices, and Yes/No columns.
- Reserve `is_empty(expr)` for text fields, lookup GUID strings, and arrays (`outputs('List')?['body/value']`).

## Common `check()` errors and how to fix them

| Diagnostic from `check()` | Fix |
|---|---|
| `Terminate` action uses `variables(...)` | Power Automate cannot evaluate `variables()` inside `Terminate` inputs. Format the error string in a `compose()` step right before `terminate_failed()`, or use `terminate_with_list()`. |
| `outputs('Step')` read when `'Step'` does not run before it | Move `'Step'` earlier inside `chain({...})` or add explicit `after=ok("Step")` on an upstream branch/parallel join. |
| `Unknown workflow function 'foo'` | Check spelling/casing against [Expressions & static checker](/docs/tools/libraries/power-flowkit/expressions-and-checks/) (remember: literal `null`, never `null()`). |
| `items('Loop')` used outside loop | Ensure the string inside `items('Loop')` matches the **exact dictionary key** of the enclosing `foreach(...)` action. |
| `Environment variable 'foo' must start with solution prefix` | Prefix `EnvironmentVariable(schema_name=...)` with `<prefix>_` matching `Solution.prefix` (or `home_prefix`). |

## Date-only columns shifting by 1 day

Dataverse **Date Only** columns store UTC midnight without a time-of-day intent (`2026-06-15T00:00:00Z`). Calling `convertTimeZone(date, 'UTC', 'Eastern Standard Time')` subtracts 4–5 hours and shifts the date backward to `2026-06-14`! Format Date Only columns directly with `formatDateTime(val, 'yyyy-MM-dd')`.
