---
title: "power-flowkit (Python)"
sidebar:
  label: "Overview"
---

> **For:** writing, statically checking, and packaging Power Automate cloud flows in Python with [`power-flowkit`](https://github.com/TC-Program-Integration/power-flowkit) (`v2.7.0`). **Result:** standalone adoption without cloning any starter repo, comparison with alternatives, and complete API documentation.

`power-flowkit` (imported in Python as `flowkit`) is an MIT-licensed, zero-dependency Python (`>=3.10`) library. You declare cloud flows in Python modules, catch broken references offline with `check()`, and emit ready-to-import unmanaged Dataverse solution `.zip` packages alongside `flow.json` definitions.

## Two ways to adopt

- **Standalone in any Python repo (PyPI)**: Run `uv add power-flowkit` or `pip install power-flowkit`. No Node.js, no XrmToolBox, and no starter repository are required—`Solution.build()` outputs a standard Dataverse solution `.zip` you can import directly via **Power Apps > Solutions > Import solution** or **`pac solution import`**.
- **Turnkey project template**: Use [`TC-Program-Integration/Power-Platform-Starter`](https://github.com/TC-Program-Integration/Power-Platform-Starter) if you want Python flows pre-wired with TypeScript/React web resources, Schema as Code, and push automation.

## Why use `power-flowkit` vs. alternatives?

| Feature / criterion | `power-flowkit` (Python) | Power Automate Visual Designer | Raw Logic Apps JSON | `pac` CLI alone |
|---|---|---|---|---|
| Git diffs & PR reviews | Clean, concise Python diffs | Noisy JSON diffs on unpack | Verbose 200+ line JSON per flow | Unpacks/packs designer JSON |
| Offline static verification | `check()` catches 15 error classes locally | Fails only at Save or runtime | No Power Automate rule checks | None |
| Reusable helpers & loops | Python functions & shared constants | Manual copy-paste across flows | Manual JSON duplication | None |
| Deterministic workflow IDs | UUIDv5 per flow key + home solution | Random IDs on manual creation | Must manage GUIDs manually | Preserves existing GUIDs |
| Deployment dependency | Any standard solution import or `pac` | Manual UI click-ops | Manual solution packaging | Solution `.zip` / sync |

## 30-second taste

```python
from pathlib import Path
from flowkit import Flow, Solution, chain, dataverse, recurrence

flow = Flow(
    name="Close stale callbacks",
    key="CloseStaleCallbacks",
    trigger=recurrence("Day", 1, hours=[6]),
    actions=chain({
        "List_stale": dataverse("ListRecords", {
            "entityName": "contoso_callbacks",
            "$filter": "statecode eq 0",
        }),
    }),
)

Solution(
    unique_name="ContosoFlows",
    display_name="Contoso Flows",
    publisher="contosopublisher",
    prefix="contoso",
    option_prefix=12345,
    flows=[flow],
).build(Path("out"))
```

## Package at a glance

| Property | Value |
|---|---|
| PyPI distribution | [`power-flowkit`](https://pypi.org/project/power-flowkit/) |
| Python import name | `flowkit` (includes `py.typed` strict typing marker) |
| GitHub repository | [TC-Program-Integration/power-flowkit](https://github.com/TC-Program-Integration/power-flowkit) |
| Latest release | `v2.7.0` (MIT License) |
| Python compatibility | Python `>=3.10`, standard library only (zero runtime dependencies) |

## Authoring & deployment pipeline

```mermaid
flowchart LR
  PY["flows/<name>/flow.py<br/>Flow(trigger=..., actions=chain(...))"] --> CHK["flowkit.check()<br/>15 static rules before deploy"]
  CHK --> WRITE["Solution.build() / write_project()<br/>out/<Key>/flow.json + out/flows.json + <Solution>_v.zip"]
  WRITE -->|Standard import| IMP["make.powerapps.com or pac solution import<br/>Works in any Power Platform env"]
  WRITE -->|Optional fast dev iteration| FC["Flows as Code<br/>xtb run flows-as-code"]
  IMP --> DV["Dataverse dev / test / prod"]
  FC --> DV
```

## Documentation map

| Page | Covers |
|---|---|
| [Install & quickstart](/docs/tools/libraries/power-flowkit/getting-started/) | Installing via `uv` or `pip`, writing a standalone flow, running `check()`, and deploying `.zip` packages |
| [Cookbook & patterns](/docs/tools/libraries/power-flowkit/cookbook/) | Seven end-to-end recipes: sweeps + error capture, infinite-loop guards, HTTP webhooks, dynamic choices, adopting existing flows, GitHub Actions CI/CD, and importing designer flows |
| [Flows & triggers](/docs/tools/libraries/power-flowkit/flows-and-triggers/) | `Flow` dataclass, deterministic UUIDv5 IDs, preserving `connection_references`, all 6 trigger helpers, `trigger_options`, and `load_flow()` |
| [Actions, control flow & options](/docs/tools/libraries/power-flowkit/actions-and-control/) | `chain()`, `ok()`/`failed()`/`when()`, variables, loops, conditions, `switch`, `try_catch`, `parallel`, `http`/`response`, `with_options()`, and `catch()`/`terminate_*` |
| [Connectors & choice lookups](/docs/tools/libraries/power-flowkit/connectors-and-choices/) | Generic `connector()`, Dataverse (`list_rows`, `add_row`, `update_row`, `delete_row`, `perform_action`), Outlook, SharePoint, Teams, Office 365 Users, and dynamic `choice_lookup()` |
| [Environment variables](/docs/tools/libraries/power-flowkit/environment-variables/) | `EnvironmentVariable` (`String`, `Number`, `Boolean`, `JSON`), Dataverse type mapping, bilingual labels, and solution XML packaging |
| [Expressions & static checker](/docs/tools/libraries/power-flowkit/expressions-and-checks/) | Workflow Definition Language expressions (`@`, `@{...}`, f-strings), OData `$filter` syntax, common traps, and all 15 static `check()` rules |
| [Building, multi-solution & links](/docs/tools/libraries/power-flowkit/building-and-packaging/) | `Solution`, `load_settings`, `override_home`, `solutions_for`, `write_project`, and `flows.links.json` helpers |
| [FAQ & troubleshooting](/docs/tools/libraries/power-flowkit/faq-and-troubleshooting/) | Finding publisher names & option prefixes without starter tools, Peek code for custom connectors, `is_null()` vs `is_empty()`, managed prod exports, and `check()` errors |
| [Command line, import & diff](/docs/tools/libraries/power-flowkit/cli-and-import/) | The `flowkit` command (`check`, `build`, `new`, `diff`, `import`), drift detection against a deployed flow, and importing designer exports into Python |
| [Module layout & contributing](/docs/tools/libraries/power-flowkit/contributing/) | Internal acyclic module structure, XML templates, Black/Ruff/Pyright/unittest commands, and PyPI trusted publishing |
