---
title: "Request status"
---

When a request's status changes, this flow moves the request on: it works out the preliminary evaluation date for an
SLA request, confirms the on-site date, creates the planned evaluation once, changes the simulator when the request asks
for it, and tells the people concerned. The contact gets a bilingual email (English first, then French). The inspector
gets an English email with a link to the request when the evaluation is to be scheduled, and the lead team gets one
when a preliminary date has been forfeited.

## The flow

`flows/request-status/flow.py` (key `RequestStatus`, display name "NSEP Request status") is one flow in the NSEP
solution. Its definition is `flow.json` (in the project repo), generated from the code.

1. **Trigger**: a request row is added or modified (`nopspi_requests`, Added or Modified), filtered on `statuscode`, so only
   a new request or a status change starts it.
2. **Initialize errors**: the errors array (`Errors`), empty.
3. **Get request**: reads the request with its lead, inspector and simulator expanded.
4. **Initialize preliminary date** and **Initialize on-site date**: variables holding each date as `yyyy-MM-dd`, empty
   when the request has none. The emails show them, and the comparison with today uses them.
5. **Status conditions** on the new `statuscode`, after the choice lookup at the start of the flow (the status
   numbers are read at run time, see Dynamic values). One condition per status with work, in this order:
   - **Default status** (the first condition): a request added with the system status **Active** (1) is set to **Received**.
     A status reason cannot be the default of a table (the metadata refuses it: checked on 2026-11-16), so a request made by
     hand in the app, or by any tool that names no status, starts Active and this step moves it to Received, which the
     "Needs a decision" view reads. The update is a status change, so the flow runs again for Received, which has no case.
   - **Waiting for QTG**: an SLA request gets its preliminary date when it is empty: the preliminary service standard is
     found, the working days after the day received are added with calculate-working-days, and the date is written. The
     contact is emailed: the request is accepted, please submit the QTG, the preliminary evaluation date. A non-SLA
     request gets no date: the contact is emailed that the request is accepted, please submit the QTG, and that NSEP
     will schedule the evaluation.
   - **QTG accepted**: the switch goes by SLA and by the preliminary date:
     - SLA and today on or before the preliminary date: the on-site date is set to the preliminary date (when the
       on-site date is empty), and the contact is emailed the confirmed on-site date.
     - SLA and the preliminary date has passed: no date is set. The lead team is emailed "Preliminary date forfeited for
       `<number>`: reschedule", with the link.
     - Not SLA: no date is set. The contact is emailed (bilingual) that the QTG was accepted and NSEP will contact
       them to schedule the on-site evaluation. The inspector is emailed to schedule it, with the link (the lead team
       when there is no inspector).
   - **Information required**: the contact is emailed (bilingual): the request is missing information or documents,
     please fix the items below and resubmit. The intake issues of the request are listed when there are any, then
     the request's "complete package" list (see [The package lists](#the-package-lists)).
   - **Scheduled**: when the request has no ACTIVE evaluation (a cancelled one no longer counts), one is created: the request's simulator, the request, type
     Initial for a new simulator, Recurrent for a recurrent request, Special otherwise, planned start the on-site
     date (or today when there is none), the same day as planned end (a new evaluation covers one day until a planner
     changes it, so the calendar has a start and an end), status Planned (no statecode is set on the create). The evaluation's name
     is `<TC ID> - <type label> - <planned start yyyy-MM-dd>`, for example `1234 - Recurrent - 2027-05-01`. Then the
     contact is emailed the date.
   - **Completed**: by request type, a voluntary suspension sets the simulator to Voluntarily suspended, a
     reinstatement sets it to Active. Then the contact is emailed that the request is completed, with the operator's
     responsibilities under TP 9685 (maintain the device to its standards, tell NSEP of any change of status, use it
     only in approved training programs), except for a voluntary suspension.
   - **Rejected**: the contact is emailed a text chosen by the rejection reason (see the rules below).
   - **Withdrawn**: the contact is emailed the status.

   Received, QTG review, Changes required and On hold have no case: nothing happens for them.
