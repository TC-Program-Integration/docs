---
title: "GC Forms access setup (for an administrator)"
sidebar:
  label: "Access setup"
---

> **For:** an Azure and Power Platform administrator, with the Program Integration team. **Result:** the Function can read
> Key Vault, its storage and the GC Forms tables in Dataverse, and nothing else; the "Sync GC Forms now" button is
> served; and you know how to take it all away.

The Function [GC Forms sync Function](/docs/internal/nsep/gcforms/gcforms-sync/) uses **no secret and no certificate** of its own. One user-assigned
**managed identity** is its Key Vault, Storage and Dataverse login. It has **no app registration and no public address**:
TC's policy keeps Function apps private (see [Network](#5-network)). Repeat the steps for each environment (dev, test,
prod), each in its own resource group. Everything is in
**Canada Central**, and each environment is approved for **Protected B** (confirm that first).

Dataverse from the development tools stays read-only through pac ([access and security](/docs/internal/guide/9-help/access-and-security/)); this page is the
one place where a person grants the Function write access, in the environment's admin centre, not from the repository.

## Before you start

You need: Owner (or Contributor and User Access Administrator) on the resource group; Application Administrator (or Cloud
Application Administrator) in Microsoft Entra ID to make the registration and give consent; System Administrator in the
Dataverse environment; and the names the team chose (replace `<env>` with dev, test or prod):

| Item | Suggested name |
|---|---|
| Resource group | `rg-nsep-gcforms-<env>` |
| Managed identity | `id-nsep-gcforms-<env>` |
| Key Vault | `kv-nsep-gcforms-<env>` |
| Storage account | `stnsepgcforms<env>` |
| Function app | `func-nsep-gcforms-<env>` |
| Application Insights | `appi-nsep-gcforms-<env>` |

## 1. Resource group and managed identity

1. Create the resource group in Canada Central.
2. Create the user-assigned managed identity in it. Write down its **client id** (it is the app setting `AZURE_CLIENT_ID`)
   and its **object id**.

## 2. Key Vault

1. Create the vault: Azure role-based access control (no access policies), **soft delete on**, **purge protection on**,
   public network access as the TC network rules require.
2. Give the managed identity **Key Vault Secrets User** on the vault (it reads secret values, nothing else).
3. Give the Program Integration group the custom role **key importer** on the vault. It can set secrets and read their
   metadata, never their values, so they import and rotate keys with `pnpm gcforms:key:import` without reading them. Only
   the Function reads key values.
4. Write the vault address down: it is `KEY_VAULT_URL`.

## 3. Storage

1. Create the storage account (standard, locally redundant, Canada Central). Turn **shared key access off** and **public
   blob access off**.
2. Give the managed identity **Storage Blob Data Contributor** on the account. Give it **Storage Blob Data Owner** on the
   `deploy` container only: Flex Consumption reads and writes its deployment package with the identity. The account has
   no queue role, because the queue is not used.
3. Create the container `quarantine` (private). Add a lifecycle management rule that **deletes blobs 30 days after
   creation** in it. Give the Program Integration group **Storage Blob Data Reader** on that container only: they are the
   people who may look at a flagged file.
4. Write down the blob address: `STORAGE_BLOB_URL`. The lock blob is created by the Function on first use.

## 4. Application Insights and the Function app

1. Create Application Insights in a Log Analytics workspace in Canada Central.
2. Create the Function app: **Flex Consumption**, Canada Central, Node.js 24, instance memory 512 MB, **always-ready
   instances 0**, maximum instance count 1. Attach the user-assigned managed identity. Use the identity for the
   deployment storage and for `AzureWebJobsStorage` (the settings `AzureWebJobsStorage__accountName`,
   `AzureWebJobsStorage__credential` = `managedidentity` and `AzureWebJobsStorage__clientId`).
3. Set the app settings of [the Function page](/docs/internal/nsep/gcforms/gcforms-sync/#settings). The secrets are not app settings: there are none.
4. Turn off FTP and basic authentication for deployment, and set the minimum TLS version to 1.2 and HTTPS only.
5. Give the deployer (the GitHub deployment app, or the identity of a self-hosted runner) the custom **function
   publisher** role on the Function app, and **Storage Blob Data Contributor** on the `deploy` container. The publisher
   role can only publish the package; it cannot change the app's settings. If TC's policy refuses custom roles, the
   template parameter `useBuiltInDeployerRole` gives **Website Contributor** instead.

:::caution

A template deployment does not remove role assignments that left the template. After the next deployment, remove these
by hand, in the admin centre: the old **Key Vault Secrets Officer** on the vault (the Program Integration group), the
account-wide **Storage Blob Data Owner** on the storage account (the identity), and the **Storage Queue Data
Contributor** role of the identity.

:::

## 5. Network

The department's network security policy initiative (assigned to the non-production management group; the same one
exists for production) has four **Modify** policies, including "Configure Function apps to disable public network
access". Azure resets **Public network access** to **Disabled** every time the Function app is saved, and the portal
still says the save succeeded. Access restrictions, service tags and IP rules therefore do nothing. Do not try to turn
it on, and do not create an exemption unless the cloud team offers one.

