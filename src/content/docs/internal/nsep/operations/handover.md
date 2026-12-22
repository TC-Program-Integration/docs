---
title: "Handover: flow connections and owners"
sidebar:
  label: "Handover"
---

> **For:** the NSEP lead and the team's owners of the flows. **Result:** every v2 flow keeps running when the account
> that made it leaves, and the team gets the emails when something fails.

## Why

A flow acts as the account of its connections. Each connection is a sign-in to a service (Dataverse, Outlook, OneDrive,
Word), and the flow runs with that sign-in. When the account is disabled, every run fails, and Power Automate
turns the flow off after repeated failures. Only the flow's owners and co-owners get the failure and turned-off emails,
so a flow owned by one person can stop without anyone on the team hearing about it.

## What exists

The v2 flows use four connectors. Each connection reference is named `nopspi_<FlowKey><Connector>`, the names
`pnpm flows:build` prints for each flow. A connection reference is filled once, with a connection, in Power Apps >
Solutions > NSEP > the connection reference.

| Connector | Connection reference suffix | Flows that use it |
|---|---|---|
| Dataverse | `Dataverse` | All flows |
| Office 365 Outlook | `Outlook` | Deadlines, GC Forms health, Intake email, QTG review, Request status |
| OneDrive for Business | `onedriveforbusiness` | Intake email |
| Word Online (Business) | `wordonlinebusiness` | Qualification profile |

The connection references of each flow listed here:

| Flow | Connection references |
|---|---|
| NSEP Calculate working days | `nopspi_CalculateWorkingDaysDataverse` |
| NSEP Deadlines | `nopspi_DeadlinesDataverse`, `nopspi_DeadlinesOutlook` |
| NSEP Evaluation completed | `nopspi_EvaluationCompletedDataverse` |
| NSEP Evaluation report issued | `nopspi_EvaluationReportIssuedDataverse` |
| NSEP Evaluation schedule | `nopspi_EvaluationScheduleDataverse` |
| NSEP GC Forms health | `nopspi_GcFormsHealthDataverse`, `nopspi_GcFormsHealthOutlook` |
| NSEP Intake email | `nopspi_IntakeEmailDataverse`, `nopspi_IntakeEmailOutlook`, `nopspi_IntakeEmailonedriveforbusiness` |
| NSEP QTG review | `nopspi_QtgReviewDataverse`, `nopspi_QtgReviewOutlook` |
| NSEP Qualification profile | `nopspi_QualificationProfileDataverse`, `nopspi_QualificationProfilewordonlinebusiness` |
| NSEP Request message retention | `nopspi_RequestMessageRetentionDataverse` |
| NSEP Request share | `nopspi_RequestShareDataverse` |
| NSEP Request status | `nopspi_RequestStatusDataverse`, `nopspi_RequestStatusOutlook` |
| NSEP Schedule entry moved | `nopspi_ScheduleEntryMovedDataverse` |

## The environment variable

The retention flow reads one environment variable, set in each environment:

| Variable | Default | Meaning |
|---|---|---|
| `nopspi_NsepMessageRetentionMonths` | 0 | The months an operator email (request message) is kept after its request closes. 0 keeps every email. |

The flow is created off, with the variable at 0, so it deletes nothing. Set the variable and turn the flow on only once
the records office has set the period. Then the flow deletes, each day, the emails of requests closed more than that many
months ago, oldest first, at most 500 a day.

## Who

- **The connection owner** is the account that signs in to the connections. In dev, it is the developer's account for
  now. For the MVP in test and production, it is a permanent program member, as the interim
  owner. Interns' accounts are never used: the v1 owner's account was disabled and its flows stopped. A dedicated
  NSEP automation account (TC pattern `TC.<Team>Automation-...`) replaces them after the MVP is accepted; see
  [After the MVP](#after-the-mvp).
- **The co-owners** of every v2 flow are two permanent program members, plus the program's Microsoft 365
  group, National Simulator Evaluation Program, so the failure and turned-off emails reach the team and any of them
  can repoint a connection. A former developer is the backup, and is not the connection owner.

:::note

A co-owner can edit, turn on and turn off a flow, but cannot change whose identity it runs as. A connection reference
holds one connection, and a connection is one sign-in, so the flow runs as one account per connector in each
environment. Only switching the connection (see [Switch the account](#switch-the-account)) changes that.

:::

The connection owner's account needs:

- a Power Automate licence;
- Send As on the NSEP shared mailbox, and access to its intake folder;
- read access to the SharePoint site of the qualification profile template;
- a Dataverse security role that can read and write the NSEP tables;
- its OneDrive, which holds the intake temporary folder (`nopspi_NsepIntakeTempFolder`).

## Add the co-owner group

After a flow is created, add the group as a co-owner:

1. Open Power Automate, then Solutions > NSEP.
2. Open the flow, then Share.
3. Under Edit details / Co-owners, add the program's Microsoft 365 group.

Do this for every flow of the NSEP solution (sixteen at the time of writing), and add the two permanent members in the same step.

## Switch the account

Do this before the connection owner leaves, or after a failure.

1. The new account signs in to [make.powerapps.com](https://make.powerapps.com) in the environment (dev, test or prod).
2. It creates its connections, one per connector in the table above.
3. In Solutions > NSEP, open each connection reference, choose Edit, pick the new connection and Save.
4. Turn on any flow that was turned off.
5. Check the next runs in the Flows as Code Runs tab, or in the run history of each flow in Power Automate.
6. Once the new connections work, delete the old connections.

:::caution

Delete the old connections only after step 5. A connection that is still in use cannot be repointed.

:::

## Before the developer leaves

Do this at least three weeks before the end of 2026, in test and production:

1. The interim owner signs in and creates the five connections (the table above).
2. Check that their account has the access listed above (licence, Send As on the shared mailbox, SharePoint read,
   Dataverse role, their OneDrive for the intake temporary folder).
3. Repoint every connection reference ([Switch the account](#switch-the-account)).
4. Run each flow once and check the runs.

The GC Forms sync needs nothing here: the Function runs as its managed identity and no flow calls it (decision 23).

### Azure access for test and production

Dev is deliberately broad: the managed identity `id-nsep-gcforms-dev` has Storage Blob Data Owner and Storage Queue Data Contributor
at the resource group, so anyone added to the group can create storage without a request to the cloud team. Test and production
must be narrower, and each environment gets its own identity and resource group:

- Give the identity these roles on the storage account and the Key Vault only, not on the resource group.
- Turn shared keys off on every storage account, so a Contributor cannot read the data with a key.
- Put the Key Vault roles on the vault itself.
- Keep a private endpoint for the Function and the storage in each environment, and resolve the policy findings on storage (private link
  and network restrictions) before go-live.
- Write the identities and their roles in this page for the interim owner before the developer leaves.

## After the MVP

When the MVP is accepted:

1. Request the NSEP automation account on the TC pattern (`TC.<Team>Automation-...`) and give it the access above.
2. Repoint the connection references to it.
3. Delete the interim owner's connections once the runs succeed.

## The legacy SharePoint flows

New Visit and Set Reference Data (the "Save Plan Changes" button) belong to the old planning list and run on a former
developer's connection. The calendar saves to Dataverse and does not use them. They are turned off with the list at
cut-over, so no one needs to take over their connection; until then the list keeps running on that connection.

## Signs that the account is gone

- The team gets failure or turned-off emails from Power Automate about an NSEP flow.
- Runs fail with an authorization or connection error.
- A flow is shown as Off.

When you see one of these, follow [Switch the account](#switch-the-account).
