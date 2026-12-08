---
title: "power-flowkit (Python)"
sidebar:
  label: "power-flowkit (PyPI)"
---

> **For:** authoring, validating, and packaging Power Automate cloud flows in Python using `power-flowkit` (`v2.5.1`, MIT license). **Result:** validated `flow.json` files and unmanaged/managed Dataverse solution `.zip` packages generated from code.

[`power-flowkit`](https://github.com/TC-Program-Integration/power-flowkit) (imported in Python as `flowkit`) is a pure Python (`>=3.10`) standard-library-only DSL for defining Power Automate cloud flows as code:

```python
from flowkit import Flow, chain, dataverse, recurrence

flow = Flow(
    name="Close stale site visits",
    key="StaleVisits",
    trigger=recurrence(frequency="Day", interval=1),
    actions=chain(...),
)
```

- **No runtime dependencies:** uses only the Python standard library.
- **Static checks (`check()`):** catches invalid `runAfter` chains, unknown action/expression references, and missing connector declarations before pushing or importing.
- **Outputs (`write_project()`):** emits per-flow `flow.json` definitions (consumed by [Flows as Code](/docs/tools/plugins/flows-as-code/)) and ready-to-import Dataverse solution `.zip` packages.

## Install

```powershell
uv add power-flowkit
# or
pip install power-flowkit
```

## Full DSL reference & development

- **Step-by-step guide:** [Build a flow](/docs/guide/5-flows/build-a-flow/) and [Flow patterns](/docs/guide/5-flows/flow-patterns/).
- **Reference pages:** [flowkit](/docs/guide/8-reference/flows/flowkit/), [flowkit options](/docs/guide/8-reference/flows/flowkit-options/), [flowkit layout](/docs/guide/8-reference/flows/flowkit-layout/), and [Flow expressions](/docs/guide/8-reference/flows/flow-expressions/).
- **Repository & license:** [TC-Program-Integration/power-flowkit](https://github.com/TC-Program-Integration/power-flowkit) · MIT License. Run local checks with `uv sync`, `uv run black --check .`, `uv run ruff check .`, `uv run pyright`, and `uv run python -m unittest discover -s tests -t . -p "test_*.py"`.
