---
title: "Your first feature: 4. The alert flow"
sidebar:
  label: "The alert flow"
---

> Part 4 of 6 of [Your first feature](/docs/internal/guide/3-first-feature/first-feature/). Step 7.

Most real tasks have a web resource **and** a flow. Here the flow reacts to what your dialog creates:
**when an Urgent callback request is created, email the owner of its contact.** You write it in Python
with `flowkit`, like every flow in this project, and prove it with tests that need no Power Automate.

Read first: [Build a flow](/docs/internal/guide/5-flows/build-a-flow/) (the whole path, a few minutes) and, while writing,
[Flow patterns](/docs/internal/guide/5-flows/flow-patterns/) (each building block with a snippet) and
[Write the steps of a flow](/docs/internal/guide/5-flows/build-a-flow/01-write-the-steps/) (the craft).

:::tip[Doing Part 2 without Part 1?]
You do not need `src/features/callback-request/`. Read the table and column names in
[1. The brief](/docs/internal/guide/3-first-feature/first-feature/01-brief/#where-the-data-goes), write
`flows/callback-alert/` and its tests, and check your work with `pnpm first-feature:check --flow`
(add `--table <logical-name>` if your table differs from `<prefix>_callbackrequest`).
:::

## The brief

| # | The flow must |
|---|---|
| F1 | start when a **Callback request is added**, and only when its priority is **Urgent**. The filter is in the **trigger**, so other requests never start a run. |
| F2 | read the **contact** the request is linked to, then the contact's **owner** (a system user) |
| F3 | email the owner through Outlook: subject `Urgent callback: <topic>`, importance High, a body with the contact's name, the topic, the phone, the preferred date as `yyyy-MM-dd` (or "none") and the notes |
| F4 | when the owner has **no email address**, end the run as **Failed** with a clear message and the code `NoOwnerEmail` |
| F5 | when any other step fails, end the run as **Failed** with the error text (a try/catch with scopes) |
| F6 | keep every Dataverse name in `settings.py`, in a folder `flows/callback-alert/` (`flow.py` and `settings.py`) |

Flow name: *Urgent callback alert*. Key: `CallbackAlert`.

## Steps

1. **Start from an example.** Copy `flows/examples/intake-webhook/` to `flows/callback-alert/` (it shows
   `try_catch`, `switch` and `response`) and read `flows/examples/overdue-tasks/flow.py` (it shows
   Dataverse reads, a condition and an Outlook email). Delete what you do not need.
2. **Write the settings.** Table, columns, the priority value, the lookup column and the entity set
   names. A lookup column is read from a record as `_<column>_value`: look at the real names with
   `pnpm dv:q` when you have the table in dev; until then use the names from [the brief](/docs/internal/guide/3-first-feature/first-feature/01-brief/).
   Each flow folder is loaded as its own Python package, so `flow.py` imports from `settings.py`
   with a relative import (`from .settings import ...`), and every `.py` file starts with a
   docstring (enforced by Ruff).
3. **The trigger** (F1): `dataverse_trigger(table, "Added", filter_expression="...")`. The table is the
   **logical** name; the filter is an OData condition on the column.
4. **The reads** (F2): two `dataverse("GetItem", {...})` actions. `entityName` is the entity **set** name;
   `recordId` reads the lookup from the trigger: `@triggerOutputs()?['body/<column>']`; the second read
   uses what the first returned: `@outputs('Get_contact')?['body/<column>']`.
5. **The decision and the email** (F3, F4): `condition(...)` on whether the owner's email is empty; the
   email is `send_email(...)` (or `connector("shared_office365", "SendEmailV2", {...})`); the other branch is
   `terminate_failed(code, message)`.
6. **The failure path** (F5): wrap steps 4 and 5 in `try_catch(...)`; its `handle` part ends with a
   Terminate. [Flow patterns](/docs/internal/guide/5-flows/flow-patterns/03-variables-and-failure/#try-catch-finally) explains the pattern.
7. **Build it often:** `pnpm flows:build` formats, lints, type-checks and **checks** the flow, and
   writes `flows/out/CallbackAlert/flow.json`. Read that file once: it is what Power Automate stores.

## What the two files look like

This is the shape, not the finished code. Compare it with `flows/examples/overdue-tasks/flow.py` for the exact calls.

`flows/callback-alert/settings.py`: every Dataverse name, in one place. The names here are the ones from the brief.

```python
"""Dataverse names and constants for the urgent callback alert flow."""

TABLE = "pidev_callbackrequest"       # logical name
ENTITY_SET = "pidev_callbackrequests" # entity set name, for the reads
PRIORITY_COLUMN = "pidev_priority"    # priority choice column
PRIORITY_URGENT = 2                   # the Urgent value of the priority choice
CONTACT_COLUMN = "pidev_contact"      # the lookup column
```

`flows/callback-alert/flow.py`: the trigger, the reads, the decision and the failure path (module-level `flow = Flow(...)`).

```python
"""Emails the contact's owner when an Urgent callback request is added."""

from flowkit import Flow, chain, dataverse_trigger, terminate_failed, try_catch

from .settings import PRIORITY_COLUMN, PRIORITY_URGENT, TABLE

trigger = dataverse_trigger(
    TABLE,
    "Added",
    filter_expression=f"{PRIORITY_COLUMN} eq {PRIORITY_URGENT}",  # F1: only Urgent requests
)
work = chain(
    {
        # F2: read the contact, then its owner (see the example flow for dataverse("GetItem") calls)
        # F3/F4: condition on the owner's email; the true branch sends the email,
        # the false branch is terminate_failed("NoOwnerEmail", "The contact's owner has no email address.")
    }
)
handle = {"Stop": terminate_failed("AlertFailed", "The alert could not be sent.")}
flow = Flow(
    name="Urgent callback alert",
    name_fr="Alerte de rappel urgent",
    key="CallbackAlert",
    description="Emails the contact's owner when an Urgent callback request is created.",
    trigger=trigger,
    actions=try_catch("Alert", attempt=work, handle=handle),
)
```

The `work` block is a placeholder: the reads and the condition are written as the example flow writes them.

## Tests

`flows/tests/test_callback_alert.py`, with `unittest` as in
[Rules and testing](/docs/internal/guide/5-flows/build-a-flow/03-rules-and-testing/#test-it): load the flow with
`load_flow` and look at its JSON. At least five tests:

| Test | Proves |
|---|---|
| the flow passes `check(flow.definition())` | no wrong reference or variable |
| the trigger watches your table, for added rows, with the Urgent filter | F1 |
| the owner is read after the contact, and the condition after the owner | F2: the order of the steps |
| the email goes to the owner's address, with High importance and the topic in the subject | F3 |
| the no-email branch ends the run Failed with `NoOwnerEmail` | F4 |
| the catch scope runs when the try scope fails or times out, and ends with a Terminate | F5 |

Run them with `pnpm test:flows`. `pnpm check:flows` adds formatting, the linter and the type check.

**What these tests cannot prove:** that Power Automate accepts the connector's parameter names, and that
the email arrives. That is the dev test in step 9: build the flow once in the designer if a name is in
doubt, and copy the names from its **Peek code** ([Flow patterns](/docs/internal/guide/5-flows/flow-patterns/05-connectors/#find-the-json-of-any-action)).

**Next:** [Check it and show it](/docs/internal/guide/3-first-feature/first-feature/05-check-and-show/).

---

**Previous:** [3. Test it and build the component](/docs/internal/guide/3-first-feature/first-feature/03-tests-and-component/)
