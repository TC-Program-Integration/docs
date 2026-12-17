---
title: "GC Forms sync Function"
sidebar:
  label: "Sync Function"
---

> **For:** the Program Integration team, who own the Function, the keys and the rotation (decision 19). **Result:** you
> know what the Function does, how to configure, run, deploy and check it, how to rotate a form's key, and what it costs.

The Function `functions/gcforms-sync/` reads the submissions of the NSEP GC Forms forms through the GC Forms Data
Retrieval API, decrypts them, and writes them to Dataverse. The flow [Intake GC Forms](/docs/internal/nsep/intake/intake-gcforms/) takes over from
there. The Function sends no email: it writes rows, and the flows `gcforms-alerts` and `deadlines` react to them (the
button is described in [Sync GC Forms button](/docs/internal/nsep/gcforms/gcforms-sync-button/)). The people who set up the Azure side follow [GC Forms access setup](/docs/internal/nsep/gcforms/gcforms-access/).

It is a standalone Node 24 package (own `package.json`, lock file and configs), not a member of the root pnpm workspace,
because the workspace files belong to the kit. The root scripts reach it: `pnpm functions:install` installs it, and
`pnpm check:functions` runs its lint, type check, tests with coverage and build (`pnpm check` includes it).

## What a run does

Two timers share one code path (`runSync`):

| Timer | When | Note |
|---|---|---|
| Regular | every 15 minutes: the CRON expression in the app setting `GCFORMS_SYNC_SCHEDULE` | UTC (see "Schedule") |
| Requests | every minute: the CRON expression in the app setting `GCFORMS_REQUESTS_SCHEDULE` | reads the sync log rows with trigger Manual and status Requested, and the rows left Running; when there is work it takes the run lock once, combines the requests into a few runs and claims each request (sets it Running, only while it is unchanged) |

Requests are **combined**: when any request is for every form, one run for every form answers all of them; otherwise there is one run for each form that was asked for, and a tick makes at most three runs (the requests of the other forms stay Requested and are taken by the next tick). The run writes its own row; the other requests get the same status, counts and summary, with the line "This request was answered by the run of an earlier request for the same forms."

A request that finds the lock held **waits**: it stays Requested and the next tick takes it. It ends as **Skipped: already running** only after waiting 10 minutes. A request whose run throws ends as **Failed**. A row left **Running** and not changed for 15 minutes (the host stopped its run: the 10 minute time limit, a crash or a scale-in) is ended as **Failed** with the note "The run did not finish", by the next tick that holds the lock.

The Function has **no HTTP trigger** and nothing calls it. TC's network policy forces public network access off for
Function apps (it rewrites the setting after every save), so Power Automate could not reach one, and the app is private
behind a private endpoint. The button writes a Requested row, and the Function finds it by itself within a minute, so
every call is outbound (Dataverse, GC Forms, Key Vault). The button's dialog reads the row for up to 3 minutes.

A run has a **time budget of 8 minutes**, checked before each submission: once it is spent the run starts no new
submission, ends **Partial** with the note "The run stopped before it read every form" and the error kind `time-budget`,
and the next run reads the rest. This keeps a run inside the host's 10 minute limit. On the request timer, each scope
(form) has its own 8-minute budget inside a **9-minute tick limit**. A scope that would start after the tick's limit stays
Requested for the next tick.

A run:

1. Takes a **blob lease** (`locks/gcforms-sync` in the Function's storage account; renewed while the run goes on). A run
   that cannot get it leaves the work to the run that holds it (a request keeps waiting, see above). So there is one run at a time.
   The lease is renewed every 20 seconds. If a renewal fails, the run treats the lock as lost and starts no new submission:
   a run that had done some work ends **Partial**, otherwise **Failed**, with the note "The run lost its lock (a renewal of
   its lease failed), so it stopped. The next run reads the rest."
