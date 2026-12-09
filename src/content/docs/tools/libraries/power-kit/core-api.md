---
title: "Core API (@core)"
sidebar:
  label: "Core API (@core)"
---

> **For:** every exported function, type, and constant in `@core` (`core/index.ts`), usable inside form commands, centered dialogs, full-page navigation web resources, and non-React TypeScript modules.

`@core` contains zero React or DOM component imports. Every symbol documented below is re-exported directly from `"@core"`.

## Xrm context & GUID helpers (`xrm.ts`)

| Export | Signature / behavior |
|---|---|
| `getXrm()` | Returns `typeof Xrm`. Checks `window.Xrm` (form/command script), then `window.parent.Xrm` (modal dialog iframe opened via `Xrm.Navigation.navigateTo`, guarding cross-origin access), then falls back to `standaloneClient(window.GetGlobalContext())` on standalone navigation pages loaded with `ClientGlobalContext.js.aspx`. Throws `"The Power Apps client API (Xrm) is not available. Open this page from a model-driven app."` if none are present. |
| `cleanGuid(id)` | Strips `{` and `}` braces and lowercases the GUID so IDs from forms, lookups, and Web API responses compare equal. |
| `sameGuid(a, b)` | Returns `true` when both `a` and `b` (`string \| null \| undefined`) are non-empty and match after `cleanGuid`. |

## Web API helpers (`webApi.ts`)

| Export | Type / Usage |
|---|---|
| `WEB_API_VERSION` | `"v9.2"` — default Dataverse Web API version used by `getJson`. |
| `DataRecord` | `Record<string, unknown>` — untyped row returned by `Xrm.WebApi`. |
| `lookupValueProperty(column)` | Returns `"_${column}_value"` — the OData property name to include in `$select` for a lookup column. |
| `readLookup(record, column)` | Reads `_${column}_value` and its `@OData.Community.Display.V1.FormattedValue` annotation; returns `{ id: string; name: string } \| null`. |
| `textOf(record, property)` | Returns `record[property]` if `typeof === "string"`, otherwise `""`. |
| `formattedValue(record, property)` | Returns `record["${property}@OData.Community.Display.V1.FormattedValue"]` if `string`, otherwise `undefined`. |
| `bindPath(entitySetName, id)` | Returns `"/${entitySetName}(${cleanId})"` for `<nav>@odata.bind` payloads (prefer `Metadata.recordPath(table, id)`, which resolves custom plural entity set names automatically). |
| `odataString(value)` | Quotes and escapes single quotes (`'` → `''`) for safe `$filter` string literals. Always wrap user input with `odataString`. |
| `WebApiError` | `Error` subclass with `public readonly status: number`. |
| `getJson<T>(relativeUrl, version = WEB_API_VERSION)` | Same-origin `fetch` GET under `<clientUrl>/api/data/<version>/<relativeUrl>` with OData v4 headers and `Prefer: odata.include-annotations="*"`. Throws `WebApiError` on non-2xx responses. Use for endpoints `Xrm.WebApi` does not wrap (such as metadata definitions). |

## Metadata cache (`metadata.ts`)

`Metadata` caches resolved table metadata and column options in module-scoped maps for the lifetime of the page (failed requests automatically evict themselves from the cache so retries succeed):

