---
title: "Acting assignments sync (SharePoint to Dataverse): The flow, dev and prod, and later"
sidebar:
  label: "The flow, dev and prod, and later"
---

> Part 3 of 3 of [Acting assignments sync (SharePoint to Dataverse)](/docs/internal/tan-bdn/acting-sync/).

## Flow 1: SharePoint to Dataverse (runs in prod)

It lives in a **solution** with a **connection reference** for SharePoint and one for Dataverse, so
the same flow runs in dev and prod unchanged (see "Dev and prod"). The site and list are
fixed in the flow; both environments read the same list.

1. **Recurrence**: once a day (`recurrence("Day", 1)` in `flow.py`). The list is small (about 15
   items so far), so a daily full sync is enough. The code does not pin the time of day; set it in
   Power Automate if the run should start at a fixed hour.
2. **Get items** (SharePoint): site `<site>`, list Acting Table. Settings: pagination
   on, threshold 5000. No filter: the list is small and a full read is what lets the flow notice
   edits and deletions.
3. **List synced rows** (Dataverse, `nopspi_actingassignments`): select the key,
   `nopspi_sharepointitemid` and `statecode`, filter `nopspi_sharepointitemid ne null`. Used to
   compare and to find deletions.
4. **For each SharePoint item** (`For_each_SharePoint_item`, concurrency 1: every row appends to the
   shared Not matched and Write errors lists, so it must not be raised):
   1. **Approver** (`Find_approver`): List rows on `nopspi_approvers`, row count 1, filter
      `nopspi_name eq '<position title>' and statecode eq 0`. Position Title is a Choice column, so
      its text is under `Value`. The choices match the approver names exactly, so no mapping table
      is needed.
   2. **User** (see "User match" below): `Find_user_by_email`
      (`internalemailaddress eq '<lower-case email>' and isdisabled eq false`), then
      `Find_user_by_name` (`fullname eq '<display name>' and isdisabled eq false`, row count 2).
      `Matched_user` picks the email match, else the name match when exactly one user has that name.
      Name of Actor is a Person column whose internal name is `Name`; its display name is
      `Name/DisplayName`. An empty Person or Choice column becomes `'-'`, which matches nothing, so
      the item goes to Not matched instead of failing.
   3. **Dates**, as calendar days: `formatDateTime(<column>, 'yyyy-MM-dd')` for Start Date and End
      Date, or `null` when the column is empty (an item with no end date never ends). The connector
      returns these date-only columns as local dates with no time zone
      (`2026-07-27T00:00:00.0000000`), so they must not go through `convertFromUtc`.
   4. **Update or add**: when both the approver and the user were found, `Existing_row` (a Filter
      array on the rows from step 3) finds the row with this SharePoint ID. Update it when found, else
      Add a new row. Set: `nopspi_position` (`nopspi_approverses(<id>)`), `nopspi_actor`
      (`systemusers(<id>)`), `nopspi_startdate`, `nopspi_enddate` and `nopspi_actingassignment` =
      `<position title> - <user full name>`. When the position or user is not found, nothing is
      written for the item: it is added to the "Not matched" list and its existing active row, if any,
      is deactivated (`Deactivate_stale_row`), so an old assignment does not stay active.
   5. **State**: if end date < today, that is
      `less(<end date>, formatDateTime(convertFromUtc(utcNow(), 'Eastern Standard Time'), 'yyyy-MM-dd'))`,
      set statecode 1 / statuscode 2 (Inactive); otherwise statecode 0 / statuscode 1. A new row is
      active already, so `Set_state_of_new_row` runs only when the new row has ended.
5. **Deletions**: `SharePoint_IDs` (a Select) collects the IDs, and `Rows_removed_from_SharePoint`
   keeps the active Dataverse rows from step 3 whose `nopspi_sharepointitemid` is not among them.
   `Deactivate_removed_rows` deactivates them (never deletes, so the history stays). If SharePoint
   returned no items at all, nothing is deactivated; when Dataverse still has synced rows, a line
   "Removals skipped" goes to the Write errors list, so a failed or empty read cannot wipe the table.
6. **Not matched**: a row whose position or user is not found is added to the "Not matched" list.
   The run still succeeds; the run history shows the list as a warning (the `Warning_not_matched`
   output), one line per item (SharePoint ID, Position Title, name, email, what was not found).
7. **Write errors**: if a row update, add, state change or deactivation fails, its Dataverse error
   is added to the "Write errors" list. If that list is not empty, the run ends as Failed with one
   line per item, Power Automate emails the owner its usual failure notice, and the run history
   shows the list. The Not matched warning is still produced first.

Unmatched items and failed writes on one row do not stop the others from syncing.

## The code

```
flows/
  acting-sync-daily/flow.py        flow 1: runs once a day
  acting-sync-on-change/flow.py    flow 2: runs when an Acting Table item is created or edited
  lib/
    acting_sync/                   the code both flows share
      settings.py
      expressions.py
      steps/ prepare_run.py, find_approver_and_user.py, write_acting_row.py,
             process_one_item.py, deactivate_removed_rows.py, report_problems.py
      tests/ test_daily.py, test_on_change.py
```

The two `flow.py` files only declare their flow: name, trigger and the order of the steps. Each flow
folder holds only its `flow.py`, because `pnpm flows:build` builds every `flows/<name>/flow.py`. The
code behind a flow lives in `flows/lib/<feature>/`, a Python package with no `flow.py`, so the build
skips it. Its folder is named after the feature, not the flow, because two flows share this one.

