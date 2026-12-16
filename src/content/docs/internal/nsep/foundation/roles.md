---
title: "NSEP roles and access"
sidebar:
  label: "Roles and access"
---

> **For:** the environment administrator and the Program Integration team. **Result:** the four NSEP security roles with the exact
> privilege on every NSEP table, and the two switches an administrator can turn on: who sees all requests, and who reads the
> Letter of Intent answers. The calendar tables and the GC Forms tables keep their detail pages
> ([Calendar: roles and app setup](/docs/internal/nsep/calendar/calendar-setup/), [GC Forms access setup](/docs/internal/nsep/gcforms/gcforms-access/)); this page is the whole matrix.

Roles are made in the environment (copy **Basic User**, remove what the role does not need), added to the NSEP solution and
assigned to **teams**, never to people (design decision 13). Dataverse refuses what a role does not allow, so the pages and the
app only hide what a user cannot do.

## 1. The four roles

| Role | Who | What they do |
|---|---|---|
| **NSEP Lead** | the lead team (2 to 3) | Decides requests, assigns, plans and applies the calendar, edits the settings |
| **NSEP Evaluator** | inspectors and evaluators | Reviews QTG submissions, runs evaluations, plans their own schedule |
| **NSEP Reader** | a few observers | Reads, changes nothing |
| **NSEP Integration** | the Program Integration team | Builds and runs the app: the intake form design, the GC Forms register, keys and sync, support; all rights on every NSEP table |

The service accounts are separate: the flows run on the team's account (a member of the Lead team), and the GC Forms Function
has its own role **NSEP GC Forms service** ([GC Forms access setup](/docs/internal/nsep/gcforms/gcforms-access/)).

## 2. The privilege matrix

Letters: **C** create, **R** read, **W** write, **D** delete, **A** append (attach this row to another), **AT** append to (let
other rows attach to this one). **all** is every privilege the table has (C R W D A AT, and assign and share on a
user-owned table). The depth is **Organization** for every privilege unless a note says otherwise; a dash is no access.
A child table needs **Append** on itself and **Append To** on its parent, so the matrix gives both.

| Table | NSEP Lead | NSEP Evaluator | NSEP Reader | NSEP Integration |
|---|---|---|---|---|
| Request `nopspi_request` | C R W A AT | R AT (see switch 1) | R (see switch 1) | all |
| QTG submission `nopspi_qtgsubmission` | C R W D A AT | C R W A | R | all |
| Request document `nopspi_requestdocument` | C R W D A | R A | R | all |
| Request message `nopspi_requestmessage` (AI email assistant pilot) | R W A AT | R | R | all |
| Simulator `nopspi_simulator` | C R W A AT | R AT (an extension points to it) | R | all |
| Simulator contact `nopspi_simulatorcontact` | C R W D A | R | R | all |
| Aircraft type `nopspi_aircrafttype`, qualification basis `nopspi_qualificationbasis` | C R W A AT | R | R | all |
| Evaluation `nopspi_evaluation` | C R W A AT | R W AT | R | all |
| Evaluation report `nopspi_evaluationreport` | C R W D A | C R W A AT | R | all |
| Evaluation period `nopspi_evaluationperiod` | C R W D A AT | R AT | R | all |
| Certificate extension `nopspi_certificateextension` | C R W D A AT, assign, share | C R W A AT, D at User depth | R | all |
| Service standard `nopspi_servicestandard` | C R W AT | R | R | all |
| Schedule entry `nopspi_scheduleentry` | C R W D A AT | C R W A AT (see the calendar setting) | R | all |
| Plan change `nopspi_planchange` | C R W D A | C R W A | R | all |
| Calendar setting `nopspi_calendarsetting` | C R W | R | R | all |
| GC Forms register `nopspi_gcformsform` | R | - | - | all |
| GC Forms submission `nopspi_gcformssubmission` | R | - | - | all |
| GC Forms sync log `nopspi_gcformssynclog` | C R | - | - | all |
| QTG review item `nopspi_qtgreviewitem` | C R W D A AT | C R W A at User depth | R at User depth | all |
| QPS requirement `nopspi_qpsrequirement` | C R W D A AT | R AT | R | all |
| ICAO aircraft type `nopspi_icaoaircrafttype` | C R W A AT | R | R | all |
| Intake design: form `nopspi_intakeform`, page `nopspi_intakepage`, question `nopspi_intakequestion`, choice `nopspi_intakechoice`, route `nopspi_intakeroute` | - | - | - | all |
| Enterprise `nopspi_enterprises` (owned by the NOIR solution) | R AT | R | R | R |
| Feedback `nopspi_feedback` | C, R W at User depth | C, R W at User depth | C, R W at User depth | all |
| User `systemuser`, business unit | R | R | R | R |

