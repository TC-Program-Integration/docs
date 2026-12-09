---
title: "NSEP"
sidebar:
  label: "Overview"
---

> **For:** everyone working on NSEP v2 — leads, evaluators, administrators, Program Integration and developers.
> **Result:** you know how the NSEP subsystems fit together and which page answers which question.

These pages document the NSEP v2 tables, security roles, flows, GC Forms integration, scheduling calendar, and
migration from v1. For the generic Power Platform starter guides (setup, building features, `flowkit`, and tools), see
[Start here](/docs/internal/guide/).

## Subsystems

```mermaid
flowchart TD
  NSEP["NSEP v2"]
  FOUND["Foundation<br/>data model, roles, help pane, shared flows"]
  INTAKE["Intake<br/>shared steps, email, GC Forms, form generator"]
  GCFORMS["GC Forms sync<br/>Azure Function, sync button, access setup"]
  LIFECYCLE["Requests & evaluations<br/>status, sharing, QTG, completion, profile, deadlines"]
  CALENDAR["Calendar & scheduling<br/>schedule page, setup, sync & check flows"]
  OPS["Migration & handover<br/>v1 migration, history import, handover"]

  NSEP --> FOUND
  NSEP --> INTAKE
  NSEP --> GCFORMS
  NSEP --> LIFECYCLE
  NSEP --> CALENDAR
  NSEP --> OPS
```

### [Foundation](/docs/internal/nsep/foundation/data-model/)

| Page | What it covers |
|---|---|
| [Data model](/docs/internal/nsep/foundation/data-model/) | All NSEP v2 Dataverse tables, columns, global choices, and cross-table rules in `schema/` |
| [Roles and access](/docs/internal/nsep/foundation/roles/) | The four NSEP security roles, privilege matrix, and the two admin visibility switches |
| [The Help button and its pane](/docs/internal/nsep/foundation/help-pane/) | Side-pane bilingual help for NSEP tables, authoring topics, and command button deployment |
| [Shared flow module](/docs/internal/nsep/foundation/shared-flow-module/) | `flows/lib/nsep/` helpers: table sets, dynamic choice keys, environment variables, email, dates, links |
| [Calculate working days](/docs/internal/nsep/foundation/calculate-working-days/) | Child flow that adds business days while skipping weekends and Dataverse holidays |

### [Intake](/docs/internal/nsep/intake/shared-steps/)

| Page | What it covers |
|---|---|
| [Intake: the shared steps](/docs/internal/nsep/intake/shared-steps/) | Shared validation checks, enterprise/device lookups, Proposed simulator creation, and notices |
| [Intake email (Word request form)](/docs/internal/nsep/intake/intake-email/) | Shared-mailbox intake channel that reads Word content controls and calls the shared intake steps |
| [Intake GC Forms (Letter of Intent)](/docs/internal/nsep/intake/intake-gcforms/) | Flow that reads staged GC Forms submissions, maps answers, and runs the shared intake steps |
| [Intake form generator](/docs/internal/nsep/intake/intake-form-generator/) | Dataverse-driven Letter of Intent editor and generator for GC Forms JSON definitions |

### [GC Forms sync](/docs/internal/nsep/gcforms/gcforms-sync/)

| Page | What it covers |
|---|---|
| [GC Forms sync Function](/docs/internal/nsep/gcforms/gcforms-sync/) | Azure Function that fetches, decrypts, and stages submissions, handles errors, and rotates keys |
| [Sync GC Forms now: the button and its dialog](/docs/internal/nsep/gcforms/gcforms-sync-button/) | Command bar button and dialog for triggering an immediate GC Forms sync and tracking its log |
| [GC Forms access setup](/docs/internal/nsep/gcforms/gcforms-access/) | Azure Key Vault, storage, private networking, managed identity, and Dataverse application user setup |

### [Requests & evaluations](/docs/internal/nsep/lifecycle/request-status/)

