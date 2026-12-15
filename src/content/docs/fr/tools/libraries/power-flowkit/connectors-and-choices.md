---
title: "Connecteurs et valeurs de choix"
sidebar:
  label: "Connecteurs et choix"
---

> **Pour :** appeler Dataverse, Outlook, SharePoint, Teams, Office 365 Users ou tout connecteur Power Automate via `connector()`, et résoudre dynamiquement les valeurs entières de colonnes Choix avec `choice_lookup()`.

## `connector()` générique et `CONNECTORS` (`connectors/base.py`)

`connector(connection, operation, parameters, after=None, **extra)` produit toute action `OpenApiConnection` :

```python
from flowkit import connector

action = connector(
    "shared_office365",
    "SendEmailV2",
    {"emailMessage/To": "user@contoso.com", "emailMessage/Subject": "Bonjour", "emailMessage/Body": "<p>Texte</p>"},
)
```

`CONNECTORS` associe les identifiants de connecteurs courants aux suffixes courts de références de connexion (`<prefix>_<key><Suffixe>`) :

| Identifiant connecteur | Suffixe généré |
|---|---|
| `shared_commondataserviceforapps` | `Dataverse` |
| `shared_sharepointonline` | `SharePoint` |
| `shared_office365` | `Outlook` |
| `shared_teams` | `Teams` |
| `shared_office365users` | `Office365Users` |
| `shared_approvals` | `Approvals` |
| `shared_excelonlinebusiness` | `Excel` |
| `shared_planner` | `Planner` |

Tout autre connecteur utilise `connection.removeprefix("shared_")`.

## Actions Dataverse (`connectors/dataverse.py`)

:::tip[Nom d'ensemble d'entités et liaisons `@odata.bind`]
Les **déclencheurs** Dataverse utilisent le nom logique singulier (`"task"`), tandis que les **actions** prennent le nom d'ensemble pluriel (`entityName`, ex. `"tasks"`). Les colonnes de recherche utilisent le nom exact (sensible à la casse) de la propriété de navigation : `"<NavProp>@odata.bind": "/<ensemble>(<guid>)"`.
:::

| Fonction | Signature et notes |
|---|---|
| `dataverse` | `dataverse(operation, parameters, after=None)` — Action brute (`ListRecords`, `GetItem`, `CreateRecord`, `UpdateOnlyRecord`, `UpdateRecord`, `DeleteRecord`, `PerformUnboundAction`). |
| `list_rows` | `list_rows(entity, select=None, filter_=None, top=None, order_by=None, expand=None, fetch_xml=None, after=None)` |
| `add_row` | `add_row(entity, columns, after=None)` — Ajoute automatiquement le préfixe `"item/"` à chaque clé de `columns`. |
| `update_row` | `update_row(entity, record_id, columns, after=None)` — Appelle **`UpdateOnlyRecord`** (*Mettre à jour une ligne*), qui échoue si l'ID est absent (contrairement à `UpdateRecord` qui ferait un *Upsert* silencieux). |
| `delete_row` | `delete_row(entity, record_id, after=None)` |
| `perform_action` | `perform_action(name, inputs=None, after=None)` — *Vérifier la structure avec « Aperçu du code » lors d'un premier usage.* |

## Outlook, SharePoint, Teams et Office 365 Users

| Fonction | Connecteur et notes |
|---|---|
| `send_email(to, subject, body, importance="Normal", after=None)` | `shared_office365` (`SendEmailV2`), adresses séparées par `;`, corps HTML. |
| `sharepoint_items(site, list_id, after=None, minimum_items=5000)` | `shared_sharepointonline` (`GetItems`), pagination jusqu'à `minimum_items`. |
| `post_teams_message(team_id, channel_id, message, after=None)` | `shared_teams` (`PostMessageToConversation`, en tant que Flow bot). *Confirmer les clés avec « Aperçu du code » avant usage.* |
| `get_user(user, after=None)` / `get_manager(user, after=None)` | `shared_office365users` (`UserProfile_V2` / `Manager_V2`). |