Notes on the choices:
- **Evaluator on Request.** An evaluator reads requests and attaches QTG submissions and notes to them, but does not write them:
  the status is set by the flows, the lead assigns the inspector. Evaluator write on Evaluation is for the dates and travel days a
  planner proposes; the Schedule page applies them in one batch, so it needs the write.
- **Integration has all rights** (decided 2026-12-15): the Program Integration team builds and runs the app, so the role
  has every privilege at Organization depth on every NSEP table, the intake design tables included, and a new NSEP table
  gives it the same in the change that adds it. Deciding requests is still the lead's job by practice, not by privilege.
  The column security profiles (switch 2 and the staging answers) are separate and unchanged.
- **Delete** is given only where the data is the user's own working data (documents, contacts, reports, drafts, entries) and to
  the lead. Requests, simulators and evaluations are never deleted: they end Completed, Rejected, Withdrawn or Cancelled.
- **Read on GC Forms tables for the lead** matches [GC Forms access setup](/docs/internal/nsep/gcforms/gcforms-access/) (the register, the staging rows
  and the documents are for the Program Integration team and the leads to read). The lead creates a sync log row by pressing the
  button, which is why the lead has Create there.
- **More than one role** (a lead who also evaluates, say) adds up: Dataverse gives the widest privilege of all the
  person's roles, direct or through a team, and the pages read every NSEP role the same way (My work shows the cards
  of each role, the Help pane the parts for each, the Calendar lets someone plan when any of their roles is a planner
  role). Nothing is taken away by a second role. A person with no NSEP role, such as a System Administrator, sees every
  card and all the help.
- **The Function and the flows** do not use these roles. The Function's role is **NSEP GC Forms service**; the flows act as the
  team account, which is in the Lead team.

## 3. Switch 1: Evaluators and Readers see all requests

By default an Evaluator reads only the requests they own or that are **shared** with them, and the Reader the same. The
switch gives them all requests.

- **Off (default).** Request privileges for the Evaluator and the Reader are at **User** depth.
- **On.** The administrator assigns the extra role **NSEP All Requests** to the Evaluator team (or the Reader team, or both).
  The role has Read at Organization on Request, QTG submission and Request document, and nothing else. Removing the role turns
  the switch off.

:::caution

With the switch off, an inspector sees a request only when it is shared with them. The flow [Request share](/docs/internal/nsep/lifecycle/request-share/)
shares a request with its inspector when the lead sets or changes the inspector, and the share cascades to its QTG
submissions and documents (both relationships are Cascade on Share, checked in dev); [QTG review](/docs/internal/nsep/lifecycle/qtg-review/) shares a
submission added later. Requests that had an inspector before the flow was imported are not shared until their inspector
changes, so turn the switch **on** for the Evaluator team until they are, or set those inspectors again. A previous
inspector keeps their access (removing it is manual).

:::

## 4. Switch 2: who reads the Letter of Intent answers

