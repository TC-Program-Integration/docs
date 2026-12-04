---
title: "Travel Requests page (Support)"
sidebar:
  label: "Travel Requests page"
---

> **For:** anyone changing, building or installing the Travel Requests page in the Support area.
> **Result:** you know what the page does, which files draw it, and how to put it in the app.

Open the HTML resource `nopspi_tan_bdn_request_page.html` from Support with no data parameters to show one page
with three tabs:

- **My Submissions**: requests whose Employee is the signed-in user.
- **My Team’s Submissions**: requests from the user's direct reports, or requests whose
  selected approver position names the signed-in user as its approver person.
- **New Request**: choose an Operational Plan, Training Item, or Event Plan with the standard
  plan picker, then complete the existing TAN/BDN form on this page.

Selecting a request's name opens its saved answers in the same form layout, read-only.
If an answer's option list cannot be loaded, the saved answers still show (with their stored
labels) under a warning. Back to submissions returns to the list on the same page, without
reloading it. The page provides refresh and paging controls; Next follows Dataverse's
"more records" flag.

A submissions list is first read when its tab is opened, and then stays mounted, so its page
survives opening a request and going back. An unfinished new request stays mounted when switching
tabs; **Start over / choose another plan** asks for confirmation, then discards it. After
submitting, Open request shows the saved form on the same page.

New requests restrict **Purpose of travel** by the selected plan type:

| Plan type | Available purposes |
|---|---|
| Operational Plan | Inspection and Oversight; Other |
| Event Plan | Conference/Meetings included in the event plan; Conference/Meetings not included in the event plan; Other |
| Training Item | Mandatory Training; Non-Mandatory Training; Other |

Labels still come from Dataverse. The restriction applies both to the Support page and to
requests opened from plan forms. The purpose starts blank for a new plan, and unsupported
plan/purpose combinations are rejected before a request is created. Existing saved submissions
retain their historical purpose labels, including combinations no longer offered for new requests.

The lists read `nopspi_travelrequests` (TAN BDN Request), not the separate legacy Travel Requests
table. They therefore do not include requests that only exist in that legacy table.
Dataverse security still controls access to all records. The filters do not grant permissions.
The team filter uses `systemuser.parentsystemuserid` and `nopspi_approvername` on the approver
table; managers and additional overseers must have the corresponding relationships and Read
permissions. Acting assignments, indirect reporting levels, and department-wide scope are not
included in this initial team definition.

The existing plan-form command still passes table and ID parameters and opens the original
creation flow. The existing `mode=view&id=...` command still opens a saved submission. Every
existing web-resource link and plan-table button is unchanged.

## The files

