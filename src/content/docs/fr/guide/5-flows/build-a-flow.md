---
title: "Construire un flux Power Automate"
---

> **Pour :** écrire des flux infonuagiques Power Automate en Python avec `flowkit`, les tester hors ligne avec `pytest` et les empaqueter avec des libellés bilingues (`1033` / `1036`).
> **Résultat :** des flux lisibles, révisables dans Git, validés automatiquement et générés dans `flows/out/`.

## 1. Anatomie d'un flux `flowkit`

Chaque flux vit dans un script Python sous `flows/` (par exemple `flows/examples/overdue-tasks/flow.py`) :

```python
"""Marque les tâches échues en priorité haute."""

from flowkit import (
    ConnectionReferences,
    EnvironmentVariable,
    Flow,
    Recurrence,
    choice_lookup,
    dataverse,
    env,
    expr,
    for_each,
    try_catch,
)

PRIORITY = choice_lookup("task", "prioritycode")
BATCH_LIMIT = EnvironmentVariable(
    schema_name="new_OverdueBatchLimit",
    display_name="Overdue task batch limit",
    display_name_fr="Limite de lot des tâches en retard",
    description="Maximum number of overdue tasks updated per run.",
    description_fr="Nombre maximal de tâches en retard mises à jour par exécution.",
    default_value=100,
)

def build() -> Flow:
    """Construit le flux quotidien des tâches en retard."""
    dv = ConnectionReferences.dataverse("new_sharedcommondataserviceforapps")
    flow = Flow(
        "Overdue tasks — raise priority",
        name_fr="Tâches en retard — hausser la priorité",
        trigger=Recurrence.every_day(at_hour=7),
        environment_variables=[BATCH_LIMIT],
    )
    list_overdue = dataverse.list_rows(
        "List_overdue_tasks",
        connection=dv,
        entity_set="tasks",
        select=["activityid", "subject", "prioritycode"],
        top=env(BATCH_LIMIT),
    )
    raise_each = for_each(
        "Raise_priority",
        over=list_overdue.output_value,
        steps=[
            dataverse.update_row(
                "Set_high_priority",
                connection=dv,
                entity_set="tasks",
                row_id=expr.item("activityid"),
                item={"prioritycode": PRIORITY["High"]},
            ),
        ],
    )
    flow.add(*try_catch([list_overdue, raise_each], catch=[]))
    return flow
```

## 2. Bonnes pratiques et fonctionnalités clés

- **Noms localisés (`1033` et `1036`)** :
  - `Flow(..., name_fr="...")` ajoute `<LocalizedName languagecode="1036" ... />` dans le XML du flux et `nameFr` dans `flows.json`.
  - `EnvironmentVariable(..., display_name_fr="...", description_fr="...")` génère les étiquettes françaises `1036` dans `environmentvariabledefinition.xml`.
- **Zéro entier magique pour les choix** : `choice_lookup("task", "prioritycode")` lit les options de `mock-data.json` (ou du schéma) par leur nom anglais canonique (`PRIORITY["High"]`).
- **Variables d'environnement** : externalisez les URL, courriels d'équipe, seuils et ID avec `EnvironmentVariable` et `env(...)` afin qu'ils varient proprement entre dev, test et prod.
- **Fiabilité** : enveloppez le corps du flux dans `try_catch(steps, catch=[...])` pour capter et journaliser les erreurs d'exécution.

## 3. Compiler et vérifier les flux

```powershell
pnpm flows:build     # génère flows/out/*/flow.json et les solutions non gérée / gérée
pnpm check:flows     # exécute Ruff (format + lint), mypy et pytest
```
