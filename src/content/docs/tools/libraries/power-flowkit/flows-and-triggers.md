---
title: "Flows & triggers"
sidebar:
  label: "Flows & triggers"
---

> **For:** configuring the `Flow` dataclass, deterministic or fixed workflow GUIDs, connection reference overrides, all six built-in/connector trigger helpers, `trigger_options()`, and modular flow packages with `load_flow()`.

## `Flow` (`flowkit.build.flow`)

```python
Flow(
    name: str,
    key: str,
    trigger: Actions,
    actions: Actions,
    name_fr: str | None = None,
    description: str = "",
    workflow_id: str | None = None,
    connection_label: str | None = None,
    environment_variables: list[EnvironmentVariable] = ...,
    connection_references: dict[str, str] = ...,
)
```

| Field | Default | Meaning |
|---|---|---|
| `name` | *(required)* | Display name in Power Automate (`LCID 1033`) and `flows.json`. |
| `key` | *(required)* | Unique PascalCase identifier used in output directory `out/<key>/flow.json` and default connection reference names (`<prefix>_<key><Connector>`). |
| `trigger` | *(required)* | Dictionary returned by one trigger helper (or `trigger_options(...)`). |
| `actions` | *(required)* | Usually `chain({...})`. |
| `name_fr` | `None` | Optional French display name written as `<LocalizedName languagecode="1036" ... />` in `customizations.xml` and `nameFr` in `flows.json`. |
| `description` | `""` | Workflow description stored in the solution. |
| `workflow_id` | `None` | Fixed UUID string. When `None`, `flow.id(solution)` computes deterministic `uuid5(NAMESPACE_URL, f"pp-starter/{solution.home_name}/{self.key}")`. **Required** when a flow belongs to multiple solutions in `solutions_for()`. |
| `connection_label` | `None` | Display prefix for generated connection references (`"<label> - <Connector>"`). Defaults to `name`. |
| `environment_variables` | `[]` | List of [`EnvironmentVariable`](/docs/tools/libraries/power-flowkit/environment-variables/) objects read by the flow (`@parameters(...)`). |
| `connection_references` | `{}` | Mapping from connector ID (e.g. `"shared_sharepointonline"`) to an **existing** Dataverse connection reference logical name so updating an already-deployed flow keeps its bindings. |

### `Flow` methods