| Path | Does |
|---|---|
| `page/RequestEntry.tsx` | the shared router: `mode=review` opens one request with decision controls, `mode=view` a saved request, plan parameters the creation form, no parameters the hub |
| `page/support.tsx` | the separate Support entry point: the hub, or one request for `mode=review` |
| `page/saved/ReviewRequestPage.tsx`, `page/saved/ApprovalActions.tsx`, `page/saved/approval.ts` | the review link's page, the Approve and Deny buttons, and the eligibility check and decision write |
| `page/hub/TravelRequestsPage.tsx` | the three tabs (the UI kit's `Tabs`), the open request with Back, the Start over question (`ConfirmDialog`) |
| `page/hub/SubmissionList.tsx` | one list: a `DataTable` whose first column opens the request, Refresh, and Previous / Page N / Next |
| `page/hub/submissions.ts` | the FetchXML of each list (paged with Dataverse's paging cookie) and the plan picker |
| `page/hub/NewRequestPanel.tsx` | the New Request tab: plan type, plan picker, then the creation form |
| `page/saved/SavedRequestPage.tsx`, `page/saved/savedRequest.ts` | the read-only viewer, and reading a saved request and its transportation modes |
| `page/support.css` | the Support page background (added by the build after the page styles) |

The kit's `Pagination` is not used: it needs a total count, which FetchXML paging does not give.
Every Dataverse name the lists and the viewer use comes from `config.ts` and `logic/plans.ts`.

Tests: `test/unit/tan-bdn-hub.test.tsx` (the tabs, the lists, Start over),
`test/unit/tan-bdn-saved.test.tsx` and `test/unit/tan-bdn-load-saved.test.ts` (the viewer), and
`test/unit/core/standalone-client.test.ts` (the standalone client).

## Outside a form

Opened from the app's navigation, the page has no parent form. The HTML loads
`ClientGlobalContext.js.aspx`; with no parent form API, the page uses the signed-in same-origin
Dataverse Web API session (`packages/power-kit/core/standaloneClient.ts`) for reads, metadata, request creation
and transportation links, and a searchable plan picker (`packages/power-kit/ui/record-picker/`) replaces the
native one. The form and dialog path keeps using the native client when it is there.

## Upload the prepared resources

Use the existing four-resource setup. `pnpm build` writes the files to `dist/`; upload each file to its existing
resource with the same name in the Sandbox solution:

- `nopspi_tan_bdn_request_command.js`
- `nopspi_tan_bdn_request_page.html`
- `nopspi_tan_bdn_request_page.js`
- `nopspi_tan_bdn_request_page.css`

Save and publish the four resources. The shared page routes by its parameters: no data opens the submissions hub,
plan table and ID data open a new request, `mode=view&id=...` opens a read-only saved request, and
`mode=review&id=...` opens one saved request with eligibility-checked decision controls, used by the
[Teams review card](/docs/tan-bdn/request-approvals/). Existing plan commands remain `TanBdnRequest.open`; no new web
resources or command bindings are needed.

Updating these shared files deploys the current implementation everywhere they are used, so check the plan
creation dialogs as well as Support. The separate three-resource Support page (`pnpm build:support-travel`, written
to `tools/.out/`) stays available for environments that already use it; it is not needed for the four-resource setup.

## Replace the navigation entry

1. In the NOIR App designer, choose **Add page > Web resource**.
2. Select the HTML resource `nopspi_tan_bdn_request_page.html`.
3. Enable navigation and label the page **TAN/BDN Requests**.
4. Place this new page under **Support**.
5. Remove the legacy table entry from navigation, retaining its table in the app if still needed
   elsewhere. Do not delete the table, its forms, or any records.
6. Save and publish the app, then refresh the running Sandbox app.

Use a Web resource page, rather than a URL navigation link, so it stays inside the app.
Leave the resource's data parameters empty.
See [Microsoft's app navigation guide](https://learn.microsoft.com/en-us/power-apps/maker/model-driven-apps/app-navigation).

## Optional table-grid command

The new page's request links open the custom form directly and do not require a command-bar
button. If retaining a TAN BDN Request table grid elsewhere, this optional button still works:

1. Edit the NOIR App and choose the TAN BDN Request table's **Edit command bar**.
2. Choose **Main grid** (the submissions list).
3. Add a command labelled **View TAN/BDN Request**.
4. Action: **Run JavaScript**.
5. Library: `nopspi_tan_bdn_request_command.js`.
6. Function: `TanBdnRequest.view`.
7. Parameter: `SelectedControlSelectedItemIds` (replace any default `PrimaryControl`).
8. Save and publish the command and app.

In My Submissions, select one row using its checkbox, then choose the new command.
The existing row click still opens the standard Dataverse main form; this change adds
an explicit button to open the custom form. The same button works in the team view
for records the viewer has permission to read.

## Sandbox checks

- Compare a saved submission with its stored answers, including false/No values, zero
  amounts, dates, transportation modes, and approver.
- Confirm the viewer shows the original traveller when opened by a manager.
- Confirm the viewer has disabled controls and no submit or test-data actions.
- Verify users cannot open requests they lack permission to read.
- Confirm the existing plan's TAN/BDN request button still creates a request.
- Open the new page with no parameters and check all three tabs.
- Test as an employee and as a manager: the personal list should be scoped to Employee;
  the team list should include permitted direct-report and assigned-approval requests only.
- Choose each supported plan type. Confirm its details populate the original form and the new
  request is linked to that plan and the signed-in employee.
- Open a submitted request, return to the list, refresh, and use the paging controls.
- Enter a draft, switch tabs and return, and confirm the answers remain; choose Start over and
  confirm the plan picker shows again.

Local tests use mocked Dataverse responses. Sandbox testing is required to validate the actual
table permissions, manager and approver data, metadata, and native record picker.

## Review employee-manager links

The page reads existing relationships; it never assigns or synchronizes managers. Each request's
Employee lookup must point to the traveller's `systemuser` row, whose Manager
(`parentsystemuserid`) must point to the manager's `systemuser` row. The selected approver position
can independently grant inclusion in this list when its Approver Person (`nopspi_approvername`)
points to the viewer. Inclusion in a list does not grant Dataverse record access.

The creation form writes Employee from the signed-in user ID, not the traveller's typed name or
email. Historical or imported requests must also have this lookup populated. A manager change
changes which manager sees existing requests; this list uses the current relationship, not the
manager at submission time. The assigned-approver route similarly uses the current position holder.

Use these read-only queries in the intended Sandbox environment (requires an authenticated
Power Platform CLI profile):

```powershell
pnpm dv:q tools/queries/employee-manager-audit.xml --env https://YOUR-SANDBOX.crm3.dynamics.com
pnpm dv:q tools/queries/request-manager-audit.xml --env https://YOUR-SANDBOX.crm3.dynamics.com
```

Each query overwrites `tools/.out/last-query.txt`; save the first result before running the second.
Review against the authoritative staff roster: missing managers (except legitimate hierarchy roots),
disabled managers, self-manager links, reporting cycles, incorrect manager assignments, requests
without Employee, and approver positions without an Approver Person. Query results are limited to
the querying account's permissions, so use an account authorized to audit the full staff roster.
A populated lookup alone does not prove the manager is the correct person.

The existing OrgChart Manager Sync tool can preview proposed manager links and report issues;
see [OrgChart Manager Sync](/docs/guide/8-reference/tools/orgchart-manager-sync/). Review its preview before
applying any changes. This review does not write employee relationships or change security roles.

Managers also need permission to read the request table, related user/approver rows, and saved
answer labels and transportation relationships. Verify permissions with the actual manager test
account; an administrator's successful view does not prove the manager can see it. Manager hierarchy
security is a separate Dataverse setting and does not follow automatically from this page's filter.

## Try the manager side locally

```powershell
pnpm dv:preview tan-bdn-request --data tools/preview/manager-data.json
```

Open `http://localhost:5600/?feature=tan-bdn-request&hub=1`. The **Preview as** selector changes the
fictional signed-in user. **No source record** opens the navigation page without plan parameters.
The existing plan preview remains available when that checkbox is cleared.

- **Avery Manager**: My Submissions shows one personal request; My Team's Submissions shows four
  requests: both direct reports plus an assigned approval. A request matching both appears once.
- **Riley Direct Report**: two personal submissions; the team list shows Sam, Riley's direct report.
  Sam is an indirect report of Avery, so Sam's request does not appear in Avery's team list.
- **Morgan Other Manager**: one personal request and five team/assigned requests. Taylor's request
  is excluded. Casey has no manager or approver and is excluded from all team lists.

Open a team request to check the read-only viewer retains the employee's saved name, not the manager's.
The local preview evaluates the submissions FetchXML filters, but does not emulate Dataverse
permissions or real sign-in. These are fictional identities; this selector is only in the local preview.
Eligible direct managers and assigned approvers see **Approve** and **Deny** below the final Travel Directive section
of a fully loaded saved form. The traveller cannot decide their own request, and the request must still have
**Request Created** status. Approve sets Approval Status to the metadata choice **Approved** and `nopspi_approved` to
true; Deny selects **Rejected** (or **Denied**) and sets that boolean to false. The decision values come from live
metadata, not the preview's numbers. The buttons are disabled while saving and disappear after success; a failed
write shows an error and allows a retry. Both visited lists reload their current page after a decision. All decision
controls, status labels and messages are in English and French.

In the preview, updates are kept in memory until the page reloads (the mock data's `persistUpdatesInMemory`); they
never touch Dataverse. Managers need Write access to the record and the approval fields. The browser's eligibility
checks do not enforce authorization outside this page, nor stop two reviewers overwriting each other: enforce the
same manager, approver, pending and self-approval checks server-side before production. The
[Teams review card](/docs/tan-bdn/request-approvals/) opens this viewer; the
[decision email](/docs/tan-bdn/request-decision/) handles the saved status.

Run the automated manager checks with:

```powershell
pnpm exec vitest run test/unit/tan-bdn-team-scope.test.ts
pnpm exec playwright test --config playwright.manager.config.ts
```

Before publishing, repeat with employee and manager test accounts in Sandbox: confirm each direct
report and assigned request appears, unrelated/indirect requests are excluded, permission failures
are shown, and the saved form remains read-only. Acting coverage, deeper reporting levels, and
department-wide oversight require an explicit scope decision and are not included by this filter.

Review validation: 519 unit tests passed (2 skipped), both manager browser tests passed, and
all 21 existing browser tests passed. TypeScript, the standard ESLint check, changed-file
formatting, and JavaScript syntax checks passed. These results validate the application and
fictional fixtures; a live staff-link and permissions audit is still required.