| Page | What it covers |
|---|---|
| [Request status](/docs/internal/nsep/lifecycle/request-status/) | Moves requests along status changes, computes due dates, creates evaluations, and updates simulators |
| [Request share](/docs/internal/nsep/lifecycle/request-share/) | Shares a request with its assigned inspector when user-depth access is active |
| [QTG review](/docs/internal/nsep/lifecycle/qtg-review/) | Sets QTG review due dates, sends reviewer notices, records acceptance, and shares new submissions |
| [Evaluation completed](/docs/internal/nsep/lifecycle/evaluation-completed/) | Closes completed evaluations, updates simulator certification dates, and opens certificate follow-ups |
| [Qualification profile](/docs/internal/nsep/lifecycle/qualification-profile/) | Generates and updates each evaluation report's FSTD Qualification Profile Word document |
| [Deadlines](/docs/internal/nsep/lifecycle/deadlines/) | Weekday morning summary email listing overdue and upcoming requests, QTGs, certificates, and flags |

### [Calendar & scheduling](/docs/internal/nsep/calendar/schedule-page/)

| Page | What it covers |
|---|---|
| [The Schedule page (calendar)](/docs/internal/nsep/calendar/schedule-page/) | Interactive schedule calendar, draft plan changes, team view, backlog, warnings, and command buttons |
| [Calendar: roles and app setup](/docs/internal/nsep/calendar/calendar-setup/) | Manual maker-portal setup for calendar roles, settings row, site map, and user onboarding |
| [Evaluation schedule](/docs/internal/nsep/calendar/evaluation-schedule/) | Keeps evaluation schedule entries synchronized when an evaluation's planned dates or status change |
| [Schedule entry moved](/docs/internal/nsep/calendar/schedule-entry-moved/) | Updates an evaluation's planned dates when someone moves its calendar entry |
| [Schedule check](/docs/internal/nsep/calendar/schedule-check/) | Evaluates overlap, vacation/holiday clash, weekend, and holiday flags on schedule entries |

### [Migration & handover](/docs/internal/nsep/operations/migration/)

| Page | What it covers |
|---|---|
| [Migration from v1 (acc) to v2](/docs/internal/nsep/operations/migration/) | `pnpm migrate` workflow and rules for moving v1 simulators, evaluations, and requests via CMT |
| [History import](/docs/internal/nsep/operations/import-history/) | Imports historical schedules from SharePoint and Excel planners and previews them locally |
| [Handover: flow connections and owners](/docs/internal/nsep/operations/handover/) | Connection references, co-ownership, and account switch procedure so flows survive staff changes |

## Quick lookup

| I need to... | Read |
|---|---|
| Look up a Dataverse table, column, or choice | [Data model](/docs/internal/nsep/foundation/data-model/) |
| Set up security roles or toggle visibility switches | [Roles and access](/docs/internal/nsep/foundation/roles/) |
| Configure or troubleshoot the GC Forms Azure Function | [GC Forms sync Function](/docs/internal/nsep/gcforms/gcforms-sync/) |
| Provision Azure and Dataverse permissions for GC Forms | [GC Forms access setup](/docs/internal/nsep/gcforms/gcforms-access/) |
| Edit Letter of Intent questions and publish to GC Forms | [Intake form generator](/docs/internal/nsep/intake/intake-form-generator/) |
| Understand how requests progress to evaluations | [Request status](/docs/internal/nsep/lifecycle/request-status/) |
| Check how the FSTD Qualification Profile Word template maps fields | [Qualification profile](/docs/internal/nsep/lifecycle/qualification-profile/) |
| Use or configure the NSEP evaluation calendar | [The Schedule page](/docs/internal/nsep/calendar/schedule-page/) |
| Set up calendar site map areas and onboard users | [Calendar: roles and app setup](/docs/internal/nsep/calendar/calendar-setup/) |
| Migrate v1 data or import historical schedules | [Migration from v1 (acc) to v2](/docs/internal/nsep/operations/migration/) |
| Transfer flow connections and co-ownership | [Handover](/docs/internal/nsep/operations/handover/) |
