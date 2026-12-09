---
title: "Schedule check"
---

The flow writes the flags of a calendar entry: **Overlap**, **Vacation or holiday clash**, **Weekend** and **Holiday**.
The calendar page flags while someone plans; this flow flags every change, whether it was made on the page, in the grid,
in a form or by an import, so the "Flagged entries" view and, later, the daily [deadlines](/docs/internal/nsep/lifecycle/deadlines/) summary can read
the same flags. The flags are stored on the entry (`nopspi_flags`, a multi-select) and written only when they differ, so the flow
never starts itself. The page's own rules are in the requirements (FR-15, rule 8 and decision 11).

## The flow

`flows/schedule-check/flow.py` (key `ScheduleCheck`, display name "NSEP Schedule check") is one flow in the NSEP
solution. Its steps are in `flows/lib/schedule_check/`, and its rules are tested in `flows/tests/test_schedule_check.py`.

1. **Trigger**: a schedule entry (`nopspi_scheduleentries`) is added, or modified in its start, end, person
   (`nopspi_personid`) or status reason. There is no condition on the state: a cancelled entry is checked too, so its
   stale flags are cleared.
2. **Choice lookup**: the options the flow uses are read at run time (see [Dynamic values](#dynamic-values)). It comes
   first, so the type tests in the body can read it.
3. **Touch window**: the Eastern first and last day of the triggering entry, the days it touches (five days each side,
   the most travel days an evaluation has), and **Is holiday** and **Is person entry** (an Evaluation or a Vacation).
4. **List entries to check**: the triggering entry. When it is a holiday, also the Evaluation entries whose times fall
   in that window. When it is an Evaluation or a Vacation with a person, also the Evaluation entries of that person in
   that window, except those of the same evaluation, in any state. Each listed entry comes with the travel days of its
   evaluation.
5. **For each entry**: the entry's Eastern days, its travel days, its person and evaluation, and the windows the rules
   compare with. Then the rule queries (other entries that overlap, vacations and holidays in the window, holidays on the
   evaluation days), the weekend rule, what each rule gives, the list of the flags it wants, and the list of the flags
   stored on the entry.
6. **If flags differ**: when a flag is wanted and not stored, or stored and not wanted, **Update entry flags** writes the
   flags the rules give (empty when there are none).

## Dynamic values

- **Environment variables**: none. The flow sends no email.
- **Choice keys**: `nopspi_scheduleentry` `nopspi_type` (Evaluation, Vacation, Holiday) and `nopspi_flags` (Overlap,
  Vacation or holiday clash, Weekend, Holiday). They are read at run time by `lookup_for`, from the keys in
  `flows/lib/schedule_check/steps.py` (`CHOICE_KEYS`), which reuse the keys of `flows/lib/nsep/values/`. A missing option
  ends the run as Failed with `ChoiceValueMissing`, before any entry is read.
- **Statecode**: 0 (active) stays a number: a Dataverse system value.

## Rules

Each rule is for an **active Evaluation** entry. Every other entry has no flags, and a flag it still stores is cleared.

**A worked case.** Person P has an evaluation on Monday 2026-12-07 to Wednesday 2026-12-09, with no travel days. On Tuesday 2026-12-08, P also has another active entry, of type Evaluation, which is not a vacation:

- The evaluation's window is Monday 08:00 to Wednesday 17:00 Eastern. The Tuesday entry falls inside it, so **Overlap** is set on the first evaluation.
- The Tuesday entry's window overlaps the first one, so **Overlap** is set on it too.
- Neither evaluation is on a weekend or a holiday, so no other flag is set.

If the Tuesday entry is moved to Saturday 2026-12-12, both overlaps are cleared, and **Weekend** is set on the moved entry only.

- **Days.** An entry covers its Eastern days: from 08:00 (`DAY_START`) on its first day to 17:00 (`DAY_END`) on its last,
  the times an evaluation's entry has. Travel days widen the window by whole days before and after.
- **Overlap.** Another active entry of the same person that is not a Vacation overlaps the window, travel days included.
  Entries of the same evaluation do not count against each other. An entry without a person has no overlap.
- **Vacation or holiday clash.** An active Vacation of the person, or an active Holiday (which has no person), overlaps the
  window, travel days included.
- **Weekend.** A Saturday or a Sunday is among the evaluation days. Travel days do not count.
- **Holiday.** An active Holiday is among the evaluation days. Travel days do not count.
- **Written only when different.** Each flag is compared with the stored list, so the order of the numbers does not
  matter. Nothing is written when the flags are equal.
- **A holiday re-checks its evaluations.** When a holiday is added, modified or cancelled, the Evaluation entries whose
  days lie within five days of the holiday's days are checked again, and written only when they differ.
- **A person's evaluations are re-checked.** When an Evaluation or a Vacation of a person is added, modified or cancelled,
  the other Evaluation entries of that person whose days lie within five days of its days are checked again (not those
  of the same evaluation), and written only when they differ. A vacation has no flags of its own: it sets the clash on
  the evaluations near it.

## Why the flow does not loop

1. The flow writes only `nopspi_flags`, which is not one of the trigger's columns, so its own write does not start it.
2. Each write sits behind the comparison of the stored and the wanted flags. A second run for the same entry finds
   nothing to write.

The tests run the rules on a model in `flows/tests/schedule_check_model.py` (a run writes nothing when the flags are
equal, and a second run settles), and check the shape of the flow's JSON.

## Settings and placeholders

- `MAX_TRAVEL_DAYS` is 5 (`flows/lib/schedule_check/settings.py`), the most travel days the schema allows. It is the reach
  of the holiday re-check.
- The day boundaries are `DAY_START` and `DAY_END` in `flows/lib/schedule_sync/settings.py`, and the time zone is the
  shared one (`flows/lib/nsep/settings.py`).

## Open points

- **A moved entry still leaves its old neighbours stale.** The trigger carries only the new values, so the entries near
  the old days (the other evaluations of its person, or the evaluations of a holiday or near a vacation that moved) keep
  the flags they had until they change. A change of an evaluation's travel days alone does not start this flow either,
  because the trigger is on entries.
- **The multi-select write** is the comma-separated list of option numbers, and an empty list is written as null. The
  flow reads a semicolon the same way. Check the first write on dev.
- **Shape, not execution.** The tests check the flow's expressions for their parts, and the rules on the model. The first
  dev run should check a move that creates an overlap, an evaluation moved onto another of its person (the other one is
  flagged), a holiday added on an evaluation's day, and a cancelled entry. It also checks that the trigger's person and
  evaluation columns (`_nopspi_personid_value`, `_nopspi_evaluationid_value`) are in the trigger's body.
- **Entry times.** The rules compare days, so an entry stored at other times than 08:00 to 17:00 is compared by its
  window, not by its own times.

## Tests

`flows/tests/test_schedule_check.py` has one test for each rule (overlap, the same evaluation, travel days in the
overlap, the clash, the weekend without travel, the holiday without travel, the holiday re-check), one for a write that
does not happen when the flags are equal, and one for an entry that is not an Evaluation. It also has the re-check of a
person's evaluations (a move onto another evaluation of the person, the other person's and the same evaluation's entries
left alone, a second run that writes nothing), and a cancelled evaluation and a vacation. These run the rules on the model
in `flows/tests/schedule_check_model.py`. `flows/tests/test_schedule_check_flow.py` checks the flow's JSON: the trigger, the
lookup, the travel windows, the active-only rule, the queries, the list's two extra clauses and the conditional write.
Run by `pnpm test:flows`, and so by `pnpm check`.
