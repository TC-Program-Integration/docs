---
title: "How the dialog is built (React): State, loading and the approver"
sidebar:
  label: "State, loading and the approver"
---

> Part 1 of 2 of [How the dialog is built (React)](/docs/internal/tan-bdn/react-architecture/).

## One state, one reducer

All 33 values, the loaded options, the error messages and the locked fields live in one object,
changed by one function (`formReducer` in `formState.ts`):

```mermaid
flowchart LR
  user["User types or picks"] -->|"change(name, value)"| act["action: update"]
  loaded["Loading finishes"] -->|"options, plan, traveller"| act
  test["Fill with test data"] -->|"random values"| act
  act --> red["formReducer<br/>1. merge the values<br/>2. clear the errors of changed fields<br/>3. clear follow-ups that no longer apply"]
  red --> st[("FormState<br/>values, options, errors, locked")]
  st --> render["Fields redraw<br/>hidden fields disappear"]
  st --> save["Save reads the values<br/>toRequestValues(state)"]
```

*Every change takes the same path, so a follow-up answer can never survive its question.*

Step 3 is why the old rule "a hidden field is not asked and not saved" needs no code in the
components: when *Is overtime expected?* becomes *No*, the reducer empties *Estimated overtime
hours* in the same step, and `visibility(state)` says the field is not shown. Both are tested
without React in `test/unit/tan-bdn-request/form-state.test.ts`.

## Loading

When the dialog opens, one effect in `useTanBdnRequest` runs `readSource()` and then
`load(source)`. The three reads run together; any failure of the plan or the user fails the page,
while a list that cannot be loaded only produces a warning.

```mermaid
sequenceDiagram
  participant E as useTanBdnRequest (effect)
  participant L as load.ts
  participant D as Dataverse
  participant S as Form state
  participant B as Save bar
  E->>L: readSource()
  L-->>E: plan table and id (throws for an unknown table)
  E->>B: info("Loading the plan details...")
  par together
    E->>L: load options
    L->>D: metadata and records for every list
    E->>L: load traveller
    L->>D: the user's record
    E->>L: read plan
    L->>D: the plan record
  end
  L-->>E: options, traveller, plan, problems
  E->>S: update (values, options, locks)
  alt some list failed
    E->>B: error("Some options could not be loaded: ...")
  else all loaded
    E->>B: info("Plan details loaded.")
  end
  E->>B: ready() enables Save
  Note over S: position and options are now set,<br/>so approver detection starts
```

*Until the options arrive, each select shows "Loading..." and is disabled.*

## Finding the approver

`useApproverHelp` is an effect that depends on the position. Each time the position changes it
asks `detectApprover` (plain logic) and applies the answer; the cleanup marks an earlier,
slower lookup as stale so it cannot overwrite a newer one.

```mermaid
stateDiagram-v2
  [*] --> Waiting
  Waiting --> Detecting: options loaded, or the position changes
  Detecting --> Found: approver is in the list
  Detecting --> Inactive: approver found but not in the list
  Detecting --> NotFound: no approver
  Detecting --> Failed: the lookup threw
  Found --> Detecting: position changes
  Inactive --> Detecting: position changes
  NotFound --> Detecting: position changes
  Failed --> Detecting: position changes
  Waiting --> UserChose: user picks an approver
  Found --> UserChose: user picks an approver
  Inactive --> UserChose: user picks an approver
  NotFound --> UserChose: user picks an approver
  Failed --> UserChose: user picks an approver
  UserChose --> [*]: detection never overrides it again
```

*Each state is a different hint line under the field. The trace behind the (i) icon explains how the approver was found; see [Approver detection](/docs/internal/tan-bdn/approver-detection/).*

---

**Previous:** [How the dialog is built (React)](/docs/internal/tan-bdn/react-architecture/) · **Next:** [Saving and how the tests map to the files](/docs/internal/tan-bdn/react-architecture/02-saving-and-tests/)
