---
title: "Module layout & contributing"
sidebar:
  label: "Architecture & contributing"
---

> **For:** navigating the internal structure of `src/flowkit/`, running all code-quality and unit-test checks locally, and publishing new releases of `power-flowkit` to PyPI.

## Internal package architecture

Every public flow imports everything directly from top-level `flowkit` (`src/flowkit/__init__.py`). Internally, modules are layered strictly top-down to prevent import cycles:

| Module / directory | Contents |
|---|---|
| `src/flowkit/types.py` | Shared type aliases: `Json`, `Action`, `Actions`, `RunAfter` |
| `src/flowkit/actions/` | Connector-agnostic Logic Apps helpers: `ordering` (`ok`, `failed`, `when`, `ANY_STATUS`, `chain`), `variables` (`init_variable`, `set_variable`, `append_to_*`, `increment_variable`, `decrement_variable`), `control` (`foreach`, `condition`, `switch`, `do_until`, `scope`, `try_catch`, `parallel`, `delay`, `delay_until`), `data` (`compose`, `query`, `select`, `parse_json`, `table`), `web` (`http`, `response`, `respond_to_powerapp`), `errors` (`catch`, `terminate_*`), `options` (`with_options`, `runtime_config`), `conditions` (`and_`, `or_`, `not_`, `equals`, `greater*`, `less*`, `contains`, `is_empty`, `is_null`, `odata_quote`) |
| `src/flowkit/connectors/` | Service connectors & triggers: `base` (`connector`, `CONNECTORS`), `dataverse`, `sharepoint`, `outlook`, `teams`, `users`, plus `choices` (`choice_lookup`, `require_choice_values`, `choice_value*`) |
| `src/flowkit/triggers/` | Built-in triggers (`recurrence`, `manual_trigger`, `http_request_trigger`) and `trigger_options` |
| `src/flowkit/check/` | Static validation engine: `checker` (`check`, `FlowCheckError`), `rules`, `references`, `secrets` (literal credentials in Http actions), `schemas` (opt-in Dataverse snapshot), and Microsoft Workflow Definition Language allowlist (`functions.py`) |
| `src/flowkit/build/` | Packaging engine: `flow` (`Flow`), `solution` (`Solution`), `environment` (`EnvironmentVariable`), `settings`, `membership`, `output`, `links`, `loader`, `diff` and `deployed` (drift detection), `xml` |
| `src/flowkit/importer/` | Designer JSON to `flow.py`: `reader`, `rules` and `rules_connectors` (proposals), `verify` (runs the real helper and keeps it only if it rebuilds the action exactly), `literal` (source formatting), `render` |
| `src/flowkit/cli/` | The `flowkit` command: one module per command (`check_command`, `build_command`, `new_command`, `diff_command`, `import_command`), registered in `COMMANDS` |
| `src/flowkit/templates/` | Standard-library `string.Template` XML files (`solution.xml`, `customizations.xml`, `workflow.xml`, `connectionreference.xml`, `environment-variable.xml`, `root-component.xml`, `root-component-environment-variable.xml`, `content-types.xml`) |

Lower layers only import from layers above them in that order. When adding a new Microsoft workflow expression function, add its name to `_NAMES` in `src/flowkit/check/functions.py`.

## Developing & checking locally

Requires **[uv](https://docs.astral.sh/uv/)**:

```powershell
git clone https://github.com/TC-Program-Integration/power-flowkit.git
cd power-flowkit
uv sync
```

Run the full verification suite matching `.github/workflows/ci.yml`:

```powershell
uv run black --check .
uv run ruff check .
uv run pyright
uv run python -m unittest discover -s tests -t . -p "test_*.py"
uv run python scripts/check_file_size.py
```

| Check | Configuration / scope |
|---|---|
| `black` | Line length `120`, Python `3.10` target |
| `ruff` | Rules `E`, `W`, `F`, `I`, `B`, `UP`, `SIM`, `C4`, `RUF`, `D` (PEP 257 docstrings on every module, class, function, and method) |
| `pyright` | Strict type checking across both `src/` and `tests/` |
| `unittest` | Organized under `tests/{actions,build,check,cli,connectors,importer,triggers}/` with realistic fixture flows in `tests/fixtures/`; `tests/snapshots/` holds output snapshots (`UPDATE_SNAPSHOTS=1` rewrites them) |

## Rules & conventions

- **Zero external dependencies**: keep `dependencies = []` in `pyproject.toml`; use the Python standard library only.
- **Docstrings on every public unit**: required by Ruff `D*` checks.
- **Keep files focused (under 175 lines)**: split larger features into small cohesive modules.
- **Public repository hygiene**: never include internal environment addresses, tenant IDs, secrets, or proprietary table schemas in code, templates, or tests.

## Releasing to PyPI (maintainers)

Releases use PyPI OpenID **trusted publishing** from `.github/workflows/publish.yml` triggered by annotated `v*` tags:

```powershell
uv version --bump patch            # or minor: updates pyproject.toml and uv.lock
git commit -am "2.6.0"             # commit version bump
git tag -a v2.6.0 -m 2.6.0         # must be an annotated tag for --follow-tags
git push --follow-tags             # runs checks then publishes wheel + sdist to PyPI
```