6. **Find open QTG** and **Update next due date**: after the cases, every status change writes the request's **next due date**
   (`nopspi_nextduedate`), the one day something is due, which the app's Overdue view reads. Waiting for QTG: the preliminary
   evaluation date (an SLA request; none for a non-SLA one). QTG review: the review due date of the open QTG submission (the
   newest one with no outcome; `qtg-review` sets it before it sets the status). QTG accepted and Scheduled: the on-site date
   when the request has one. Every other status clears it (Received, Changes required, Information required, On hold,
   Completed, Rejected, Withdrawn): a request that waits for the operator, is on hold, or has ended, is not overdue. The dates are the run's own
   variables, so a date written earlier in the same run is used. The update does not start the flow again: the trigger watches
   the status only.
7. **If errors**: when the errors array is not empty, the run ends as Failed with the entries as its error (`a | b`).

Every send is wrapped with a catch: a failed email is recorded in the errors array and the other steps go on, so one
bad address does not stop the others. The run ends as Failed at the end when any was recorded.

## Rules

- **Preliminary date for SLA requests only.** A non-SLA request has no preliminary date; its contact is told NSEP will
  schedule the evaluation. An empty SLA value counts as not SLA.
- **Dates only when empty.** The preliminary date and the on-site date are written only when their variable is empty,
  so a date that was set by hand is not changed.
- **The on-site date is the preliminary date.** There is no on-site service standard any more. An SLA request whose QTG
  is accepted on or before its preliminary date gets that date as its on-site date, confirmed to the contact.
- **Forfeited preliminary date.** An SLA request whose QTG is accepted after its preliminary date gets no date; the lead
  team is asked to reschedule.

  **Example.** An SLA request has a preliminary date of Wednesday 2026-12-09. QTG accepts it on Tuesday 2026-12-08: the on-site date is set to 2026-12-09. If QTG accepts it on Thursday 2026-12-10 instead, the preliminary date is forfeited and no date is written.
- **Working days from the service standard.** The preliminary evaluation standard is the active row for the step, for
  the request's type or with no type, and for the request's SLA. The row for the request's type is used before a generic
  one.
- **No standard, no date.** When no service standard is found, no date is written; an error is recorded instead, and the
  run ends as Failed.
- **One evaluation per request.** The active evaluations of the request are listed first; the evaluation is created only
  when there is none. If two runs race and both create one, the newer one is cancelled (`flows/lib/nsep/dedupe.py`).
- **Simulator by request type.** Only a voluntary suspension and a reinstatement change the simulator. Its statecode
  goes with its status (active).
- **Rejection text by reason.** The contact's email depends on the request's rejection reason:
  - QTG reviews exhausted: the QTG was not accepted after five reviews, a 50% refund will be issued, and a new request
    must be submitted.
  - Inspection not successful: the inspection was not successful; the issues found must be fixed and a new request
    submitted.
  - Any other reason, or none: the generic rejection text.
- **Recipients.** The contact is the request's contact email. The inspector is the request's inspector; when there is
  none, the lead team (the NSEP lead team email variable).
- **Signature.** Every contact email ends each language with the lead's NSEP signature: the program, Transport
  Canada Civil Aviation, the Government of Canada and the shared mailbox (`lib/nsep/email.py`).

## The package lists

The lead's stock replies are the "complete package" lists (`flows/lib/nsep/package_texts.py`), sent in the
acknowledgement and the Information required email. The request form replaces the Letter of Intent and the
Qualification Profile, so no list asks for those templates; the documents go to the organization's S-Filer channel.
`flows/lib/nsep/packages.py` picks the list at run time from the request's type and **evaluation route** (an empty
route is Canada); the first rule that matches wins:

| Route | Request type | List |
|---|---|---|
| Foreign | New simulator, upgrade, reinstatement | Foreign: the MQTG, the foreign authority's qualification documents, the Cost Recovery Form signed for this evaluation |
| BASA SIP | New simulator, upgrade, reinstatement, recurrent | BASA SIP: FAA forms T001 (with T001a) and T002 |
| Any | New simulator, upgrade, reinstatement | Initial: the proposed validation data (TP 9685, 3.2) if applicable, the proposed QTG; one request per configuration or aircraft model |
| Any | Change | Modification or update: a Letter of Compliance (3.4.3 c), the proposed MQTG if the change remasters or revises it |
| Any | Recurrent (in Canada or abroad), voluntary suspension, relocation | none |