The answers an operator gives in the Letter of Intent form are on the request: the last eleven rows of the request table in
[Data model](/docs/internal/nsep/foundation/data-model/) (the training, MQTG and dynamics answers, the modification description, the type rating, the
authority id, the approval authority, and the intake issues text). They can be Protected B, so they are read-restricted by a
**column security profile**.

- **Off (default).** Only the members of the profile **NSEP Intake Answers** read them. The profile contains the NSEP Lead team.
- **On.** The administrator adds the Reader team, the Evaluator team or both to the profile. Removing the team turns it off.

The columns have to be marked **Enable column security** once, in the maker portal (the table's column, Advanced options). Neither
Schema as Code nor the Starter's schema DSL sets that property (checked in their code on 2026-11-16), so it is a manual step, and a
later Schema as Code push may need a check that it did not reset it. Give the profile Read (and Update for the Lead) on each of
those columns. A user outside the profile sees the answers tab empty, with the columns shown as locked.

The staging answers of a GC Forms submission (`nopspi_answers`) follow a stricter rule: no role reads them. Only the intake flow's
account and the Function, through a second profile **NSEP GC Forms Answers** that contains those two accounts and nobody else.
The same manual step applies to that column.

## 5. What exists in dev

Made on 2026-11-16 in the dev environment, all in the NSEP solution: the roles NSEP Lead, NSEP Evaluator, NSEP Reader, NSEP Integration, NSEP All Requests
and NSEP GC Forms service, with the privileges of section 2 on top of a copy of the privileges of Basic User; and the two column security
profiles NSEP Intake Answers (the nine Letter of Intent answer columns of the request) and NSEP GC Forms Answers (`nopspi_answers`), with
those ten columns marked secured.

Set up on 2026-11-17 in the Program Integration business unit (the roles' own unit; other units have copies of the same roles, which
are not used). Teams, each with its role:

| Team | Role | Members in dev |
|---|---|---|
| NSEP Lead team | NSEP Lead | the program lead (a user disabled in dev is not added) |
| NSEP Evaluators | NSEP Evaluator | the inspectors and evaluators |
| NSEP Readers | NSEP Reader | an observer (disabled in dev until they have a Dynamics licence) |
| Program Integration team | NSEP Integration | the Program Integration team |

Switch 1 (NSEP All Requests) and switch 2 (the intake answers profile) are off. The NSEP Intake Answers profile has the NSEP Lead team
(read and update on the nine answer columns). NSEP GC Forms Answers and the Function's application user are still to do.

Tested on 2026-11-17: as a Lead the secured intake answers are readable; as an Evaluator (through impersonation)
a request shared with them is visible and an unshared one is not. The Reader check waits for the observer's licence.

Evaluator role: the Global privileges on the Dataverse document-management tables `msdyn_dmsrequest` and `msdyn_dmsrequeststatus` are kept
on purpose for now; review them before production.

Plan change and Evaluator: a plan change has a lookup to an evaluation, so the plan change needs **Append** and the evaluation **Append To**; the
first version of the calendar page left Append out, and the matrix above now has it.

## 6. What is not here

- The **app** and its **site map** are built by hand ([Calendar: roles and app setup](/docs/internal/nsep/calendar/calendar-setup/), section 3, and
  `notes/design/app-layout.md`); the role also decides which areas a person sees, through the privileges above.
- **Teams and people** (who is in which team) are the lead's list and the administrator's work, per environment.
- **Test and production** get the roles with the managed solution; the team assignments are made again there.

## 7. Check it

After the roles exist, sign in as one test user per role and check ([Calendar: roles and app setup](/docs/internal/nsep/calendar/calendar-setup/), section
5, covers the calendar): the Reader cannot create or edit anything; the Evaluator can add a QTG submission to a request they can
see and cannot change the request; the Integration user sees every area, the Form design group included, and can change any NSEP row; with switch 1 off an
unshared request is invisible to an Evaluator, and with it on it is visible; with switch 2 off the answers tab is locked for an
Evaluator, and with it on it is readable.
