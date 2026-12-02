---
title: "The Help button and its pane"
sidebar:
  label: "Help button and pane"
---

> **For:** the NSEP team and whoever maintains the app. **Result:** every page that has help shows a **Help** button.
> It opens a pane beside the form or view, with short, plain help for that page, in English or French.

## What the user sees

The **Help** button is on the command bar of the form and of the views of each table that has help. It opens a side
pane on the right, next to the record, so the user can read the steps while doing them. The pane shows:

- what the page is, in one or two sentences;
- a warning, when there is a point people must not miss;
- the steps, in order;
- the statuses or fields of the page and what each means;
- **Watch how**: short videos of the page in use, when the topic has any (the player loads only when one is picked);
- **When something looks wrong**: situations and what to do;
- **Still need help?**: the Program Integration team;
- **More help**, at the foot of every page: the guides **Glossary** (the words of the app and of the program),
  **Coming from the old tools** (where each thing of the request tracker, the planning app and the first NSEP app is
  now) and **What's new** (the changes of each release), and **Report a problem** (a short form that sends the page
  and the record with the message). A guide replaces the page's help in the pane, with **Back to the help for this
  page** above its title.

On a form, the button also passes the record's id and status reason to the pane (`table`, `id`, `status` in its data
parameter), for the page's own use; on a view only the table is passed.

The pane opens in the user's language (French for a French-speaking user) and has a switch to the other language. The
app has one Help pane: pressing **Help** on another page shows that page's help in the same pane.

**The open pane follows the user.** Once a second it reads the app's address (`page/useFollowPage.ts`,
`logic/followPage.ts`): a form or a view gives its table (and the record's id on a form), and the Calendar and My work
give their topic keys (`HelpConfig.pages`). When that is another page, the pane shows its help from the top, and on a
form it reads the record's status reason for **Report a problem**. A page it cannot name (a dashboard, another web
resource) leaves the pane as it is. A guide or the report form stays open when the page changes; **Back** then leads
to the new page's help. The check interval is `HelpConfig.followEveryMs` (1000 ms).

## Help for the reader's role

Each person sees the help for what they can do. A step, status, field, problem, warning or video can be marked
with the NSEP roles it is for (`roles: ["lead"]`; the warning's are `warningRoles`). The pane reads the signed-in
user's security roles, with those of their teams (NSEP Lead, NSEP Evaluator, NSEP Reader, NSEP Integration, named in
`src/features/help/config.ts`; My work reads the same list), and leaves out what is for other roles. Under the summary
it says "Help for your role: Evaluator." with **Show everything** (and back, **Show only my role**), so nobody is left
wondering about a part they do not see. A piece with no roles is for everyone; a user with no NSEP role (an
administrator) sees everything, with no note.

The My work topic marks each card with the roles that have it; a test checks that they match the cards of the page.
The logic is `logic/audience.ts`, tested in `test/unit/help-audience.test.tsx`.

## The pages that have help

| Table | Help topic |
|---|---|
| `nopspi_request` | A request from the Letter of Intent to the evaluation; each status with its next step and who does it |
| `nopspi_qtgsubmission` | Reviewing a QTG; the outcome (none yet, Accepted, Changes required) |
| `nopspi_requestdocument` | A received file: Stored, Quarantined, Integrity failed |
| `nopspi_simulator` | The device, its NEW- TC ID, its statuses and evaluation cycle |
| `nopspi_simulatorcontact` | One contact per role |
| `nopspi_evaluation` | Running an evaluation; the eight stages with their next step |
| `nopspi_evaluationreport` | The report and its FSTD Qualification Profile |
| `nopspi_scheduleentry` | One calendar entry; change it in the Calendar |
| `nopspi_planchange` | A draft of the Calendar: Draft, Applied, Discarded, Stale |
| `nopspi_servicestandard` | The deadline rules in working days |
| `nopspi_calendarsetting` | The rules of the Calendar |
| `nopspi_aircrafttype`, `nopspi_icaoaircrafttype`, `nopspi_qualificationbasis` | The reference lists |
| `nopspi_evaluationperiod`, `nopspi_certificateextension` | Evaluation periods and certificate extensions (`evaluation-periods.ts`) |
| `nopspi_intakeform` | The intake form, its statuses, and how a change reaches GC Forms |
| `nopspi_intakepage` | A page: Next page, Last page and routes |
| `nopspi_intakequestion` | A question: texts, kind, locked ids |
| `nopspi_intakeroute` | A route: on page, answer, go to page |
| `nopspi_intakechoice` | An option, and why renaming one needs the intake flow's label list updated |
| `nopspi_gcformsform` | The GC Forms form register and Sync GC Forms now |
| `nopspi_gcformssynclog` | The sync log: statuses and counts |
| `nopspi_gcformssubmission` | A staged submission: statuses, and how to run a failed one again |

A page without a topic shows "There is no help for this page yet."

Two pages that are not a table's form or view have their own Help button, which opens the same pane on their topic
(`pageTopics` in `content/index.ts`, opened with `showHelp(pageHelpData(key))` from `command/pane.ts`):

| Page | Key | Help topic |
|---|---|---|
| Calendar (the Schedule page) | `schedule` | Planning with drafts and Save plan changes; the question mark in its header |
| My work (the home page) | `my-work` | The cards of each role |

## Add or change help

