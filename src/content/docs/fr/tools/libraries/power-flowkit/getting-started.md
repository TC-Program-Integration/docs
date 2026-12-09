---
title: "Installation et démarrage rapide"
sidebar:
  label: "Installation et démarrage"
---

> **Pour :** installer `power-flowkit`, écrire un premier flux Power Automate autonome en Python, le vérifier localement puis générer `flow.json` et l'archive `.zip` de solution.

## 1. Installer

Nécessite **Python `>=3.10`**. Comme `power-flowkit` n'utilise que la bibliothèque standard, aucune autre dépendance n'est ajoutée :

```powershell
uv add power-flowkit
```

Ou avec `pip` :

```powershell
pip install power-flowkit
```

Importez toujours depuis `flowkit` :

```python
from flowkit import Flow, chain, dataverse, recurrence
```

## 2. Écrire un flux (`flows/overdue_tasks/flow.py`)

Créez un module Python exposant `flow = Flow(...)`. Chaque fonction d'aide renvoie un dictionnaire au format JSON natif de Power Automate, et `chain({...})` relie les actions dans l'ordre (tout en conservant les `runAfter` explicites tels que `catch()`) :

```python
from flowkit import (
    Flow,
    catch,
    chain,
    condition,
    dataverse,
    foreach,
    init_variable,
    recurrence,
    send_email,
    terminate_with_list,
)

PROBLEMS = "Problems"
TASK = "items('For_each_overdue_task')"

flow = Flow(
    name="Overdue task reminder",
    name_fr="Rappel des tâches en retard",
    key="OverdueTasks",
    description="Envoie un courriel au propriétaire de chaque tâche ouverte échue.",
    trigger=recurrence(
        "Week",
        1,
        hours=[7],
        minutes=[0],
        week_days=["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    ),
    actions=chain(
        {
            "Initialize_Problems": init_variable(PROBLEMS, "array"),
            "List_overdue_tasks": dataverse(
                "ListRecords",
                {
                    "entityName": "tasks",
                    "$select": "activityid,subject,scheduledend",
                    "$filter": "statecode eq 0 and scheduledend lt @{utcNow()}",
                    "$expand": "owninguser($select=internalemailaddress,fullname)",
                },
            ),
            "For_each_overdue_task": foreach(
                "@outputs('List_overdue_tasks')?['body/value']",
                chain(
                    {
                        "Send_reminder": send_email(
                            to=f"@{TASK}?['owninguser']?['internalemailaddress']",
                            subject=f"En retard : @{{{TASK}?['subject']}}",
                            body=(
                                f"<p>Bonjour @{{{TASK}?['owninguser']?['fullname']}},</p>"
                                f"<p>La tâche <b>@{{{TASK}?['subject']}}</b> était due le "
                                f"@{{formatDateTime({TASK}?['scheduledend'], 'yyyy-MM-dd')}}.</p>"
                            ),
                        ),
                        **catch("Send_reminder", PROBLEMS, f"Tâche @{{{TASK}?['activityid']}} : "),
                    }
                ),
                concurrency=1,
            ),
            "If_any_problems": condition(
                {"and": [{"greater": [f"@length(variables('{PROBLEMS}'))", 0]}]},
                then=terminate_with_list(PROBLEMS, "RemindersFailed"),
            ),
        }
    ),
)
```

## 3. Valider et compiler (`build.py`)

Appelez `check(flow.definition())` dans vos tests ou `Solution(...).build(out_dir)` pour valider et écrire tous les livrables :

```python
from pathlib import Path
from flowkit import Solution
from flows.overdue_tasks.flow import flow

solution = Solution(
    unique_name="ContosoTasks",
    display_name="Contoso Tasks",
    display_name_fr="Tâches Contoso",
    publisher="contosopublisher",
    prefix="contoso",
    option_prefix=12345,
    version="1.0.0.0",
    flows=[flow],
)

zip_path = solution.build(Path("flows/out"))
print(f"Archive créée : {zip_path}")
```

`Solution.build(Path("flows/out"))` génère :

| Fichier produit | Usage |
|---|---|
| `flows/out/OverdueTasks/flow.json` | Définition JSON autonome poussée vers un flux existant avec [Flows as Code](/docs/fr/tools/plugins/flows-as-code/) |
| `flows/out/flows.json` | Index JSON (`key`, `name`, `nameFr`, `workflowId` et liste `solutions`) |
| `flows/out/ContosoTasks_1_0_0_0.zip` | Solution Dataverse non gérée contenant `[Content_Types].xml`, `solution.xml`, `customizations.xml`, `Workflows/*.json` et `environmentvariabledefinitions/*` |

## 4. Déployer dans Dataverse

- **Première mise en place** : importez le `.zip` dans **Power Apps > Solutions > Importer** (ou créez le flux via Flows as Code), associez les connexions puis activez le flux.
- **Modifications courantes** : poussez `flows/out/<Cle>/flow.json` vers dev/test via [`xtb run flows-as-code push`](/docs/fr/tools/plugins/flows-as-code/) sans réimporter toute la solution. Pour un flux existant, conservez son `workflow_id` ou renseignez `connection_references={...}` afin de préserver les références déjà liées.
