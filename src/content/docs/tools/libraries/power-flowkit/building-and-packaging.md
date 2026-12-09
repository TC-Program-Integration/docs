---
title: "Building, multi-solution & links"
sidebar:
  label: "Packaging & multi-solution"
---

> **For:** packaging single- or multi-solution Dataverse archives with `Solution`, `load_settings()`, `solutions_for()`, and `write_project()`, and maintaining `flows.links.json` for [Flows as Code](/docs/tools/plugins/flows-as-code/).

## Single-solution `Solution` (`flowkit.build.solution`)

```python
Solution(
    unique_name: str,
    display_name: str,
    publisher: str,
    prefix: str,
    option_prefix: int,
    display_name_fr: str | None = None,
    publisher_display_name: str | None = None,
    publisher_display_name_fr: str | None = None,
    version: str = "1.0.0.0",
    flows: list[Flow] = ...,
    home_unique_name: str | None = None,
    home_prefix: str | None = None,
)
```

| Method / property | Behavior |
|---|---|
| `solution.validate()` | Checks `publisher` (`[A-Za-z_][A-Za-z0-9_]*`), `unique_name` (`[A-Za-z_][A-Za-z0-9_]*`), `prefix` (`[a-z][a-z0-9]{1,7}`), `version` (`a.b.c.d`), unique flow `key` values, no conflicting `EnvironmentVariable` definitions, and `<flow_prefix>_` prefix on every variable's `schema_name`. Raises `ValueError` on any violation. |
| `solution.zip_name()` | `"<unique_name>_<version_with_underscores>.zip"`. |
| `solution.home_name` | `home_unique_name or unique_name` — shared seed for deterministic workflow UUIDs across multi-solution builds. |
| `solution.flow_prefix` | `home_prefix or prefix` — prefix written into workflow JSON (`connectionReferences`) so shared flows remain identical across archives. |
| `solution.write_zip(out_dir)` | Writes `[Content_Types].xml`, `solution.xml`, `customizations.xml`, `Workflows/<CleanName>-<GUID>.json`, and `environmentvariabledefinitions/*` into an **unmanaged** `.zip` package (`out_dir/<zip_name>`). Does **not** run `check()` itself — `write_project()` / `build()` do. |
| `solution.build(out_dir)` | Convenience wrapper calling `write_project([self], out_dir)[0][1]`: validates, runs `check()`, writes `<out>/<Key>/flow.json`, `<out>/flows.json`, and the solution `.zip`. |

## Multi-solution builds (`settings.py`, `membership.py`, `output.py`)

When an enterprise project ships a **home solution** (receiving all unassigned flows) alongside optional focused **extra solutions** (`"solutions"` in `solution.json`), each flow is validated and written to `<Key>/flow.json` **once**, while each `.zip` receives only the flows belonging to that solution:

### `solution.json` schema

```json
{
  "uniqueName": "ContosoCore",
  "displayName": "Contoso Core Flows",
  "displayNameFr": "Flux principaux Contoso",
  "version": "1.0.0.0",
  "publisher": "contosopublisher",
  "publisherDisplayName": "Contoso Publisher",
  "publisherDisplayNameFr": "Éditeur Contoso",
  "prefix": "contoso",
  "optionPrefix": 12345,
  "solutions": [
    {
      "uniqueName": "ContosoOnboarding",
      "displayName": "Onboarding Flows",
      "displayNameFr": "Flux d'intégration",
      "version": "1.0.0.0",
      "flows": ["welcome-email", "provision-access"]
    }
  ]
}
```

Extra solution entries inherit `publisher`, `prefix`, `optionPrefix`, `publisherDisplayName`, and `publisherDisplayNameFr` from the home solution unless overridden. Every extra solution must explicitly specify `"flows": [...]`; if the home solution omits `"flows"`, it receives every loaded flow.

### Multi-solution functions

| Export (location) | Behavior |
|---|---|
| `load_settings(path_or_dict)` (`flowkit`) | Parses JSON file or mapping into `ProjectSettings(home: SolutionSettings, extra: list[SolutionSettings])`. Rejects missing keys, extra solutions without `"flows"`, or duplicate solution unique names. |
| `override_home(settings, **changes)` (`flowkit.build`) | Returns a copy with non-`None` keyword fields overridden on `home` (`publisher`, `prefix`, `option_prefix`, `unique_name`, `display_name`, `display_name_fr`, `version`, etc.) without mutating `extra` solutions. |
| `solutions_for(settings, flows, known)` (`flowkit`) | Maps loaded `flows: Mapping[str, Flow]` (by folder name) across `settings`, validating against all `known` folder names. Returns `(list[Solution], warnings: list[str])` (home first). Raises `ValueError` for unknown folders or if a flow shared between two solutions lacks an explicit `workflow_id`. Emits a warning if an extra solution uses a different `prefix` than `home`. |
| `write_project(solutions, out_dir, only=None)` (`flowkit`) | Validates selected solutions (`only` filters by `unique_name` while still listing full membership in `flows.json`), checks every distinct flow once via `check()`, writes `out/<Key>/flow.json` + `out/flows.json`, and builds one unmanaged `.zip` per selected solution. |

## Flows as Code links file (`flowkit.build.links`)

To keep `flows.links.json` synchronized after building flows for [Flows as Code](/docs/tools/plugins/flows-as-code/):

| Export | Purpose |
|---|---|
| `LINKS_FILE` | `"flows.links.json"` |
| `BUILD_COMMAND` | `"pnpm flows:build"` (default written when `buildCommand` is unset in `flows.links.json`) |
| `LinkedFlow(id, name, file, description)` | Metadata entry representing one built flow (`file="out/<Key>/flow.json"`). |
| `LinksUpdate(changed, flows, warning=None)` | Return object from `update_links()`. |
| `linked_flows(solutions)` | Deduplicates distinct built flows across `solutions` into `list[LinkedFlow]`. |
| `update_links(path, flows)` | Merges `flows` into `path` in place by workflow `id`, removes empty descriptions, preserves custom manually-linked entries, sorts entries case-insensitively by `name` then `id`, and writes UTF-8 JSON **only if text actually changed** (leaving existing timestamps untouched). |

## Complete project build script example

```python
from pathlib import Path
from flowkit import load_flow, load_settings, solutions_for, write_project
from flowkit.build.links import LINKS_FILE, linked_flows, update_links

root = Path("flows")
files = sorted(p for p in root.glob("*/flow.py") if p.parent.name not in {"out", "examples"})
flows = {p.parent.name: load_flow(p) for p in files}

settings = load_settings(root / "solution.json")
solutions, warnings = solutions_for(settings, flows, known=set(flows))
for w in warnings:
    print(f"Warning: {w}")

built = write_project([s for s in solutions if s.flows], root / "out")
update_links(root / LINKS_FILE, linked_flows([s for s, _ in built]))
```
