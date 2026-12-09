---
title: "Modèles de flux : 3. Variables, branches et échecs"
sidebar:
  label: "Variables, branches et échecs"
---

> **Pour :** compteurs, texte, branches parallèles et gestion des échecs. **Résultat :** un flux qui réagit volontairement
> à un échec. Partie 3 sur 6 de [Modèles de flux](/docs/fr/internal/guide/5-flows/flow-patterns/).

## Variables

Les variables contiennent une valeur que vous modifiez pendant l'exécution du flux. Elles sont déclarées avec `init_variable(name, kind)` au
**niveau supérieur uniquement** (jamais à l'intérieur d'une boucle ou d'une condition), `kind` valant `array`, `string`, `integer`, `float`,
`boolean` ou `object`.

| Assistant | Effet |
|---|---|
| `set_variable(name, value)` | remplace la valeur |
| `increment_variable(name, value=1)` / `decrement_variable(name, value=1)` | compteurs (entier ou flottant) |
| `append_to_string(name, value)` | ajoute à la fin d'un texte |
| `append_to_array(name, value)` | ajoute un élément à un tableau |

Lisez une variable avec `@variables('Name')`. `pnpm flows:build` refuse toute variable utilisée avant d'être initialisée.
Les tours d'une boucle qui modifient une même variable doivent utiliser `concurrency=1`, sinon ils s'écrasent mutuellement.

```python
from flowkit import (
    Flow, append_to_string, chain, compose, dataverse, foreach, increment_variable, init_variable, manual_trigger,
)

flow = Flow(
    name="Count and list contacts",
    key="CountContacts",
    trigger=manual_trigger(),
    actions=chain(
        {
            "Initialize_Count": init_variable("Count", "integer"),
            "Initialize_Names": init_variable("Names", "string"),
            "List_contacts": dataverse("ListRecords", {"entityName": "contacts", "$select": "fullname", "$top": 20}),
            "For_each_contact": foreach(
                "@outputs('List_contacts')?['body/value']",
                chain(
                    {
                        "Count_it": increment_variable("Count"),
                        "Add_name": append_to_string("Names", "@{items('For_each_contact')?['fullname']}, "),
                    }
                ),
                concurrency=1,
            ),
            "Show_result": compose("@{variables('Count')} contacts: @{variables('Names')}"),
        }
    ),
)
```

## Branches parallèles

`chain()` fait attendre chaque action après la précédente. Pour exécuter deux actions **en même temps**, donnez aux deux le
même `after`, et faites en sorte que l'action suivante attende les deux avec `ok("A", "B")`. `chain()` laisse à sa place une action qui
possède déjà un `runAfter`. `parallel(ok("Start"), {"Branch_A": ..., "Branch_B": ...})` attribue pour vous le même `after`
à chaque branche ; décompactez-le dans la chaîne avec `**`.

```python
from flowkit import Flow, chain, compose, manual_trigger, ok, parallel

flow = Flow(
    name="Two things at once",
    key="TwoThings",
    trigger=manual_trigger(),
    actions=chain(
        {
            "Start": compose("go"),
            **parallel(ok("Start"), {"Branch_A": compose("a"), "Branch_B": compose("b")}),
            "Join": compose("done", after=ok("Branch_A", "Branch_B")),
        }
    ),
)
```

## Try, catch, finally

Par défaut, une action en échec fait échouer l'exécution et tout ce qui suit est ignoré. Pour réagir plutôt à l'échec, regroupez les étapes
dans une **portée** (*scope*) et placez une deuxième portée après celle-ci qui ne s'exécute que lorsque la première a échoué. `try_catch(name, attempt,
handle, finally_=None)` construit les trois portées : `Try_<name>`, `Catch_<name>` (s'exécute lorsque le bloc try a échoué ou expiré)
et `Finally_<name>` (s'exécute quoi qu'il arrive).

```python
from flowkit import (
    Flow, compose, dataverse, dataverse_trigger, query, terminate_failed, try_catch,
)

flow = Flow(
    name="Sync with a safety net",
    key="SyncSafely",
    trigger=dataverse_trigger("contact", "Added"),
    actions=try_catch(
        "Sync",
        attempt={"Create_task": dataverse("CreateRecord", {"entityName": "tasks", "item/subject": "Welcome call"})},
        handle={
            "Find_failed_actions": query("@result('Try_Sync')", "@equals(item()?['status'], 'Failed')"),
            "Explain": compose("@{first(body('Find_failed_actions'))?['error']?['message']}"),
            "Fail_with_reason": terminate_failed("SyncFailed", "@{outputs('Explain')}"),
        },
        finally_={"Log_end": compose("done")},
    ),
)
```

- Dans le bloc catch, `@result('Try_<name>')` liste chaque action du bloc try avec son `status` et son `error`.
  `query` sur cette liste trouve celles qui ont échoué, comme ci-dessus.
- **Géré signifie réussi.** Si le bloc catch ne se termine pas par un `terminate_failed`, l'exécution est marquée
  *Succeeded* (réussie) même si le bloc try a échoué. Choisissez le comportement voulu.
- Pour plusieurs étapes indépendantes où un échec ne doit pas arrêter les autres (une boucle d'écritures) : utilisez
  `catch(action, into, context)` par étape et `terminate_with_list` à la fin
  ([flowkit](/docs/fr/tools/libraries/power-flowkit/actions-and-control/#gestion-des-erreurs-et-arrêt-errorspy)). Utilisez `try_catch` pour « toute cette section ».
- Un **Terminate** met fin à toute l'exécution sur-le-champ, quelle que soit la portée où il se trouve ; rien ne s'exécute après lui, pas même un catch.
- Pour d'autres statuts, utilisez `when(name, "Failed", "Skipped", "TimedOut")` comme paramètre `after` d'une action ;
  `when(name)` sans statut signifie « quoi qu'il soit arrivé ».

---

**Précédent :** [2. Décisions et boucles](/docs/fr/internal/guide/5-flows/flow-patterns/02-decisions-and-loops/) · **Suivant :** [4. Fiabilité et coût](/docs/fr/internal/guide/5-flows/flow-patterns/04-reliability/)