| Member | Behavior |
|---|---|
| `Metadata.entity(logicalName)` | Calls `getXrm().Utility.getEntityMetadata(logicalName)` once and caches `EntitySetName`, `PrimaryIdAttribute`, and `PrimaryNameAttribute`. |
| `Metadata.recordPath(logicalName, id)` | Async helper returning `"/${EntitySetName}(${id})"` for `@odata.bind` payloads (`task` → `tasks`, plus custom irregular plurals). |
| `Metadata.columnOptions(table, column, language?)` | Fetches and caches picklist (`PicklistAttributeMetadata`) or boolean (`BooleanAttributeMetadata`) option labels once per `table.column`, formatting in `language` (`"en"` \| `"fr"`, default: `currentUserLanguage()`, fallback `"en"`). Reads `LocalizedLabels` for LCID `1033`/`1036`, falling back to `UserLocalizedLabel` and `"No"`/`"Yes"` or `"Non"`/`"Oui"`. Returns `ColumnOption[]` (`{ value: string; label: string }`), yielding `"false"` then `"true"` for Yes/No columns. |
| `Metadata.recordOptions(table, filter?, language?)` | Queries active rows (`statecode eq 0`, optionally combined with `filter` via `and`) ordered ascending by `PrimaryNameAttribute`. Returns `ColumnOption[]`, substituting `"(no name)"` or `"(sans nom)"` for blank primary names. |
| `Metadata.manyToMany(schemaName)` | Queries `RelationshipDefinitions(SchemaName='...')/Microsoft.Dynamics.CRM.ManyToManyRelationshipMetadata`. Returns `ManyToManyRelationship \| null` (`null` on HTTP 404). Includes `Entity1LogicalName`, `Entity2LogicalName`, `Entity1NavigationPropertyName`, and `Entity2NavigationPropertyName` (for `$expand`). |
| `Metadata.clearCache()` | Clears cached entity metadata and column options (essential in tests or after schema changes in the same session). |

Exported interfaces: `ColumnOption`, `ManyToManyRelationship`.

## Dialogs & navigation (`navigation.ts`)

| Export | Behavior |
|---|---|
| `DialogText` | `string \| { readonly en: string; readonly fr: string }` — resolved via `currentUserLanguage()` (fallback `"en"`). |
| `SourceRecord` | `{ table: string; id: string }`. |
| `DialogOptions` | `{ title: DialogText; width?: number; height?: number; extra?: Record<string, string>; unsavedMessage?: DialogText }` — `width`/`height` default to `60` × `70` percent. |
| `openRecordDialog(formContext, webResourceName, options)` | Command helper: reads record `id` and entity logical name from `formContext?.data.entity`. If unsaved (missing ID or table), displays an alert dialog with `options.unsavedMessage` or `"Save the record first."` / `"Enregistrez d’abord l’enregistrement."` and returns without navigating. Otherwise opens `webResourceName` as a centered modal (`target: 2, position: 1`) passing `table`, `cleanGuid(id)`, and `options.extra` in URL `data`. |
| `openDialog(webResourceName, options)` | Opens `webResourceName` as a centered modal with no source record (only `options.extra`). Reports navigation failures to the user via `openErrorDialog`. |
| `openPage(webResourceName, extra?)` | Opens `webResourceName` in the model-driven app's main area (`target: 1`, full page instead of a modal dialog) and passes `extra` in `data`. |
| `readDialogData(search = window.location.search)` | Parses `new URLSearchParams(search).get("data")` into a `URLSearchParams` object. |
| `readSourceRecord(search?)` | Extracts `table` and `id` (cleaned with `cleanGuid`) from `readDialogData(search)`. Throws `"This page must be opened from a record (no table or id was passed)."` when missing. |
| `openRecord(table, id)` | Calls `getXrm().Navigation.openForm({ entityName: table, entityId: cleanGuid(id) })`. |

## Transactional writes & rollback (`records.ts`, `batch.ts`)

| Export | Signature / behavior |
|---|---|
| `createThen(table, payload, finish)` | Creates a record via `WebApi.createRecord`, passes its new `id` to `await finish(id)`, and returns `id`. If `finish` rejects, deletes the newly created record automatically and rethrows `Nothing was saved: <reason>` (or warns if rollback delete also failed). |
| `associate(target, relationship, related)` | Links `{ table, id }` to `{ table, ids }` in one Dataverse `Associate` execute request. Returns immediately when `related.ids.length === 0`. Throws on `{ ok: false }` HTTP failures. |
| `updateRecord(table, id, payload)` | Calls `getXrm().WebApi.updateRecord(table, id, payload)` — updates only the fields in `payload` and fails if the row does not exist. |
| `MAX_BATCH_OPERATIONS` | `1000` — Dataverse's maximum requests per `$batch` change set. |
| `BatchOperation` | Union: `{ kind: "create"; table: string; payload: Record<string, unknown> } \| { kind: "update"; table: string; id: string; payload: Record<string, unknown> } \| { kind: "delete"; table: string; id: string }`. |
| `executeBatch(operations)` | Executes all `operations` in a **single atomic change set** (`WebApi.online.executeMultiple([requests])`) and returns the IDs of `create` operations in list order (returns `[]` for empty input). Throws if `operations.length > 1000` (never splits into two requests, so atomicity is preserved). On failure, nothing is committed and the error reads: `Nothing was saved: operation <1-based-index> (<kind>) failed: <Dataverse message>` (or ends with `(Dataverse did not say which operation failed.)`). |

