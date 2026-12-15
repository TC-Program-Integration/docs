---
title: "Expressions & static checker"
sidebar:
  label: "Expressions & check()"
---

> **For:** writing valid Power Automate workflow definition expressions inside Python flow files, avoiding common runtime traps, and understanding every rule verified offline by `check()`.

Power Automate expressions follow Microsoft's [Workflow Definition Language](https://learn.microsoft.com/azure/logic-apps/workflow-definition-language-functions-reference). Every string starting with `@` (other than literal `"@@"`) or containing `@{...}` is parsed by `check()` before saving or importing into Dataverse.

## Writing expressions in Python

| Python literal | Power Automate result |
|---|---|
| `"@triggerBody()?['Name']"` | Evaluates expression and preserves its native type (string, integer, object, array) |
| `"Hello @{triggerBody()?['Name']}"` | String interpolation inside longer text or HTML |
| `"@@"` | Escapes a literal `@` symbol |
| `f"Task @{{items('Loop')?['subject']}} due"` | **Double curly braces `{{ }}`** inside Python f-strings so `@{...}` passes through verbatim |

When splitting expressions into constants (`TASK = "items('For_each_task')"`), `check()` inspects the final string produced in `flow.definition()`, so static verification continues to work seamlessly.

## Reading trigger, action, and loop values

| Expression | Meaning |
|---|---|
| `triggerOutputs()?['body/<column>']` | Column of the Dataverse/webhook record that started the flow |
| `triggerBody()?['<name>']` | Field passed to a `manual_trigger` or `http_request_trigger` |
| `outputs('<Action>')?['body/<column>']` | Single column returned by an action |
| `outputs('<List>')?['body/value']` | Array of records returned by `list_rows` / `ListRecords` |
| `body('<Action>')` | Full response body of an action |
| `items('<Loop>')` | Current element of nested `foreach` loop `Loop` |
| `item()` | Current element inside `query`, `select`, and `table` |
| `variables('<Name>')` | Current value of an initialized flow variable |
| `result('<Scope>')` | Array of action outcomes inside `<Scope>` (`try_catch` error inspection) |
| `actions('<Action>')?['status']` | Outcome status (`Succeeded`, `Failed`, `Skipped`, `TimedOut`) |

Always prefer null-safe `?[...]` navigation on fields that might be blank (for example optional lookups), using strict `[...]` only where absence indicates an unexpected error.

## Empty values, text, collections, numbers & dates

| Category | Key functions & notes |
|---|---|
| Empty / fallback | `empty(x)` (strings/arrays/objects only!), `coalesce(a, b, c)`, `if(test, yes, no)`, literal `null` (**never `null()`**) |
| Comparisons | `equals(a, b)`, `not(x)`, `and(a, b)`, `or(a, b)`, `greater`, `greaterOrEquals`, `less`, `lessOrEquals`, `contains`, `startsWith`, `endsWith`. Types are strict (`equals('2', 2)` is `false`). |
| Text | `concat`, `substring(text, start, length)`, `replace(text, old, new)`, `toLower`, `toUpper`, `trim`, `split`, `join`, `indexOf`, `length`, `string` |
| Collections | `length`, `first`, `last`, `take`, `skip`, `union`, `intersection`, `contains`, `createArray`, `range` |
| Numbers | `add`, `sub`, `mul`, `div` (**integer division truncates — convert with `float()` first**), `mod`, `min`, `max`, `int`, `float`, `rand` |
| Dates & times | `utcNow()`, `addDays`, `addHours`, `addMinutes`, `startOfDay`, `startOfMonth`, `formatDateTime(ts, 'yyyy-MM-dd')`, `convertTimeZone(ts, 'UTC', '<WindowsTZ>')`, `dayOfWeek` |

:::caution[Date-only columns vs Datetime columns]
Dataverse stores datetime columns in UTC (convert for display using Windows zone names like `'Eastern Standard Time'`, never IANA `'America/Toronto'`). By contrast, a **Date Only** column has no time component — format directly with `formatDateTime(x, 'yyyy-MM-dd')` and **never** call `convertTimeZone()`, which can shift the date by one day.
:::

## OData `$filter` expressions

| Filter target | Syntax |
|---|---|
| Choice column | `prioritycode eq 2` |
| Text column | `subject eq 'Callback'` or `subject eq ${odata_quote("...")}` |
| Lookup column | `_ownerid_value eq <guid>` (no quotes around GUIDs) |
| Active rows | `statecode eq 0` |
| Date / time | `scheduledend lt @{utcNow()}` (**unquoted** ISO timestamp) |
| Blank check | `contoso_phone eq null` |
| Substring / prefix | `contains(subject, 'urgent')` / `startswith(subject, 'Call')` |

