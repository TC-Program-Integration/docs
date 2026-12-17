---
title: "Deadlines"
---

A daily flow for the lead team. Every weekday at 07:00 Eastern it lists the work that is due soon and,
when there is any, sends one email with five tables:

1. the active requests whose next due date (`nopspi_nextduedate`, the date the request status maintains) is within
   5 days or has passed, SLA first. The SLA requests still in QTG review whose preliminary evaluation date has passed
   are in the same table, marked Yes in a **Forfeited** column;
2. the open QTG submissions whose review is due within 3 days;
3. the evaluations whose certificate is due from 365 days ago to 5 days ahead and that have no evaluation report issued;
4. **GC Forms intake: no successful sync since**: the active GC Forms forms whose last successful sync is more than
   1 hour old, or that have never had one, with the last error of each;
5. **Calendar warnings: evaluations flagged in the next 14 days**: the active Evaluation entries that have a flag
   (overlap, vacation or holiday clash, weekend, holiday) and whose days reach from today to 14 days ahead.

With no rows in any of the five lists, no email is sent.

A sample of the email's start, with made-up numbers. The subject is English then French, then today's date, and each list has a heading (the rows are invented):

```text
Subject: Upcoming NSEP deadlines / Échéances NSEP à venir - 2026-12-04

1. Active requests due within 5 days
   Number     SLA  Status          Next due    Preliminary   On-site    Forfeited
   REQ-0411   Yes  QTG review      2026-12-03  2026-12-01    (empty)    Yes
   REQ-0415   No   Waiting for QTG 2026-12-07  (empty)       2026-12-09 No

2. Open QTG submissions due within 3 days
   Nothing to list.
```

The fourth table watches the GC Forms intake. The sync Function records each successful run on its form's register
row (`nopspi_gcformsform`, last success). A form that has not synced for an hour, or never has, is listed here. A failed
run is reported at once by the GC Forms alerts flow (`flows/gcforms-alerts/`), so this table is for a Function that
does not run at all. The list is part of the weekday run, like the other four.

The fifth table shows the flags the schedule check sets on an evaluation's calendar entries (`nopspi_flags`, see
[Schedule check](/docs/internal/nsep/calendar/schedule-check/)), so a planner sees the clashes in the coming two weeks. This flow reads the flags and does not
write them.

## The flow

`flows/deadlines/flow.py` (key `Deadlines`, display name "NSEP Deadlines") is one flow in the NSEP
solution. Its definition is `flow.json` (in the project repo), generated from the code. Its steps are in
`flows/lib/deadlines/`, its settings in `flows/lib/deadlines/settings.py`.

1. **Trigger**: a recurrence every day at 07:00, time zone Eastern Standard Time.
   The first actions are the choice lookup (see Dynamic values below), then:
2. **Initialize email errors**: an empty array for the failures of the send.
3. **If weekday**: today (Eastern) is neither Saturday nor Sunday. The rest runs only on weekdays.
   The trigger is daily, not weekly, because the recurrence helper only picks days for a weekly
   schedule; the weekday check is a condition instead.
4. **List requests**: the active requests (`statecode` 0) whose next due date (`nopspi_nextduedate`) is on or before
   today plus 5 days (so a date that has passed counts too), or that are forfeited: SLA requests (`nopspi_sla` true)
   in status Waiting for QTG, QTG review or Changes required whose preliminary evaluation date is before today.
   Ordered by SLA descending, then received on ascending. Columns: id, number, SLA, status, the next due date and
   both evaluation dates.
5. **Select requests** and **Create requests table**: one row per request, with the number as a link to the
   request record, the SLA as Yes or No, the status label, the three dates (`yyyy-MM-dd`, empty when not set) and
   the Forfeited column (Yes or No). **Requests table html** (a Compose) is the same markup with the escaped link
   markup (`&lt;`, `&gt;`, `&quot;`, which Create HTML table writes) turned back into HTML: the email uses that.
6. **List submissions**: the QTG submissions with no outcome (`nopspi_outcome` empty) whose review due
   date is on or before today plus 3 days. `$expand` reads the request's number and the reviewer's full
   name.
7. **Select submissions**, **Create submissions table** and **Submissions table html**: one row per submission:
   the request number (a link to the request), the submission number, the review due date and the reviewer.
8. **List certificates**: the evaluations whose certificate due date (`nopspi_certificatedue`) is from today minus
   365 days to today plus 5 days, earliest first. `$expand` reads each evaluation's reports with their issued on date
   (`nopspi_issuedon`).
9. **Filter certificates** (a Filter array): keeps the evaluations with no report issued (see Rules).
10. **Select certificates**, **Create certificates table** and **Certificates table html**: one row per evaluation:
    a link to the evaluation record, and its certificate due date.
