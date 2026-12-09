---
title: "TAN/BDN"
sidebar:
  label: "Overview"
---

This project holds two things built for TAN/BDN requests:

- **The request dialog** (`src/features/tan-bdn-request/`). A "TAN/BDN request" button on the
  Event Plan, Training Item and Operational Plan forms opens a dialog that creates a TAN BDN
  Request (`nopspi_travelrequests`) linked to the plan, the traveller, their position, the
  approver and the transportation modes.
- **The acting sync flow** (`flows/acting-sync-daily/`). It copies the SharePoint Acting Table into
  Dataverse once a day. See [Acting sync](/docs/internal/tan-bdn/acting-sync/).

Both are built on the starter: the general docs in this folder's parent explain the core, the
components, the tests and the tools. The dialog is drawn with **React**.

| Page | What |
|---|---|
| [How the dialog is built (React)](/docs/internal/tan-bdn/react-architecture/) | the files, the form state, loading and saving, with diagrams |
| [Switch over from the old dialog](/docs/internal/tan-bdn/switch-over/) | the new web resource names and the command change, once |
| [Approver detection](/docs/internal/tan-bdn/approver-detection/) | how "Whose approval are you seeking?" is filled in |
| [Acting sync](/docs/internal/tan-bdn/acting-sync/) | the flow: what it does, importing it, its findings |
| [Teams review notifications](/docs/internal/tan-bdn/request-approvals/) | private Teams review cards, decisions in the app, setup and recovery |
| [Decision notification email](/docs/internal/tan-bdn/request-decision/) | the email to the employee when a request is approved or rejected |
| [Travel Requests page (Support)](/docs/internal/tan-bdn/saved-submissions/) | the submissions hub in Support: its tabs, files and how to install it |

## The dialog's files

```mermaid
flowchart TB
  cmd["command/index.ts<br/>TanBdnRequest.open"] --> page["page/TanBdnRequestPage.tsx<br/>the layout (React)"]
  page --> hook["page/dialog/useTanBdnRequest.ts<br/>loading, state, saving"]
  hook --> fields["page/dialog/fields/<br/>33 fields as data"]
  hook --> rules["logic/rules.ts<br/>values, follow-up questions, validation"]
  hook --> plans["logic/plans.ts<br/>the three plan tables"]
  hook --> req["logic/request.ts<br/>payload and createThen"]
  hook --> appr["logic/approver.ts<br/>and page/dialog/approver-help/"]
  cfg["config.ts<br/>every Dataverse name"] --> plans
  cfg --> req
  cfg --> appr
  cfg --> sch["schema.ts<br/>checked by test:dataverse"]
```

*How the dialog's files fit together. Dataverse names live only in config.ts.*

| Path | Does |
|---|---|
| `config.ts` | every table, column, lookup, choice value and rule constant |
| `logic/plans.ts` | the three plan tables: what is read from each, plan type, how the request links back |
| `command/index.ts` | the button: `TanBdnRequest.open` |
| `page/TanBdnRequestPage.tsx` | the router: dispatches between the creation dialog, viewer, and hub |
| `page/dialog/RequestLayout.tsx` | the layout: sections, rows and `<Field name=...>`, drawn with the UI kit |
| `page/dialog/fields/` | the 33 fields as data, in four files by topic (`request`, `travel`, `transport`, `safety`); each field gives its id, label, hint, required message and where its options come from |
| `page/dialog/useTanBdnRequest.ts` | loading, saving and the wiring of everything below |
| `page/dialog/formState.ts` | the form state and its reducer; which follow-up questions apply; the typed values |
| `page/dialog/load.ts` | what is read before the form opens: plan, traveller, every list |
| `logic/rules.ts` | the values, which follow-up questions apply, validation (no React, no DOM, no Dataverse) |
| `logic/request.ts` | the request's columns, and creating it with its transportation modes (rolled back if linking fails) |
| `logic/modes.ts` | the transportation mode checkboxes, labelled from the mode's name column in config.ts (not the table's primary name column) |
| `logic/approver.ts`, `page/dialog/approver-help/` (`useApproverHelp.ts`, `ApproverHelp.tsx`, `.css`) | approver detection, and the hint under the field and the (i) tooltip "How was this found?" |
| `page/dialog/testData.ts` | "Fill with test data" in dev and test |
| `schema.ts` | what `pnpm test:dataverse` checks in the environment |
| `page/index.tsx`, `page/page.html`, `page/page.css` | mounts React into the shell's `#root`; the few styles the components do not give |

Tests: `test/unit/tan-bdn-request/` (rules, payload, approver, plans, state, test data, loading, the page) and
`test/e2e/tan-bdn-request*.spec.ts` (the dialog in the preview).

## Behaviour

- Choice and Yes/No lists come from the request table's metadata; positions and approvers from
  their tables (active records only). A list that fails to load is named in the status line and
  the dialog stays usable.
- Follow-up questions appear only when they apply, and are required exactly then: Event Code
  (international travel other than Inspection & Oversight), training title (training purposes),
  mileage and distance (personal vehicle), the company (recoverable cost), overtime hours, and
  the two justifications (answer "No").
- Missing answers are marked under each field at once, and the first one gets the focus. The
  rules beyond "required": the return date is not before the departure, amounts are not
  negative, and a personal vehicle trip under 16 km must use Travel Directive Module 1.

For example, a 12 km trip by personal vehicle must use Travel Directive Module 1, because it is under 16 km. The same trip at 20 km is not under that limit, so the rule does not apply to it.
- The request is created, then linked to its transportation modes in one request. If linking
  fails, the request is deleted again and the status line says nothing was saved.

## Screenshots

The dialog in the local preview:

![The React dialog](screenshots/new-dialog.png)
