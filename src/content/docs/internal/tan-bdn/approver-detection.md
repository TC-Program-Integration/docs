---
title: "Approver detection"
---

"Whose approval are you seeking?" is filled in for the user and stays editable.

## Rules

```mermaid
flowchart TD
  start["A position is selected"] --> pm{"Does the position<br/>have a manager?"}
  pm -->|"yes"| a1["Use that approver<br/>source: position"]
  pm -->|"no"| bu["Start at the user's business unit"]
  bu --> q{"Is there an active approver<br/>managing this unit?"}
  q -->|"yes"| a2["Use that approver<br/>source: business unit"]
  q -->|"no"| par{"Parent unit exists,<br/>not visited yet,<br/>under the level limit?"}
  par -->|"yes"| up["Go to the parent unit"] --> q
  par -->|"no"| none["Leave the field empty<br/>the hint asks the user to choose"]
  a1 --> inl{"In the list of<br/>active approvers?"}
  a2 --> inl
  inl -->|"yes"| sel["Select it and show the hint"]
  inl -->|"no"| inact["Leave empty<br/>hint: the approver is not active"]
```

*How the field is filled. The user's own choice always wins afterwards.*

1. **Position.** If the selected position (`cr161_trainingpositions`) has a manager
   (`nopspi_manager`), that approver is used.
2. **Business unit.** Otherwise, the active approver (`nopspi_approvers`) whose Department Managed
   (`nopspi_departmentmanaged`) is the user's business unit. If none, the parent business unit is
   tried, then its parent, up to `approverDetection.maxBusinessUnitLevels` (10) levels. A
   unit already visited stops the walk, so a loop in the hierarchy cannot hang the dialog.
3. **Nothing found.** The field is left empty and the hint asks the user to choose.

All column names are in `approverDetection` in `src/features/tan-bdn-request/config.ts`.

## Who is shown

- **The person.** Each option in the list is the position and the person who holds it, for example
  `TDG Inland - Orsolya Szent-Imrey`, read from the approver's person column
  (`approverPersonColumn`, `nopspi_approvername`). An approver with no person is shown by its
  position alone. The options are built by `loadApproverOptions` (`logic/approverOptions.ts`).
- **Who is acting.** After the approver is found, `findActing` (`logic/acting.ts`) looks for an active
  row in `nopspi_actingassignments` for that approver that runs today (start day ≤ today ≤ end day,
  an empty end day is open; the latest start wins). If there is one, the hint adds
  `Currently acting: <name> until <end day>.` and the trace gets a line. The approver table is never
  changed, so when the entry ends or is deactivated by the acting sync, the hint simply goes away.
  If the acting rows cannot be read, the approver is still selected and the trace says so.
  See [Acting assignments sync](/docs/internal/tan-bdn/acting-sync/).

## Code

| Piece | Responsibility |
|---|---|
| `detectApprover(position, businessUnitId)` (`logic/approver.ts`) | Runs the rules. Returns `{ approver: { id, source, acting? } \| null, trace }`, where `source` is `"position"` or `"businessUnit"`, `acting` is who covers the approver today, and `trace` is one plain sentence per lookup. No React, no DOM. |
| `useApproverHelp` (`page/approver-help/useApproverHelp.ts`) | An effect that detects the approver whenever the position changes, selects it, keeps the hint and trace, and stops once the user has chosen. A newer detection makes an older, slower one stale. |
| `ApproverHelp` (`page/approver-help/ApproverHelp.tsx`) | Draws the hint under the field's label and the (i) tooltip. |
| `useTanBdnRequest` | Tells the hook when the page has loaded (the lists and the traveller), passes the position and the approver list, and calls `markChosen()` when the user picks an approver or the test data fills one. |

## Behaviour in the dialog

| Situation | Select | Hint |
|---|---|---|
| Manager of the position found | that approver | `ApproverHints.fromPosition` |
| Found through the business unit | that approver | `ApproverHints.fromBusinessUnit` |
| Found, but not in the list of active approvers | empty | `ApproverHints.inactive` |
| Nothing found | empty | `ApproverHints.notFound` |
| Someone is acting for the approver today | that approver | the hint above plus `Currently acting: …` |
| A lookup failed | unchanged | `ApproverHints.failed` |
| The user picked an approver | kept, never overridden again | `ApproverHints.chosenByUser` |

The (i) icon next to the hint is a tooltip ("How was this found?"). Hovering it or focusing it with the keyboard lists the trace lines, for example:

```
Position "Inspector" has no manager set.
Your business unit "Inland Ops" has no active approver.
Parent unit "National Operations" is managed by "National Ops Director".
Selected "National Ops Director".
```

If the position changes while a detection is still running, only the latest result is applied: the effect's cleanup marks the earlier one stale. The states are drawn in [How the dialog is built](/docs/internal/tan-bdn/react-architecture/01-state-loading-approver/#finding-the-approver).

## Checking it

- Unit tests: `test/unit/tan-bdn-request/approver-plans.test.ts` (rules) and `loading.test.tsx`
  (the hint and the behaviour in the dialog), `acting.test.ts` (who is acting) and
  `approver-options.test.ts` (the person's name in the list); browser tests in `test/e2e/tan-bdn-request*.spec.ts`.
- In a browser: `pnpm dv:preview`, then change the position.
- Against dev: `pnpm dv:q tools/queries/position-managers.xml`, `approvers.xml` and
  `my-business-unit.xml` show the data the rules read.
