---
title: "Actions, control flow & options"
sidebar:
  label: "Actions & control flow"
---

> **For:** sequencing actions with `chain()`, declaring variables, building loops/conditions/parallel branches, configuring retries and timeouts via `with_options()`, calling HTTP endpoints, and handling failures cleanly.

Core type aliases exported from `flowkit`:

- `Json`: `str | int | float | bool | Mapping[str, Json] | Sequence[Json] | None`
- `Action`: `dict[str, Json]`
- `Actions`: `dict[str, Action]`
- `RunAfter`: `dict[str, Json]`

## Ordering & `runAfter` helpers (`ordering.py`)

| Helper | Behavior |
|---|---|
| `chain(actions)` | Connects each entry sequentially by assigning `"runAfter": {previous: ["Succeeded"]}` (and `{}` on the first action). **Any entry that already specifies `"runAfter"`** (such as `catch()` or `parallel()` branches) keeps its existing dependency and does **not** advance the previous-step pointer. |
| `ok(*names)` | `{name: ["Succeeded"] for name in names}` — wait until all named actions succeeded. |
| `failed(name)` | `{name: ["Failed"]}` — run only when `name` failed. |
| `when(name, *statuses)` | `{name: list(statuses) or list(ANY_STATUS)}`. Valid statuses: `"Succeeded"`, `"Failed"`, `"Skipped"`, `"TimedOut"`. Calling `when("Try_block")` with no statuses waits regardless of outcome (`ANY_STATUS`). |
| `ANY_STATUS` | `["Succeeded", "Failed", "Skipped", "TimedOut"]`. |

Every action helper accepts `after: RunAfter | None = None`; leave `after` omitted inside `chain()` and pass `ok(...)`/`when(...)` only when overriding sequence.

## Variables (`variables.py`)

| Helper | Signature & notes |
|---|---|
| `init_variable` | `init_variable(name, kind="array", value=None, after=None)` — Types: `"array"`, `"string"`, `"integer"`, `"float"`, `"boolean"`, `"object"`. Defaults `value` to `[]`, `""`, `0`, `False`, `{}`. **Must be placed at the top level of the flow** (enforced by `check()`). |
| `set_variable` | `set_variable(name, value, after=None)` |
| `append_to_array` | `append_to_array(name, value, after=None)` |
| `append_to_string` | `append_to_string(name, value, after=None)` |
| `increment_variable` | `increment_variable(name, value=1, after=None)` |
| `decrement_variable` | `decrement_variable(name, value=1, after=None)` |

## Control flow & data (`control.py`, `data.py`)

