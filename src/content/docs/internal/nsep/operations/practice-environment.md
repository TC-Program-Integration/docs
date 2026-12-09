---
title: "Practice environment"
---

> **For:** the lead, the Program Integration team and the NSEP team. **Result:** an environment where people try the
> NSEP app on realistic data without consequence, and a short exercise per role to learn it.

## Which environment

To be chosen with the lead. It must not be one where real work is done:

| Environment | Use today | As practice |
|---|---|---|
| dev | Building and testing; has the migrated data and test rows | Possible for a first session; changes there can be undone by the builders, but flows and builds run there too |
| acc | Holds the data in use today (the first NSEP app) | **No**, unless the data in use moves elsewhere first |
| a new test environment | none | Best: a copy that only the training uses |

Once chosen, add its host to `practiceHosts` in `src/features/next-step/config.ts` (as `"practice"`): every form there
then shows "This is the practice environment: what is done here does not count as real work."
([Next step on forms](/docs/internal/nsep/foundation/next-step/)).

## Loading it

Use the migration route ([Migration](/docs/internal/nsep/operations/migration/)): a CMT export of the source, `pnpm migrate`, and a CMT import by a
person, with the evaluation and request flows **off** during the import. For practice, a subset is enough
(`pnpm migrate --subset 20`): some simulators, requests in every status, evaluations in the next months, and a few
vacations.

Then:

1. Import the NSEP solution and the flows package; turn on the flows with the practice environment's connections, and
   set the environment variables so emails go to a test mailbox, never to operators.
2. Put the trainees' users in the four teams ([Roles and access](/docs/internal/nsep/foundation/roles/)).
3. Publish the app.

To start again, run the same import: it updates the rows to their exported state (the ids are fixed). Rows created
during practice stay; remove them by view if they get in the way.

## Exercises

About 20 minutes each, done in pairs. Each one starts from **My work**.

**Lead**

1. Open a request from **Needs a decision**. Read its Next step bar and Intake issues.
2. Set the Lead and the Inspector, then accept it (Waiting for QTG). Watch the preliminary date appear.
3. Open **Overdue** from My work and say what each request waits for.
4. In the Calendar, plan an evaluation from **Needs a person**, then **Save plan changes**.

**Evaluator**

1. Open **QTG to review**. Set the outcome Changes required, with a comment, and save.
2. Add submission 2 on the request, then accept it.
3. In **My next 14 days**, open an evaluation; set Result and Completed on; check the simulator's dates.

**Program Integration**

1. Open **GC Forms problems**; fix one failed submission and set it back to Received.
2. Send a **Report a problem** from any page, then answer it from **Open feedback**.

**Everyone**

1. Press **Help** on three pages; open the **Glossary** and **Coming from the old tools**.
2. Find, without asking, where an old tracker column is now.