## Common expression traps

| Symptom in Power Automate | Cause & fix |
|---|---|
| `"The template language function 'xyz' is not valid"` | Misspelled function or calling `null()` — write literal `null` instead |
| Literal string `"@{...}"` stored in field | Missing leading `@` when using whole-expression mode (`@{...}` only evaluates inside longer text) |
| Missing braces in Python f-string | Single `{` inside `f"..."` — escape as `@{{...}}` |
| `equals()` unexpectedly `false` | Type mismatch (`'2'` vs `2`; Choice columns are integers) |
| Date off by one day | Applied timezone conversion to a Date-Only field |
| Runtime crash on missing optional column | Used `['prop']` instead of null-safe `?['prop']` |
| `Terminate` action error `"cannot evaluate variables()"` | Used `variables(...)` inside `terminate_failed` — format in `compose()` or use `terminate_with_list()` |

## Static checker (`check()` & `FlowCheckError`)

Calling `check(flow.definition())` returns a sorted `list[str]` of problems detected statically (`Solution.build()` and `write_project()` call `check()` automatically and raise `FlowCheckError` if any problem is found):

| # | Category | What `check()` catches |
|---|---|---|
| 1 | `runAfter` scope | An action's `runAfter` references an action not in the exact same block (top level, `Scope`, loop body, `If` branch, or `Switch` case) |
| 2 | Unreachable scope | A non-empty block where every action has a non-empty `runAfter`, creating a cycle with no entry point |
| 3 | Unknown action / trigger | `outputs('X')`, `body('X')`, `items('X')`, `actions('X')`, or `result('X')` naming a missing action/trigger |
| 4 | Execution order (`references.py`) | An action reads `outputs('X')`, `body('X')`, `actions('X')`, or `result('X')` when `X` does not run before it along its `runAfter` ancestor graph (or outer container's path) |
| 5 | Uninitialized variable reads | `variables('X')` referencing a name with no `InitializeVariable` action |
| 6 | Uninitialized variable writes | `SetVariable`, `AppendToArrayVariable`, `AppendToStringVariable`, `IncrementVariable`, or `DecrementVariable` on an uninitialized name |
| 7 | `Terminate` + `variables()` | Using `variables(...)` inside a `Terminate` action's inputs |
| 8 | Invalid `null()` | Calling `null()` instead of bare literal `null` |
| 9 | Unknown workflow function | Calling any function not in Microsoft's Workflow Definition Language allowlist (`src/flowkit/check/functions.py`) |
| 10 | Unclosed string quote | Odd unescaped single quote `'` inside an expression |
| 11 | Unbalanced delimiters | Mismatched `(` / `)` or `[` / `]` counts in an expression |
| 12 | Nested `InitializeVariable` | Placing `init_variable()` inside a `Scope`, `foreach`, `condition`, or `switch` instead of the flow top level |
| 13 | Duplicate variable init | Initializing the same variable name more than once at the flow top level |
| 14 | Undeclared parameter | `parameters('X')` not declared in `flow.environment_variables` (`parameters`) |
| 15 | `items('Loop')` outside loop | Reading `items('Loop')` outside the matching `foreach` action `'Loop'` |

### Testing flows in CI (`unittest` / `pytest`)

```python
import unittest
from flowkit import check
from flows.overdue_tasks.flow import flow

class TestOverdueTasks(unittest.TestCase):
    def test_definition_passes_static_checks(self) -> None:
        self.assertEqual(check(flow.definition()), [])
```

### Secrets in HTTP actions (since 2.6.0)

`check()` also reports literal credentials in the `headers`, `queries` and `uri` of `http()` actions: `Bearer`/`Basic` values, headers such as `Authorization` or `x-api-key`, query names such as `api_key`, `password` or `token`, `?password=` in a URI, and long opaque literals. Values that are expressions (`@parameters(...)`, `Bearer @{...}`) are fine: keep secrets in an [environment variable](/docs/tools/libraries/power-flowkit/environment-variables/) and hide the call with `runtimeConfiguration={"secureData": {"properties": ["inputs", "outputs"]}}`. See `examples/secure-http`.

### Dataverse schema snapshot (opt-in, since 2.6.0)

Pass a snapshot of your tables to check table names, `$select`/`$filter`/`item/<column>` columns and choice values: `check(flow.definition(), schema=snapshot)` or `flowkit check --schema schema.json`. Without a snapshot, none of this runs, and the library never contacts Dataverse.

```json
{"entities": {"contoso_tasks": {"columns": ["contoso_name", "contoso_status"], "choices": {"contoso_status": [1, 2]}}}}
```

Expression values (`@...`) are skipped, as are lookup keys containing `@odata.bind` and columns starting with `_`.
