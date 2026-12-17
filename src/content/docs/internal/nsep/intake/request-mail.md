---
title: "AI email assistant (pilot)"
---

> **For:** the NSEP team and whoever maintains the app. **Result:** an operator's email about a request is stored on
> that request, and an AI prompt reads it: a summary, what the email provides, what is still missing, the questions
> asked, a suggested status and next step, and a draft reply. A person decides; the AI never changes the request or
> sends anything.

:::caution
This is a pilot (decision 42), built and tested in the development environment. It reads only the emails of a short
list of test senders. It needs an AI Builder or Copilot credits licence, TC's agreement on generative AI for the data
it reads, and read access to the shared mailbox before it is used on real operator mail.
:::

## What the user sees

The Request form has an **Operator messages** tab. It lists the operator's emails about the request, newest first.
Each one is a card with:

- the subject, the sender and when it arrived;
- **The operator's email**: the email's own text (shown as text, never as HTML) and the names of its attachments;
- **AI reading**: the confidence (a low one says **Check carefully**), a note that it is AI-generated, the summary,
  **Provided**, **Still missing**, **Questions asked**, **Next step**, **Suggested status** and **Draft reply**.

Two buttons act on the reading:

- **Apply status** asks first, then sets the request's status as if a person set it on the form. The status's usual
  steps run, such as the email to the contact for Information required. A suggestion that is not one of the request's
  statuses has no button.
- **Copy reply** copies the draft, to paste in an email, check and send.

While the AI reads a new email, the card says so; **Refresh** reads the tab again. If the reading failed, the card says
why, and the email is still shown.

A message from a sender who is not a known contact of the request is not read by the AI. Its card shows a note in place
of the summary, asking a person to check the email.

## What is kept

One row of **Request message** (`nopspi_requestmessage`, `schema/requests/request-message/`) per email, a child of
the request. See the [data model](/docs/internal/nsep/foundation/data-model/#request-message-nopspi_requestmessage).

## The prompt

**NSEP request message reader** is an AI hub prompt (Power Apps, AI hub, Prompts), in the NSEP solution. It is built in
AI hub, not from code; its text is kept in the project repo (`notes/design/ai-email-prompt.md`) so a change can be
reviewed. Its five text inputs:

| Input | What the flow passes |
|---|---|
| `Message` | The new email: sender, subject, body, attachment names |
| `EarlierMessages` | Up to five earlier messages on the request, newest first |
| `RequestType` | The request type's label |
| `RequestStatus` | The request's status label |
| `Requirements` | The request's "complete package" list ([package lists](/docs/internal/nsep/lifecycle/request-status/#the-package-lists)), or empty |

Its output is JSON: `language`, `summary`, `provided`, `missing`, `questions` (each a list of `{ "item": ... }`),
`suggestedStatus`, `nextStep`, `draftReply` and `confidence`. The instructions say: name the package items as the list
does; an attachment counts only by its file name; suggest only one of the request's status labels, never Completed,
Rejected or Scheduled; write the reply in the operator's language and never promise a date, a decision or a result.

One reading takes a few seconds and uses about 0.3 Copilot credits.

## The flow

`flows/request-mail/flow.py` (key `RequestMail`, display name "NSEP Request mail"):

1. **Trigger**: a new email in the inbox of the mailbox `nopspi_NsepAiMailbox`, one run per email, only when the
   subject or the body holds a request number (`NSEP-`) and the sender is in `nopspi_NsepAiMailSenders`.
2. It reads the request number from the subject. When the subject has none (an operator's new email rather than a
   reply), it reads every request number in the body. The email is linked only when exactly one of those numbers is a
   request; none, or more than one, ends the run as Cancelled, and nothing is written. Only the request number is used
   to link the email: never the sender, a TC ID or a date, so an email is never attached to a guessed request.
3. It reads up to five earlier messages of the request.
4. It checks whether the sender is a known contact of the request. The sender is known when its address is the
   request's contact email, or the email of an active contact of the request's simulator.
5. It stores the email as a request message (AI reading **Pending**), with **Sender is a known contact** set to yes or
   no: the body is the email's HTML from its body tag on, cut to 100,000 characters; the attachments are listed by name,
   never read. A repeated delivery of the same email (the same mailbox message id, already stored on this request) is
   ignored: nothing is stored and the prompt does not run again.
6. For a known sender, it runs the prompt (the Dataverse connector's **Run a prompt**) and writes the reading on the row
   (**Done**). If the prompt or the reading fails, the row is marked **Failed** with the reason. For any other sender the
   prompt does not run: the row is marked **Done**, and its summary says that the AI did not read the message and a
   person should check it.

:::note
The From address of an email can be forged. The known-sender check only limits what the AI reads. It is not a defence
against forged mail: a forged email from a known address is still read.
:::

The flow never sends an email and never writes to the request. Its steps are in `flows/lib/request_mail/`.

## Settings

| Environment variable | Default | What it is |
|---|---|---|
| `nopspi_NsepAiMailbox` | the shared mailbox | The mailbox whose inbox the flow reads. The flow's Outlook connection needs read (Full Access) on it; sending as the mailbox is not enough. |
| `nopspi_NsepAiMailSenders` | `none` | The senders whose emails are read, separated by semicolons. `none` matches no one, so the flow reads nothing until an environment sets its test senders. |

In development the mailbox is the tester's own inbox, because the developer's account can send as the shared mailbox
but cannot read it.

## Who can do what

| Role | Request message |
|---|---|
| NSEP Lead | R W A AT |
| NSEP Evaluator, NSEP Reader | R |
| NSEP Integration | all |

## Deploy

1. Push `dist/schema.json` with Schema as Code (the new table).
2. Create the prompt in AI hub from `notes/design/ai-email-prompt.md`, or bring it with the NSEP solution, and add it to
   the solution. The flow names it by id (`flows/lib/request_mail/settings.py`).
3. Upload the web resources `nopspi_operator_messages_page.html`, `.js` and `.css`, and add the **Operator messages**
   tab to the Request form: a web resource control that passes the record id, before the Notes tab.
4. Import the flow with its two connection references; set the two environment variables; turn it on.
5. Give the roles their privileges (above).
