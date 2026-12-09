---
title: "Teams review notifications and app decisions"
sidebar:
  label: "Teams review notifications"
---

> **For:** installing the TAN/BDN review notification. **Result:** the selected approver receives a private Teams
> card, opens the request in the app, and makes the decision there.

Teams is a notification surface only. There is no native approval in the Teams Approvals list, no Approve or Reject
action in Teams, and no flow waiting for the manager. Every decision is saved through the app's decision controls;
the [employee decision email](/docs/internal/tan-bdn/request-decision/) is a separate flow.

## What happens

1. The app saves a request and its transportation choices. Its final `createThen` step writes `ready` to
   `nopspi_teamsapprovalid`. A failed transportation or readiness write goes through the same rollback. The optional
   text column and the employee's write privilege on it are prerequisites.
2. **TAN-BDN Teams review notification** starts on a change to that column with the value `ready`. It reads the
   request again, requires the Request Created status, and skips deleted, decided, already-claimed and
   already-notified requests. It does not backfill rows when it is turned on.
3. It finds the person in the selected approver position: an active position, an active user and a Dataverse
   internal email address. Self-notification fails before any write. It does not pick the employee's directory
   manager or an acting substitute.
4. It builds a private Flow bot Adaptive Card with the saved answers in both languages and one
   **Review in app / Examiner dans l'application** URL button. Quotes and new lines are serialized through a JSON
   object; entered text is Markdown-escaped. When the full card is over a conservative 24 KB (UTF-8), a labelled
   summary points to the answers in the app.
5. It writes `notifying`, posts the card without waiting, writes `notified`, and ends. The marker stays claimed on an
   ambiguous error, so an ordinary retry does not silently send another card.
6. The button opens the request page inside the model-driven app with an encoded `data` parameter,
   `mode=review&id=<request id>`: the saved viewer with decision controls, not the record form or a new-request form.
   The link has no decision parameter, and opening it never writes a decision.
7. The saved viewer loads the current record and checks the signed-in user's eligibility. Eligible managers and
   selected approvers see Approve and Deny; the employee cannot approve their own request. The app checks eligibility
   again before saving the status and the Approved boolean. A decided request has no decision buttons. A missing,
   invalid or inaccessible record shows an error.
8. The employee decision email flow reacts to the final status. The notification flow does not email the employee or
   write decision fields.

The card is a snapshot of the submission, not a live status. It is not updated or removed after a decision. An old
link loads the current status; a card can arrive after a decision made between the flow's read and its send.

## Security and concurrency

The link grants no access and carries no credentials. Dataverse still enforces the user's record and field
privileges. The app checks the direct-manager or selected-approver relationship, the pending status and
self-approval in the browser; that is not a server-side authorization boundary. Forwarding a card must not grant
access or decision rights: check it with test accounts.

There is no atomic compare-and-set for two reviewers deciding at once. Server-side business rules, a custom API or a
validated conditional update are needed before claiming first-decision-wins or relationship-based authorization
outside this page. The local preview cannot prove Dataverse role enforcement.

## Migration from the native approval prototype

:::caution
Keep both earlier cloud flows off until the new definitions and app files are installed. Do not turn on the old
native "Create an approval" or response-processing definitions: they belong to the replaced design.
:::

