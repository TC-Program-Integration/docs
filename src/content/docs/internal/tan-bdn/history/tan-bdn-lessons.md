---
title: "Lessons from TAN-BDN"
---

> **For:** understanding why the starter works the way it does. This is history: the rules
> that came out of it are in [conventions](/docs/internal/guide/8-reference/project/conventions/).

The starter was extracted from the TAN-BDN project (a travel request dialog, its approver
detection, and a SharePoint-to-Dataverse sync flow). This page records what it taught.

## Web resources

TAN-BDN's dialog settled these practices, which the starter now builds in:

| Practice | Where it lives now |
|---|---|
| Choice options are loaded from metadata, never typed in the code (a decision during TAN-BDN). | `Metadata.columnOptions`, the `choice` field spec; compared values listed in `schema.ts` |
| Entity set names are read, not guessed: custom tables have plurals like `nopspi_approverses`. | `Metadata.recordPath` |
| Every Dataverse name in one config object. | `config.ts` per feature |
| The dialog was checked against dev with read-only queries before each change. | `pnpm dv:q`, `schema.ts`, `pnpm test:dataverse` |
| The dialog was developed and tested on a mock Xrm instead of publishing each change. | the preview, the mock, unit and browser tests |
| Approver detection was split from the UI that shows it, so each could be tested. | `rules.ts` and the page component; reusable UI in `src/ui` |

## The Acting sync flow

| What happened | What the starter does now |
|---|---|
| The run failed and Copilot's summary did not say which row or why. | `catch()` on each write and `terminate_with_list()` put every problem, with the row and Dataverse's message, in the run's error. |
| SharePoint date-only columns arrive as local dates without a time zone (`2026-07-27T00:00:00.0000000`); `convertFromUtc` failed on them. | Use `formatDateTime(x, 'yyyy-MM-dd')`; noted in `sharepoint_items`. |
| Person and Choice columns have nested shapes. | A Person column is `item?['Name']?['Email']`, a Choice column `item?['Column']?['Value']`, the item id `item?['ID']`. Internal names can differ from display names: read the list's fields. |
| The last step failed with "The following functions could not be evaluated: variables". | A Terminate cannot evaluate `variables()` in its message. `terminate_with_list()` joins the list in a Compose first and terminates with that output; `check()` now rejects `variables()` inside a Terminate. |
| The solution import failed with "Invalid character specified for publisher unique name". | The publisher in a solution is the **unique name**; `Solution.validate` rejects a display name. |
| Rows typed by hand had wrong SharePoint ids, and matching on them corrupted 10 of 15 rows. | Let the sync create rows; do not hand-enter keys it matches on. The fix was to delete those rows (after checking only system tables referenced them) and let the flow recreate them. |
| Removing a row in SharePoint should not delete history in Dataverse. | Rows removed at the source are deactivated. |
| Dev and prod needed the same flow. | One definition; only the connections differ, chosen at import. |
| The main loop appends to a shared variable. | It runs one item at a time (`concurrency=1`). |

## Access

The organization's Conditional Access blocks device-code sign-in and unapproved apps. Tools were
built on pac only, read-only, and the proposed team-wide fix is in
[access and security](/docs/internal/guide/9-help/access-and-security/#the-proper-fix-for-team-access).
pac has no row-delete command; deletes are done in the app.