:::note[Concurrency in batches]
`Xrm.WebApi.online.executeMultiple` request objects do not support custom HTTP `If-Match` headers. When stale-write protection matters, re-read `modifiedon` before calling `executeBatch`.
:::

## User, language & environment (`user.ts`, `environment.ts`, `errors.ts`)

| Export | Details |
|---|---|
| `ENGLISH_LANGUAGE_ID` | `1033` |
| `FRENCH_LANGUAGE_ID` | `1036` |
| `UserLanguage` | `"en" \| "fr"` |
| `CurrentUser` | `{ id: string; name: string }` |
| `UserRole` | `{ id: string; name: string }` |
| `currentUser()` | `{ id, name }` (`cleanGuid(userId)`) from `GlobalContext.userSettings` — no network request. |
| `currentUserLanguageId()` | Returns `userSettings.languageId` as `number`, defaulting to `1033`. |
| `currentUserLanguage()` | Returns `"fr"` when `currentUserLanguageId() === 1036`, else `"en"`. |
| `currentUserRoles()` | Returns all `UserRole` objects (direct + team-inherited roles) from `userSettings.roles.get()`. |
| `currentUserHasRole(...names)` | Case-insensitive check against `currentUserRoles()`. Intended for command enable rules; enforce actual authorization via Dataverse table privileges. |
| `currentUserRecord(columns)` | Reads selected columns of the signed-in user's `systemuser` row, catching permission errors and returning `{}`. |
| `EnvironmentRules` | `{ keywords: string[]; hostNames: string[] }`. |
| `defaultEnvironmentRules` | `{ keywords: ["dev", "test", "tst", "uat", "qa", "sandbox", "sbx", "preview"], hostNames: ["localhost", "127.0.0.1"] }`. |
| `isNonProduction(rules = defaultEnvironmentRules)` | Returns `true` if the host matches `hostNames` or if whole tokens (split by `[-_.]` with trailing digits stripped) of the host or `organizationSettings.uniqueName` match `keywords` (`"contoso-dev2"` matches `"dev"`, `"devonshire"` does not). **Fails closed**: returns `false` on any error. |
| `errorMessage(error)` | Safely converts `unknown` thrown values to text: `error.message` for `Error`, `error` for strings, `JSON.stringify` (falling back to `String(error)`) otherwise. |

## Standalone navigation pages (`standaloneClient.ts`, `standaloneLookup.ts`)

When a full-page web resource loads directly with `ClientGlobalContext.js.aspx` (no parent form `Xrm` frame), `getXrm()` returns a same-origin Web API shim implementing the subset needed by pages and `@ui`:

| Supported member | Behavior |
|---|---|
| `WebApi.retrieveMultipleRecords(table, query?, maxPageSize?)` | Queries entity set URL directly; returns `{ entities, nextLink, fetchXmlPagingCookie, moreRecords }`. |
| `WebApi.retrieveRecord(table, id, query?)` | Retrieves one row by cleaned GUID. |
| `WebApi.createRecord(table, body)` | POSTs record with `return=representation`; returns `{ id, entityType }`. |
| `WebApi.updateRecord(table, id, body)` | PATCHes with `If-Match: *` so a missing record errors instead of upserting. |
| `WebApi.deleteRecord(table, id)` | Sends HTTP DELETE. |
| `WebApi.online.execute` | Supports `"Associate"` operation only (`$ref`); throws `"Unsupported standalone operation."` for others. |
| `WebApi.online.executeMultiple` | Sends a single-changeset `$batch` payload for `create`/`update`/`delete`; throws otherwise. |
| `Utility.getEntityMetadata(table)` | Queries `EntityDefinitions(LogicalName='...')` and caches `EntitySetName`, `PrimaryIdAttribute`, `PrimaryNameAttribute`, and `DisplayName`. |
| `Utility.lookupObjects({ entityTypes })` | Calls `openStandaloneLookup(...)` to open `<RecordPicker />` (mounted automatically by `mountPage`). |
| `Utility.getGlobalContext()` | Returns the wrapped `GetGlobalContext()` object. |

