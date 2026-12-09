---
title: "Your first feature"
---

> **For:** a new student who has finished the [setup](/docs/internal/guide/2-set-up/01-install/).
> **Result:** a tested, bilingual **Callback request** dialog and the **flow** that reacts to it, built by you, and a
> check that prints **READY**. **Time:** two to three days, with a mentor nearby (part 1: dialog, component and tests; part 2: alert flow and dev deploy).

The worked example in [Build a feature](/docs/internal/guide/4-build/build-a-feature/) shows how a feature is
built. This exercise proves that **you** can build one: a different task, with a description
instead of code, and a command that checks the result. When it prints READY and your mentor has
reviewed the code, you are ready for a real task.

## The task in one paragraph

On a **contact**'s form, a command opens a bilingual (English and French) dialog that creates a **Callback request** linked to that
contact: a topic, a priority, a preferred date, a phone number (only asked for an urgent request) and
notes. Its rules are small but real: lengths, a date that cannot be in the past, a phone number that
looks like one. You also build one small component of your own: a character counter under the
notes. Then a **flow** emails the contact's owner when an Urgent request is created. Everything runs on
mock data and tests, so you need no table in Dataverse until the last step.

```mermaid
flowchart LR
  a["1. Setup<br/>is green"] --> b["2. Scaffold<br/>pnpm new:feature"]
  b --> c["3. Names, mock data<br/>and the button"]
  c --> d["4. Form, rules<br/>and page"]
  d --> e["5. Tests"]
  e --> f["6. CharCounter<br/>a component"]
  f --> fl["7. The alert<br/>flow"]
  fl --> g["8. pnpm<br/>first-feature:check"]
  g --> h["9. Review and<br/>deploy to dev"]
  g -.->|"TODO lines"| c
```

*The nine steps. The check sends you back to whichever step its TODO lines name.*

| # | You do | Proof it is done |
|---|---|---|
| 1 | Finish the setup | `setup.cmd -Doctor` shows no **FAIL** line |
| 2 | Create the feature | `pnpm test` passes on the scaffold |
| 3 | Point it at your table, add the mock data and the button | the preview opens your page from a contact |
| 4 | Build the form, the rules and the page | the preview behaves as the brief says |
| 5 | Write the tests | `pnpm test` and `pnpm test:e2e` pass, with your tests in them |
| 6 | Build `CharCounter` | it is in the feature's `page/char-counter/`, tested, and shown under the notes |
| 7 | Write the alert flow and its tests | `pnpm flows:build` and `pnpm test:flows` pass |
| 8 | Run the check | `pnpm first-feature:check` prints **READY** (or `--web` / `--flow` for one part) |
| 9 | Show your mentor, then deploy | a review, then the feature and the flow work in the dev environment |

:::note[Doing part 1 and part 2 separately]
You can build both parts together or complete either part on its own:
- **Part 1 only** (steps 1–6: dialog, `CharCounter`, web tests): check with `pnpm first-feature:check --web`.
- **Part 2 only** (steps 1 and 7: alert flow, no dialog needed): read the table names in [1. The brief](/docs/internal/guide/3-first-feature/first-feature/01-brief/#where-the-data-goes), build `flows/callback-alert/` and its tests, and check with `pnpm first-feature:check --flow`.
- **Both parts together:** `pnpm first-feature:check`.
:::

## How to work

- Use the documentation: [Build a feature](/docs/internal/guide/4-build/build-a-feature/) and
  [Build a flow](/docs/internal/guide/5-flows/build-a-flow/) are your step lists, their worked examples show each
  pattern, and the [reference](/docs/internal/guide/8-reference/web-resources/feature-files/) answers details. Copying a pattern
  is the point; pasting the Site visit code does not fit this task.
- Work in small steps and run `pnpm test` after each one. A red test you just caused is the easiest to fix.
- Keep `pnpm dev` running and `http://localhost:5600/?feature=callback-request` open: the page
  reloads on every save. Run `pnpm test:watch` in a second terminal if you want the unit tests to
  rerun on save too.
- Stuck for more than half an hour on one thing? Ask. Say what you expected, what happened, and paste
  the message.

## In this guide

- [1. The brief](/docs/internal/guide/3-first-feature/first-feature/01-brief/): the table, the rules and what "done" means
- [2. Build it](/docs/internal/guide/3-first-feature/first-feature/02-build/): steps 1 to 4, with hints
- [3. Test it and build the component](/docs/internal/guide/3-first-feature/first-feature/03-tests-and-component/): steps 5 and 6
- [4. The alert flow](/docs/internal/guide/3-first-feature/first-feature/04-alert-flow/): step 7
- [5. Check it and show it](/docs/internal/guide/3-first-feature/first-feature/05-check-and-show/): steps 8 and 9
- [For the mentor](/docs/internal/guide/3-first-feature/first-feature/06-for-the-mentor/): the review and the sign-off
