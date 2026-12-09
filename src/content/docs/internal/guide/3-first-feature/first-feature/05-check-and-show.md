---
title: "Your first feature: 5. Check it and show it"
sidebar:
  label: "Check it and show it"
---

> Part 5 of 6 of [Your first feature](/docs/internal/guide/3-first-feature/first-feature/). Steps 8 and 9.

## Step 8. Run the check

```powershell
pnpm first-feature:check          # both parts (32 checks)
pnpm first-feature:check --web    # part 1 only: dialog, component, web tests and build (21 checks)
pnpm first-feature:check --flow   # part 2 only: alert flow, flow checks and flow build (11 checks)
```

(`pnpm first-feature:check some-other-name` checks a feature with a different name; the flow folder is
always `flows/callback-alert/`. `--flow` works without Part 1: it uses `<prefix>_callbackrequest`
from `flows/solution.json`, or pass `--table <name>`.) It does two things, in order.

**1. Your files.** It looks at the files and prints `ok` or `TODO` with what to do:

```text
  ok   src/features/callback-request/ has all its files
  TODO page/fields.ts is your own
         -> describe the exercise's fields
```

It cannot judge your code. It notices what is missing or still the scaffold:

| It looks for | Step |
|---|---|
| all the feature's files, and the feature in `features` of `webresources.config.mjs` | 2 |
| the button in `buttons` of `webresources.config.mjs`; `config.ts` pointing at a table other than the scaffold's; that table in both mock data files | 3 |
| `rules.ts`, `fields.ts` and the page changed from the scaffold by more than a few lines of code | 4 |
| at least 5 more unit tests than the scaffold has (counted across `test/unit/<name>*.test.ts(x)`, excluding `CharCounter`); a browser test of your own | 5 |
| `CharCounter` in the feature's `page/char-counter/`, used by the page, with its own test | 6 |
| `flows/callback-alert/flow.py` with the trigger on your table and its filter, both `GetItem` reads, the email, `NoOwnerEmail`, and a try/catch; at least 5 tests in `flows/tests/test_callback_alert.py` | 7 |

Fix the TODO lines first.

**2. Quality checks**, only when the files are all `ok`: formatting, the linter, the type check, the unit
tests with their coverage floor, the browser test of your feature, the flow checks and tests, the flow
build, and the web resources build (which must produce your page in `dist/`). A failed one shows the
end of its output; fix it and run the check again.

It ends with one line:

```text
READY. 32 checks passed.
```

or `NOT READY: 2 of 32 checks left.` READY means "nothing is missing or broken". It does not mean
"good": that is the review. Copy the whole output for your mentor.

## Step 9. Review, then dev

1. **Review.** Your mentor reads the code with you ([what they look at](/docs/internal/guide/3-first-feature/first-feature/06-for-the-mentor/)). Expect
   comments; fixing them is part of the exercise. Run the check again after each fix.
2. **Deploy to dev.** Follow [Deploy your first solution](/docs/internal/guide/6-ship/deploy/01-first-time/): it
   uses this exercise as its example. With your mentor you create the *Callback request* table — either
   from code (`pnpm schema:init`, `pnpm build` and **Schema as Code** in XrmToolBox,
   [how](/docs/internal/guide/6-ship/deploy/02-solution-and-table/#or-the-solution-and-the-table-as-code)) or by
   hand as [the brief](/docs/internal/guide/3-first-feature/first-feature/01-brief/#where-the-data-goes) says — then
   push the web resources with the links file that `pnpm build` wrote, create the button from
   `dist/deploy.json`, and push the flow.
3. **Compare the names.** Now that the table exists, `pnpm dv:pull pidev_callbackrequest --columns
   pidev_topic,pidev_priority,pidev_preferreddate,pidev_phone,pidev_notes` shows the real names and
   options, and `pnpm test:dataverse` checks your `schema.ts`. If a real name differs from your
   guess (a lookup's navigation property, a column), change `config.ts` and
   `flows/callback-alert/settings.py`, not the code.
4. **Try it for real** on a contact: one normal request, one Urgent request with a phone, one that a
   rule must refuse. Open the saved records in the app and compare them with your payload.
   `pnpm dv:verify` confirms the web resources, the button and the flow are there and the flow is
   on; the **Runs** tab of Flows as Code shows that the Urgent request started one run, the others
   none (if the tab stays empty, the flow's run history in Power Automate shows the same). Check
   that the owner got the email.

You are done when the check says READY, the review is finished, and the three requests above work
in dev, flow included. Tell your mentor; then your first real task is next.

:::note[Part 2 only (no dialog)]
If you built only the alert flow:
1. Create the table with `pnpm schema:init`, `pnpm schema:build` and **Schema as Code** (or by hand),
   then run `pnpm test:dataverse` (it checks `dist/schema.json` even without a feature folder).
2. Push the flow and verify it with `pnpm dv:verify --flows`.
3. Test it live by adding *Callback request* rows directly in Power Apps (linked to a contact): a
   Normal request (no run), an Urgent request (emails the owner), and an Urgent request for a
   contact whose owner has no email (Failed run with `NoOwnerEmail`).
:::

## When it does not work

| Symptom | Look at |
|---|---|
| The check says a file is "not your own" but you changed it | it counts new lines of code (not comments); a real change of rules, fields or page is more than a few lines |
| `test/unit/file-length.test.ts` fails over 175 lines | split `toValues`/`toPayload` into `page/payload.ts` or move pure rule tests into `test/unit/callback-request-rules.test.ts` |
| The linter says a doc comment is missing | every function, interface and type in `src/` needs one |
| The tests pass but the browser test fails | the preview shows a field the test does not fill, or the test uses an id that changed |
| The coverage check fails | a branch of your rules or page is not tested: open `test/.coverage/index.html` after `pnpm test:coverage` |
| `pnpm flows:build` lists problems | an action waits on one outside its scope, or an expression names an action that does not exist: [rules and testing](/docs/internal/guide/5-flows/build-a-flow/03-rules-and-testing/) |
| The build warns about `buttons.callback-request` | the button's `label` or `table` is missing, or the feature is not in `features` |
| Saving in dev fails with a "navigation property" error | the lookup's name or its letter case: [mistakes people make](/docs/internal/guide/4-build/build-a-feature/#mistakes-people-make) |
| The button or the dialog does not work in dev | [Troubleshooting: the button or the dialog](/docs/internal/guide/9-help/troubleshooting/#the-button-or-the-dialog) |
| The flow does not start, or its run fails | [When a flow fails](/docs/internal/guide/6-ship/when-a-flow-fails/) |
| Anything else with setup or tools | [Troubleshooting](/docs/internal/guide/9-help/troubleshooting/) |

---

**Previous:** [4. The alert flow](/docs/internal/guide/3-first-feature/first-feature/04-alert-flow/)
