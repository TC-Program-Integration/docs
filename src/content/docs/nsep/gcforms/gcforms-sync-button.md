---
title: "Sync GC Forms now: the button and its dialog"
sidebar:
  label: "Sync button"
---

> **For:** the NSEP lead and the Program Integration team. **Result:** a user can ask for a GC Forms sync now, from
> the GC Forms form register, and see how it went, without waiting for the timer.

## What it does

The button opens a dialog. The dialog says what will be synced, and a **Start sync** button writes one row to the
GC Forms sync log (`nopspi_gcformssynclog`): trigger **Manual**, status **Requested**, and the form it was asked for
when the button was pressed on one form. The sync Function picks the row up, runs, and writes the result into the same
row. The dialog reads that row every 3 seconds, for up to 3 minutes, and shows:

| Status on the row | What the dialog says |
|---|---|
| Requested or Running | "Sync running…" with a spinner |
| Succeeded | "Sync finished." with the counts |
| Partial | "Sync finished with problems." with the counts |
| Failed | "The sync failed." with the counts and the summary |
| Skipped | "A sync is already running. Try again in a few minutes." (only after the request waited 10 minutes for a run that held the lock) |
| No final status after 3 minutes | "The sync is taking longer than usual. Check the GC Forms sync log later." |

The counts are the forms read, the submissions received, confirmed, with problems, and the errors. Under them come the
other lines of the summary the run wrote, with no answers and no personal data: the warnings, the files stored without
an MD5 check and the error kinds (in the dialog's language, and left out at 0), and the run's notes as written. The run
writes each count line of its summary in English then French ("Forms read / Formulaires lus : 3"), so the sync log
reads in either language; the dialog does not repeat those lines (`logic/summary.ts`). **Open the sync log** opens the row itself.

Closing the dialog stops the reads. A read that fails shows "The sync status could not be read. Check the GC Forms sync
log later." and the details go to the browser console.

The dialog speaks the user's language: a French-speaking user sees it titled "Synchroniser Formulaires GC", with
**Lancer la synchronisation** and every message above in French. The words are in
`src/features/gcforms-sync/logic/words.ts`. The button itself is **Synchroniser** in French (a longer label is cut short
on the command bar); the label is set in dev with SetLocLabels on the two `nopspi_gcformssync_open*` app actions.

## Who can use it

The access control is the **Create** privilege on the GC Forms sync log table: a user who cannot create a row cannot
start a sync, and the dialog says it could not be started.

The button is shown to the security roles **NSEP Lead** and **NSEP Integration** (the list is `buttonRoles` in the
feature's `config.ts`). The enable rule is the custom rule `GcformsSync.canSync`, which reads the signed-in user's roles
from the app (`currentUserHasRole` in the core, roles through a team included). It only hides the button: a user who
somehow opens the dialog without the Create privilege still cannot start a sync.

## Where the button is

| Location | Table | Command | What it syncs |
|---|---|---|---|
| Form (the GC Forms form register) | `nopspi_gcformsform` | `GcformsSync.open`, parameter `PrimaryControl` | that form only |
| Main grid (the register's list) | `nopspi_gcformsform` | `GcformsSync.openAll`, no parameter | every active form |

Both are the **Sync GC Forms now** button, with the library `nopspi_gcforms_sync_command.js` (the prefix is the one in
`webresources.config.mjs`) and the enable rule `GcformsSync.canSync` (no parameter). `pnpm build` writes them to
`dist/deploy.json`; the [Command Buttons tool](/docs/guide/8-reference/tools/command-buttons/) creates them in the app. The
command's PascalCase name comes from the feature name (`gcforms-sync`), so it is `GcformsSync`, not `GcFormsSync`.

## Register it in the app

1. Build and push the web resources (`pnpm build`, then the Web Resources Manager). The library is
   `nopspi_gcforms_sync_command.js`, the page is `nopspi_gcforms_sync_page.html`.
2. In XrmToolBox, run Command Buttons, pick the `dist` folder, and publish the **Sync GC Forms now** button for the
   GC Forms form register, on the form and on the main grid, each with the enable rule `GcformsSync.canSync`.
3. Reload the app. Open a GC Forms form from the register, press **Sync GC Forms now**, and check the dialog shows
   "Only the form ... will be synced." Then press the grid button and check it shows "All active forms will be synced."
4. Sign in as a user without either role and check neither button shows.

## What it writes

| Column | Value |
|---|---|
| Name | given by Dataverse (`SYNC-000001`...) |
| Trigger | Manual |
| Status | Requested |
| Form | the register row the button was pressed on (`nopspi_FormId@odata.bind`); empty for a sync of every form |

The trigger and status values are read from the table's metadata when the dialog opens, by their labels, so the code
holds no option numbers. The schema check (`pnpm test:dataverse`) fails if those labels change.

## Checks

- Unit tests: `test/unit/gcforms-sync*.test.ts(x)`: the messages and status rules, the page's scope, the request, the
  running and result views, the timeout, the read error, the stop on close, and the command.
- Browser test: `test/e2e/gcforms-sync.spec.ts`: start, running, then the result, on the mock Dataverse.

## Still to do

- Publish the two buttons and the enable rule in the dev app (steps above). Nothing in the code is left.
