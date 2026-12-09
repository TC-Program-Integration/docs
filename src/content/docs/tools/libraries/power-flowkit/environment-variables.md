---
title: "Environment variables"
sidebar:
  label: "Environment variables"
---

> **For:** declaring per-environment configuration (shared mailboxes, SharePoint URLs, feature toggles, thresholds) in `flowkit` so each target Dataverse environment holds its own value cleanly after import.

`EnvironmentVariable` is a frozen dataclass exported from `flowkit`. Declaring variables on `Flow(environment_variables=[...])` automatically:

1. Adds matching entries alongside `$connections` and `$authentication` in the flow definition's `"parameters"`.
2. Passes static checks (`check()` errors on undeclared `@parameters('...')` references).
3. Generates `environmentvariabledefinitions/<schema_name>/environmentvariabledefinition.xml` and `<RootComponent type="380" schemaName="..." />` entries in the packaged unmanaged solution `.zip`.

## `EnvironmentVariable` fields & properties (`build/environment.py`)

```python
EnvironmentVariable(
    schema_name: str,
    display_name: str,
    type: Literal["String", "Number", "Boolean", "JSON"] = "String",
    default: str | int | bool | None = None,
    description: str = "",
    display_name_fr: str | None = None,
    description_fr: str | None = None,
)
```

| Field / property | Rules & behavior |
|---|---|
| `schema_name` | Must match `[A-Za-z][A-Za-z0-9_]*` **and start with `<flow_prefix>_`** when validated inside `Solution` (e.g. `"contoso_SharedMailbox"`). |
| `display_name` | Non-empty English (`1033`) name without single quotes (`'`), because Power Automate addresses parameters as `parameters('<display_name> (<schema_name>)')`. |
| `display_name_fr` | Optional non-empty French (`1036`) `<label>` in `environmentvariabledefinition.xml`. |
| `type` | One of `"String"` (`100000000` / flow `"String"`), `"Number"` (`100000001` / flow `"Int"`), `"Boolean"` (`100000002` / flow `"Bool"`), `"JSON"` (`100000003` / flow `"Object"`). |
| `default` | Development default value (`str`, `int` excluding `bool`, `bool`, or valid JSON string when `type="JSON"`). `None` omits `<defaultvalue>` from solution XML while writing empty defaults (`""`, `0`, `False`, `{}`) into the flow's JSON parameter schema. |
| `description` / `description_fr` | Metadata description (`1033` and optional `1036`). |
| `.parameter_name` | `"<display_name> (<schema_name>)"`. |
| `.expression` | `"@parameters('<parameter_name>')"` — use for standalone action inputs. |
| `.interpolated` | `"@{parameters('<parameter_name>')}"` — embed inside longer text/URL strings. |
| `.parameter()` | Returns `{"defaultValue": ..., "type": ..., "metadata": {"schemaName": ..., "description": ...}}`. |

:::caution[Conflict rule across flows]
Multiple flows in the same project can share one `EnvironmentVariable` instance or declare identical copies. Declaring the **same `schema_name` with different field values** anywhere in a solution raises `ValueError`.
:::

## Type mapping & notes

| `type` | Dataverse type code | Flow parameter type | `default` Python type | Flow empty default (`default=None`) |
|---|---|---|---|---|
| `"String"` | `100000000` | `"String"` | `str` | `""` |
| `"Number"` | `100000001` | `"Int"` | `int` (not `bool`) | `0` |
| `"Boolean"` | `100000002` | `"Bool"` | `bool` | `False` |
| `"JSON"` | `100000003` | `"Object"` | Valid JSON `str` | `{}` |

Note: `"Number"`, `"Boolean"`, and `"JSON"` mappings follow Power Automate's documented schema codes; `"String"` is the primary production-verified type across dev deployments. Booleans serialize as `"yes"` / `"no"` inside `environmentvariabledefinition.xml`.

## Example

```python
from flowkit import EnvironmentVariable, Flow, chain, manual_trigger, send_email

ALERT_MAILBOX = EnvironmentVariable(
    schema_name="contoso_AlertMailbox",
    display_name="Alert Mailbox",
    display_name_fr="Boîte aux lettres d'alerte",
    type="String",
    default="alerts-dev@contoso.com",
    description="Recipient for daily batch alerts.",
    description_fr="Destinataire des alertes quotidiennes.",
)

flow = Flow(
    name="Notify mailbox",
    key="NotifyMailbox",
    trigger=manual_trigger(),
    environment_variables=[ALERT_MAILBOX],
    actions=chain(
        {
            "Send_alert": send_email(
                to=ALERT_MAILBOX.expression,
                subject="Daily status",
                body=f"<p>Sent to {ALERT_MAILBOX.interpolated}</p>",
            ),
        }
    ),
)
```
