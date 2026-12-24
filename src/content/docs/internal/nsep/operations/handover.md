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

| Connector              | Connection reference suffix | Flows that use it                                                    |
| ---------------------- | --------------------------- | -------------------------------------------------------------------- |
| Dataverse              | `Dataverse`                 | All flows                                                            |
| Office 365 Outlook     | `Outlook`                   | Deadlines, GC Forms health, Intake email, QTG review, Request status |
| OneDrive for Business  | `onedriveforbusiness`       | Intake email                                                         |
| Word Online (Business) | `wordonlinebusiness`        | Qualification profile                                                |

The connection references of each flow listed here:

| Flow                           | Connection references                                                                               |
| ------------------------------ | --------------------------------------------------------------------------------------------------- |
| NSEP Calculate working days    | `nopspi_CalculateWorkingDaysDataverse`                                                              |
| NSEP Deadlines                 | `nopspi_DeadlinesDataverse`, `nopspi_DeadlinesOutlook`                                              |
| NSEP Evaluation completed      | `nopspi_EvaluationCompletedDataverse`                                                               |
| NSEP Evaluation report issued  | `nopspi_EvaluationReportIssuedDataverse`                                                            |
| NSEP Evaluation schedule       | `nopspi_EvaluationScheduleDataverse`                                                                |
| NSEP GC Forms health           | `nopspi_GcFormsHealthDataverse`, `nopspi_GcFormsHealthOutlook`                                      |
| NSEP Intake email              | `nopspi_IntakeEmailDataverse`, `nopspi_IntakeEmailOutlook`, `nopspi_IntakeEmailonedriveforbusiness` |
| NSEP QTG review                | `nopspi_QtgReviewDataverse`, `nopspi_QtgReviewOutlook`                                              |
| NSEP Qualification profile     | `nopspi_QualificationProfileDataverse`, `nopspi_QualificationProfilewordonlinebusiness`             |
| NSEP Request message retention | `nopspi_RequestMessageRetentionDataverse`                                                           |
| NSEP Request share             | `nopspi_RequestShareDataverse`                                                                      |
| NSEP Request status            | `nopspi_RequestStatusDataverse`, `nopspi_RequestStatusOutlook`                                      |
| NSEP Schedule entry moved      | `nopspi_ScheduleEntryMovedDataverse`                                                                |

## The environment variable

The retention flow reads one environment variable, set in each environment:

| Variable                            | Default | Meaning                                                                                               |
| ----------------------------------- | ------- | ----------------------------------------------------------------------------------------------------- |
| `nopspi_NsepMessageRetentionMonths` | 0       | The months an operator email (request message) is kept after its request closes. 0 keeps every email. |

The flow is created off, with the variable at 0, so it deletes nothing. Set the variable and turn the flow on only once
the records office has set the period. Then the flow deletes, each day, the emails of requests closed more than that many
months ago, oldest first, at most 500 a day.

## Who

- **The automation account** owns the flows, their connection references and their connections. It is a TC service
  account made for the program (not a person), with a premium Power Apps licence and Send As on the NSEP shared
  mailbox, so a departure never stops a flow. The v1 flows stopped when their owner's account was disabled; that is why
  no person's account is used.
- **The credential holders** are permanent program members (and the developer). They keep the account's password, sign
  in as it when a connection must be made or fixed, and change its password every 90 days.
- **The co-owners** of every v2 flow are the program's Microsoft 365 group, National Simulator Evaluation Program, and
  the permanent members, so the failure and turned-off emails reach the team.

:::note

A co-owner can edit, turn on and turn off a flow, but cannot change whose identity it runs as. A connection reference
holds one connection, and a connection is one sign-in, so the flow runs as one account per connector in each
environment. Only the connection's own account can put its connection in a connection reference.

:::

The automation account needs, in each environment:

- a premium Power Apps or Power Automate licence (the flows use the Dataverse connector);
- Full Access and Send As on the NSEP shared mailbox;
- read access to the SharePoint site of the qualification profile template;
- the Dataverse roles **NSEP Integration** (the NSEP tables) and **Environment Maker** (to own and edit its flows and
  connection references);
- its OneDrive, which holds the intake temporary folder (`nopspi_NsepIntakeTempFolder`).

## Add the co-owner group

After a flow is created, add the group as a co-owner:

1. Open Power Automate, then Solutions > NSEP.
2. Open the flow, then Share.
3. Under Edit details / Co-owners, add the program's Microsoft 365 group.

Do this for every flow of the NSEP solution, and add the permanent members in the same step.

## Set up the account in an environment

Do this once per environment (dev, test, production), and again after a failure.

1. An administrator adds the account to the environment and gives it the two roles above.
2. A credential holder signs in as the account to [make.powerautomate.com](https://make.powerautomate.com), picks the
   environment, and creates its four connections: **Microsoft Dataverse** (not "Microsoft Dataverse (legacy)"),
   **Office 365 Outlook**, **OneDrive for Business** and **Word Online (Business)**, each with **OAuth** (sign in as the
   account), never a service principal, certificate or federated credential.
3. An administrator makes the account the owner of the NSEP flows and connection references.
4. Signed in as the account, in Solutions > NSEP, open each connection reference, choose Edit, pick the account's
   connection and Save. Then turn on the flows that were on.
5. Check the next runs in the Flows as Code Runs tab, or in the run history of each flow in Power Automate. A flow
   that sends mail should arrive from the shared mailbox.
6. Once the runs succeed, delete the old connections that nothing uses any more.

:::caution

Delete an old connection only after step 5, and only when no connection reference (of NSEP or of another solution)
still uses it.

:::

The flows that read mail (NSEP Intake email, NSEP Request mail) stay off in dev: there the shared mailbox setting is the
real inbox, and dev must never read it.

## The account's password

The password must be changed before 90 days, or the account is suspended. On a TC laptop, on the TC network or VPN:

1. Press Ctrl+Alt+Del and choose **Change a password**.
2. Replace the user name with the account's network login, then type the current password and the new one twice.
3. Give the new password to the other credential holders by phone or in person, never by email or chat.

The flows keep running: the connections hold a sign-in token, not the password. If a connection later shows "Fix
connection", a credential holder signs in again as the account on that connection.

:::tip

On a TC laptop, the TC sign-in page signs in the laptop's Windows user on its own, so a browser sign-in as the account
may ask for your own passkey instead. Change the password with Ctrl+Alt+Del as above, and for a browser sign-in choose
"Use another account" or use a device that is not a TC laptop.

:::

### Azure access for test and production

Dev is deliberately broad: the managed identity `id-nsep-gcforms-dev` has Storage Blob Data Owner and Storage Queue Data Contributor
at the resource group, so anyone added to the group can create storage without a request to the cloud team. Test and production
must be narrower, and each environment gets its own identity and resource group:

- Give the identity these roles on the storage account and the Key Vault only, not on the resource group.
- Turn shared keys off on every storage account, so a Contributor cannot read the data with a key.
- Put the Key Vault roles on the vault itself.
- Keep a private endpoint for the Function and the storage in each environment, and resolve the policy findings on storage (private link
  and network restrictions) before go-live.

The GC Forms sync needs no connection: the Function runs as its managed identity and no flow calls it (decision 23).

## The legacy SharePoint flows

New Visit and Set Reference Data (the "Save Plan Changes" button) belong to the old planning list and run on a former
developer's connection. The calendar saves to Dataverse and does not use them. They are turned off with the list at
cut-over, so no one needs to take over their connection; until then the list keeps running on that connection.

## Signs that the account is gone

- The team gets failure or turned-off emails from Power Automate about an NSEP flow.
- Runs fail with an authorization or connection error.
- A flow is shown as Off.
- The account's password was not changed within 90 days (the account is suspended).

When you see one of these, follow [Set up the account in an environment](#set-up-the-account-in-an-environment).
