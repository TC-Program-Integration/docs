---
title: "Construire un flux : Un exemple complet"
sidebar:
  label: "Un exemple complet"
---

> **Pour :** voir chaque fichier d'un flux découpé en modules. **Résultat :** un modèle à copier.
> Partie 2 sur 3 de [Construire un flux](/docs/fr/internal/guide/5-flows/build-a-flow/). Les mêmes fichiers se trouvent dans `flows/examples/stale-visits/`.

Un flux quotidien qui ferme les visites de site planifiées (*Planned*) de plus de 30 jours et fait échouer l'exécution avec la liste des
visites qu'il n'a pas pu fermer. Les noms de tables et de colonnes sont des exemples.

`settings.py`

```python
"""Où le flux lit et écrit. Ne modifiez une table ou un nombre de jours qu'ici."""

VISIT_SET = "pidev_sitevisits"  # nom d'ensemble d'entités (le pluriel), et non le nom logique
STALE_AFTER_DAYS = 30  # une visite planifiée plus ancienne que ce seuil est fermée
PROBLEMS = "Problems"  # nom de la variable tableau qui recueille les erreurs
```

`expressions.py`

```python
"""Noms d'actions et expressions partagées entre les étapes."""

from .settings import PROBLEMS, STALE_AFTER_DAYS

# Noms d'actions : chaque étape est déclarée sous l'un d'eux, et les expressions s'y réfèrent ainsi.
LIST_STALE = "List_stale_visits"
FOR_EACH_VISIT = "For_each_stale_visit"

visit = f"items('{FOR_EACH_VISIT}')"  # la visite en cours dans la boucle
stale_rows = f"outputs('{LIST_STALE}')?['body/value']"
cutoff = f"formatDateTime(addDays(utcNow(), -{STALE_AFTER_DAYS}), 'yyyy-MM-dd')"
context = f"Visit @{{{visit}?['pidev_name']}}: "  # préfixe d'une erreur consignée par catch()
problems = f"variables('{PROBLEMS}')"
```

`steps/find.py`

```python
"""Étape 1 : les visites planifiées qui sont plus anciennes que la date limite."""

from flowkit import dataverse, init_variable

from ..expressions import cutoff
from ..settings import PROBLEMS, VISIT_SET

initialize_problems = init_variable(PROBLEMS, "array")  # les variables sont initialisées au niveau supérieur uniquement

list_stale_visits = dataverse(
    "ListRecords",
    {
        "entityName": VISIT_SET,
        "$select": "pidev_sitevisitid,pidev_name",
        "$filter": f"pidev_status eq 1 and pidev_visitdate lt @{{{cutoff}}}",  # 1 = Planned
    },
)
```

`steps/close.py`

```python
"""Étape 2 : fermer chaque visite périmée. Une écriture échouée est consignée et la boucle continue."""

from flowkit import catch, chain, dataverse, foreach

from ..expressions import context, stale_rows, visit
from ..settings import PROBLEMS, VISIT_SET

close_visit = dataverse(
    "UpdateRecord",
    {
        "entityName": VISIT_SET,
        "recordId": f"@{visit}?['pidev_sitevisitid']",
        "item/pidev_status": 3,  # 3 = Closed
    },
)

# concurrency=1 car chaque itération peut ajouter un élément à la variable partagée Problems.
for_each_visit = foreach(
    f"@{stale_rows}",
    chain({"Close_visit": close_visit, **catch("Close_visit", PROBLEMS, context)}),
    concurrency=1,
)
```

`steps/report.py`

```python
"""Étape 3 : faire échouer l'exécution en listant chaque problème lorsqu'il y en a eu un."""

from flowkit import condition, terminate_with_list

from ..expressions import problems
from ..settings import PROBLEMS

if_any_problems = condition(
    {"and": [{"greater": [f"@length({problems})", 0]}]},
    then=terminate_with_list(PROBLEMS, "StaleVisitsFailed", "Report_problems"),
)
```

`flow.py`

```python
"""Ferme une fois par jour toutes les visites de site planifiées de plus de 30 jours."""

from flowkit import Flow, chain, recurrence

from .expressions import FOR_EACH_VISIT, LIST_STALE
from .steps.close import for_each_visit
from .steps.find import initialize_problems, list_stale_visits
from .steps.report import if_any_problems

flow = Flow(
    name="Close stale site visits",
    key="StaleVisits",
    description="Closes Planned site visits older than 30 days.",
    trigger=recurrence("Day", 1, hours=[6]),
    actions=chain(
        {
            "Initialize_Problems": initialize_problems,
            LIST_STALE: list_stale_visits,
            FOR_EACH_VISIT: for_each_visit,
            "If_any_problems": if_any_problems,
        }
    ),
)
```

L'exemple passe la vérification stricte de Pyright, est formaté par Black et réussit `check()`. Il n'a pas
été exécuté dans Power Automate.

---

**Précédent :** [Écrire les étapes](/docs/fr/internal/guide/5-flows/build-a-flow/01-write-the-steps/) · **Suivant :** [Règles et tests](/docs/fr/internal/guide/5-flows/build-a-flow/03-rules-and-testing/)