Interim and additional qualifications use the initial list until they have their own.

The foreign list links the Cost Recovery Form (TC form 26-0622) twice, both on this site: first a static copy to print
and sign (`/docs/internal/nsep/forms/nsep-cost-recovery-agreement.pdf`), then the form as TC publishes it, which can be filled in
(`/docs/internal/nsep/forms/nsep-cost-recovery-agreement-fillable.pdf`). TC's form is a dynamic Adobe form: outside Adobe Reader it
shows no logos and no page numbers, or only "Please wait...". The static copy is that form printed from Adobe Reader,
so every viewer shows it the same way; it is an image of the form, so print it to fill it in.

## Settings and placeholders

`flows/lib/request_status/texts.py` has the emails (the English and French subject and body of each), and
`settings.py` the action and variable names, the error code, and the English labels of the evaluation types
(`EVALUATION_TYPE_LABELS`, used in the evaluation's name).

The emails have placeholders in braces, filled in by the steps: `{number}` is the request number, `{date}` a date
(`yyyy-MM-dd`), `{issues_en}` and `{issues_fr}` the intake issues (empty when there are none), `{package_en}` and
`{package_fr}` the request's package list (empty when its type has none) and `{responsibilities_en}` and
`{responsibilities_fr}` the operator's responsibilities (empty for a voluntary suspension). The English and French
texts are short and polite, in the tone of Government of Canada correspondence, and end with their last sentence: the
signature is added by `lib.nsep.email.bilingual`. The French texts are drafts until a French reviewer has read them.

The shared values come from `flows/lib/nsep/`: the shared mailbox, the lead team address, the record link, the Eastern
date, the child flow and the service standards.

## Open points

- The record links are built from the NSEP environment URL and app id variables (`environment_record_link`), not from
  `@odata.context`. Set both values in each environment after the import.
- The lead team email variable is the shared mailbox in development. Set it to the lead team's group address when it
  exists.
- The French texts are drafts for review.
- The QTG rejection text says "after five reviews", which matches the cap of five submissions in qtg-review
  (`MAX_SUBMISSIONS`). Change both together if the cap changes.
- The service standards must exist in Dataverse (preliminary evaluation, for the request types and SLAs used). Without
  them the flow records an error for the date it cannot compute.

## Dynamic values

The flow reads its environment-specific values through environment variables, declared in
`Flow(environment_variables=...)`: the NSEP shared mailbox, the NSEP lead team email, the NSEP environment URL and the
NSEP app id (`flows/lib/nsep/environment.py`). The record links use the environment URL and app id; the lead team
address comes from its variable.

The choice numbers are not written in the flow. The first actions are the choice lookup (`lookup_for`), which reads the
numbers of these options by their English labels: the seven statuses with a condition, the rejection reasons, the
request types (new simulator, recurrent, voluntary suspension, reinstatement), the evaluation types (Initial, Recurrent,
Special), the evaluation status Planned, the simulator statuses (Active, Voluntarily suspended) and the preliminary
evaluation deadline of the service standards, and the types and routes the package lists read (`PACKAGE_KEYS` and
`RESPONSIBILITY_KEYS` of `lib/nsep/packages.py`). The list is `CHOICE_KEYS` in `settings.py`. `statecode` values stay
numeric.

## Tests

`flows/lib/request_status/tests/` (unittest) checks: the flow passes flowkit's checks (which include the declared
environment variables); the choice lookup comes first and the definition has no choice number; the trigger (table,
Modified, filter on `statuscode`); the status conditions, one per status with work, and no condition for the others; each case's rule (the
date written in its branch, the emails and their order); that each contact email is English first, then French, in one
message; that every send has its catch and the errors end the run as Failed; the dates written only when empty; the
preliminary date only for SLA requests; the three QTG accepted branches; the Information required email with the
intake issues; the rejection text by reason; the evaluation created only when the request has none, with its name; the simulator's
status for a voluntary suspension (Voluntarily suspended) and a reinstatement (Active, built-in value 1); and that the
documented flow.json equals the build. Run by `pnpm test:flows`, and so by `pnpm check`.
