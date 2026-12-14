---
title: "Shared flow module"
---

Every NSEP v2 flow imports its shared names from `flows/lib/nsep/`: the table sets and columns, the status
reasons and choice values as keys, the environment variables, email sending, the Eastern date, record links and the
calls to the working days child flow. A flow never writes a raw number such as `897630003` or a set name such as
`nopspi_requests`; it imports the name instead. This page lists what each module provides. The module has no flow of
its own: it is imported by the flows, and its tests run with `pnpm test:flows`.

Who owns the flows' connections, and how to hand them over, is in [Handover](/docs/internal/nsep/operations/handover/).

## Tables

`flows/lib/nsep/tables/` has one class per v2 table, with `entity_set` (the Web API path segment),
`id_column`, `primary_column` and the logical names of the columns the flows use. The modules mirror the folders of
`schema/`: `simulators/` (aircraft type, simulator, simulator contact, qualification basis), `requests/` (request,
QTG submission, service standard), `evaluations/` (evaluation, schedule entry, evaluation report), and `existing.py`
(enterprise, system user, owned by other solutions). `lookup.py` (`Lookup`, `bind_path`) is shared by all of them.
`__init__.py` re-exports every name, so
`from lib.nsep.tables import Request` works. A `Lookup` holds the schema name of a lookup: `bind_key` is the key a
write uses and `read_name` the column a read returns.

```python
from lib.nsep.tables import Request, bind_path

body = {Request.operator.bind_key: bind_path("nopspi_enterpriseses", operator_id)}
```

Enterprises (`Enterprise`) and users (`SystemUser`) are owned by other solutions: the flows reference them
and never change them. The enterprise's SLA column is `Enterprise.sla` (`nopspi_sla`, yes/no): the intake takes a
request's SLA from its operator's (found in `notes/v1/data-dev` and `notes/v1/data-acc`).

## Values

`flows/lib/nsep/values/` has the keys of the status reasons (`RequestStatus`, `EvaluationStatus`,
`ScheduleEntryStatus`, `SimulatorStatus`, in `statuses.py`) and of the choices (`RequestType`, `EvaluationType`,
`QtgOutcome`, ..., in `choices.py`). Each class has a nested `Key` class with one `ChoiceKey` per option: the table,
the column and the English label, as in `dist/schema.json`. No number is written in the code. `__init__.py` re-exports
them all. `StateCode` is the one set of numbers kept as constants: 0 (active) and 1 (inactive), the same in every
environment. Setting an inactive status reason sets `statecode` 1 with it; an active one sets 0.

```python
from flowkit import chain, compose
from lib.nsep.values import RequestStatus, StateCode, lookup_for, value_expr

actions = chain(
    {
        **lookup_for([RequestStatus.Key.CHANGES_REQUIRED, RequestStatus.Key.COMPLETED]),
        "Status": compose(value_expr(RequestStatus.Key.CHANGES_REQUIRED)),
        "State": compose(StateCode.INACTIVE),
    }
)
```

A flow names the option by its key, looks the numbers up at run time and reads them with `value_expr` (a whole input)
or `value_text` (inside a text). `lookup_for` gives the lookup and the check for a set of keys, one column once. See
[Choice values](/docs/internal/guide/5-flows/choice-values/).

`ChoiceKey`, `lookup_for`, `value`, `value_expr` and `value_text` are in `lib.nsep.values` (`keys.py`). `value`
gives the expression body without `@`, for use inside a longer expression.

## Settings

`flows/lib/nsep/settings.py` has the two shared constants that are not environment variables:
`CALCULATE_WORKING_DAYS_ID` (the workflow id of the child flow; a test checks it against its flow) and `TIME_ZONE`
(`Eastern Standard Time`, the zone of every date the flows show).

The mailboxes, the environment address and the app id are environment variables (below), not constants.

## Environment variables

`flows/lib/nsep/environment.py` has one `EnvironmentVariable` per row of the table in section 12 of
`notes/design/flows-spec.md`: the mailboxes (`NSEP_SHARED_MAILBOX`, `NSEP_LEAD_TEAM_EMAIL`), the environment address
(`NSEP_ENVIRONMENT_URL`, with a trailing `/`), the app id (`NSEP_APP_ID`), the intake values (`NSEP_INTAKE_FOLDER_ID`,
`NSEP_INTAKE_TEMP_FOLDER`) and the profile template (`NSEP_PROFILE_TEMPLATE_SOURCE`,
`NSEP_PROFILE_TEMPLATE_DRIVE`, `NSEP_PROFILE_TEMPLATE_FILE`). Each is a String with its development default. A flow
lists the ones it reads in `environment_variables` and uses `.expression` or `.interpolated`. See
[Environment variables](/docs/internal/guide/5-flows/environment-variables/).

```python
from flowkit import Flow, compose, http_request_trigger
from lib.nsep.environment import NSEP_SHARED_MAILBOX

flow = Flow(
    name="Show the mailbox",
    key="ShowMailbox",
    trigger=http_request_trigger(),
    actions={"Mailbox": compose(NSEP_SHARED_MAILBOX.expression)},
    environment_variables=[NSEP_SHARED_MAILBOX],
)
```

## Email

`flows/lib/nsep/email.py` has `send_from_shared_mailbox(to, subject, body, importance="Normal", audience="staff")`: the
Office 365 `SharedMailboxSendEmailV2` action, retried twice when it fails. The sender is the `NSEP_SHARED_MAILBOX`
variable, so the flow must declare it. `bilingual(en_html, fr_html)` puts "Le français suit.", the English half, a rule
and the French half, for the emails to people outside TC.

### The NSEP email layout

