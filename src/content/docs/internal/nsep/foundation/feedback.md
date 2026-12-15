---
title: "Report a problem"
---

> **For:** the NSEP team, the Program Integration team and whoever maintains the app. **Result:** anyone can send a
> problem, a question or an idea from the Help pane, with where they were filled in for them; the Program Integration
> team gets an email and answers on the row.

## What the user sees

At the foot of the Help pane, under **More help**, **Report a problem** opens a short form in the pane:

1. **What is it?**: A problem, A question or An idea.
2. **What happened, or what do you need?**: their own words (up to 4,000 characters). The hint asks them not to write
   passwords or personal information.
3. A line says what is sent with it: the page, the record and its status when the pane was opened on a form, and
   their name.
4. **Send**. The pane thanks them; **Send another** starts again. If the row cannot be created, the pane says so and
   keeps their text.

## What is kept

One row of **Feedback** (`nopspi_feedback`, `schema/support/feedback.ts`), user owned, with notes:

| Column | What it holds |
|---|---|
| `nopspi_name` | Number, given by Dataverse: `FB-00001` |
| `nopspi_kind` | Problem, Question or Idea |
| `nopspi_message` | What the person wrote |
| `nopspi_page` | The table or page key the pane was opened for (`nopspi_request`, `schedule`) |
| `nopspi_recordid` | The record's id on a form; empty on a view or a page |
| `nopspi_statusat` | The record's status when sent, as "Received (897630000)" (the name from the page's Help topic) |
| `nopspi_language` | `en` or `fr`, the pane's language |
| `nopspi_answer` | The Program Integration team's answer |

Status reasons: **New** and **In progress** (active), **Answered** (inactive). The person who sent it is the row's
**Created by**.

## The flow

`flows/feedback-received/flow.py` (key `FeedbackReceived`, display name "NSEP Feedback received") starts when a row is
added. It reads the row back with its creator and the kind's label, then sends one email from the shared mailbox to the
team address (`nopspi_NsepGcFormsTeamEmail`, the GC Forms alerts' address: the Program Integration team):

- subject `NSEP feedback FB-00001: Problem`;
- who sent it and their address, the page and the language;
- a link to the record they were on, with its status, when there is one (the link is built from the page and the id);
- the message, with `&`, `<` and `>` written as entities and line breaks kept;
- a link to the feedback row, to write the answer and set it Answered.

A sample of the email (made-up names, ids and addresses):

```text
Subject: NSEP feedback FB-00001: Problem

From: Jane Doe <jane.doe@example.org>
Page: Schedule
Language: English
Record: Evaluation 1234, status Planned (link to the record)

Message:
The schedule shows the 2nd evaluation twice & the save button does nothing.

Open the feedback row to write the answer and set it to Answered.
```

A failed send is recorded and the run ends Failed. Its definition is `flow.json` (in the project repo), generated from the
code; the steps are in `flows/lib/feedback_received/`.

## Who can do what

| Role | Feedback |
|---|---|
| NSEP Lead, NSEP Evaluator, NSEP Reader | Create; Read and Write their own (User depth), so they see the answer |
| NSEP Integration | All rights at Organization depth, as on every NSEP table ([Roles and access](/docs/internal/nsep/foundation/roles/)): they answer every row |

The **Open feedback** view (New and In progress, newest first) is in the Administration area of the app (group Support). The My work page
shows the Program Integration team a card of the open ones.

## Deploy

1. Push `dist/schema.json` with Schema as Code (the new table).
2. Upload the Help web resources (`nopspi_help_page.js`, `nopspi_help_page.css`).
3. Import the flows package and turn **NSEP Feedback received** on, with its two connection references.
4. Give the roles their privileges (above), add the table to the app with the view, and publish.