2. Reads the register `nopspi_gcformsform` once, and for each **active** form:
   1. reads the **latest version** of the form's Key Vault secret (so a rotated key needs no redeploy);
   2. gets a token (cached in memory per form and key id, renewed at 25 of its 30 minutes);
   3. asks `GET /submission/new` (the 100 oldest unconfirmed), and repeats while it returns 100 (at most 20 times a run);
   4. for each submission: downloads it, decrypts it (RSA-OAEP SHA-256, then AES-256-GCM) and checks the MD5 of the
      answers. If the checksum fails, it reports a problem to GC Forms (`POST …/problem`), the row ends **Problem**, and
      nothing is confirmed.
   5. Otherwise it creates the staging row (**Receiving**), downloads the files (checks each MD5), writes the documents,
      sets the row **Received** (this starts the flow), and only then confirms the submission to GC Forms.
3. Updates the register row: last checked, last success, last error.
4. Writes one **sync log row** (`nopspi_gcformssynclog`), except for an empty run with no error: that run only updates
   the register's "last checked" (the "last empty run").
5. Cleans up (see "Retention").

The writes are idempotent: the staging row is created only if it does not exist (alternate key form id + submission
name), a document only if it does not exist (submission + attachment id), and a confirm that finds the submission already
confirmed counts as done. A crash between two steps is finished by the next run. Nothing is confirmed before the row is
Received, so no submission is lost.

Every list read from Dataverse follows the `@odata.nextLink` page links, up to 50 pages. A longer list ends with an error
rather than being cut short.

### Files

GC Forms allows 10 MB per file, 50 files in a repeating set, and pdf, txt, doc, docx, jpg, jpeg, png, xls, xlsx and csv
(no zip). Each file is scanned by GC Forms. A file with `isPotentiallyMalicious` is **not** put in Dataverse: the
Function writes it to the private blob container `quarantine` (deleted after 30 days by a lifecycle rule), and the
document row is **Quarantined**, with the name, MD5 and path and an empty file column. A file whose MD5 does not match,
after one retry with fresh download links (the links last 10 seconds), is **Integrity failed** and the submission is a
Problem.

A download link is followed only when it is https and on a `canada.ca` host. A file is downloaded only when its
extension is one of `pdf`, `doc`, `docx`, `xls`, `xlsx`, `csv`, `txt`, `jpg`, `jpeg`, or `png`. Any other link or
extension is refused before any request is sent.

### Errors

| What happens | Result |
|---|---|
| The IdP rejects the key (400/401), or the API answers 401 after one refresh | register last error "Key rejected", log row **Failed**, alert email |
| 403 | "token not valid for this form; check the form id and the secret": log row Failed, alert email |
| 429 | waits for `Retry-After` (else `X-RateLimit-Reset`, else exponential backoff with jitter), up to 5 tries; the limit is 500 requests a minute per form. A server that asks to wait more than 60 seconds is not waited for: the error is `rate-limited` and the call fails at once |
| 5xx, timeout | the same backoff (GET, PUT and DELETE only; see the next paragraph) |
| A problem report does not reach GC Forms | the row is already **Problem**, and the submission stays New in GC Forms; the next run lists it again, sees the Problem row and sends the report again (it is never confirmed). The run counts one error for it |
| GC Forms rejects a confirmation (400) | one error (kind `confirm-rejected`, log row **Failed** or **Partial**) and the row keeps the text "GC Forms rejected the confirmation code". The submission stays New in GC Forms, but later runs leave it alone, so the form does not fail every run; a daily Warning log row alerts the team until it is resolved (the run summary carries a note when a log row is written) |
| One form fails | the other forms still run; the log row is **Partial** |
| The register's secret name is not `gcforms-key-<form id>` | the form's run ends with the error kind `secret-name-not-allowed`; no secret is read for that form |

A request that creates something (a POST, such as a problem report or a Dataverse create) is retried only on 429, or
when the connection was refused before anything was sent, so nothing is sent twice.

The error text names the failing step and the HTTP status. It never has an answer, a name, an email, a token or a key.

## Settings

The app settings (`local.settings.example.json` has the names; the values are set by the administrator, never committed):

