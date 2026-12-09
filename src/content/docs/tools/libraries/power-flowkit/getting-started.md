---
title: "Install & quickstart"
sidebar:
  label: "Install & quickstart"
---

> **For:** installing `power-flowkit`, writing a standalone Power Automate flow in Python, validating it locally, and generating both `flow.json` and a Dataverse solution `.zip`.

## 1. Install

Requires **Python `>=3.10`**. Because `power-flowkit` uses only the Python standard library, no extra runtime dependencies are installed:

```powershell
uv add power-flowkit
```

Or with standard `pip`:

```powershell
pip install power-flowkit
```

You always import from `flowkit`:

```python
from flowkit import Flow, chain, dataverse, recurrence
```

## 2. Write a flow (`flows/overdue_tasks/flow.py`)

Create a Python module defining `flow = Flow(...)`. Action helpers return plain Power Automate definition dictionaries, while `chain({...})` automatically sets `"runAfter"` sequentially (preserving explicit handlers such as `catch()`):

```python
from pathlib import Path
from flowkit import (
    Flow,
    Solution,
    catch,
    chain,
    check,
    condition,
    dataverse,
    foreach,
    init_variable,
    recurrence,
    send_email,
    terminate_with_list,
)

PROBLEMS = "Problems"
TASK = "items('For_each_overdue_task')"

flow = Flow(
    name="Overdue task reminder",
    name_fr="Rappel des tâches en retard",
    key="OverdueTasks",
    description="Emails the owner of every open task that is past due.",
    trigger=recurrence(
        "Week",
        1,
        hours=[7],
        minutes=[0],
        week_days=["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    ),
    actions=chain(
        {
            "Initialize_Problems": init_variable(PROBLEMS, "array"),
            "List_overdue_tasks": dataverse(
                "ListRecords",
                {
                    "entityName": "tasks",
                    "$select": "activityid,subject,scheduledend",
                    "$filter": "statecode eq 0 and scheduledend lt @{utcNow()}",
                    "$expand": "owninguser($select=internalemailaddress,fullname)",
                },
            ),
            "For_each_overdue_task": foreach(
                "@outputs('List_overdue_tasks')?['body/value']",
                chain(
                    {
                        "Send_reminder": send_email(
                            to=f"@{TASK}?['owninguser']?['internalemailaddress']",
                            subject=f"Overdue: @{{{TASK}?['subject']}}",
                            body=(
                                f"<p>Hello @{{{TASK}?['owninguser']?['fullname']}},</p>"
                                f"<p>Task <b>@{{{TASK}?['subject']}}</b> was due on "
                                f"@{{formatDateTime({TASK}?['scheduledend'], 'yyyy-MM-dd')}}.</p>"
                            ),
                        ),
                        **catch("Send_reminder", PROBLEMS, f"Task @{{{TASK}?['activityid']}}: "),
                    }
                ),
                concurrency=1,
            ),
            "If_any_problems": condition(
                {"and": [{"greater": [f"@length(variables('{PROBLEMS}'))", 0]}]},
                then=terminate_with_list(PROBLEMS, "RemindersFailed"),
            ),
        }
    ),
)
```

## 3. Check and build (`build.py`)

Validate any flow explicitly with `check(flow.definition())`, or call `Solution(...).build(out_dir)` to run `check()` and write outputs in one step:

```python
from pathlib import Path
from flowkit import Solution
from flows.overdue_tasks.flow import flow

solution = Solution(
    unique_name="ContosoTasks",
    display_name="Contoso Tasks",
    display_name_fr="Tâches Contoso",
    publisher="contosopublisher",
    prefix="contoso",
    option_prefix=12345,
    version="1.0.0.0",
    flows=[flow],
)

zip_path = solution.build(Path("flows/out"))
print(f"Built {zip_path}")
```

`Solution.build(Path("flows/out"))` emits:

| Artifact | Purpose |
|---|---|
| `flows/out/OverdueTasks/flow.json` | Standalone Power Automate workflow JSON pushed to existing flows via [Flows as Code](/docs/tools/plugins/flows-as-code/) |
| `flows/out/flows.json` | Machine-readable index (`key`, `name`, `nameFr`, deterministic `workflowId`, and `solutions` list) |
| `flows/out/ContosoTasks_1_0_0_0.zip` | Unmanaged Dataverse solution package containing `[Content_Types].xml`, `solution.xml`, `customizations.xml`, `Workflows/*.json`, and any declared `environmentvariabledefinitions/*` |

## 4. Deploy to Dataverse

- **First deployment**: import the generated `.zip` via **Power Apps > Solutions > Import solution** (or use `Flows as Code`'s create flow workflow for new solution flows), bind your Dataverse / Outlook connection references once, and turn the flow on.
- **Everyday code changes**: push updated `flows/out/<Key>/flow.json` files directly to dev/test with [`xtb run flows-as-code push`](/docs/tools/plugins/flows-as-code/) without waiting for full solution imports. When you change a flow that already exists, either keep its deterministic `workflow_id` or set `connection_references={...}` so existing Dataverse bindings stay intact.