The help is code, in `src/features/help/content/`: one file per table, each with an `en` and a `fr` topic of the same
shape (`logic/types.ts`). To add a page:

1. Add a file next to the others, and a line for its table in `content/index.ts`.
2. Add the table to `helpTables` in `webresources.config.mjs`: that puts a Help button on its form and on its views.
3. Run `pnpm build`, upload the web resources and create the buttons (below).

The tests (`test/unit/help-content.test.ts`) check that every topic has the same steps, terms, problems and videos in
both languages, with no empty text, and that every table with a Help button has a topic and the other way round.

A status can carry its stored `value`, its `next` step and `who` does it; a status with a next step must have a value.
A video is `{ title, embedUrl, minutes }`, with the SharePoint embed address of the file in that language; the
title and address differ by language, the length is the same. The guides are in `content/extra/` (one file each,
listed in `content/extra/index.ts`) and follow the same rules.

Write for someone who has never seen the page: the names on screen, the steps in order, what to do when it goes
wrong. Leave out how it is built; that belongs in the other pages of these docs.

## Videos

The short videos are listed in `src/features/help/content/videos.ts` (joining `videos-work.ts`, `videos-roles.ts` and
`videos-gcforms.ts`): for each clip, its file name, the topics that show it, its titles in both languages, its length,
the roles it is for, and the SharePoint embed address of its English and of its French file. A clip with an empty
address is not shown, so a clip appears in **Watch how** once both files are uploaded and their addresses filled in.
The clips come from the recorded demos, one task each (about 1 minute), narrated: the English file shows the app in
English with an English voice, the French file shows the app in French with a French voice, and the pane plays the
file of its own language.

The 28 clips (56 files) are on the NSEP SharePoint site, in **Documents > General > NSEP app help
videos**, so everyone in the NSEP team can play them (uploaded 2026-11-29). Each file is named
`nsep-NN-<topic>-en.mp4` or `…-fr.mp4` and listed by its **UniqueId**; the pane plays
`…/_layouts/15/embed.aspx?UniqueId=<id>`, only when the person picks the video.

To add one: upload the two MP4s to that folder, read their UniqueIds (the file's details, the address of
**Share > Embed**, or the folder's `_api/web/GetFolderByServerRelativeUrl(...)/Files`), and add a
`clip([enId, frId], ...)` entry. To replace a clip, upload the new file over the old one under the same name: the
UniqueId stays, so nothing in the code changes.

| File | Shown on |
|---|---|
| `nsep-01` to `nsep-03` | Request (from GC Forms, by email, accept); `nsep-01` also on Simulator |
| `nsep-04` | Request, Evaluation (schedule) |
| `nsep-05` | QTG submission, Request (add) |
| `nsep-06` to `nsep-08` | QTG submission (changes required, resubmitted, accepted); `nsep-07` also on Request |
| `nsep-09` | Calendar, Evaluation, Schedule entry, Plan change (plan) |
| `nsep-10` | Evaluation, Simulator (complete) |
| `nsep-11` | Evaluation report, Evaluation, Simulator (report and profile) |
| `nsep-12` | My work, Simulator (a tour of the app) |
| `nsep-13` | GC Forms submission, Request (an operator fills in the form) |
| `nsep-14` to `nsep-16` | GC Forms form, sync log and submission; `nsep-16` also on Request document (troubleshooting) |
| `nsep-17` | Intake form, page, question, route and option (the form as data) |
| `nsep-18` to `nsep-21` | Intake form and question (editing, publishing and checking it) |
| `nsep-22` | My work, for Program Integration only (the home page as that team sees it) |
| `nsep-23` | Request, Evaluation, Simulator, QTG submission, Request document, GC Forms submission, Plan change, My work (the Next step panel on every record) |
| `nsep-24` | My work, Calendar, Request (how to use Help) |
| `nsep-25` | My work, Request (Report a problem) |
| `nsep-26` to `nsep-28` | My work, for a lead, an evaluator and a reader (each shown only to that role) |

The clips were recorded on 2026-11-28 and 2026-11-29 with the demo harness (`.playwright-mcp/demo`, scenes `n01` to
`n21` and `m01` to `m07`), once in each language, after the features reached dev.
## Deploy

The feature is five web resources: `nopspi_help_command.js`, `nopspi_help_page.html`, `nopspi_help_page.js`,
`nopspi_help_page.css` and the button's icon `nopspi_help_icon.svg` (a question mark in a circle, kept as
`src/features/help/images/icon.svg`; the build copies it into `dist/`). Upload them with the Web Resources Manager
(`webresources.links.xml`). The buttons are in `dist/deploy.json`; create them with the Command Buttons tool:

| Where | Function | Parameter |
|---|---|---|
| Main form | `Help.open` | PrimaryControl |
| Main grid | `Help.openFromView` | PrimaryControl |

The two functions do the same thing; the grid has its own name so the form and grid buttons of a table get different
command names. The page opens in the side pane `nsepHelp` (`Xrm.App.sidePanes`), 420 pixels wide.

The Command Buttons tool sets only a font icon, so the SVG icon is set on each Help button separately: in the command
designer (Icon > Use web resource > `nopspi_help_icon.svg`), or by setting the button's `iconwebresourceid`. The Help
buttons have no `icon` in `webresources.config.mjs`, so the tool leaves that icon alone.