The template also has network rules for the vault and the storage account. They are off by default (`restrictNetwork`
is false), so access to those two is controlled by roles only; that is a recorded exception. Once TC's network provides
private endpoints for them, set the template parameter `restrictNetwork` to true: the vault and the storage account then
deny traffic from all networks except trusted Azure services.

1. Ask the cloud team for a **private endpoint** for the Function app, in the VNet and subnet TC provides (a policy
   blocks creating a VNet). The request is in `notes/azure/cloud-team-request.md`.
2. Deploy from a network that reaches the private endpoint: the TC VPN, or a self-hosted runner in that network.
   GitHub-hosted runners and a developer's laptop outside it cannot reach the app or its deployment site. The options and
   the recommendation are in `notes/azure/function-deploy-proposal.md`; the resources can be created with `infra/gcforms/` (a Bicep
   template and `deploy.ps1`, which previews by default).
3. Nothing calls the Function. The manual button writes a Requested row to the sync log, and a timer in the Function
   reads it (decision 23). All the Function's traffic is outbound: Dataverse, GC Forms and Key Vault.

:::caution

The GitHub workflow "Deploy GC Forms sync Function" cannot reach the private Function app from GitHub-hosted runners.
It is blocked until a runner on the TC network exists (repository variable `DEPLOY_RUNNER`). Until then, deploy from the
TC network with a zip deploy (`az functionapp deployment source config-zip`), as described in
[GC Forms sync Function](/docs/internal/nsep/gcforms/gcforms-sync/#deployment). The workflow deploys `main` only.

:::

:::note

There is no app registration, no app role and no `nopspi_NsepGcFormsSyncUrl` or `nopspi_NsepGcFormsApiResource`
variable any more.

:::

## 6. The Dataverse application user and its role

1. In the Power Platform admin centre, open the environment, Settings, Users + permissions, Application users, **New app
   user**. Pick the app by the **managed identity's client id** (a user-assigned managed identity is shown as an app
   registered with that client id), the business unit of the NSEP team, and **no role yet**.
2. Create the security role **NSEP GC Forms service** (in the NSEP solution) with exactly these privileges, all at
   organisation scope, and nothing on any other table:

   | Table | Privileges |
   |---|---|
   | GC Forms form register (`nopspi_gcformsform`) | Read, Write |
   | GC Forms submission (`nopspi_gcformssubmission`) | Create, Read, Write, Delete, Append, Append To |
   | Request document (`nopspi_requestdocument`) | Create, Read, Write, Delete, Append |
   | GC Forms sync log (`nopspi_gcformssynclog`) | Create, Read, Write, Delete |
   | Anything else | nothing |

   Delete on the staging table and the sync log is for the retention step (90 days). Delete on the request document is
   for documents that never became a request. The Function does not read requests; the flow binds them.
3. Give the role to the application user.
4. Check from the maker portal that the application user shows only that role. Do not give it System Administrator or any
   NSEP user role.

## 7. Roles for the people

| Role | Privilege on the sync log table | Who |
|---|---|---|
| NSEP Lead | Create, Read | the NSEP lead team |
| NSEP Integration | Create, Read, Write | the Program Integration team |

**Create** on the sync log is what lets a person press the button (see [Sync GC Forms button](/docs/internal/nsep/gcforms/gcforms-sync-button/)).
The register, the staging rows and the documents of a form are for the Program Integration team and the leads to read.

## 8. First check

1. As the Program Integration group, import a **test** form's key with `pnpm gcforms:key:import` into the vault.
2. Add a register row for the test form (form id, Key Vault secret name `gcforms-key-<formId>`, active).
3. In the Function app, run the timer function once from the portal, or wait for the schedule. Look for a sync log row and
   the register's last checked date. Application Insights has one line for the run.
4. Press **Sync GC Forms now** as a lead: the row must go Requested, Running, Succeeded.

## Remove it all

Do these in order; each step is safe on its own.

1. **Stop the work**: disable the timer function (set the app setting `AzureWebJobs.<function name>.Disabled` to `true`)
   and turn the `intake-gcforms` and `gcforms-alerts` flows off.
2. **Cut Dataverse**: deactivate the application user, then delete it, then delete the role **NSEP GC Forms service**.
3. **Delete the keys in GC Forms**: for each form, remove its API key in Settings, API integration (this is the only
   place that revokes it).
4. **Delete the secrets**: in Key Vault, delete each `gcforms-key-*` secret, then purge it if purge protection allows
   (otherwise it is removed at the end of its retention).
5. **Delete the Azure resources**: delete the resource group. It takes the Function app, the storage account (and the
   quarantine container), Application Insights, the vault and the managed identity with it.
6. **Delete the deployment login**: remove the federated credential and the deployment app registration, and the GitHub
   environments' variables.

The staging rows, sync log rows and request documents already in Dataverse stay until the retention step or a person
deletes them; request documents linked to a request are part of the request.