| Setting | Meaning |
|---|---|
| `GCFORMS_SYNC_SCHEDULE` | NCRONTAB expression of the timer, default `0 */15 * * * *` |
| `GCFORMS_REQUESTS_SCHEDULE` | NCRONTAB expression of the request timer, default `0 */1 * * * *` (every minute) |
| `GCFORMS_SYNC_REQUESTERS` | optional: comma-separated Dataverse user ids allowed to request a **Sync now** run. A request from anyone else is finished Skipped with "Not allowed to request a sync". Empty: anyone with the create privilege on the sync log may request one, as before |
| `DATAVERSE_URL` | the environment's address, `https://<org>.crm3.dynamics.com` |
| `KEY_VAULT_URL` | the vault's address |
| `AZURE_CLIENT_ID` | the client id of the user-assigned managed identity |
| `STORAGE_BLOB_URL` | the storage account's blob address (the lock and the quarantine) |
| `GCFORMS_API_URL` | `https://api.forms-formulaires.alpha.canada.ca` |
| `GCFORMS_IDP_URL` | `https://auth.forms-formulaires.alpha.canada.ca` |
| `GCFORMS_PROJECT_ID` | `284778202772022819` (the GC Forms identity project; the token's scope names it) |
| `GCFORMS_PROBLEM_CONTACT_EMAIL` | the mailbox GC Forms shows to the respondent when a submission is reported as a problem |
| `RETENTION_DAYS` | 90 (1 to 3650) |
| `ROTATION_WARNING_DAYS` | 30 (1 to 365) |

A missing or malformed setting stops the Function at start with a message that names the setting only. The Azure side
(`AzureWebJobsStorage` with the identity, no shared key) is in [GC Forms access setup](/docs/internal/nsep/gcforms/gcforms-access/).

### Schedule

The CRON expression is in UTC: Flex Consumption has no time zone setting. Eastern time is UTC−5 in winter (EST) and
UTC−4 in summer (EDT), so a business-hours schedule must be changed twice a year, or kept wider than needed:

| Window (Eastern) | Expression in EDT (UTC−4) | Expression in EST (UTC−5) |
|---|---|---|
| every 15 minutes, all day, all days | `0 */15 * * * *` | `0 */15 * * * *` |
| 07:00 to 19:59 (EDT) or 07:00 to 18:59 (EST), Monday to Friday | `0 */15 11-23 * * 1-5` | `0 */15 12-23 * * 1-5` |

The `deadlines` flow warns when no run has succeeded for more than an hour. If the window is shorter than a day, that
warning will fire outside it: keep the all-day schedule unless that is acceptable.

## Retention

Each run, after the forms, deletes at most 100 of each of these rows older than `RETENTION_DAYS` (90):

- sync log rows;
- staging rows that are finished (Processed, Problem, Failed). A Problem row has its answers cleared at once;
- request documents that never became a request (their staging row is finished and they have no request).

A staging row stuck in Receiving or Received for longer is **never deleted**: a Warning log row tells the team (at most
once a day). Quarantined files are removed by the storage lifecycle rule after 30 days. Documents linked to a request are
kept with the request.

## Logs

`host.json` sets the level to Warning, and Information for the Function's own logging. A run writes one summary line. The
logger accepts a closed set of safe fields (form id, submission name, counts, status codes, step names, the build stamp); nothing else can
be logged, so no answer, name, email, token or key reaches Application Insights. The environment is Protected B. A failed lock release is logged as `lock.release.failed`, and a failed status write as
`sync.status.failed` (both Warning).

## Alert and health emails

The `gcforms-alerts` flow emails the Program Integration team when a sync run is **Failed**. During an outage the
Function writes a Failed row every 15 minutes, so the flow emails only the first Failed run: a Failed run is emailed
only when no other Failed run happened in the 6 hours before it. A Warning row is always emailed. Each later Failed run
stays in the sync log.

The `NSEP GC Forms health` flow (`flows/gcforms-health/`) runs every hour, Eastern time. It reads the register's
**Last success on**, which the Function sets on every successful read, empty runs included. Each hour it emails the
GC Forms team address (`nopspi_NsepGcFormsTeamEmail`, the Program Integration team) the active forms whose last success became 2 to 3 hours old, so each gap is
reported once. At 09:00 Eastern it also lists the active forms that have never had a successful sync. The email is
sent only when a form is listed.

## Key rotation

GC Forms issues one API key per form, in its web UI only (Settings, API integration): the JSON file
`<name>_private_api_key.json` has `keyId`, `key` (an RSA private key), `userId` and `formId`. Keys are rotated **every
12 months**, and the team is warned from **30 days** before. Each form's register row has the key id, the issue date and
the rotation period (365 days when empty).

### The warnings

The Function reads the secret's tags (`keyId`, `issuedOn`) and copies them to the register. When the issue date plus the
period minus 30 days has passed, it writes a **Warning** sync log row, once a day at most, at 30, 14 and 7 days before
the due date and every day once it is overdue. The `gcforms-alerts` flow emails the Program Integration team. A secret
with no `issuedOn` tag cannot be dated, so import the key again with `--issued-on`. The same goes for a new key (another
key id than the register holds) added without the tag: the register's old date belongs to the old key, so the date is
treated as unknown, and the warning "API key issue date unknown for form …" is written once a day until the key is
imported with its date.

### The steps

1. In GC Forms, open the form's Settings, API integration, and create a new key. Download the file into a folder that is
   **not** in a git repository and **not** synced by OneDrive (not Downloads, if that is synced).
2. Sign in to Azure (`az login`) with an account that has the **key importer** role on the vault, and set
   `KEY_VAULT_URL` to the vault's address.
3. Run `pnpm gcforms:key:import <path to the file> --issued-on yyyy-mm-dd`, for example `pnpm gcforms:key:import C:\Users\you\GCForms\key.json --issued-on 2026-11-25` (the date GC Forms issued the key; today when
   omitted). The command:
   1. **refuses** a file inside any git work tree (the repository, a link into it, or another repository), before it
      reads the file;
   2. checks the JSON and the PEM;
   3. asks the GC Forms identity provider for a token with the key (the only live call, and only in this command); if
      it fails, nothing is stored and the file is kept;
   4. sets a new version of the secret `gcforms-key-<formId>` (or `--secret-name`), with the tags `formId`, `keyId`,
      `issuedOn` and an expiry 12 months later;
   5. deletes the local file. Empty the Recycle Bin afterwards. If the delete fails the command says so and exits with 2:
      delete the file yourself.
4. Wait for the next run (or press **Sync GC Forms now**). The register shows the new key id and issue date, and the
   Warning rows stop.

**To check with GC Forms support:** does generating a new key revoke the old one at once, and can a form have two keys?
The public pages do not say. The steps depend on the answer:

- If the old key **stays valid**: import the new key, wait until a run succeeds with it, then delete the old key in GC
  Forms.
- If generating a key **revokes the old one**: generate and import back to back. A run that falls in between gets a 401,
  drops its token, reads the secret again and, if the new version is not there yet, fails once. That run writes a Failed
  log row and sends one alert; the next run succeeds.

A 401 or 403 never needs a redeploy: the Function reads the latest secret version on every run.

## Deployment

The code is deployed by the GitHub Actions workflow `.github/workflows/deploy-gcforms.yml` (a project workflow, not the
kit's `release.yml`): it checks (`pnpm check:functions`), builds the bundle `dist/main.js`, zips it with `host.json` and
`package.json` (the `.funcignore` leaves everything else out, including `dist/tools/`) and deploys it with the Azure
login of the environment. The login uses **OIDC**: a federated credential on a deployment app registration with the
custom **function publisher** role on the Function app only (the template's publish-only role; Website Contributor if TC's
policy refuses custom roles), so there is no stored secret. The GitHub environments `dev`, `test`
and `prod` hold the Azure identifiers (client id, tenant id, subscription id, Function app name) as variables, and
`test` and `prod` require reviewers. The repository must be in the TC-Program-Integration organisation. The workflow deploys `main` only. It cannot reach the
private Function app from GitHub-hosted runners, so it is blocked until a runner on the TC network exists (see
[GC Forms access setup](/docs/internal/nsep/gcforms/gcforms-access/)); until then, deploy as described below.

Without the workflow (for example when the Actions minutes are used up), deploy from the TC network with the Azure CLI,
signed in with a Contributor role on the resource group: `pnpm run build` in `functions/gcforms-sync/`, zip
`dist/main.js`, `dist/main.js.map`, `host.json` and `package.json` (the `dist/` folder kept), then
`az functionapp deployment source config-zip -g <resource group> -n <Function app> --src <zip>`. This worked for dev on
2026-11-25; check after it that `az functionapp function list` shows the four timers.

### Build stamp

Each build carries a **build stamp**: 8 hex digits, a hash of the Function's source and of the answer catalog it
bundles, so two deployments of the same code have the same stamp. `pnpm build` and `pnpm stamp` write it to
`src/formfile/build-stamp.ts`. `pnpm check` only checks it: `pnpm stamp:check` fails with "build stamp is stale: run
pnpm stamp" when the file is out of date, so the stamp in the repository is always the code's. The answer catalog it
hashes is read from `--catalog <path>`, else from the `GCFORMS_ANSWER_CATALOG` setting, else from the default path in
the flows repository; a missing catalog is an error that names both. The Function writes it on each run's log line (`build`), on each sync log row
(**Function build**, `nopspi_build`) and on the intake form at each generation (**Generated by build**,
`nopspi_generatorbuild`). The app bundles the same file: Check form warns when the version live was generated by
another build, since the generator's rules may then not be the check's. Deploy the Function and the app from the same
code, then generate again.

To run it by hand for a first test: `pnpm functions:install`, `pnpm check:functions`, then `func start` in
`functions/gcforms-sync/` with a `local.settings.json` copied from the example. Use a test vault and a draft form; never
a real submission in a file.

## Hosting and cost

Plan: **Flex Consumption**, Canada Central, Node.js 24, 512 MB instances, no always-ready instances, at most one
instance. Linux Consumption stops at Node 22, so Flex is the plan that runs Node 24. One user-assigned managed identity
handles Key Vault, Storage and Dataverse.

| Item | Figure |
|---|---|
| Free grant (Flex Consumption, on-demand) | 100,000 GB-s and 250,000 executions a month, **per subscription** |
| Timer runs at every 15 minutes | 96 a day, about 2,880 a month |
| A run of about 10 seconds on a 512 MB instance | 0.5 GB × 10 s = 5 GB-s |
| Total for the timer | about 2,880 executions and 14,400 GB-s: inside the grant (about 14% of the GB-s) |
| Manual runs | few; counted the same way |

So the Function costs about **$0** while the subscription's grant is not used by other Flex apps. The grant is shared by
every app in the subscription: if another team uses it, the margin shrinks. The lines that are not free: the storage
account (a few cents), Key Vault operations (a few thousand a month, a few cents), and Application Insights (the data
volume is small, since logging is Warning with one line per run). A run longer than 10 seconds scales the GB-s linearly:
at 60 seconds it would be about 86,400 GB-s, still under the grant.

Sources (check the current prices before relying on them):

- Azure Functions pricing: `https://azure.microsoft.com/pricing/details/functions/`
- Flex Consumption plan hosting: `https://learn.microsoft.com/azure/azure-functions/flex-consumption-plan`
- Estimating consumption-based costs: `https://learn.microsoft.com/azure/azure-functions/functions-consumption-costs`
- Supported languages (Node 24): `https://learn.microsoft.com/azure/azure-functions/supported-languages`

## Checks

`pnpm check:functions` runs ESLint (with a doc comment on every function), `tsc`, the tests with a coverage floor of 90%
(statements, lines, functions) and 85% (branches), and the build; no test calls Azure, GC Forms or Dataverse. A root test
(`test/unit/gcforms-names.test.ts`) fails when a table, column or choice name in the Function drifts from the schema. A
test of the package fails any file over 175 lines.
