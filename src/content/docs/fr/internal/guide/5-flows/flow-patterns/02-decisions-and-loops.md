---
title: "Modèles de flux : 2. Décisions et boucles"
sidebar:
  label: "Décisions et boucles"
---

> **Pour :** brancher, répéter et attendre. **Résultat :** la bonne structure `condition`, `switch`, boucle ou
> attente. Partie 2 sur 6 de [Modèles de flux](/docs/fr/internal/guide/5-flows/flow-patterns/).

## Décisions

**Deux branches : `condition`.** `expression` est un dictionnaire avec `and`, `or` ou `not` entourant des comparaisons :
`equals`, `greater`, `greaterOrEquals`, `less`, `lessOrEquals`, `contains`, `startsWith`, `endsWith`. Chacune prend
une liste de deux valeurs : une expression (`"@..."`) et ce à quoi la comparer.

```python
from flowkit import Flow, chain, compose, condition, dataverse, dataverse_trigger

owner = "outputs('Get_owner')?['body/internalemailaddress']"

flow = Flow(
    name="Owner with an email",
    key="OwnerWithEmail",
    trigger=dataverse_trigger("contact", "Added"),
    actions=chain(
        {
            "Get_owner": dataverse(
                "GetItem",
                {"entityName": "systemusers", "recordId": "@triggerOutputs()?['body/_ownerid_value']"},
            ),
            "Check_email": condition(
                {"and": [{"not": {"equals": [f"@empty({owner})", True]}}]},
                then={"Use_email": compose(f"@{{{owner}}}")},
                otherwise={"Say_missing": compose("No email address")},
            ),
        }
    ),
)
```

L'imbrication peut aussi s'écrire avec des constructeurs : `and_`, `or_`, `not_`, `equals`, `greater`, `less`, `contains`,
`is_empty`. La condition ci-dessus s'écrit `and_(not_(is_empty("@" + owner)))`
([options flowkit](/docs/fr/tools/libraries/power-flowkit/actions-and-control/#constructeurs-de-conditions)).

Le `then` et le `otherwise` d'une condition constituent chacun leur propre portée : une action à l'intérieur de l'un ne peut pas
être attendue par une action extérieure, et `chain()` ordonne chaque côté séparément.

**Plusieurs voies : `switch`.** Une valeur, une branche par valeur possible et un `default`. Comparez avec le
**type** de la valeur : une colonne de choix est un nombre, donc les clés sont des entiers.

```python
from flowkit import Flow, chain, compose, dataverse_trigger, switch

flow = Flow(
    name="Route by priority",
    key="RouteByPriority",
    trigger=dataverse_trigger("pidev_callbackrequest", "Added"),
    actions=chain(
        {
            "Route": switch(
                "@triggerOutputs()?['body/pidev_priority']",
                cases={
                    0: {"Note_low": compose("low")},
                    2: {"Note_urgent": compose("urgent")},
                },
                default={"Note_normal": compose("normal")},
            ),
        }
    ),
)
```

## Boucles

**`foreach(items, actions, concurrency=None)`** exécute les actions une fois par élément d'un tableau ; à l'intérieur, l'élément
est `items('<nom de la boucle>')`. Par défaut, les boucles exécutent leurs tours **en parallèle** (jusqu'à 20 à la fois). Réglez
`concurrency=1` chaque fois que les tours partagent une variable ou doivent conserver leur ordre ; ce n'est qu'à cette condition que
l'ordre du tableau est préservé.

**`query` et `select`** agissent sur tout un tableau sans boucle : `query(source, "@equals(item()?['statecode'], 0)")`
conserve certains éléments ; `select(source, {"id": "@item()?['id']"})` reforme chacun d'eux. Préférez-les à une boucle qui se contente
de filtrer ou de transformer. À l'intérieur, l'élément est `item()`.

**`do_until(expression, actions, count=60, timeout="PT1H")`** répète jusqu'à ce que l'expression soit vraie. Utilisez-le pour
**attendre quelque chose** (un statut, une réponse). Fixez toujours les deux limites assez bas : une boucle qui ne réussit jamais s'exécute
jusqu'à ce qu'une limite l'arrête, et vous payez pour chaque tour.

```python
from flowkit import (
    Flow, chain, condition, dataverse, delay, do_until, init_variable, manual_trigger, set_variable, terminate_failed,
)

flow = Flow(
    name="Wait for approval",
    key="WaitForApproval",
    trigger=manual_trigger({"RecordId": "string"}),
    actions=chain(
        {
            "Initialize_Approved": init_variable("Approved", "boolean"),
            "Poll_until_approved": do_until(
                "@equals(variables('Approved'), true)",
                {
                    "Read_status": dataverse("GetItem", {"entityName": "tasks", "recordId": "@triggerBody()?['RecordId']"}),
                    "Remember_status": set_variable(
                        "Approved", "@equals(outputs('Read_status')?['body/prioritycode'], 2)"
                    ),
                    "Wait_a_minute": delay(1, "Minute"),
                },
                count=30,
                timeout="PT45M",
            ),
            "Check_outcome": condition(
                {"and": [{"equals": ["@variables('Approved')", False]}]},
                then={"Give_up": terminate_failed("NoAnswer", "Nobody answered within 30 minutes.")},
            ),
        }
    ),
)
```

Pour attendre une date précise, utilisez `delay_until("2026-12-01T09:00:00Z")` ; pour une pause fixe, `delay(5, "Minute")`.
Une exécution en attente compte toujours comme une exécution en cours : quand vous le pouvez, laissez un déclencheur (la ligne change) démarrer le flux
au lieu d'interroger périodiquement.

---

**Précédent :** [1. Déclencheurs et données Dataverse](/docs/fr/internal/guide/5-flows/flow-patterns/01-triggers-and-data/) · **Suivant :** [3. Variables, branches et échecs](/docs/fr/internal/guide/5-flows/flow-patterns/03-variables-and-failure/)
