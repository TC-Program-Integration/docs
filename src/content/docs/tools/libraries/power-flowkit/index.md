---
title: "power-flowkit (Python)"
sidebar:
  label: "Overview"
---

> **For:** authoring, statically checking, and packaging Power Automate cloud flows as Python using [`power-flowkit`](https://github.com/TC-Program-Integration/power-flowkit). **Result:** complete API, trigger/action helpers, static checker (`check()`), environment variable, multi-solution packaging, and expression reference for version `2.5.1`.

`power-flowkit` (imported in Python as `flowkit`) is a pure Python (`>=3.10`), zero-dependency library under the MIT license. You declare cloud flows in Python, validate them offline with `check()`, and emit ready-to-import unmanaged Dataverse solution `.zip` packages alongside `flow.json` definitions for fast iteration with [Flows as Code](/docs/tools/plugins/flows-as-code/).

## Package at a glance

| Property | Value |
|---|---|
| PyPI distribution | [`power-flowkit`](https://pypi.org/project/power-flowkit/) |
| Python import name | `flowkit` (includes `py.typed` strict typing marker) |
| GitHub repository | [TC-Program-Integration/power-flowkit](https://github.com/TC-Program-Integration/power-flowkit) |
| Latest release | `v2.5.1` (MIT License) |
| Python compatibility | Python `>=3.10`, standard library only (zero runtime dependencies) |

## Authoring & deployment pipeline

```mermaid
flowchart LR
  PY["flows/<name>/flow.py<br/>Flow(trigger=..., actions=chain(...))"] --> CHK["flowkit.check()<br/>15 static rules before save/import"]
  CHK --> WRITE["Solution.build() / write_project()<br/>out/<Key>/flow.json + out/flows.json + <Solution>_v.zip"]
  WRITE -->|First import| IMP["Power Apps > Solutions > Import<br/>Creates flow, connection refs & env vars"]
  WRITE -->|flows.links.json + Flow updates| FC["Flows as Code<br/>xtb run flows-as-code"]
  IMP --> DV["Dataverse dev / test"]
  FC --> DV
```

Why define flows in Python instead of clicking in the designer? Definitions live in Git pull requests, rebuild identically across environments, determine deterministic GUIDs, and fail fast in unit tests or CI before touching Dataverse.

:::note[Companion tools]
- Updating deployed flows without full solution re-imports and inspecting run histories: see [Flows as Code](/docs/tools/plugins/flows-as-code/).
- Defining Dataverse tables, web resources, and React UIs in TypeScript: see [`@tc-program-integration/power-kit`](/docs/tools/libraries/power-kit/).
:::

## Documentation map

| Page | Covers |
|---|---|
| [Install & quickstart](/docs/tools/libraries/power-flowkit/getting-started/) | Installing via `uv` or `pip`, writing a standalone flow, running `check()`, and building your first `.zip` |
| [Flows & triggers](/docs/tools/libraries/power-flowkit/flows-and-triggers/) | `Flow` dataclass, deterministic UUIDv5 IDs, preserving `connection_references`, all 6 trigger helpers, `trigger_options`, and `load_flow()` |
| [Actions, control flow & options](/docs/tools/libraries/power-flowkit/actions-and-control/) | `chain()`, `ok()`/`failed()`/`when()`, variables, loops, conditions, `switch`, `try_catch`, `parallel`, `http`/`response`, `with_options()`, and `catch()`/`terminate_*` |
| [Connectors & choice lookups](/docs/tools/libraries/power-flowkit/connectors-and-choices/) | Generic `connector()`, Dataverse (`list_rows`, `add_row`, `update_row`, `delete_row`, `perform_action`), Outlook, SharePoint, Teams, Office 365 Users, and dynamic `choice_lookup()` |
| [Environment variables](/docs/tools/libraries/power-flowkit/environment-variables/) | `EnvironmentVariable` (`String`, `Number`, `Boolean`, `JSON`), Dataverse type mapping, bilingual labels, and solution XML packaging |
| [Expressions & static checker](/docs/tools/libraries/power-flowkit/expressions-and-checks/) | Workflow Definition Language expressions (`@`, `@{...}`, f-strings), OData `$filter` syntax, common traps, and all 15 static `check()` rules |
| [Building, multi-solution & links](/docs/tools/libraries/power-flowkit/building-and-packaging/) | `Solution`, `load_settings`, `override_home`, `solutions_for`, `write_project`, and `flows.links.json` helpers |
| [Module layout & contributing](/docs/tools/libraries/power-flowkit/contributing/) | Internal acyclic module structure, XML templates, Black/Ruff/Pyright/unittest commands, and PyPI trusted publishing |
