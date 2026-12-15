---
title: "Cookbook & real-world patterns"
sidebar:
  label: "Cookbook & patterns"
---

> **For:** external teams and standalone Python projects building production Power Automate flows with `flowkit`. Every recipe is self-contained and works without any starter template.

## Recipe 1: Scheduled Dataverse sweep with per-item error capture

Never let one bad record abort a batch sweep of 500 items, and never drop failures silently either. Wrap loop writes with `catch()` into a shared array variable (with `concurrency=1` so parallel loop iterations never race on array appends), then terminate as Failed at the end via `terminate_with_list()`:

```python
from flowkit import (
    Flow,
    and_,
    catch,
    chain,
    condition,
    dataverse,
    foreach,
    init_variable,
    recurrence,
    terminate_with_list,
    update_row,
)

PROBLEMS = "Problems"
ROW = "items('Each_visit')"

flow = Flow(
    name="Close stale visits",
    key="CloseStaleVisits",
    trigger=recurrence("Day", 1, hours=[6], minutes=[0]),
    actions=chain(
        {
            "Init_Problems": init_variable(PROBLEMS, "array"),
            "List_stale": dataverse(
                "ListRecords",
                {
                    "entityName": "contoso_visits",
                    "$select": "contoso_visitid,contoso_name",
                    "$filter": "statecode eq 0 and createdon lt @{addDays(utcNow(), -30)}",
                },
            ),
            "Each_visit": foreach(
                "@outputs('List_stale')?['body/value']",
                chain(
                    {
                        "Deactivate": update_row(
                            "contoso_visits",
                            f"@{ROW}?['contoso_visitid']",
                            {"statecode": 1, "statuscode": 2},
                        ),
                        **catch("Deactivate", PROBLEMS, f"Visit @{{{ROW}?['contoso_name']}}: "),
                    }
                ),
                concurrency=1,
            ),
            "Fail_if_problems": condition(
                and_({"greater": [f"@length(variables('{PROBLEMS}'))", 0]}),
                then=terminate_with_list(PROBLEMS, "StaleVisitSweepFailed"),
            ),
        }
    ),
)
```

## Recipe 2: Dataverse trigger with filter columns & infinite-loop guard

Updating the same table inside an `AddedOrModified` trigger can trigger an infinite self-loop unless you filter triggering attributes **and** guard the value inside `filter_expression` (or exit early with `terminate_succeeded()`):

```python
from flowkit import Flow, chain, dataverse_trigger, send_email

flow = Flow(
    name="Notify manager on priority escalation",
    key="EscalateNotice",
    trigger=dataverse_trigger(
        table="contoso_case",
        message="Modified",
        scope="Organization",
        # Fire ONLY when priority changes, and only when set to Urgent (2)
        filter_columns=["contoso_priority"],
        filter_expression="contoso_priority eq 2",
    ),
    actions=chain(
        {
            "Send_alert": send_email(
                to="support-leads@contoso.com",
                subject="Urgent case: @{triggerOutputs()?['body/contoso_title']}",
                body="<p>Case <b>@{triggerOutputs()?['body/contoso_title']}</b> was escalated to Urgent.</p>",
            ),
        }
    ),
)
```

## Recipe 3: HTTP request webhook & synchronous response

Build a typed HTTP API endpoint (**Premium** Power Automate license) or synchronous Power Apps callable flow with `http_request_trigger()` + `response()`:

```python
from flowkit import Flow, add_row, chain, http_request_trigger, response, trigger_options

flow = Flow(
    name="Intake webhook",
    key="IntakeWebhook",
    trigger=trigger_options(
        http_request_trigger(
            schema={
                "type": "object",
                "properties": {
                    "topic": {"type": "string"},
                    "email": {"type": "string"},
                },
                "required": ["topic"],
            },
            method="POST",
        ),
        trigger_conditions=["@not(empty(triggerBody()?['topic']))"],
    ),
    actions=chain(
        {
            "Create_intake": add_row(
                "contoso_intakes",
                {
                    "contoso_topic": "@triggerBody()?['topic']",
                    "contoso_requesteremail": "@coalesce(triggerBody()?['email'], '')",
                },
            ),
            "Reply_201": response(
                status_code=201,
                headers={"Content-Type": "application/json"},
                body={"id": "@outputs('Create_intake')?['body/contoso_intakeid']"},
            ),
        }
    ),
)
```

## Recipe 4: Multi-connector orchestration (SharePoint + Teams + dynamic `choice_lookup`)

Combine `sharepoint_items()`, `choice_lookup()`, `require_choice_values()`, and `post_teams_message()` without hardcoding environment-specific integer choice IDs:

```python
from flowkit import (
    EnvironmentVariable,
    Flow,
    add_row,
    chain,
    choice_lookup,
    choice_value_expr,
    foreach,
    post_teams_message,
    recurrence,
    require_choice_values,
    sharepoint_items,
)

SITE_URL = EnvironmentVariable(
    schema_name="contoso_SharePointSite",
    display_name="SharePoint site URL",
    kind="String",
    default_value="https://contoso.sharepoint.com/sites/operations",
)
STATUS_NEW = ("contoso_notice", "statuscode", "New")

flow = Flow(
    name="Sync SharePoint announcements",
    key="SyncAnnouncements",
    environment_variables=[SITE_URL],
    trigger=recurrence("Hour", 1),
    actions=chain(
        {
            **choice_lookup([("contoso_notice", "statuscode")]),
            **require_choice_values([STATUS_NEW]),
            "Get_items": sharepoint_items(SITE_URL.expression, list_id="Announcements"),
            "Create_each": foreach(
                "@outputs('Get_items')?['body/value']",
                chain(
                    {
                        "Add_notice": add_row(
                            "contoso_notices",
                            {
                                "contoso_title": "@items('Create_each')?['Title']",
                                "statuscode": choice_value_expr(*STATUS_NEW),
                            },
                        ),
                    }
                ),
            ),
            "Notify_team": post_teams_message(
                team_id="<team-guid>",
                channel_id="<channel-id>",
                message="<p>SharePoint sync finished (@{length(outputs('Get_items')?['body/value'])} items).</p>",
            ),
        }
    ),
)
```

## Recipe 5: Adopting `power-flowkit` for an ALREADY-deployed flow

If a flow already exists in Dataverse and you don't want `Solution.build()` / import to create a duplicate flow or break existing connection references, pin **both**:

1. **`workflow_id`**: Copy the existing `workflowid` GUID from Power Automate URL (`.../flows/<workflowid>/details`) or `workflows` Dataverse table.
2. **`connection_references`**: Copy the exact existing `connectionreferencelogicalname` strings from the flow's exported `Workflows/*.json`.

```python
flow = Flow(
    name="Existing Weekly Digest",
    key="WeeklyDigest",
    workflow_id="a1b2c3d4-e5f6-4789-abcd-0123456789ef",
    connection_references={
        "shared_commondataserviceforapps": "contoso_existingdataverse_a1b2c",
        "shared_office365": "contoso_existingoutlook_d4e5f",
    },
    trigger=recurrence("Week", 1, hours=[8]),
    actions=chain({ ... }),
)
```

When you import the generated `.zip` or push via [Flows as Code](/docs/tools/plugins/flows-as-code/), Dataverse updates the existing flow in place and preserves all live connection bindings and run history.

## Recipe 6: Copy-paste GitHub Actions CI/CD workflow

Validate every pull request statically with `check()` (no Dataverse credentials needed), build the `.zip`, and deploy automatically on `main` via `pac solution import`:

```yaml
name: Build and deploy flows

on:
  pull_request:
  push:
    branches: [main]

jobs:
  build-and-check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: astral-sh/setup-uv@v5
      - run: uv sync
      - run: uv run python -m unittest discover -s tests
      - run: uv run python build.py
      - uses: actions/upload-artifact@v4
        with:
          name: flow-solutions
          path: out/*.zip

  deploy-dev:
    if: github.ref == 'refs/heads/main' && github.event_name == 'push'
    needs: build-and-check
    runs-on: ubuntu-latest
    steps:
      - uses: actions/download-artifact@v4
        with:
          name: flow-solutions
          path: artifacts
      - uses: microsoft/powerplatform-actions/import-solution@v1
        with:
          environment-url: ${{ vars.DEV_ENV_URL }}
          app-id: ${{ vars.PP_APP_ID }}
          client-secret: ${{ secrets.PP_CLIENT_SECRET }}
          tenant-id: ${{ vars.PP_TENANT_ID }}
          solution-file: artifacts/ContosoTasks_1_0_0_0.zip
```

## Recipe 7: Import a flow built in the designer, then keep it in sync

Start from an exported flow instead of rewriting it by hand (needs `v2.6.0`).

```powershell
# 1. Export the flow (solution zip or flow.json), then turn it into Python
flowkit import export.zip --workflow WeeklyDigest --name "Weekly digest"

# 2. Read the "# unmapped:" comments, edit flows/weekly-digest/flow.py, then verify
flowkit check
flowkit build

# 3. The rebuilt flow must match the export: no output differences expected
flowkit diff export.zip --flow weekly-digest
```

Actions no helper can rebuild exactly stay as raw dicts marked `# unmapped: <type>`, so nothing is lost; in CI, `flowkit import --strict` fails if any remain. Existing connection reference names are carried over, so pin `workflow_id` as in Recipe 5 before importing the rebuilt solution.

Later, after someone edits the flow in the designer, run `flowkit diff deployed.json --flow weekly-digest` on a fresh export: exit code `1` and a path-qualified list (`actions.Send_email.inputs.parameters.emailMessage/Subject: 'a' -> 'b'`) show exactly what drifted. See [Command line, import & diff](/docs/tools/libraries/power-flowkit/cli-and-import/).