---
title: "Next step on forms"
---

> **For:** the NSEP team and whoever maintains the app. **Result:** a record's form says, in a panel at the top of its
> first tab, what happens next for the record in its status and who does it, and warns about what needs fixing.

## What the user sees

A form with the **Next step panel** shows one card at the top of its first tab:

- **The status** as its badge, in the colour the Help pane gives it.
- **Next:** what happens next, then **who** does it (the role, in a grey chip).
- **Development** (or **Practice**): a dashed tag in dev and in the practice environment, never in production.
- **Help:** opens the page's Help pane, as the Help button does.
- **Warnings**, one line each, with a link to the field to fix. The link opens the tab that holds the field:

| Warning | When | Link |
|---|---|---|
| "Intake found 2 issues to fix" | A request whose Intake issues is not empty (one issue per line). | Show the issues |
| "The TC ID is temporary (NEW-)…" | A simulator whose TC ID starts with `NEW-`. | Go to TC ID |

A record with no next step (a finished one, a new one) and nothing to fix shows no panel: the form script hides the
panel's whole section, so the form has no empty card at its top, and shows it again (giving the panel its form) as soon
as the record has something to say (`command/panelSection.ts`). The panel's theme follows the app around it, not the
user's display preference: it reads the colour the app paints behind it and is light in a light app, so it never shows
as a dark card in a white form, and dark only in a dark app (`page/appTheme.ts`). The contrast preference still applies.
The panel follows the record: it changes
when the status or a warning's column is changed on the form, and again after a save or a refresh, since the flows may
have moved the record on. A new record shows no next step. The text is in the user's language.

The panel is on the first tab only (a web resource sits in one tab). A form **without** the panel shows the same
things in **one** notification bar at its top, separated by `|`: the next step, the warnings, and the environment note
("This is the development environment: what is done here does not count as real work."). It is one bar on purpose: the
app folds two or more into "You have N notifications", which would hide the next step.

The practice environment, once chosen ([Practice environment](/docs/internal/nsep/operations/practice-environment/)), is added to
`practiceHosts` in `config.ts`. acc is not listed: it holds the data in use today.

## Where the text comes from

The next step is not written twice: it is the `next` and `who` of the status in the table's Help topic
(`src/features/help/content/`), found by the status's stored `value` ([The Help button and its pane](/docs/internal/nsep/foundation/help-pane/)).
Changing a status's next step in the Help topic changes the bar too.

The column read for each table is in `src/features/next-step/config.ts`:

| Table | Column |
|---|---|
| `nopspi_request`, `nopspi_simulator`, `nopspi_evaluation`, `nopspi_planchange` | `statuscode` (status reason) |
| `nopspi_qtgsubmission` | `nopspi_outcome` (empty is an open review) |
| `nopspi_requestdocument`, `nopspi_gcformssubmission` | `nopspi_status` |

The column must be on the form (it can be hidden) for the panel or the bar to read it. The logic is `logic/nextStep.ts`
and `logic/panel.ts`, tested in `test/unit/next-step-logic.test.ts`; the form script is `command/index.ts`, tested in
`test/unit/next-step-command.test.ts`; the panel is `page/` (`NextStepPanel.tsx`), tested in
`test/unit/next-step-panel.test.tsx`.

The form script gives the panel its form: on load it finds the panel's control, gets the frame's window
(`getContentWindow`) and leaves the form context on it (`logic/link.ts`). The panel reads the form from there and adds
its own change handlers. The frame can still be loading its page when the form script runs, and the window it got is
then replaced, form and all. A refresh or a save can also load the panel's page again after it has the form. So the
form script looks at the frame's window every half second for 10 seconds and gives the form to any window that has not
marked that it has it (`deliverForm`), and starts again after each refresh or save (`form.data.addOnLoad`). Without
this, the panel stayed empty on some forms (seen on the simulator) and after Refresh (seen on a request in French).

## Deploy

The feature is two web resources: the form script `nopspi_next_step_command.js` (global `NextStep`) and the panel
`nopspi_next_step_page.html` (with its `.js` and `.css`). Upload them with the Web Resources Manager
(`webresources.links.xml`). The Command Buttons tool does not register form events, so each main form gets them once, in
the form designer or in its FormXml:

1. Form libraries: add `nopspi_next_step_command.js`.
2. Events, On Load: function `NextStep.onLoad`, **Pass execution context as first parameter** on.
3. The panel: a new one-column section at the top of the first tab, label hidden, holding the web resource
   `nopspi_next_step_page.html` with the name **`WebResource_nsepnextstep`** (the name the script looks for), label
   hidden, no border, no scrolling, 2 rows high (98 pixels: the panel with a warning is about 85).
4. Save and publish.

Forms that have it in dev: the main forms of the seven tables above. Forms live in dev and reach test and production
with the NSEP solution exported from dev; they are not kept in the repo.
