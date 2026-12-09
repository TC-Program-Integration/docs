---
title: "Flow patterns"
---

> **For:** choosing the trigger, actions and structure of a flow before you write it. **Result:** the
> building block for each need, with a whole flow you can copy.

This is the catalogue of what a flow can be made of. [Build a flow](/docs/internal/guide/5-flows/build-a-flow/) is the path
(write, build, push, run). There are hundreds of connectors, but the same few blocks cover almost
every flow. Every `flow = Flow(...)` block in these pages is run by `pnpm test:flows`, so it builds
and passes `check()`.

```mermaid
flowchart TB
  q1{"What starts it?"}
  q1 -->|"a time"| t1["recurrence"]
  q1 -->|"a row is added or changed"| t2["dataverse_trigger"]
  q1 -->|"a person presses a button"| t3["manual_trigger"]
  q1 -->|"another system calls it"| t4["http_request_trigger<br/>and response"]
  q1 -->|"a SharePoint item or an email arrives"| t5["sharepoint_trigger<br/>outlook_trigger"]
  t1 & t2 & t3 & t4 & t5 --> q2{"What does it need?"}
  q2 -->|"data"| d["dataverse ListRecords / GetItem<br/>sharepoint_items / http"]
  q2 -->|"a decision"| c["condition / switch"]
  q2 -->|"to repeat"| l["foreach / do_until"]
  q2 -->|"to tell someone"| n["send_email, post_teams_message,<br/>connector: Approvals"]
  q2 -->|"to change data"| w["add_row / update_row<br/>or dataverse CreateRecord"]
  d & c & l & n & w --> q3{"And when it fails?"}
  q3 --> e["try_catch, catch + terminate_with_list"]
```

*A flow is a trigger, some of the blocks in the middle, and a plan for failure.*

## Which block for which need

| I want to… | Use | Where |
|---|---|---|
| run every day or week | `recurrence` | [Triggers](/docs/internal/guide/5-flows/flow-patterns/01-triggers-and-data/#triggers) |
| react to a new or changed row, but only some | `dataverse_trigger` with `filter_expression` / `filter_columns` | [Triggers](/docs/internal/guide/5-flows/flow-patterns/01-triggers-and-data/#triggers) |
| be called by another system and answer it | `http_request_trigger` + `response` | [Triggers](/docs/internal/guide/5-flows/flow-patterns/01-triggers-and-data/#triggers) |
| react to a new SharePoint item or email | `sharepoint_trigger`, `outlook_trigger` (+ `trigger_options` to filter) | [Helpers for common connectors](/docs/internal/guide/5-flows/flow-patterns/05-connectors/#helpers-for-common-connectors) |
| read rows, or one row, or a related row | `dataverse("ListRecords" / "GetItem")` | [Reading and writing Dataverse](/docs/internal/guide/5-flows/flow-patterns/01-triggers-and-data/#reading-dataverse) |
| create or update a row, with a lookup | `add_row` / `update_row`, or `dataverse("CreateRecord" / "UpdateOnlyRecord")` | [Reading and writing Dataverse](/docs/internal/guide/5-flows/flow-patterns/01-triggers-and-data/#writing-dataverse) |
| do one of two things | `condition` | [Decisions](/docs/internal/guide/5-flows/flow-patterns/02-decisions-and-loops/#decisions) |
| do one of several things by a value | `switch` | [Decisions](/docs/internal/guide/5-flows/flow-patterns/02-decisions-and-loops/#decisions) |
| do something for each row | `foreach` | [Loops](/docs/internal/guide/5-flows/flow-patterns/02-decisions-and-loops/#loops) |
| wait for something to become true | `do_until` + `delay` | [Loops](/docs/internal/guide/5-flows/flow-patterns/02-decisions-and-loops/#loops) |
| count, build a text, collect problems | variables | [Variables](/docs/internal/guide/5-flows/flow-patterns/03-variables-and-failure/#variables) |
| do two things at once | `parallel(...)`, or two actions after the same one | [Parallel branches](/docs/internal/guide/5-flows/flow-patterns/03-variables-and-failure/#parallel-branches) |
| handle a failure and carry on, or fail clearly | `try_catch`, `catch`, `terminate_failed` | [Try, catch, finally](/docs/internal/guide/5-flows/flow-patterns/03-variables-and-failure/#try-catch-finally) |
| send an email or a Teams message | `send_email`, `post_teams_message` | [Helpers for common connectors](/docs/internal/guide/5-flows/flow-patterns/05-connectors/#helpers-for-common-connectors) |
| ask for an approval | `connector(...)` | [Teams and approvals](/docs/internal/guide/5-flows/flow-patterns/06-teams-and-web/#teams-and-approvals) |
| use an action no helper covers | `connector(...)` with its JSON from the designer | [Find the JSON of any action](/docs/internal/guide/5-flows/flow-patterns/05-connectors/#find-the-json-of-any-action) |
| call a web service and read its answer | `http` + `parse_json` | [Web services](/docs/internal/guide/5-flows/flow-patterns/06-teams-and-web/#web-services) |
| make a run reliable and cheap | filters, concurrency, limits | [Reliability](/docs/internal/guide/5-flows/flow-patterns/04-reliability/) |
| retry a call, limit its time, hide its data in the run history | `with_options` | [flowkit options](/docs/tools/libraries/power-flowkit/actions-and-control/) |

Every helper and its arguments are in the [flowkit reference](/docs/tools/libraries/power-flowkit/); the
expressions inside actions (`@{formatDateTime(...)}`) are in [Flow expressions](/docs/tools/libraries/power-flowkit/expressions-and-checks/).

## In this guide

- [1. Triggers and Dataverse data](/docs/internal/guide/5-flows/flow-patterns/01-triggers-and-data/)
- [2. Decisions and loops](/docs/internal/guide/5-flows/flow-patterns/02-decisions-and-loops/)
- [3. Variables, branches and failure](/docs/internal/guide/5-flows/flow-patterns/03-variables-and-failure/)
- [4. Reliability and cost](/docs/internal/guide/5-flows/flow-patterns/04-reliability/)
- [5. Connectors](/docs/internal/guide/5-flows/flow-patterns/05-connectors/)
- [6. Teams, approvals and web services](/docs/internal/guide/5-flows/flow-patterns/06-teams-and-web/)