- The notification replaces **TAN-BDN Create Teams approval** with the same workflow id (fixed in the flow's source),
  key `RequestApprovalCreate`, folder `flows/request-approval-create/`. Its new name is
  **TAN-BDN Teams review notification**. Update the existing flow; do not create a second sender.
- **TAN-BDN Process Teams approval response** is retired. Its source keeps its workflow id but has only a manual
  trigger and a no-op. Keep it off. Updating it removes the old automatic trigger; it never reads or changes native
  approval rows.
- The text column `nopspi_teamsapprovalid` is reused, so no new column is needed. Its name no longer describes its
  content: `ready`, `notifying`, then `notified`. Old native ids and `creating` markers are never read as ready. Do
  not clear them in bulk; reconcile any real pending native approval before resetting a test request.
- The activation variable keeps its name, **TAN BDN Teams approvals enabled** (`nopspi_TeamsApprovalsEnabled`). It
  now controls notification delivery. Its default stays the string `false`.
- The sender no longer uses the Approvals connection reference. Other flows may still use it; do not delete it, or
  the old response flow's Dataverse reference, without checking. A new Microsoft Teams connection reference is needed.

## Install in Sandbox

1. Confirm the `nopspi_teamsapprovalid` text column is at least 100 characters and users can write it. Keep the
   notification flow off and the activation variable `false`.
2. Run `pnpm flows:build`. It writes the updated JSON, links and unmanaged solution zips to `flows/out/`; it changes
   nothing in the cloud. Import into the existing solution, or update the linked flows with Flows as Code.
3. Set these connection references in that solution:

   | Reference | Connection |
   | --- | --- |
   | `nopspi_RequestApprovalCreateDataverse` | an authorized Sandbox Dataverse connection |
   | `nopspi_RequestApprovalCreateTeams` | a Microsoft Teams connection allowed to post Flow bot cards |

   When updating through XrmToolBox, create the Teams connection reference with that logical name first if the tool
   does not. An import of the generated solution includes it; map the connection after the import. Check that the
   tenant allows the Teams Workflows app (Flow bot) for the recipients.
4. Set **TAN BDN model driven app URL** (`nopspi_TanBdnAppUrl`) to the app's HTTPS URL ending in
   `main.aspx?appid=<app id>`. Other query parameters and fragments are refused.
5. Set **TAN BDN review web resource** (`nopspi_TanBdnReviewWebResource`) to the published HTML request page that
   supports review mode. The default is `nopspi_tan_bdn_request_page.html`, built in `dist/`. It can be the separate
   Support page's HTML instead, when its updated bundle is deployed too. When updating through XrmToolBox, add this
   text environment variable to the solution first if it is missing; the generated solution includes it.
6. Build and publish the app files before sending cards: `node tools/build.mjs` writes the standard page to `dist/`
   with its `webresources.links.xml`; `pnpm build:support-travel` writes the separate Support page to `tools/.out/`.
   Both entries recognize `mode=review`. Publish with Web Resources Manager in the same Sandbox.
7. Update the sender and the retired response definitions. Check the sender's Teams action: **Post card in a chat or
   channel**, Flow bot, chat with Flow bot, the recipient from the selected user's email, the message from the review
   card. There must be no native approval action and no wait-for-response action.
8. Confirm the table and entity set names, the relationship navigation and the Request Created choice against the
   Sandbox metadata; the local tests use fixtures.
9. Test the app review URL with a test request and a test manager account: it must open that request with the
   decision controls, and opening it must write nothing.
10. Confirm the employee decision email flow is set up. Set the activation variable's current value to `true`, then
    turn on only **TAN-BDN Teams review notification**, and submit one new test request. Rows already `ready` do not
    start the flow when the setting changes; replaying one is a deliberate step.

The old response flow stays off. No native approval id or Graph permission is needed.

## Acceptance tests

- Submit a request with transportation, quotes, new lines, zero and false values. The selected approver receives one
  private bilingual card, a working review link, and every answer of a normal-size request.
- Approve and Deny in the app on separate requests: the final status and boolean are saved, and only the employee
  receives the decision email. Opening the card alone writes nothing.
- A very large request gets a labelled summary, and the app still has every answer.
- Open the link again after a decision: it shows the current status with no decision buttons. Try a forwarded link as
  an unrelated user and as the employee, and a missing, deleted or inaccessible request.
- Replay a ready event after a successful send: `notified` stops a second card. A missing or inactive approver, a
  missing email and self-selection fail before the claim and the send.
- Force a post failure and a marker-write failure: the run fails visibly, keeps the claim for reconciliation, and does
  not resend.
- Test sign-in and the deep link from Teams on the clients the managers use.
- Before production, establish server-side authorization and simultaneous-reviewer behaviour for the app's save, and
  the Dataverse and Teams licensing.

## Recovery

For a `notifying` row, check the failed run and the recipient's Teams chat before retrying. A post followed by a
failed marker write, or a timeout after a post, can leave a card. If the card exists, set the request to `notified`;
do not resend. If it was not sent, an operator may set `ready` again for that pending request. Never reset a claim
automatically, or overwrite an old native approval id without reconciling it.

Trigger concurrency is one for the deployed sender; it is not a lock across copies or other automation. Install only
one sender. Turning the activation variable off stops later runs; it cannot recall a card already posted.

## Settings and functions

The helpers are in `flows/lib/request_approval/` (the folder keeps its old name; they post review cards and never
create native approvals).

| Setting | Contract |
| --- | --- |
| `APPROVAL_COLUMN` | `nopspi_teamsapprovalid` (legacy name); optional text, length at least 100 |
| `READY`, `SENDING`, `SENT` | `ready`, `notifying`, `notified`; no native approval id is stored |
| `ENABLED` | the String variable `nopspi_TeamsApprovalsEnabled`, default `false`; only `true` sends |
| `APP_URL` | `nopspi_TanBdnAppUrl`: the app's HTTPS URL ending in `main.aspx?appid=<app id>`, nothing after it |
| `REVIEW_RESOURCE` | `nopspi_TanBdnReviewWebResource`: the published review HTML; default `nopspi_tan_bdn_request_page.html` |
| Request table, set, key | `nopspi_travelrequests`, `nopspi_travelrequestses`, `nopspi_travelrequestsid` |
| Approver set, key, person | `nopspi_approverses`, `nopspi_approversid`, `_nopspi_approvername_value` |
| Recipient | the active selected position's active person's `internalemailaddress`; self-selection or no email fails |

The app URL is the value of `nopspi_TanBdnAppUrl`, and it ends with `main.aspx?appid=` and the app's id, with nothing after it. A made-up value:

```text
https://contoso.crm3.dynamics.com/main.aspx?appid=00000000-0000-0000-0000-000000000000
```| Card size | the full card up to 32,000 base64 characters (at most 24,000 UTF-8 bytes), otherwise a labelled summary |

| Function | Purpose |
| --- | --- |
| `markApprovalReady(id)`, `createRequest(...)` | after the transportation links succeed, write the ready marker inside the rollback |
| `guarded(actions, initializers)` | the activation check, the variables, and the reporting of a failed send, write or scope |
| `find_request()`, `eligible()` | read the saved row; require Request Created and the ready marker; skip deleted, claimed and notified rows |
| `routing_steps()` | the recipient, the email and URL checks, the transportation, and the encoded review URL |
| `review_card(details)`, `card_steps()` | the Adaptive Card (a JSON object) with one OpenUrl button, full or summarized |
| `post_card()` | Teams `PostCardToConversation`, Flow bot, private chat; no automatic retry or wait |
| `send_steps()`, `create_steps()` | check, claim, post, mark notified, in that order |
| `safe(expression)`, `approval_details()` | the bilingual, Markdown-escaped answers, keeping false and zero |
| `RequestEntry()` | routes `mode=review` before the new-record context; the view, new and hub modes stay |
| `ReviewRequestPage()` | loads one saved request, leaves authorization to the app's checks, refreshes after a decision |

The request column and the readiness markers in `TanBdnConfig` match the Python settings, and the column is in the
app's Dataverse schema check: change the markers in both languages together.

Microsoft references:
[non-waiting Teams cards and URL buttons](https://learn.microsoft.com/en-us/power-automate/overview-adaptive-cards),
[Teams connector](https://learn.microsoft.com/en-us/connectors/teams/),
[HTML web resource data parameters](https://learn.microsoft.com/en-us/power-apps/developer/model-driven-apps/webpage-html-web-resources).