All table names are validated against `/^[a-z][a-z0-9_]*$/i` and record IDs against UUID format (`/^[a-f0-9-]{36}$/i`, braces stripped) before issuing requests.

Bridge exports in `standaloneLookup.ts`:

- `StandaloneLookup`: event detail type (`table`, `info`, `base`, `request`, `resolve`).
- `standaloneLookupEvent`: `"standalone-record-lookup"`.
- `openStandaloneLookup(options)`: dispatches cancelable `CustomEvent` and rejects if no `<StandaloneLookupHost />` calls `preventDefault()`.

## XML & FeatureSchema (`xml.ts`, `schema.ts`)

| Export | Details |
|---|---|
| `XmlNode` | `{ name: string; attributes?: Record<string, string \| number>; children?: XmlNode[] }`. |
| `serializeXml(root)` | Builds an XML document via DOM `createDocument` / `XMLSerializer`, properly escaping all attribute values (safe replacement for manual string concatenation in FetchXML). |
| `FeatureSchema` | Structural type for declaring expected Dataverse tables, columns, choices, seed records, and N:N relationships in schema verification tests: `{ feature: string; tables: { table: string; columns: string[] }[]; choices?: { table: string; column: string; values?: (string \| number)[]; labels?: string[] }[]; records?: { table: string; nameColumn: string; contains: string }[]; relationships?: { schemaName: string }[] }`. |

## Examples

### Atomic parent + N:N links (`createThen` + `associate`)

```ts
import { associate, createThen } from "@tc-program-integration/power-kit/core";

const id = await createThen("contoso_callbackrequest", { contoso_topic: "Renewal" }, async (newId) => {
  await associate({ table: "contoso_callbackrequest", id: newId }, "contoso_callbackrequest_tag", {
    table: "contoso_tag",
    ids: ["7f3c0e2a-1b2d-4e5f-8a9b-0c1d2e3f4a5b"],
  });
});
```

### All-or-nothing batch (`executeBatch`)

```ts
import { executeBatch } from "@tc-program-integration/power-kit/core";

const [createdId] = await executeBatch([
  { kind: "create", table: "contoso_callbackrequest", payload: { contoso_topic: "Renewal" } },
  { kind: "update", table: "contoso_visit", id: "2c9e1f0a-5d6b-4a7c-8e9f-1a2b3c4d5e6f", payload: { contoso_status: 2 } },
]);
```

### Safe OData filtering & FetchXML

```ts
import { lookupValueProperty, odataString, readLookup, serializeXml, textOf } from "@core";

const filterQuery = `?$select=${lookupValueProperty("ownerid")},name&$filter=contains(name,${odataString(userInput)})`;
const owner = readLookup(record, "ownerid"); // { id, name } | null
const name = textOf(record, "name");

const fetchXml = serializeXml({
  name: "fetch",
  children: [
    {
      name: "entity",
      attributes: { name: "task" },
      children: [{ name: "attribute", attributes: { name: "subject" } }],
    },
  ],
});
```

### Role-gated command opening a record dialog

```ts
// Command library
import { currentUserHasRole, openRecordDialog } from "@tc-program-integration/power-kit/core";

export function canEscalate(): boolean {
  return currentUserHasRole("System Administrator", "Customer Service Manager");
}

export async function openCallbackDialog(formContext: Xrm.FormContext): Promise<void> {
  await openRecordDialog(formContext, "contoso_callback_dialog_page.html", {
    title: { en: "Callback request", fr: "Demande de rappel" },
    width: 50,
    height: 60,
    extra: { source: "contact" },
  });
}

// Inside the dialog page
import { readDialogData, readSourceRecord } from "@tc-program-integration/power-kit/core";

const { table, id } = readSourceRecord();
const source = readDialogData().get("source"); // "contact"
```
