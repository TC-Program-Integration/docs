---
title: "Modèles de flux : 1. Déclencheurs et données Dataverse"
sidebar:
  label: "Déclencheurs et données"
---

> **Pour :** démarrer un flux et lire ou écrire des lignes Dataverse. **Résultat :** le bon déclencheur et les bonnes
> actions de données. Partie 1 sur 6 de [Modèles de flux](/docs/fr/internal/guide/5-flows/flow-patterns/).

## Déclencheurs

Un flux possède exactement un déclencheur. Il détermine **quand une exécution démarre** et ce que les premières actions peuvent lire.

| Assistant | Démarre quand | Les premières actions le lisent avec |
|---|---|---|
| `recurrence(frequency, interval, time_zone, hours, minutes, week_days)` | l'horloge l'indique | rien : demandez à Dataverse ce dont vous avez besoin |
| `dataverse_trigger(table, message, scope, filter_columns, filter_expression)` | une ligne est ajoutée, modifiée ou supprimée | `@triggerOutputs()?['body/<column>']` |
| `manual_trigger({"Name": "string"})` | une personne appuie sur un bouton | `@triggerBody()?['Name']` |
| `http_request_trigger(schema)` | un autre système appelle son adresse web | `@triggerBody()?['<property>']` |
| `sharepoint_trigger(site, list_id, message)`, `outlook_trigger(folder)` | un élément SharePoint est créé ou modifié, un courriel arrive ([exemple](/docs/fr/internal/guide/5-flows/flow-patterns/05-connectors/#assistants-pour-les-connecteurs-courants)) | `@triggerOutputs()?['body/<column>']` |

`trigger_options(trigger, conditions=..., split_on=..., concurrency=...)` ajoute des conditions de démarrage à n'importe lequel d'entre eux
([options flowkit](/docs/fr/tools/libraries/power-flowkit/flows-and-triggers/#options-de-déclencheur)).

**Un horaire.** `time_zone` accepte les noms de fuseaux horaires Windows (`"Romance Standard Time"`, `"Pacific Standard Time"`) ;
la valeur par défaut est l'heure de l'Est. `hours` et `minutes` fixent l'heure d'une exécution quotidienne ou hebdomadaire.

```python
from flowkit import Flow, chain, compose, recurrence

flow = Flow(
    name="Monday digest",
    key="MondayDigest",
    trigger=recurrence("Week", 1, time_zone="Romance Standard Time", hours=[8], minutes=[0], week_days=["Monday"]),
    actions=chain({"Say_hello": compose("@{utcNow()}")}),
)
```

**Une modification de ligne, mais seulement certaines lignes.** Filtrez dans le déclencheur, pas dans une condition qui le suit : une ligne filtrée
ne démarre aucune exécution, de sorte que l'historique des exécutions et le quota de requêtes ne comptabilisent que le travail réel.

```python
from flowkit import Flow, chain, compose, dataverse_trigger

flow = Flow(
    name="Escalated case",
    key="EscalatedCase",
    trigger=dataverse_trigger(
        "incident",
        "Modified",
        filter_columns=["prioritycode"],  # seule une modification de cette colonne démarre une exécution
        filter_expression="prioritycode eq 1",  # et uniquement lorsqu'elle vaut maintenant High
    ),
    actions=chain({"Note_case": compose("@{triggerOutputs()?['body/title']}")}),
)
```

`message` vaut `Added`, `Modified`, `AddedOrModified` ou `Deleted` ; `scope` indique à qui appartiennent les lignes visées
(`User`, `BusinessUnit`, `ParentChildBusinessUnits`, `Organization`). `filter_columns` compte le plus :
sans lui, **chaque** mise à jour de la ligne démarre une exécution, y compris celles que votre propre flux effectue (voir
[Fiabilité](/docs/fr/internal/guide/5-flows/flow-patterns/04-reliability/#un-flux-qui-se-déclenche-lui-même)).

**Un bouton et une adresse web.** `manual_trigger` prend des entrées typées (`"string"`, `"number"`, `"boolean"`).
`http_request_trigger` prend un schéma JSON du corps, et le flux doit répondre avec `response(...)`
(voir [Services web](/docs/fr/internal/guide/5-flows/flow-patterns/06-teams-and-web/#services-web)).

## Lire Dataverse

Les actions Dataverse prennent le **nom d'ensemble d'entités** de la table (`contacts`, `tasks` ; le pluriel), et non son nom logique.
Le déclencheur prend le nom **logique** (`contact`). Recherchez les deux avec `pnpm dv:q` ([interroger Dataverse](/docs/fr/internal/guide/4-build/read-real-data/)).

| Opération | Paramètres | Résultat |
|---|---|---|
| `ListRecords` | `entityName`, `$select`, `$filter`, `$orderby`, `$top`, `$expand` | `@outputs('Name')?['body/value']` est le tableau de lignes |
| `GetItem` | `entityName`, `recordId`, `$select`, `$expand` | `@outputs('Name')?['body/<column>']` est une seule valeur |

```python
from flowkit import Flow, chain, compose, dataverse, foreach, manual_trigger

flow = Flow(
    name="Open tasks of an account",
    key="OpenTasks",
    trigger=manual_trigger({"AccountId": "string"}),
    actions=chain(
        {
            "List_open_tasks": dataverse(
                "ListRecords",
                {
                    "entityName": "tasks",
                    "$select": "subject,scheduledend,prioritycode",
                    "$filter": "_regardingobjectid_value eq @{triggerBody()?['AccountId']} and statecode eq 0",
                    "$orderby": "scheduledend asc",
                    "$top": 50,
                    "$expand": "owninguser($select=fullname,internalemailaddress)",
                },
            ),
            "For_each_task": foreach(
                "@outputs('List_open_tasks')?['body/value']",
                chain({"Note_task": compose("@{items('For_each_task')?['subject']}")}),
            ),
        }
    ),
)
```

À retenir lors de la lecture :

- **Les recherches** reviennent sous la forme `_<column>_value` contenant l'identifiant (`_regardingobjectid_value`, `_ownerid_value`). Dans un
  `$filter`, l'identifiant s'écrit sans guillemets : `_ownerid_value eq <guid>`.
- **Les colonnes de choix** reviennent sous forme du **numéro** d'option. Le libellé se trouve dans une annotation :
  `@{items('Loop')?['prioritycode@OData.Community.Display.V1.FormattedValue']}`.
- **Lignes associées** : `$expand` les lit dans le même appel (`owninguser($select=fullname)` ci-dessus), vous n'avez donc
  pas besoin d'un `GetItem` par ligne. Une recherche dont vous détenez déjà l'identifiant relève d'un `GetItem`.
- **Une valeur texte dans un filtre** est entourée de guillemets simples, et une apostrophe à l'intérieur est doublée : utilisez
  `odata_quote(expression)` ([flowkit](/docs/fr/tools/libraries/power-flowkit/expressions-and-checks/)).
- **Une date dans un filtre** est un texte ISO sans guillemets : `scheduledend lt @{utcNow()}`.
- **Plus d'une page de lignes** : une requête de liste retourne jusqu'à 5000 lignes. Pour lire toute une table plus grande,
  activez la pagination, ce que l'assistant ne règle pas : passez-la directement sur l'action.

```python
from flowkit import connector

list_all = connector(
    "shared_commondataserviceforapps",
    "ListRecords",
    {"entityName": "contacts", "$select": "fullname"},
    runtimeConfiguration={"paginationPolicy": {"minimumItemCount": 20000}},
)
```

Les listes SharePoint se lisent avec `sharepoint_items(site, list_id)`, qui gère déjà la pagination.

## Écrire dans Dataverse

| Opération | Paramètres |
|---|---|
| `CreateRecord` | `entityName`, `item/<column>`: valeur, `item/<NavigationProperty>@odata.bind`: `/<entityset>(<id>)` pour une recherche |
| `UpdateOnlyRecord` | `entityName`, `recordId`, `item/<column>`: valeur. Échoue lorsque la ligne n'existe pas. |
| `UpdateRecord` | mêmes paramètres, mais il **crée** la ligne lorsqu'elle n'existe pas (créer ou mettre à jour / *Upsert*) |
| `DeleteRecord` | `entityName`, `recordId` |

`add_row`, `update_row`, `delete_row` et `list_rows` écrivent ces actions pour vous
([flowkit](/docs/fr/tools/libraries/power-flowkit/connectors-and-choices/)) ; `update_row` correspond à `UpdateOnlyRecord`.

```python
from flowkit import Flow, chain, dataverse, dataverse_trigger

flow = Flow(
    name="Follow-up task",
    key="FollowUpTask",
    trigger=dataverse_trigger("pidev_callbackrequest", "Added"),
    actions=chain(
        {
            "Create_follow_up": dataverse(
                "CreateRecord",
                {
                    "entityName": "tasks",
                    "item/subject": "Call back: @{triggerOutputs()?['body/pidev_topic']}",
                    "item/scheduledend": "@{addDays(utcNow(), 1)}",
                    "item/regardingobjectid_contact_task@odata.bind": "/contacts(@{triggerOutputs()?['body/_pidev_contact_value']})",
                },
            ),
        }
    ),
)
```

- Une recherche est définie **par le nom de sa propriété de navigation**, qui est sensible à la casse et correspond souvent au nom de schéma
  (`pidev_Contact`). Une erreur de casse est la raison la plus courante d'un échec de création avec « undeclared property ».
- Pour vider une colonne, écrivez le littéral `None` (`null` en JSON), jamais un texte vide.
- Pour modifier une ligne en réaction à une règle déclenchée par le flux lui-même, lisez [Un flux qui se déclenche lui-même](/docs/fr/internal/guide/5-flows/flow-patterns/04-reliability/#un-flux-qui-se-déclenche-lui-même).

---

**Précédent :** [Modèles de flux](/docs/fr/internal/guide/5-flows/flow-patterns/) · **Suivant :** [2. Décisions et boucles](/docs/fr/internal/guide/5-flows/flow-patterns/02-decisions-and-loops/)
