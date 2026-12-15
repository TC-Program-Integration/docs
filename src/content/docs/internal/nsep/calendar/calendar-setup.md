---
title: "The calendar in the app: roles, site map and first users"
sidebar:
  label: "Roles and app setup"
---

> **For:** the environment administrator and the Program Integration team. **Result:** the NSEP people open the calendar from
> the app, see what their role allows, and can plan. The code is done; these steps are made in the maker portal because the
> schema tool does not create security roles or the app yet, and this repository only reads Dataverse
> ([access and security](/docs/internal/guide/9-help/access-and-security/)).

## 1. The roles

The three roles of the v2 design (`notes/design/overview.md`) are created once in the environment (copy **Basic User** and
remove what it gives that the role does not need), then assigned to **teams**, not to people (decision 13). The **NSEP
Integration** role of the [GC Forms sync](/docs/internal/nsep/gcforms/gcforms-access/) is separate. The privileges on every other NSEP table, and the
two switches (who sees all requests, who reads the Letter of Intent answers), are in [Roles and access](/docs/internal/nsep/foundation/roles/).

Depth: **Org** is organization, **BU** is business unit, **-** is no access. The page reads what the signed-in user may
read, so a missing privilege shows as an empty calendar or a failed Save, never as wrong data.

| Table | NSEP Lead | NSEP Evaluator | NSEP Reader |
|---|---|---|---|
| Schedule entry (`nopspi_scheduleentry`) | Create, Read, Write, Delete, Append, Append To: Org | Read: Org. Create, Write, Append, Append To: Org (who may change whose entry is the calendar setting, below) | Read: Org |
| Evaluation (`nopspi_evaluation`) | Create, Read, Write, Append, Append To: Org | Read: Org. Write, Append To: Org | Read: Org |
| Plan change (`nopspi_planchange`, the drafts) | Create, Read, Write, Delete, Append: Org | Create, Read, Write, Append: Org | Read: Org |
| Calendar setting (`nopspi_calendarsetting`) | Create, Read, Write: Org | Read: Org | Read: Org |
| Simulator, aircraft type, user | Read: Org | Read: Org | Read: Org |

Why Org and not BU or user: the entries and drafts that flows and the history import create belong to the NSEP Lead team,
and every planner has to see every draft (the shared draft is the point of the page). "Edit only your own entries" is the
setting **Evaluators edit own only** (with **Edit others roles**), enforced by the page; Dataverse alone cannot express it
for rows owned by a team. A user who somehow writes through another tool is limited only by these privileges.

## 2. The calendar setting row

One row in **Calendar setting**. Create it once, as a lead, with the values you want; the page uses the defaults of
[the Schedule page](/docs/internal/nsep/calendar/schedule-page/) until the row exists. The row is edited in the app's own form, generated from the
schema (a table of one row for two or three leads does not need a page of its own, and one screen less is one less thing
for the next team to own); the page reads the row each time it opens.

| Column | What to set |
|---|---|
| Planning mode | **Draft** (nothing is saved until someone presses Save; recommended) or Immediate |
| Overlap, weekend and holiday policy | Allow, **Warn** (the default) or Block, each |
| Planner roles | Role names that may plan, separated by `;`: set `NSEP Lead; NSEP Evaluator`. **Empty means the page hides nothing**: a Reader would see the planning controls and only the failed Save would stop them |
| Evaluators edit own only, Edit others roles | See above |
| Maximum travel days | 0 to 10 (stored; the page does not use it: the plan form allows 0 to 5, the most an evaluation can have) |
| Show placeholders, default view, default colouring | The page's own start |

## 3. The app and its site map

The model-driven app **NSEP** has six areas, one per audience (regrouped on 2026-12-15). Each area has at most two
groups of at most five entries, and a list that a My work card already gives (My requests, Needs a decision, Overdue)
is not repeated in the navigation: its card's **See all** opens the view.

| Area | Group | Entries |
|---|---|---|
| Home | Home | My work (`nopspi_my_work_page.html`) |
| Requests | Requests | Open requests, QTG submissions to review, Documents received, Finished requests |
| Simulators | Register | Simulators, Due for evaluation, Evaluation periods |
| | Reference | Aircraft types, ICAO aircraft types, Qualification bases, QPS requirements |
| Evaluations | Planning | Calendar (`nopspi_schedule_page.html`), Evaluations, Flagged evaluations, Plan changes |
| | Results | Reports, Certificate extensions |
| Intake | Form design | Intake forms, Form map (`nopspi_intake_map_page.html`), Pages, Questions, Choices |
| | GC Forms | Forms, Submissions, Sync log |
| Administration | Rules | Service standards, Calendar setting |
| | Support | Feedback, Users |

Who sees an entry follows the table privileges of the roles ([Roles and access](/docs/internal/nsep/foundation/roles/)):
an entry on a table the user cannot read is hidden, and an area with no entry left is hidden. The web resource entries
and the view entries carry the same rule as a `Privilege` element (Form map: write on the intake form; the GC Forms
entries: read on their table). The Evaluation grid carries the **Open calendar** button (see
[the buttons](/docs/internal/nsep/calendar/schedule-page/)); publish the web resources and the two **Open in calendar**
buttons the way the [GC Forms button](/docs/internal/nsep/gcforms/gcforms-sync-button/) page describes.

## 4. People and onboarding

Every person who uses the calendar exists as an enabled Dataverse user and has one of the roles through a team before
go-live; the Team view lists the people who have an entry in what is loaded, plus the signed-in user, so a person with no
entries yet appears once they have one.

1. The lead gives the list: name, work e-mail, role. A placeholder name in the old list ("To be confirmed") is **not** a
   user: it becomes an unassigned entry.
2. The administrator checks each person is **Enabled** in the environment (one frequent editor of the old list is
   disabled in dev) and adds them to the team of their role.
3. A person who left keeps their history through the person label on the entries (initials and name), with no user.
4. Check as a user of each role (below).

## 5. First check, as each role

1. **Reader** (with the planner roles set as above): opens Calendar, sees entries and drafts, has no **Propose** or
   **Save plan changes**, cannot drag.
2. **Evaluator:** drags one of their own entries (it becomes a pending draft), presses Save, and the move is stored; their
   attempt on another person's entry follows the setting (blocked, or allowed when listed in **Edit others roles**).
3. **Lead:** edits the setting row (for example Weekend: Block), reloads the calendar, and a weekend move is refused with a
   message.
4. **No role:** the buttons and the area are not shown; the page, opened by its address, shows no entries (no Read
   privilege).
5. Everyone: **Open in calendar** on an evaluation opens the week of its planned start.
