---
title: "Connectors & choice lookups"
sidebar:
  label: "Connectors & choices"
---

> **For:** calling Dataverse, Outlook, SharePoint, Microsoft Teams, Office 365 Users, or arbitrary Power Automate connectors via `connector()`, and resolving environment-safe Choice integers dynamically at run time with `choice_lookup()`.

## Generic `connector()` and `CONNECTORS` (`connectors/base.py`)

`connector(connection, operation, parameters, after=None, **extra)` constructs any `OpenApiConnection` action (`apiId: /providers/Microsoft.PowerApps/apis/<connection>`, `authentication: "@parameters('$authentication')"`):

```python
from flowkit import connector

send = connector(
    "shared_office365",
    "SendEmailV2",
    {"emailMessage/To": "user@contoso.com", "emailMessage/Subject": "Hi", "emailMessage/Body": "<p>Hello</p>"},
)
```

`CONNECTORS` maps built-in connector IDs to short PascalCase suffixes used in auto-generated connection reference names (`<prefix>_<key><Short>`):

| Connector ID | Short name in connection refs |
|---|---|
| `shared_commondataserviceforapps` | `Dataverse` |
| `shared_sharepointonline` | `SharePoint` |
| `shared_office365` | `Outlook` |
| `shared_teams` | `Teams` |
| `shared_office365users` | `Office365Users` |
| `shared_approvals` | `Approvals` |

Any other connector ID falls back to `connection.removeprefix("shared_")`.

## Dataverse actions (`connectors/dataverse.py`)

:::tip[Entity set name vs logical name & lookup binding]
Dataverse **triggers** take the singular logical name (e.g. `"task"`), whereas Dataverse **connector actions** require the plural **entity set name** (`entityName`, e.g. `"tasks"`). Lookup columns require exact case-sensitive navigation property names in `"<NavProp>@odata.bind": "/<entity_set>(<guid>)"`.
:::

| Helper | Signature & notes |
|---|---|
| `dataverse` | `dataverse(operation, parameters, after=None)` — Raw Dataverse action (`ListRecords`, `GetItem`, `CreateRecord`, `UpdateOnlyRecord`, `UpdateRecord`, `DeleteRecord`, `PerformUnboundAction`). Prefix write columns with `"item/<column>"`. |
| `list_rows` | `list_rows(entity, select=None, filter_=None, top=None, order_by=None, expand=None, fetch_xml=None, after=None)` — Calls `ListRecords` on entity set `entity` with optional OData query options or `fetch_xml`. |
| `add_row` | `add_row(entity, columns, after=None)` — Calls `CreateRecord`, automatically prefixing each key in `columns` with `"item/"`. |
| `update_row` | `update_row(entity, record_id, columns, after=None)` — Calls **`UpdateOnlyRecord`** (*Update a row*), which fails cleanly if `record_id` does not exist (unlike `UpdateRecord`, which acts as *Upsert* and would silently create a missing row). |
| `delete_row` | `delete_row(entity, record_id, after=None)` — Calls `DeleteRecord`. |
| `perform_action` | `perform_action(name, inputs=None, after=None)` — Calls `PerformUnboundAction` (`actionName`, `"item/<param>"`). *Confirm parameter shape with Peek code before first production use.* |

## Outlook, SharePoint, Teams & Office 365 Users

| Helper | Connector & parameters | Notes |
|---|---|---|
| `send_email(to, subject, body, importance="Normal", after=None)` | `shared_office365` · `SendEmailV2` | `to` is semicolon-separated; `body` is HTML; `importance`: `"Low"`, `"Normal"`, `"High"`. |
| `sharepoint_items(site, list_id, after=None, minimum_items=5000)` | `shared_sharepointonline` · `GetItems` | Configures pagination policy (`minimumItemCount: 5000` by default). Person field: `item?['Col']?['Email']`; Choice field: `item?['Col']?['Value']`; Date-only: never use `convertFromUtc`. |
| `post_teams_message(team_id, channel_id, message, after=None)` | `shared_teams` · `PostMessageToConversation` | Posts HTML `message` as Flow bot to a Teams channel. *Confirm channel keys with Peek code before first use.* |
| `get_user(user, after=None)` / `get_manager(user, after=None)` | `shared_office365users` · `UserProfile_V2` / `Manager_V2` | `user` is UPN/email or Entra object ID. |

## Dynamic choice lookups

Because Dataverse choice integers (generated with an environment's option prefix) can vary across manually created columns, reading integer values dynamically from `stringmap` at run time by English option label avoids hardcoded numbers in flow code.

`ChoiceColumn` is `tuple[str, str]` (`(table_logical_name, column_logical_name)`).

| Helper | Returns / usage |
|---|---|
| `choice_lookup(columns, name="Choice_values", language=1033)` | Emits three chain-ready actions (`List_<name>` querying `stringmaps` filtered by `langid` and columns, `Select_<name>` formatting `"<table>\|<column>\|<label>":<number>`, and `<name>` `Compose` parsing the JSON object). |
| `require_choice_values(keys, name="Choice_values")` | Emits `If_<name>_missing` checking every `(table, column, label)` in `keys`; terminates Failed (`ChoiceValueMissing`) listing missing keys if any entry is null. Place right after `choice_lookup()` inside `chain()`. |
| `choice_value_expr(table, column, label, name="Choice_values")` | Whole-value expression `@outputs('<name>')?['<table>\|<column>\|<label>']` for row inputs and conditions. |
| `choice_value_text(table, column, label, name="Choice_values")` | Interpolated expression `@{outputs('<name>')?['<table>\|<column>\|<label>']}` inside HTML/text strings. |
| `choice_value(table, column, label, name="Choice_values")` | Expression body without leading `@`. |

Table and column names must match `[A-Za-z][A-Za-z0-9_]*`.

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
