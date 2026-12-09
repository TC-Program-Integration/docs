---
title: "How the dialog is built (React): Saving and how the tests map to the files"
sidebar:
  label: "Saving and how the tests map to the files"
---

> Part 2 of 2 of [How the dialog is built (React)](/docs/internal/tan-bdn/react-architecture/).

## Saving

`useSaveBar` owns the buttons' state; the page only supplies what *saving* means:

```mermaid
sequenceDiagram
  actor U as User
  participant P as useTanBdnRequest.save
  participant R as checkRequired / validate
  participant Q as createRequest (logic/request.ts)
  participant D as Dataverse
  U->>P: clicks Submit
  P->>R: required fields that are shown, then the rules
  alt something is missing or invalid
    R-->>P: messages and the first field
    P-->>U: errors under the fields, focus on the first, nothing written
  else valid
    P->>Q: createRequest(values, context, onProgress)
    Q->>D: create the request
    Q->>D: link the transportation modes
    Q->>D: mark approval ready after modes succeed
    alt linking or readiness fails
      Q->>D: delete the request again
      Q-->>P: Nothing was saved: ... (reason)
      P-->>U: Saving failed: ... , Save is enabled again
    else linked
      Q-->>P: the new id
      P-->>U: Request created, with an Open request button
    end
  end
```

*Save stays disabled after success, so the request cannot be created twice.*

The last write sets `nopspi_teamsapprovalid` to `ready`: the signal for the
[Teams review notification](/docs/internal/tan-bdn/request-approvals/). The optional text column must exist, and the employee
must be allowed to write it, before this app version is deployed. The notification flow replaces it with `notifying`,
then `notified`. A failed readiness write is a failed save, with the same rollback as a failed transportation link.

## How the tests map to the files

| Test | Covers |
|---|---|
| `test/unit/tan-bdn-request/rules.test.ts`, `request.test.ts`, `approver-plans.test.ts` | the plain logic |
| `form-state.test.ts` | the reducer, visibility and typed values |
| `test-data.test.ts` | random answers always pass the rules |
| `load.test.ts` | what loading reads and reports |
| `loading.test.tsx`, `form.test.tsx` (helpers in `pageHelpers.tsx`) | the whole dialog in jsdom: loading, approver, follow-ups, save, rollback |
| `test/unit/ui/*.test.ts(x)` | the UI kit |
| `test/e2e/tan-bdn-request*.spec.ts` | the dialog in a real browser on the preview (helpers in `test/e2e/helpers/tanBdn.ts`) |

**Next:** [Approver detection](/docs/internal/tan-bdn/approver-detection/) · [UI components](/docs/tools/libraries/power-kit/ui-forms-and-layout/) · [Write tests](/docs/internal/guide/4-build/test-and-check/)

---

**Previous:** [State, loading and the approver](/docs/internal/tan-bdn/react-architecture/01-state-loading-approver/)
