---
title: "Employee decision notification"
sidebar:
  label: "Decision notification email"
---

`flows/request-decision-notification/flow.py` emails only the submitting employee when a saved TAN/BDN request
becomes Approved or Rejected. The creation-confirmation flow and the acting-sync flows are unchanged.

## Prerequisite in Sandbox

Add a **Single line of text** column on **TAN BDN Request** with the logical name `nopspi_decisionemailstatus`,
length at least 100. Leave existing rows blank. The flow writes the final status number as text after a successful
email; the app never writes this marker. The feature's Dataverse schema check includes this column. The source
does not create the column in an environment.

Confirm the Approval Status choices include **Approved** and **Rejected**. If the environment uses **Denied**, change
`REJECTED_LABEL` in `flows/lib/request_decision/settings.py` before building. Choice numbers are read from their
English labels, not written in the flow. Check the request entity set and the transportation navigation inherited from
`request_confirmation/settings.py` against the Sandbox metadata.

## Behaviour

A sample of the email for an approved request (made-up names, ids and dates):

```text
Subject: TAN-BDN decision: Approved - TR-0001

Your travel request has a final decision.

Decision           Approved
Request            TR-0001
Traveller          Jane Doe
Approver           Sam Roe
Dates              November 12 to November 14, 2026
Purpose            Training visit to the simulator site
Transportation     Air
Costs              1,250.00 CAD (air fare 900.00, per diem 350.00)
```

- Modified request events are filtered to `nopspi_approvalstatus`. Processing concurrency is one.
- Intermediate statuses, deleted requests, stale events and an already-notified final status send no email.
- The employee's Dataverse email is used first, their saved form email as the fallback. A missing recipient fails
  the run visibly. The manager is never copied.
- The email has the final decision, the request identifier, traveller, selected approver, plan, locations, dates,
  purpose, transportation, costs and follow-up answers. Entered values are escaped as HTML; false and zero still show.
- The marker is written only after the send succeeds. Its update does not start this status-filtered flow again.
  Failed sends and failed marker writes are recorded and fail the run.

This is at-least-once delivery: duplicate status events are suppressed by the marker, but an ambiguous mail timeout,
or a send followed by a failed marker write, can give a duplicate on a manual retry. Check Outlook Sent Items before
resubmitting that run. No automatic mail retries are on. Requests already final are not backfilled.

## Teams notification and app decision boundary

The [Teams review notification](/docs/internal/tan-bdn/request-approvals/) goes only to the person in the request's selected
approver position (`nopspi_Approver` to `nopspi_approvers.nopspi_approvername`). The card opens the saved request's
review screen in the app; it cannot record a decision. Native Approvals are retired, so there is no separate Teams
decision to synchronize.

Managers decide in the app, with its eligibility checks and their Dataverse privileges. This flow handles the final
saved status and emails only the employee. The app's server-side authorization and simultaneous-reviewer enforcement
remain deployment prerequisites; a Teams entry link does not provide them.

## Build and test

`pnpm flows:build` includes this flow in the generated solutions and links. Map its Dataverse and Outlook connections
after import, and turn it on only after the prerequisite column exists. Test an approval and a rejection on separate
Sandbox requests, unrelated edits, duplicate events, a missing employee email and a failed send. Confirm only the
employee receives the email and the submission confirmation is not sent again.