Every email is sent in one layout (`flows/lib/nsep/email_layout.py`), so the messages look like they come from one
program, in the Government of Canada look (`flows/lib/nsep/email_brand.py`):

- the Transport Canada signature at the top (Federal Identity Program, English first), then a navy band with the
  program's English and French names;
- the message in a white card, each heading with the short red bar of Canada.ca pages;
- a footer for the `audience`: staff ("Sent by the NSEP app") or a request contact ("To reach us, reply to this email"),
  in both languages, with the Canada wordmark.

The colours and fonts are those of the Canada.ca design standard: navy `#26374A`, links `#284162`, accent red
`#AF3C43`, Lato for headings and Noto Sans for text (with Segoe UI and Arial when the reader does not have them).

The signature and the wordmark are PNG files on this site, under `/docs/internal/nsep/brand/` (`BRAND_URL`). A flow's mail action
cannot embed an image, and mail programs block images written into the HTML, so the email links them. Each image has
its width, height and a text alternative: when the reader's mail program holds images back, the email keeps its shape
and still names the department. The files are TC's own marks, resized; replace them in the docs repository's
`public/internal/nsep/brand/` folder, under the same names.

A message is built from a few parts:

| Part | What it draws |
| --- | --- |
| `title(text)` | the message's heading: what happened, in a few words |
| `facts([(label, value), ...])` | the key facts, as a label and value table |
| `button(href, label)` | the main action, as a navy button every mail program draws |
| `boxed(html)` | a block on a grey background: a person's message, the reviewer's comments, a summary |
| `muted(text)` | a small grey line |
| `styled_list_table(markup)` | the tags of a Create HTML table with the NSEP look, applied at run time |

Plain `<p>`, `<ul>` and `<h2>` take the look of the layout's style block. The parts are styled inline (Outlook reads
little else) and never write a single quote (a body can sit inside a single-quoted expression) or a brace (texts are
filled in with `str.format`).

The emails name a page as people know it, not by its logical name: `flows/lib/nsep/page_names.py` turns the Help pane's
page key (`nopspi_request`) into its name (Request) at run time.

```python
from lib.nsep.email import bilingual, send_from_shared_mailbox

send = send_from_shared_mailbox("contact@example.com", "Request received", bilingual("<p>Received.</p>", "<p>Reçue.</p>"))
```

## Dates

`flows/lib/nsep/dates.py` has `eastern_date(timestamp)`, the Eastern calendar date (`yyyy-MM-dd`) of a
timestamp expression, and `TODAY`, today's Eastern date.

```python
from lib.nsep.dates import TODAY, eastern_date

start = eastern_date("triggerBody()?['nopspi_start']")
```

## Record links

`flows/lib/nsep/links.py` has `environment_record_link(entity_logical_name, id_expression)`, an expression that gives
the link to one record, for use inside an HTML body. It is built from `NSEP_ENVIRONMENT_URL`, and `&appid=` is added
only when `NSEP_APP_ID` is not empty at run time. The flow must declare both variables.

```python
from lib.nsep.links import environment_record_link

link = environment_record_link("nopspi_request", "triggerBody()?['nopspi_requestid']")
```

## Child flows

`flows/lib/nsep/child_flow.py` has `run_child_flow(workflow_id, body)`, a Run a child flow action,
`working_days_after(start_expr, days_expr)`, which calls calculate-working-days, and `working_days_result(action)`,
the date that call returned. The call uses the child flow's input keys (`text`, `number`) and output key
(`resultdate`) from `flows/lib/calculate_working_days/settings.py`.

```python
from flowkit import chain
from lib.nsep.child_flow import WORKING_DAYS_ACTION, working_days_after, working_days_result

actions = chain({WORKING_DAYS_ACTION: working_days_after("@utcNow()", 10)})
due = working_days_result()
```

## Service standards

`flows/lib/nsep/service_standards.py` has `find_service_standard(deadline, request_type_expr, sla_expr)`, which
lists the service standard for a step of the process that fits the request: the row for its request type, or
the generic row (no type), for the same SLA. `deadline` is the step's `ChoiceKey` (its number is read with
`value_text`), or an expression without `@` that gives the number. The request type and SLA are expressions without
`@` too. Every flow that times a step (the preliminary date, the QTG review, the certificate) calls this one helper.
`working_days_of(action)` gives the working days of the row found.

```python
from lib.nsep.service_standards import FIND_SERVICE_STANDARD_ACTION, find_service_standard, working_days_of
from lib.nsep.values import ServiceStandardDeadline

find = find_service_standard(
    ServiceStandardDeadline.Key.PRELIMINARY_EVALUATION,
    "outputs('Get_request')?['body/nopspi_type']",
    "outputs('Get_request')?['body/nopspi_sla']",
)
days = working_days_of(FIND_SERVICE_STANDARD_ACTION)
```

## Tests

`flows/lib/nsep/tests/` has one test file per module (`test_tables.py`, `test_values.py`, `test_choice_keys.py`,
`test_environment.py`, `test_settings.py`, `test_email.py`, `test_dates.py`, `test_links.py`, `test_child_flow.py`,
`test_service_standards.py`), and the column tests split by table (`test_simulator_columns.py`,
`test_contact_columns.py`, with the shared helpers in `schema_columns.py`). They check the names against the schema,
the statecode of each status, the email operation and retries, the expressions of the links and the lookups, and
that `CALCULATE_WORKING_DAYS_ID` is the workflow id of the calculate-working-days flow.

`flows/tests/test_nsep_flows.py` checks every flow (`flows/<flow>/flow.py`): no option number in the built JSON, every
choice key a flow requires exists in `dist/schema.json` with its label, two builds of one flow are identical, and
`check()` passes. Run by `pnpm test:flows`, and so by `pnpm check`.