| File in `flows/lib/acting_sync/` | What it holds |
|---|---|
| `settings.py` | Where the data comes from and goes to |
| `expressions.py` | Action names and the expressions the steps share |
| `steps/prepare_run.py` | Today, the two problem lists, the data to compare |
| `steps/find_approver_and_user.py` | Find the approver and the user (email first, then name) |
| `steps/write_acting_row.py` | Update or create the Dataverse row |
| `steps/process_one_item.py` | What happens to one SharePoint row; the loop over all rows or over the one changed row |
| `steps/deactivate_removed_rows.py` | Deactivate rows deleted in SharePoint (with the empty-read guard) and the old row of an unmatched item |
| `steps/report_problems.py` | Warn about unmatched rows; end the run as Failed on write errors |
| `tests/test_daily.py`, `tests/test_on_change.py` | The tests of each flow |

`chain()` writes the run order into each action, so a step that a flow puts in its top-level chain
is a function (`today()`, `if_write_errors()`...) that builds a new action on every call; the two
flows never share one. A test loads both flows in either order.

Patterns worth copying:

- Every action has a Python name (a variable, or a function for a shared top-level step); `chain()` lists them in run order.
- `catch()` on each write, so one bad row does not stop the loop. `terminate_with_list()` at the end
  puts every write error in the run's error message.
- Rows deleted in the source are deactivated, never deleted, and only when the source read returned items.
- Date-only SharePoint columns are kept as dates (`formatDateTime`), not converted from UTC.

## Dev and prod

The recommended setup avoids a second "dev to prod" flow:

- The flow lives in the solution. The solution goes to both dev and prod; each environment runs
  its own copy against the same SharePoint list. Dev and prod then always hold the same acting
  data without copying between environments, and nothing in dev can write to prod.
- If dev must not read the live list, change `SITE` and `LIST` in flows/lib/acting_sync/settings.py for a test copy and push that build to dev.

The alternative, a flow that copies prod rows into dev, needs a connection with rights in both
environments and has to remap every lookup id (approvers and users differ between environments),
which is what makes it fragile.

## Who the flow runs as

The flow uses its owner's SharePoint and Dataverse connections. Make the owner a service account or
the team that owns the solution, not a student who will leave, and give it read on the list and
create/update on `nopspi_actingassignments` only.

## SharePoint list

Site `https://<tenant>.sharepoint.com/sites/<site>`, list `Acting Table`
(its id is in the flow's settings).

| Column | Internal name | Type | In the flow |
|---|---|---|---|
| Title | `Title` | Text | `items('For_each_SharePoint_item')?['Title']` |
| Name of Actor | `Name` | Person | `?['Name']?['Email']` |
| Position Title | `PositionTitle` | Choice | `?['PositionTitle']?['Value']` |
| Start Date | `StartDate` | Date | `?['StartDate']` |
| End Date | `EndDate` | Date | `?['EndDate']` |
| Comments | `Comments` | Multiple lines | `?['Comments']` |

To list them again:
`https://<tenant>.sharepoint.com/sites/<site>/_api/web/lists/getbytitle('Acting%20Table')/fields?$filter=Hidden%20eq%20false%20and%20ReadOnlyField%20eq%20false&$select=Title,InternalName,TypeAsString`

## Flow 2: when an item is created or edited

The list is typed by hand and edited all the time, so waiting for the daily run could leave an
active entry unknown to the dialog. `flows/acting-sync-on-change/flow.py` closes that gap:

- **Trigger**: SharePoint "when an item is created or modified" on the same list, one run at a time.
- **Steps**: the same as flow 1 for one item (`For_each_SharePoint_item` over `createArray(triggerBody())`):
  find the approver and user, update or add the row, set the state, add to Not matched, deactivate the
  old row of an item that no longer matches. Same warning and Failed-run rules.
- **Not in it**: deletions. A deleted item fires no trigger, and an entry that ends fires none either.
  Flow 1 stays as the daily safety net for both, so keep it.
- Its connection references are `nopspi_ActingSyncOnChangeSharePoint` and `nopspi_ActingSyncOnChangeDataverse`;
  link them to the same service account as flow 1 when you import the solution.

## Using it in the dialog

The approvers table is never changed, so there is nothing to put back when an acting entry ends. The
dialog reads the acting rows when it detects the approver (`logic/acting.ts`): an active row for the
approver whose start day ≤ today ≤ end day (an empty end day is open; when several qualify, the one
that started last). The hint under "Whose approval are you seeking?" then adds
`Currently acting: Orsolya Szent-Imrey until 2026-07-06.` and the detection trace says the same. The
selected approver stays the one in the approvers table; if the acting rows cannot be read, the
approver is still found and the trace says so. Approval flows that must route to the acting person
read `nopspi_actingassignments` the same way.

## Flow definition (JSON)

`flow.json` (in the project repo) is the flow as Power Automate stores it. It is **generated** by
`pnpm flows:build` from `flows/acting-sync-daily/flow.py` (the same file is written to
`flows/out/ActingSync/flow.json`), and it is what the Flows as Code plugin pushes to update the
flow without importing the whole solution. A test (`flows/lib/acting_sync/tests/test_daily.py`) fails when this copy
differs from what the code builds, so it never goes stale: after changing the flow, run
`pnpm flows:build` and copy `flows/out/ActingSync/flow.json` here.

---

**Previous:** [Quick start: push the flow](/docs/internal/tan-bdn/acting-sync/02-quick-start/)
