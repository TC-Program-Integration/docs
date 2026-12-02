---
title: "How the dialog is built (React): Saving and how the tests map to the files"
sidebar:
  label: "Saving and how the tests map to the files"
---

> Part 2 of 2 of [How the dialog is built (React)](/docs/tan-bdn/react-architecture/).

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
    alt linking fails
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

**Next:** [Approver detection](/docs/tan-bdn/approver-detection/) · [UI components](/docs/guide/8-reference/web-resources/ui-components/) · [Write tests](/docs/guide/4-build/test-and-check/)

---

**Previous:** [State, loading and the approver](/docs/tan-bdn/react-architecture/01-state-loading-approver/)