| Helper | Signature & behavior |
|---|---|
| `foreach` | `foreach(items, actions, after=None, concurrency=None)` — Iterates over array expression `items`. Set `concurrency=1` whenever loop bodies write to a shared variable so iterations run sequentially. |
| `condition` | `condition(expression, then, otherwise=None, after=None)` — Conditional `If` branch. Build `expression` using the [Condition builders](#condition-builders) below. |
| `switch` | `switch(expression, cases, default=None, after=None)` — Compares `expression` strictly by JSON type (`cases` keys generate `Case_1`, `Case_2`, ... wrapped in `chain()`). For Choice columns, pass **integer keys** (`{1: ..., 2: ...}`), never strings. |
| `do_until` | `do_until(expression, actions, count=60, timeout="PT1H", after=None)` — Repeats until `expression` evaluates true or limit (`count` / ISO 8601 `timeout`) triggers. Always keep limits conservative. |
| `scope` | `scope(actions, after=None)` — Groups actions wrapped in `chain()` so success/failure can be handled as one unit. |
| `try_catch` | `try_catch(name, attempt, handle, finally_=None)` — Emits two or three top-level scopes (`Try_<name>`, `Catch_<name>` running on `["Failed", "TimedOut"]`, optional `Finally_<name>` running after both finish under `ANY_STATUS`). Spread `**try_catch(...)` inside `chain()`. Add a `terminate_failed()` inside `handle` if caught errors should mark the run Failed; read step outcomes via `@result('Try_<name>')`. |
| `parallel` | `parallel(after, branches)` — Spreads parallel branches (`{"Branch_A": ..., "Branch_B": ...}` sharing the same `after`, e.g. `ok("Step1")` or `{}`). Follow with an action specifying `after=ok("Branch_A", "Branch_B")` to synchronize. |
| `delay` | `delay(count, unit="Minute", after=None)` — `unit`: `"Second"`, `"Minute"`, `"Hour"`, `"Day"`, `"Week"`, `"Month"`. |
| `delay_until` | `delay_until(timestamp, after=None)` — Waits until ISO 8601 UTC timestamp or expression. |
| `compose` | `compose(value, after=None)` — Stores arbitrary value readable via `@outputs('<ActionName>')`. |
| `query` | `query(source, where, after=None)` — Filter array (`where` reads `@item()`). |
| `select` | `select(source, value, after=None)` — Projects each `@item()` in `source` to `value` (dict or expression). |
| `parse_json` | `parse_json(content, schema, after=None)` — Parses JSON string `content` against JSON schema `schema`. |
| `table` | `table(source, columns, format_="HTML", after=None)` — Creates an `"HTML"` or `"CSV"` table mapping `{header: item_expression}` (e.g. `{"Topic": "@item()?['contoso_topic']"}`). |

## Web & responses (`web.py`)

| Helper | Signature & notes |
|---|---|
| `http` | `http(method, uri, headers=None, body=None, queries=None, after=None, **extra)` — **Premium** outbound HTTP action. Pass `runtimeConfiguration={"secureData": {"properties": ["inputs", "outputs"]}}` (or wrap with `with_options(..., secure=True)`) and never hardcode secrets in headers/URIs. |
| `response` | `response(status_code=200, body=None, headers=None)` — Sends HTTP response for [`http_request_trigger()`](/docs/tools/libraries/power-flowkit/flows-and-triggers/#trigger-helpers). |
| `respond_to_powerapp` | `respond_to_powerapp(outputs, types=None, after=None)` — Responds to a calling Power App or child flow (`types` maps output keys to `"string"` default, `"number"`, or `"boolean"`). Every response branch in the flow must return matching output keys. **Note:** confirm exact JSON shape via Peek code on initial use. |

## Condition builders

Use these helpers from `flowkit` instead of hand-writing deeply nested Power Automate condition dictionaries:

| Builder | Generated logic |
|---|---|
| `and_(*terms)` / `or_(*terms)` / `not_(term)` | Boolean combinators (`{"and": [...]}` / `{"or": [...]}` / `{"not": ...}`). |
| `equals(left, right)` | Equality check (note: types must match — integer choice values do not equal strings). |
| `greater(left, right)` / `greater_or_equals(left, right)` | `>` / `>=` comparison. |
| `less(left, right)` / `less_or_equals(left, right)` | `<` / `<=` comparison. |
| `contains(collection, value)` | Substring / item membership check. |
| `is_empty(value)` | Wraps `empty(...)` against `True` (strips optional leading `@`). **Safe only for strings, arrays, and objects — `empty()` fails at runtime on integers/choices/booleans!** |
| `is_null(value)` | Checks `equals(@<value>, None)`. **Always use `is_null` for numbers, choice columns, and booleans.** |
| `odata_quote(expression)` | Returns `"'@{replace(<expression>, '''', '''''')}'"` for safely embedding dynamic strings inside single-quoted OData `$filter` clauses. |

```python
from flowkit import and_, condition, equals, is_empty, not_

cond = condition(
    and_(
        equals("@variables('Status')", "Open"),
        not_(is_empty("@outputs('Get_owner')?['body/mail']")),
    ),
    then={...},
)
```

## Action options

`with_options(action, retries=None, retry_interval="PT20S", timeout=None, secure=False, tracked=None)` mutates and returns any action:

| Parameter | Default | Effect |
|---|---|---|
| `retries` | `None` | Fixed retry count for transient connector/HTTP failures (`retries=0` sets `{"type": "none"}`). Applied when `action["inputs"]` is a dict. |
| `retry_interval` | `"PT20S"` | ISO 8601 duration between retries (e.g. `"PT20S"`, `"PT1M"`). |
| `timeout` | `None` | ISO 8601 execution limit (`"PT10M"` → action ends as `TimedOut`). |
| `secure` | `False` | Sets `runtimeConfiguration.secureData = {"properties": ["inputs", "outputs"]}` to hide inputs/outputs in run history. |
| `tracked` | `None` | Dictionary `{name: expression}` recorded in action `trackedProperties` for run telemetry. |

```python
from flowkit import send_email, with_options

reliable_mail = with_options(
    send_email("user@contoso.com", "Alert", "<p>Check run.</p>"),
    retries=3,
    retry_interval="PT30S",
    timeout="PT2M",
    secure=True,
)
```

## Error handling & termination (`errors.py`)

| Helper | Behavior |
|---|---|
| `catch(action, into, context="")` | Returns `{"Record_error_<action>": ...}` triggered solely on `failed(action)`. Appends `"<context><action> failed: <error_or_body>"` to array variable `into` without breaking a `foreach` loop. Spread `**catch(...)` inside `chain()`. |
| `terminate_failed(code, message, after=None)` | Ends the flow run with status `Failed` and error code/message. **Never place `variables()` directly inside `message`** — Power Automate fails to evaluate `variables()` inside a `Terminate` action (`check()` flags this error). |
| `terminate_with_list(variable, code, name="Report_problems")` | Emits `<name>_message` (`Compose` joining array variable `variable` with `" \| "`) followed by `<name>` (`Terminate Failed` reading `@{{outputs('<name>_message')}}`), cleanly bypassing the `Terminate`/`variables()` limitation. |
| `terminate_succeeded(after=None)` | Exits early with status `Succeeded`. |
| `terminate_cancelled(after=None)` | Ends run with status `Cancelled`. |
