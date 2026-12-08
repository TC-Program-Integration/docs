---
title: "power-flowkit (Python)"
sidebar:
  label: "power-flowkit (PyPI)"
---

> **Pour :** concevoir, valider et empaqueter des flux Power Automate en Python avec `power-flowkit` (`v2.5.1`, licence MIT). **Résultat :** fichiers `flow.json` vérifiés et paquets de solution `.zip` gérés ou non gérés prêts à importer.

[`power-flowkit`](https://github.com/TC-Program-Integration/power-flowkit) (importé en Python via `import flowkit`) est un DSL Python (`>=3.10`) s'appuyant uniquement sur la bibliothèque standard :

```python
from flowkit import Flow, chain, dataverse, recurrence

flow = Flow(
    name="Close stale site visits",
    key="StaleVisits",
    trigger=recurrence(frequency="Day", interval=1),
    actions=chain(...),
)
```

- **Aucune dépendance externe** à l'exécution.
- **Vérifications statiques (`check()`)** : détecte les erreurs `runAfter`, expressions invalides et références de connecteurs manquantes avant déploiement.
- **Sorties (`write_project()`)** : produit les définitions `flow.json` (utilisées par [Flows as Code](/docs/fr/tools/plugins/flows-as-code/)) et les archives de solution Dataverse.

## Installation

```powershell
uv add power-flowkit
# ou
pip install power-flowkit
```

## Référence complète et contribution

- **Guide pas à pas :** [Construire un flux](/docs/fr/guide/5-flows/build-a-flow/) et [Modèles de flux](/docs/fr/guide/5-flows/flow-patterns/).
- **Pages de référence :** [flowkit](/docs/fr/guide/8-reference/flows/flowkit/), [options flowkit](/docs/fr/guide/8-reference/flows/flowkit-options/), [structure de flowkit](/docs/fr/guide/8-reference/flows/flowkit-layout/) et [Expressions de flux](/docs/fr/guide/8-reference/flows/flow-expressions/).
- **Dépôt et licence :** [TC-Program-Integration/power-flowkit](https://github.com/TC-Program-Integration/power-flowkit) · Licence MIT. Exécutez localement `uv sync`, `uv run black --check .`, `uv run ruff check .`, `uv run pyright` et `uv run python -m unittest discover -s tests -t . -p "test_*.py"`.
