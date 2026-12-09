---
title: "Acting assignments sync (SharePoint to Dataverse)"
---

The risk management team records acting members in a SharePoint list. A scheduled Power Automate
flow copies that list into the Dataverse table `nopspi_actingassignments`, so the TAN/BDN dialog
and approval flows can tell who is acting for an approver position on a given day.

Two flows keep the table current: one runs daily (and handles deletions and entries that end), the
other runs whenever an item is created or edited. The dialog shows who is acting for the detected
approver; it never changes the approvers table (see "Using it in the dialog" in part 3).

Status: build guide, with Dataverse and SharePoint column names confirmed on 2026-10-07.

```mermaid
flowchart TB
  t["Once a day"] --> today["Today"] --> init["Initialize Not matched"]
  init --> sp["Get SharePoint items"] --> rows["List synced rows<br/>in Dataverse"]
  rows --> loop
  subgraph loop["For each SharePoint item"]
    direction TB
    pos["Find the approver<br/>by position title"] --> ue["Find the user by email"]
    ue --> found{"A user with<br/>this email?"}
    found -->|"no"| un["Find the user by full name"]
    un --> found2{"Exactly one user<br/>with this name?"}
    found -->|"yes"| ok["Update or create the row<br/>(SharePoint ID is the key)"]
    found2 -->|"yes"| ok
    found2 -->|"no"| nm["Add the item to Not matched<br/>with the details"]
    pos -->|"no approver"| nm
  end
  loop --> gone["Rows whose SharePoint item is gone"]
  gone --> deact["Deactivate them (never delete)"]
  deact --> fin{"Anything not matched?"}
  fin -->|"yes"| warn["Run succeeds, with a warning<br/>listing every item"]
  fin -->|"no"| done["Run succeeds"]
```

*One run of the acting sync. A row that cannot be matched never stops the others, and only a failed Dataverse write fails the run.*

## Source list

| SharePoint column | Example | Meaning |
|---|---|---|
| ID (hidden, built in) | 14 | Never changes for an item. **Used as the sync key.** |
| Title | `A/NMO Chief ` | Label typed by hand. Not reliable (extra spaces, `A//NFO`, `A/ANS`). Copied as is. |
| Name of Actor | `jane.doe@example.gc.ca` | The person acting. Matched to a Dataverse user by email; when no user has that email, by full name (see "User match" below). |
| Position Title | `Maintenance Chief` | The position being covered. Matched to an approver (`nopspi_approvers.nopspi_name`). |
| Start Date / End Date | `2026-06-29T04:00:00Z` in the CSV export, `2026-06-29T00:00:00.0000000` in the flow | Date-only values (calendar days). Both days are included (start = end means one day). |
| Comments | | Copied as is. |
| Modified | | Not used. The daily flow reads every item on each run; the on-change flow reads the one item that fired its trigger. |

## Why the SharePoint ID is the key, not the end date

The same person acts the same position many times (one Maintenance Chief appears four
times), and people fix dates after the fact. So no combination of name, position and dates
identifies an entry. The SharePoint ID does.

The end date still drives the important behaviour: it decides whether an acting entry is
**upcoming**, **current** or **ended**:

- current: start date ≤ today ≤ end date
- ended: end date < today. The flow deactivates the Dataverse row (statecode Inactive) so lookups
  only see current and upcoming entries.
- If someone edits the end date in SharePoint, the next run updates the row and, when the new end
  date is today or later, reactivates it.

## In this guide

- [Source, Dataverse table and user match](/docs/internal/tan-bdn/acting-sync/01-data-model/)
- [Quick start: push the flow](/docs/internal/tan-bdn/acting-sync/02-quick-start/)
- [The flow, dev and prod, and later](/docs/internal/tan-bdn/acting-sync/03-flow-and-operation/)