11. **List GC Forms forms** (`flows/lib/deadlines/gcforms.py`): the active register rows (`nopspi_active`) whose
    last success (`nopspi_lastsuccesson`) is before one hour ago (in UTC, the look-back `GCFORMS_HOURS`), or is
    empty. Ordered by last success, oldest first. **Select GC Forms forms** gives the form's name, its last success
    (Eastern, `yyyy-MM-dd HH:mm`, or "never") and its last error; **Create GC Forms table** is the HTML table.
    The table has no links, so the email uses its markup as it is.
12. **List calendar warnings** (`flows/lib/deadlines/calendar_warnings.py`): the schedule entries (`nopspi_scheduleentry`)
    that are active (`statecode` 0), of type Evaluation, have a flag (`nopspi_flags` is not null), and whose days reach
    from today to 14 days ahead: the start is before the Eastern midnight after that day, and the end is today's
    midnight or later. Ordered by start, earliest first. `$expand` reads the person's full name (`nopspi_PersonId`).
    **Select calendar warnings** gives one row per entry: its name as a link to the entry record, its first and last
    day (Eastern, `yyyy-MM-dd`), the person and the flag names. The names come from the choice lookup, from the flag
    numbers in the stored list. **Create calendar warnings table** is the HTML table; **Calendar warnings table html**
    is its markup with the escaped links unescaped, as for the requests.
13. **If any rows**: any of the five lists has at least one row. Then:
    1. **Send deadlines email**: from the shared mailbox to the lead team (`nopspi_NsepLeadTeamEmail`), with retries (2).
       The subject is English then French; the body is English, in the NSEP email layout, with the five lists under a
       heading each (a list with no rows says "Nothing to list.").
    2. **Record error of Send deadlines email**: when the send failed, its message is appended to
       `EmailErrors`.
    3. **If email errors**: when `EmailErrors` is not empty, the run ends as Failed (code
       `DeadlinesEmailFailed`) with the messages.

## Rules

- "Today" is the Eastern date. The look-ahead dates are today plus the days in the settings, as
  `yyyy-MM-dd`, so a request due on the last day counts.
- Priority without blocking: several requests may be active at once. Every request list is ordered SLA first
  (yes before no), then received on (oldest first), so the SLA work is at the top of each table.
- A request is listed when its maintained next due date is within 5 days or has passed. It is one date, so a request
  counts once. The preliminary and on-site dates are shown for reference only.
- Preliminary date forfeited: only SLA requests, marked Yes in the Forfeited column of the same table. A non-SLA
  request has no preliminary date, so it is never marked. A forfeited request leaves the table when its status
  moves on from the three review statuses.
- A submission counts only while it has no outcome. A submission that is accepted or has changes
  required leaves the list.
- A certificate counts as issued when an evaluation report of the evaluation has an issued on date. An evaluation
  with no report, or whose reports have no issued on date, stays listed until one is issued, for up to 365 days
  after its certificate due date. An evaluation whose certificate was due more than 365 days ago is not listed.
  Evaluations due more than 5 days ahead are not listed yet.
- The no-report check is a Filter array, not an OData filter: OData cannot filter on the reports of an evaluation.
  The expanded reports of each evaluation are read as text, and an evaluation is kept when that text has no
  issued on date. In the text, a set date is a quoted string after `"nopspi_issuedon":`, and an empty date is
  `null`. The navigation property is `nopspi_evaluation_evaluationreport_evaluationid` (the one-to-many relationship
  from evaluation to evaluation report in `dist/schema.json`).
- A calendar warning counts while its entry is active, of type Evaluation, and has at least one flag. Its days are the
  Eastern dates of its start and its end: an entry that ended before today, or that starts after the look-ahead day,
  is not listed. The schedule check sets flags on Evaluation entries only, so the list has no holidays or vacations.
- Saturday and Sunday: no lists, no email.
- The email goes to the lead team, read from the environment variable `nopspi_NsepLeadTeamEmail` (the shared
  mailbox until the lead team has a group address; set per environment after the import).

## Settings and placeholders

`flows/lib/deadlines/settings.py`:

| Name                                 | Value                    | Meaning                                                                |
| ------------------------------------ | ------------------------ | ---------------------------------------------------------------------- |
| `DAILY_HOUR`, `DAILY_MINUTE`         | 7, 0                     | The time, Eastern, each weekday                                        |
| `REQUEST_DAYS_AHEAD`                 | 5                        | Look-ahead for the requests                                            |
| `REVIEW_DAYS_AHEAD`                  | 3                        | Look-ahead for the QTG reviews                                         |
| `CERTIFICATE_DAYS_AHEAD`             | 5                        | Look-ahead for the certificates due                                    |
| `CERTIFICATE_DAYS_BACK`              | 365                      | How far back the certificates due are listed                           |
| `CALENDAR_DAYS_AHEAD`                | 14                       | Look-ahead for the calendar warnings (flagged evaluation entries)      |
| `SATURDAY`, `SUNDAY`                 | 6, 0                     | `dayOfWeek()` numbers skipped                                          |
| `FULLNAME`                           | `fullname`               | The full name column of the reviewer and of the person                 |
| `GCFORMS_HOURS`                      | 1                        | A GC Forms form is listed when its last success is older than this     |
| `EMAIL_ERRORS`                       | `EmailErrors`            | The array of send failures                                             |
| `EMAIL_SUBJECT`                      | "Upcoming NSEP deadlines / Échéances NSEP à venir" | The subject, English then French, then today's date |

