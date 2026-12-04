---
title: "How the dialog is built (React)"
---

> **For:** anyone changing the TAN/BDN dialog. **Result:** you know which file to open for any
> change, and how data moves between them. Background on React in a web resource:
> [React in a web resource](/docs/guide/1-learn/03-react-in-web-resources/).

The dialog is 33 fields in seven sections, with follow-up questions, an approver found for the
user, and a save that writes a request plus its transportation modes. It is split so that **only
two files draw anything**; the rest is plain TypeScript.

## The files

```mermaid
flowchart TB
  subgraph draw["Draws (React)"]
    page["page/dialog/RequestLayout.tsx<br/>the layout: sections, rows, &lt;Field name=...&gt;"]
    help["page/dialog/approver-help/ApproverHelp.tsx<br/>the hint and the (i) tooltip"]
    kit["packages/power-kit/ui<br/>Field, SaveBar, Page, Section, Row, TestDataBox"]
  end
  subgraph behave["Behaves (hooks)"]
    hook["page/dialog/useTanBdnRequest.ts<br/>loading, saving, wires everything"]
    ahook["page/dialog/approver-help/useApproverHelp.ts<br/>approver detection"]
    sb["packages/power-kit/ui useSaveBar<br/>Saving..., Saved, Saving failed"]
  end
  subgraph plain["Plain TypeScript (no React)"]
    fields["page/dialog/fields/<br/>the 33 fields as data"]
    state["page/dialog/formState.ts<br/>reducer, visibility, typed values"]
    load["page/dialog/load.ts<br/>reads plan, user, options"]
    td["page/dialog/testData.ts<br/>random valid answers"]
    logic["logic/<br/>rules, plans, request, approver"]
    core["packages/power-kit/core<br/>Xrm, Web API, metadata, createThen"]
  end
  page --> hook
  page --> kit
  page --> help
  hook --> ahook
  hook --> sb
  hook --> state
  hook --> load
  hook --> td
  hook --> logic
  state --> fields
  state --> logic
  load --> fields
  load --> core
  logic --> core
  ahook --> logic
```

*Arrows point at what a file uses. The boundary that matters: nothing in the bottom group imports React.*

| File | Job | Change it when |
|---|---|---|
| `page/dialog/fields/` | Every field as data, in four files by topic (`request`, `travel`, `transport`, `safety`) put together by `index.ts`: `id`, label, hint, required message, where its options come from | a field is added, renamed or reworded |
| `page/dialog/RequestLayout.tsx` | The layout: which field is in which section and row | a field moves, or a section is added |
| `page/dialog/formState.ts` | The form state, the reducer, which follow-up fields apply, the typed values | a follow-up question is added or its condition changes |
| `page/dialog/useTanBdnRequest.ts` | Loads the page, validates, saves | the loading or saving steps change |
| `page/dialog/load.ts` | Reads the plan, the traveller and every list of options | something new must be read before the form opens |
| `page/dialog/approver-help/` | The hint and tooltip, and the hook that detects the approver | the approver hint changes |
| `page/dialog/testData.ts` | "Fill with test data" for dev and test | a new field needs a sample value |
| `logic/rules.ts` | The typed values, which follow-ups apply, the validation rules (no React) | a business rule changes |
| `logic/request.ts`, `plans.ts`, `approver.ts` | The payload and rollback, the three plan tables, approver rules | the data model changes |
| `config.ts`, `schema.ts` | Every Dataverse name; what the environment must have | a table or column is renamed |

## Fields are data

A field is described once, in `fields/travel.ts`, `fields/request.ts` and so on:

```ts
travelType: choice({
  id: "travelType",
  label: "Travel type",
  table, column: c.travelType,
  required: true,
  placeholder: "Select a travel type",
}),
```

and drawn by name in the layout:

```tsx
<Row>
  <Q name="purposeOfTravel" />
  <Q name="travelType" />
</Row>
```

The required check reads the same specs, so a field cannot be drawn as required and checked as
optional. `Q` is `Field` with `name` typed as `keyof typeof fieldSpecs`: a misspelt name is a
compile error, not a blank spot on the screen.

## In this guide

- [State, loading and the approver](/docs/tan-bdn/react-architecture/01-state-loading-approver/)
- [Saving and how the tests map to the files](/docs/tan-bdn/react-architecture/02-saving-and-tests/)