| Method | Returns |
|---|---|
| `flow.id(solution)` | Fixed `workflow_id` or deterministic UUIDv5 derived from `solution.home_name` and `key`. |
| `flow.connectors()` | Sorted list of unique connector IDs (e.g. `["shared_commondataserviceforapps", "shared_office365"]`) detected across `trigger` and `actions`. |
| `flow.connection_reference(prefix, connection)` | Logical name for `connection`: uses `self.connection_references.get(connection)` if set, otherwise `<prefix>_<key><ShortConnector>` using [`CONNECTORS`](/docs/tools/libraries/power-flowkit/connectors-and-choices/#generic-connector-and-connectors-connectorsbasepy). |
| `flow.definition()` | Complete Azure Logic Apps `2016-06-01` definition (`$schema`, `contentVersion`, `parameters`, `triggers`, `actions`) validated by `check()`. |
| `flow.to_json(prefix)` | Full `flow.json` payload (`schemaVersion: "1.0.0.0"`, `properties.connectionReferences`, `properties.definition`). |

## Trigger helpers

Every trigger helper returns an `Actions` dictionary keyed by the trigger name (for example `{"Recurrence": ...}` or `{"When_a_row_is_changed": ...}`):

| Helper | Signature & behavior |
|---|---|
| `recurrence` | `recurrence(frequency="Hour", interval=1, time_zone="Eastern Standard Time", hours=None, minutes=None, week_days=None)` — Schedule trigger (`"Minute"`, `"Hour"`, `"Day"`, `"Week"`, `"Month"`). Pass `hours=[7]`, `minutes=[0]`, `week_days=["Monday", ...]` to pin times and weekdays. Trigger key: `"Recurrence"`. |
| `dataverse_trigger` | `dataverse_trigger(table, message="Added", scope="Organization", filter_columns=None, filter_expression=None)` — Webhook trigger when a row changes in logical table `table`. `message`: `"Added"` (1), `"Deleted"` (2), `"Modified"` (3), `"AddedOrModified"` (4). `scope`: `"User"` (1), `"BusinessUnit"` (2), `"ParentChildBusinessUnits"` (3), `"Organization"` (4). Trigger key: `"When_a_row_is_changed"`. |
| `manual_trigger` | `manual_trigger(inputs=None)` — Instant button/manual trigger (`kind: "Button"`). `inputs` maps field names to JSON schema types (`"string" \| "number" \| "boolean"`), all marked required. Trigger key: `"manual"`. |
| `power_apps_trigger` | `power_apps_trigger(inputs=())` — "When Power Apps calls a flow (V2)" (`kind: "PowerAppV2"`, trigger key `manual`). `inputs` names text inputs, stored as `text`, `text_1`... with the name as title; all required. Answer the app with [`respond_to_powerapp`](/docs/tools/libraries/power-flowkit/actions-and-control/). Since 2.7.0. |
| `http_request_trigger` | `http_request_trigger(schema=None, method="POST")` — **Premium** HTTP Request webhook (`kind: "Http"`). `schema` describes expected JSON body. Respond in the flow with [`response(...)`](/docs/tools/libraries/power-flowkit/actions-and-control/#web--responses-webpy). Keep the generated Power Automate URL secret. Trigger key: `"manual"`. |
| `sharepoint_trigger` | `sharepoint_trigger(site, list_id, message="Created")` — Polls every minute for SharePoint items created (`"Created"` → `GetOnNewItems`) or created/modified (`"Modified"` → `GetOnUpdatedItems`). Trigger key: `"When_an_item_changes"`. |
| `outlook_trigger` | `outlook_trigger(folder="Inbox", with_attachment=False)` — Polls every minute (`OnNewEmailV3`, `importance: "Any"`) for new emails in `folder`. Trigger key: `"When_a_new_email_arrives"`. |

## Trigger options

`trigger_options(trigger, conditions=None, split_on=None, concurrency=None)` enriches any trigger helper's result before passing it to `Flow`:

| Argument | Effect |
|---|---|
| `conditions` | List of workflow expressions (`["@equals(...)", ...]`) that must **all** evaluate true before Power Automate starts a flow run (filtered runs incur zero run consumption). |
| `split_on` | Array expression (`"@triggerOutputs()?['body/value']"`); starts one separate run per element. |
| `concurrency` | Integer cap on parallel active flow runs (`1` serializes runs). |

```python
from flowkit import sharepoint_trigger, trigger_options

trigger = trigger_options(
    sharepoint_trigger("https://contoso.sharepoint.com/sites/team", "<list-guid>"),
    conditions=["@not(empty(triggerOutputs()?['body/Author/Email']))"],
    concurrency=1,
)
```

## Splitting large flows into sub-modules (`load_flow`)

`load_flow(file: Path) -> Flow` loads a flow folder as an isolated synthetic Python package (`flow_<folder_name>`), clearing prior cached submodules so reloads reflect edits cleanly and relative imports stay scoped to that flow:

```text
flows/stale_visits/
  flow.py              # defines `flow = Flow(...)` using relative imports
  expressions.py
  steps/
    __init__.py
    find.py
    close.py
    report.py
```

Inside `flows/stale_visits/flow.py`:

```python
from flowkit import Flow, chain, recurrence
from .steps.find import list_stale_visits
from .steps.close import for_each_visit

flow = Flow(
    name="Close stale site visits",
    key="StaleVisits",
    trigger=recurrence("Day", 1, hours=[6]),
    actions=chain({"List_stale": list_stale_visits, "For_each_visit": for_each_visit}),
)
```

Calling `load_flow(Path("flows/stale_visits/flow.py"))` returns the `Flow` object and raises `ValueError` if `flow = Flow(...)` is missing.