The action names of each list, its rows, its table and its HTML (`REQUESTS_*`, `SUBMISSIONS_*`,
`CERTIFICATES_*`, `GCFORMS_*`, `CALENDAR_*`) are in the same file. The navigation property of the reports is in
`flows/lib/deadlines/certificates.py` (`REPORTS`), since `flows/lib/nsep` does not name it.

## Dynamic values

Nothing environment-specific is written in the flow. The flow declares four environment variables
(`flows/lib/nsep/environment.py`), read with `.expression` or `.interpolated`:

| Variable                     | Used for                                                   |
| ---------------------------- | ---------------------------------------------------------- |
| `nopspi_NsepLeadTeamEmail`   | the address the deadlines email goes to                    |
| `nopspi_NsepSharedMailbox`   | the mailbox the email is sent from (read by the email helper) |
| `nopspi_NsepEnvironmentUrl`  | the start of every record link in the tables               |
| `nopspi_NsepAppId`           | the `&appid=` of the record links, when it is not empty    |

The request status numbers are never written. The flow starts with a choice lookup (`CHOICE_KEYS`, in
`flows/lib/deadlines/steps.py`): the request status column, with the three statuses of the forfeited filter (the
choice keys `Waiting for QTG`, `QTG review` and `Changes required` of `nopspi_request` `statuscode`); the Evaluation
type of `nopspi_scheduleentry` `nopspi_type`; and the four flags of `nopspi_scheduleentry` `nopspi_flags` (`Overlap`,
`Vacation or holiday clash`, `Weekend`, `Holiday`). Each number is read at run time with `value_text()` in the OData
filter, and the flag names of the calendar warnings are decoded from the numbers with `value()` in the Flags cell.
The recurrence trigger is unchanged. `statecode` 0 (active) stays a number: it is a Dataverse system value.

## Open points

- The request table shows the next due date, the preliminary evaluation date and the on-site date in three
  columns, not one "date" column: a request can be due on any of them.
- The certificate check reads the expanded reports as JSON text (see Rules). Check on the first dev run that
  the expanded reports come back with `nopspi_issuedon` as a quoted date when set and `null` when empty, and
  that the navigation property name is the one above. If it is not, the Filter array is the only place to change.
- The links are built from the environment URL variable (`environment_record_link` in
  `flows/lib/nsep/links.py`): check on the first dev run that the link opens the record.
- The status label relies on the formatted-value annotation of the choice column; check it on the first
  dev run.
- `nopspi_NsepAppId` is empty, so the links open the record without `appid`.
- The Flags cell reads the stored list of option numbers: check on the first dev run that an entry with two flags
  shows both names, separated by a comma, and that an entry with one flag shows only that name.

## Tests

`flows/lib/deadlines/tests/test_lists.py` checks the request order (SLA descending, then received on ascending) in
both request lists, the SLA column, the request filter (next due date within the look-ahead or passed, and the forfeited
rule: SLA, active, past the preliminary date, the three review statuses only), the certificates filter (365 days
back to 5 days ahead) and order, the expanded reports, the Filter array and that the select and
table read it in order. `flows/lib/deadlines/tests/test_deadlines.py` checks the flow passes `check()`, the daily 07:00
trigger in Eastern time, the weekday guard, the open submissions filter and expand, the email condition (a send only
when any of the five lists has rows, to the lead team variable), the English then French subject with the five tables, the retries
and error handling, no choice number (89763xxxx) in the definition, the lookup first, the declared environment
variables (`check()`), and that the documented `flow.json` matches the build. `flows/lib/deadlines/tests/test_tables_html.py`
checks that each of the five unescaped tables has its Compose after it and that the email reads those.
`flows/lib/deadlines/tests/test_calendar_warnings.py` checks the calendar list: the 14-day look-ahead, the active
Evaluation filter with a flag, the Eastern midnights in UTC, the order, the person expand, the choice keys of the type
and the four flags, the cells (the link, the two Eastern days, the person, the flag names) and the table's headers,
its place in the email and in the any-rows condition.
`flows/lib/deadlines/tests/test_gcforms.py` checks the GC Forms list: the active filter, the one-hour cutoff in UTC,
the empty last success, the order, the cells, the table, its heading in the email, and its place in the any-rows
condition. Run by `pnpm test:flows`, and so by `pnpm check`.