## Approvals, Excel et Planner (depuis 2.7.0)

Leurs identifiants d'opération et paramètres ont été vérifiés dans de vrais exports de flux, pas écrits de mémoire.

| Assistant | Connecteur et paramètres | Remarques |
|---|---|---|
| `start_and_wait_for_approval(title, assigned_to, details=None, approval_type="Basic", item_link=None, after=None)` | `shared_approvals` · `StartAndWaitForAnApproval` | `assigned_to` : courriels ou identifiants séparés par `;`. Lisez la réponse avec `@body('<action>')?['outcome']`. |
| `create_approval(title, assigned_to, details=None, approval_type="Basic", item_link=None, item_link_description=None, response_options=None, after=None)` | `shared_approvals` · `CreateAnApproval` | N'attend pas ; paramètres `ApprovalCreationInput/<nom>`. Utilisez `response_options=["Approve", "Reject"]` avec `approval_type="CustomResponse"`. |
| `wait_for_approval(create_action, after=None)` | `shared_approvals` · `WaitForAnApproval` | Attend l'approbation créée par l'action nommée `create_action`. |
| `excel_rows(source, drive, file, table, filter_=None, top=None, after=None)` | `shared_excelonlinebusiness` · `GetItems` | `source` : `"me"` ou l'URL d'un site SharePoint ; `drive` et `file` sont les identifiants affichés par le concepteur. Lignes dans `@outputs('<nom>')?['body/value']`. |
| `excel_add_row(source, drive, file, table, row, after=None)` | `shared_excelonlinebusiness` · `AddRowV2` | `row` : `{en-tête de colonne: valeur}`. |
| `create_planner_task(group_id, plan_id, title, after=None)` | `shared_planner` · `CreateTask_V3` | Seulement les trois paramètres obligatoires ; utilisez `connector()` pour les autres. |

`connector()` accepte aussi `api_id` (une seconde connexion à un connecteur garde l'apiId de la première) et `authentication` (`None` omet la clé), uniquement par mot-clé ; `flowkit import` s'en sert pour reconstruire exactement les actions.

## Recherche dynamique des choix

Pour éviter d'écrire en dur des entiers de colonnes Choix susceptibles de différer entre environnements, interrogez la table `stringmap` à l'exécution selon le libellé anglais :

| Fonction | Rôle |
|---|---|
| `ChoiceColumn` | Alias `tuple[str, str]` (`(table, colonne)`). |
| `choice_lookup(columns, name="Choice_values", language=1033)` | Ajoute 3 actions chaînées (`List_<name>` sur `stringmaps`, `Select_<name>` et `<name>` `Compose`). |
| `require_choice_values(keys, name="Choice_values")` | Ajoute `If_<name>_missing` terminant en échec (`ChoiceValueMissing`) si une clé `(table, colonne, libellé)` manque. |
| `choice_value_expr(table, column, label, name="Choice_values")` | Expression complète `@outputs('<name>')?['<table>\|<column>\|<label>']`. |
| `choice_value_text(table, column, label, name="Choice_values")` | Version interpolée `@{outputs(...)}` pour chaînes de texte. |
| `choice_value(table, column, label, name="Choice_values")` | Corps d'expression sans `@`. |

```python
from flowkit import (
    Flow,
    add_row,
    chain,
    choice_lookup,
    choice_value_expr,
    manual_trigger,
    require_choice_values,
)

STATUS_OPEN = ("contoso_visit", "statuscode", "Planned")

flow = Flow(
    name="Create planned visit",
    key="CreatePlannedVisit",
    trigger=manual_trigger({"subject": "string"}),
    actions=chain(
        {
            **choice_lookup([("contoso_visit", "statuscode")]),
            **require_choice_values([STATUS_OPEN]),
            "Add_visit": add_row(
                "contoso_visits",
                {
                    "contoso_subject": "@triggerBody()?['subject']",
                    "statuscode": choice_value_expr(*STATUS_OPEN),
                },
            ),
        }
    ),
)
```
