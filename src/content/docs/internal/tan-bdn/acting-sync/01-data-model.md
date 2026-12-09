---
title: "Acting assignments sync (SharePoint to Dataverse): Source, Dataverse table and user match"
sidebar:
  label: "Source, Dataverse table and user match"
---

> Part 1 of 3 of [Acting assignments sync (SharePoint to Dataverse)](/docs/internal/tan-bdn/acting-sync/).

## Dataverse table

`nopspi_actingassignments` already has everything the sync needs (checked in dev on 2026-10-23 with a
read-only query). It holds 15 rows with SharePoint IDs. Fourteen were created on 2026-10-08 by the
developer's account, during the first sync runs. One (SharePoint ID 33, "Doe, Jane") was typed
by hand by another user the same day, and has no position. The sync
updates the rows it created in place, so it does not duplicate them.

| Column | Type | Filled from |
|---|---|---|
| `nopspi_sharepointitemid` | Whole number, the sync key | ID |
| `nopspi_position` | Lookup to `nopspi_approvers` | Position Title (exact name match) |
| `nopspi_actor` | Lookup to user | Name of Actor (email match) |
| `nopspi_startdate` / `nopspi_enddate` | Date only | Start Date / End Date |
| `nopspi_actingassignment` | Primary name | `<Position Title> - <user full name>`, as today, e.g. `TDG Inland - Szent-Imrey, Orsolya (TC/TC)` |
| `statecode` / `statuscode` | State | End date (see above) |

All seven Position Title values in the list (ANS Chief, Flight Ops Chief, Foreign Ops Chief,
Maintenance Chief, Program Integration Manager, TDG Coastal, TDG Inland) have an approver with that
exact name, so the position match works as is.

Findings in the current data (dev, 2026-10-23):
- All 15 rows are Inactive. Every end date is before today, so the daily run has deactivated them, as intended.
- The one row with no position is "Doe, Jane" (SharePoint ID 33). Its name has no position title.
- No Dataverse user has the email `john.smith@example.gc.ca`, and none is named "John Smith"
  (the closest, "John Alexander Smith", has another email). An ANS Chief entry for that person
  therefore cannot be matched: it goes to the Not matched list, and its existing active row, if any, is
  deactivated. Fixing the email in SharePoint or the name in Dataverse is the only way to match it.

## User match

A person in the SharePoint list can have an email that no Dataverse user has (the ANS Chief entry for
`john.smith@example.gc.ca` is one). The flow therefore resolves the actor in two steps:

1. **By email**: the user whose `internalemailaddress` equals the person's email.
2. **By name**, only when no user has that email: the user whose `fullname` equals the person's
   display name, and only when exactly one user has that name. Two users with the same name count as
   not matched, so a row is never attached to the wrong person.

If both fail, the row is skipped and added to the "Not matched" list. The run still succeeds; the
list is a warning in the run history (the `Warning_not_matched` output), with, for each such row: the
item ID, the position, the person's name and email, and how many users the name matched
(`no user with this email, and 0 with this name`). Fix the email in SharePoint or the user in
Dataverse and the next daily run picks the row up.

One line of that warning, with made-up values:

```text
Not matched: item 42, position "Program lead", person "Jane Doe" <jane.doe@example.org>, no user with this email, and 0 with this name
```

In `flows/lib/acting_sync/steps/find_approver_and_user.py` the lookups are `find_user_by_email` and `find_user_by_name`; the
Compose `Matched_user` holds the chosen row and `Matched_by` says `email`, `name` or `none`.

---

**Previous:** [Acting assignments sync (SharePoint to Dataverse)](/docs/internal/tan-bdn/acting-sync/) · **Next:** [Quick start: push the flow](/docs/internal/tan-bdn/acting-sync/02-quick-start/)
