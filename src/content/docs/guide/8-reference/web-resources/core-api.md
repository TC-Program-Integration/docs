---
title: "Core API (packages/power-kit/core)"
sidebar:
  label: "Core API"
---

> **Reference.** Every function of the shared core. Import from `"@core"`.
> Each has a unit test in `test/unit/core/`.

## Xrm and ids (`xrm.ts`)

| Function | Use |
|---|---|
| `getXrm()` | The client API, from the page or its parent frame (dialogs). When neither has a native Xrm but the page has `GetGlobalContext` (a navigation page loaded with `ClientGlobalContext.js.aspx`), it returns the standalone client described below instead. Throws a clear message otherwise. |
| `cleanGuid(id)` | Drops `{}` and lowercases, so ids from forms, lookups and the Web API compare equal. |
| `sameGuid(a, b)` | Compares two ids whatever their braces or case. |

## Web API values (`webApi.ts`)

| Function | Use |
|---|---|
| `DataRecord` | The type of a record from the Web API: `Record<string, unknown>`. |
| `readLookup(record, "ownerid")` | `{ id, name }` of a lookup from a retrieved record (select `_ownerid_value`), or `null`. |
| `textOf(record, property)` | A text property, `""` when it is missing or not text. |
| `lookupValueProperty("ownerid")` | `"_ownerid_value"`, the property to `$select`. |
| `formattedValue(record, property)` | The display text of a choice, lookup or date. |
| `bindPath(entitySet, id)` | `"/accounts(<id>)"` for `<nav>@odata.bind`. Prefer `Metadata.recordPath`, which finds the entity set. |
| `odataString(value)` | A value quoted and escaped for `$filter`. Always use it for user input. |
| `getJson<T>(path, version?)` | GET a path under `/api/data/<version>/` that Xrm.WebApi does not wrap (metadata). Default version `WEB_API_VERSION` (`"v9.2"`). Throws `WebApiError`, which has the HTTP `status`. |

## Metadata (`metadata.ts`), cached per page

| Function | Use |
|---|---|
| `Metadata.entity(table)` | Entity set name, primary id and name columns. |
| `Metadata.recordPath(table, id)` | The `@odata.bind` value with the real entity set name (`task` → `tasks`, custom plurals...). |
| `Metadata.columnOptions(table, column, language?)` | Options of a Choice, Status or Yes/No column, in the column's order, in `language` (`"en"` or `"fr"`, default: `currentUserLanguage()`). Reads `LocalizedLabels` (1033/1036) from one cached metadata request, falling back to `UserLocalizedLabel` and `"No"`/`"Yes"` or `"Non"`/`"Oui"`. |
| `Metadata.recordOptions(table, filter?, language?)` | Active records as options (id, primary name), sorted by name; unnamed rows use `"(no name)"` or `"(sans nom)"`. |
| `Metadata.manyToMany(schemaName)` | An N:N relationship's definition, or `null` when it does not exist. It has both tables' logical names and both navigation property names (`Entity1NavigationPropertyName`, `Entity2NavigationPropertyName`), the names used in `$expand`. |
| `Metadata.clearCache()` | Forgets what was cached (tests, or after a metadata change in the same session). |

## Dialogs and navigation (`navigation.ts`)

| Function | Use |
|---|---|
| `openRecordDialog(formContext, webResource, { title, width, height, extra, unsavedMessage })` | From a command: opens the page as a centered modal for the form's record, `width` x `height` percent of the window (default 60 x 70). `title` and `unsavedMessage` accept a plain string or `{ en, fr }` (`DialogText`), resolved with `currentUserLanguage()`. Asks to save a new record first (default `"Save the record first."` / `"Enregistrez d’abord l’enregistrement."`). Resolves when the dialog closes. |
| `openDialog(webResource, { title, width, height, extra })` | From a command with no record, e.g. a grid button that acts on every row: opens the page as a centered modal with only the `extra` values (`title` accepts `DialogText`). The page reads them with `readDialogData()`; `readSourceRecord()` throws there. Resolves when the dialog closes. |
| `openPage(webResource, extra?)` | Opens the page as a full page in the app's main area, not a dialog (a calendar, a board). The page reads the `extra` values with `readDialogData()`. A page that cannot be opened is reported to the user in their Dynamics language. |
| `readSourceRecord()` | In the page: the `{ table, id }` it was opened for. |
| `readDialogData()` | In the page: all values passed, including `extra`, as `URLSearchParams`. |
| `openRecord(table, id)` | Opens a record's form (e.g. the one just created). |

## Writing (`records.ts`)

| Function | Use |
|---|---|
| `createThen(table, payload, finish)` | Creates a record, runs the follow-up writes in `finish(id)`, and returns the new id. If `finish` fails, deletes the record again and throws; the message says whether the delete worked. |
| `associate({ table, id }, relationship, { table, ids })` | Links records through an N:N relationship (schema name) in one request. Does nothing for an empty `ids`. |
| `updateRecord(table, id, payload)` | Changes only the columns in `payload`. Fails when the record does not exist; it never creates one. |
| `executeBatch(operations)` | Applies many writes in **one Dataverse transaction (all or nothing)** and returns the ids of the created rows, in the order of the `create` operations. See below. |

`executeBatch` takes a list of `BatchOperation`: `{ kind: "create", table, payload }`,
`{ kind: "update", table, id, payload }` or `{ kind: "delete", table, id }`. They are sent as one
change set (`Xrm.WebApi.online.executeMultiple`), so if any operation fails nothing is saved and
the error reads `Nothing was saved: operation 1 (update) failed: <Dataverse message>`. When
Dataverse does not say which operation failed, the message ends with "(Dataverse did not say
which operation failed.)". A batch holds at most **1000 operations** (`MAX_BATCH_OPERATIONS`,
the Dataverse limit); more is refused with an error and is never split, because two requests
would no longer be atomic. An empty list returns `[]` without a request. Operations run in
list order. There is no optimistic concurrency (`If-Match`): the native request objects have no
header support, so a caller that must not overwrite a newer change re-reads the rows and compares
`modifiedon` first.

## Errors (`errors.ts`)

| Function | Use |
|---|---|
| `errorMessage(error)` | The text of anything thrown: an error's `message`, a string as it is, anything else as JSON. Use it in every `catch (error)`. |

## The user and the environment (`user.ts`, `environment.ts`)

| Function | Use |
|---|---|
| `currentUser()` | `{ id, name }` from the client context, no request. |
| `currentUserLanguageId()` / `currentUserLanguage()` | The signed-in user's Dynamics language code (`1033` default, `1036` for French; constants `ENGLISH_LANGUAGE_ID` and `FRENCH_LANGUAGE_ID`) and `"en"` or `"fr"` (`UserLanguage`), from the client context. |
| `currentUserRoles()` | `[{ id, name }]`: the user's security roles (including the roles from their teams), from the client context, no request. |
| `currentUserHasRole(...names)` | `true` when the user has at least one of the named roles (case-insensitive). Use it in a command's enable rule to show a button to some roles only; the table's privileges stay the real access control. |
| `currentUserRecord(columns)` | Columns of the user's own systemuser record, or `{}` when they cannot read it. |
| `isNonProduction(rules?)` | True in a non-production org, by whole words of the org host and unique name (`contoso-dev2` matches, `devonshire` does not), and on `localhost` (the preview). Fails closed: any error means production. Use it to show test helpers only where safe. |
| `defaultEnvironmentRules` | The words it looks for: `dev`, `test`, `tst`, `uat`, `qa`, `sandbox`, `sbx`, `preview`; hosts `localhost`, `127.0.0.1`. Pass your own `{ keywords, hostNames }` to change them. |

## FeatureSchema (`schema.ts`)

The type of a feature's `schema.ts`; see [feature files](/docs/guide/8-reference/web-resources/feature-files/#schemats).

## Standalone client (`standaloneClient.ts`)

`getXrm()` returns this client for a navigation page with no parent Xrm. It sends same-origin Web
API requests as the signed-in user, and implements only these operations (anything else is not
there):

| Operation | Use |
|---|---|
| `WebApi.retrieveMultipleRecords(table, query, maxPageSize)` | `{ entities, nextLink, fetchXmlPagingCookie, moreRecords }`: the paging values come from the FetchXML response (`moreRecords`, the paging cookie) or OData (`nextLink`). |
| `WebApi.retrieveRecord(table, id, query)` | One record by id. |
| `WebApi.createRecord(table, body)` | Creates a record and returns `{ id, entityType }`. |
| `WebApi.updateRecord(table, id, body)` | Updates a record with `PATCH` and `If-Match: *`, so a missing record is an error, not a new record. |
| `WebApi.deleteRecord(table, id)` | Deletes a record. |
| `WebApi.online.execute` | The `Associate` operation only, for an N:N link (`$ref`). Any other operation throws. |
| `WebApi.online.executeMultiple(requests)` | Exactly one change set of create, update and delete requests, sent as one `$batch` request (`standaloneBatch.ts`), so it is all or nothing. Used by `executeBatch`; anything else throws. |
| `Utility.getEntityMetadata(table)` | The entity set name and the primary id and name columns, cached per page. |
| `Utility.lookupObjects({ entityTypes })` | Opens the record picker for the first table; resolves with the chosen record, or `[]`. |
| `Utility.getGlobalContext()` | The context the client was built from. |

It rejects a table name that is not letters, digits and `_`, and a record id that is not a GUID
(braces are removed first), before any request.

## Standalone lookup (`standaloneLookup.ts`)

| Export | Use |
|---|---|
| `openStandaloneLookup(options)` | Dispatches a `standalone-record-lookup` event for the mounted host and resolves with the chosen `Xrm.LookupValue[]` (`[]` when cancelled or when a newer lookup replaces it). Rejects with "The record picker is not available. Refresh the page." when no host answers. |
| `StandaloneLookup` | The event's detail: `table`, `info`, `base`, `request` and `resolve(records)`. |
| `standaloneLookupEvent` | The event name, `"standalone-record-lookup"`. |

The host that answers the event is `StandaloneLookupHost` in [UI components](/docs/guide/8-reference/web-resources/ui-components/#standalone-pages),
which `mountPage` always mounts.

## XML (`xml.ts`)

| Export | Use |
|---|---|
| `XmlNode` | A structured element: `{ name, attributes?, children? }`, where an attribute is a string or a number. |
| `serializeXml(root)` | Serializes an `XmlNode` tree to a string, with the attribute values escaped. Use it for FetchXML instead of string concatenation. |

## Adding to the core

`serializeXml(root)` serializes structured FetchXML with escaped attributes. Standalone pages
use `openStandaloneLookup(options)` to request a single-record selection from the React lookup
host installed by `mountPage`; the core contains no React components.

Rules in [conventions](/docs/guide/8-reference/project/conventions/#the-core): no project table names, a doc comment saying
when to use it, a unit test, exported from `index.ts`, and a line on this page.
The core knows nothing about React or the DOM; the form components are in [UI components](/docs/guide/8-reference/web-resources/ui-components/).

## Examples

Table names and ids are made up. Each example uses the signatures above.

**Create a record and its follow-up writes.** `createThen` rolls the new record back if `finish` fails:

```ts
import { createThen, associate } from "@core";

const id = await createThen("pidev_callbackrequest", { pidev_topic: "Renewal" }, async (newId) => {
  await associate({ table: "pidev_callbackrequest", id: newId }, "pidev_callbackrequest_tag", {
    table: "pidev_tag",
    ids: ["7f3c0e2a-1b2d-4e5f-8a9b-0c1d2e3f4a5b"],
  });
});
```

**Many writes, all or nothing.** `executeBatch` sends one transaction. If one operation fails, nothing is saved, and the error names the operation:

```ts
import { executeBatch } from "@core";

const [newId] = await executeBatch([
  { kind: "create", table: "pidev_callbackrequest", payload: { pidev_topic: "Renewal" } },
  { kind: "update", table: "pidev_visit", id: "2c9e1f0a-5d6b-4a7c-8e9f-1a2b3c4d5e6f", payload: { pidev_status: 2 } },
]);
// newId is the id of the created row. A failure reads:
// "Nothing was saved: operation 2 (update) failed: <Dataverse message>"
```

A batch takes at most 1000 operations. Split a larger job into several batches, knowing that each batch is atomic on its own, not the whole job.

**Filter with user input.** Always quote the input with `odataString`, never by concatenating it:

```ts
import { odataString } from "@core";

const term = userTypedText; // comes from the user
const query = `?$select=pidev_callbackrequestid,pidev_topic&$filter=contains(pidev_topic,${odataString(term)})`;
// A quote typed by the user, such as O'Brien, becomes 'O''Brien' and cannot change the query.
```

**Read a lookup from a retrieved record.** Select the `_<name>_value` property, then read it with `readLookup`:

```ts
import { lookupValueProperty, readLookup, textOf } from "@core";

const select = `$select=${lookupValueProperty("ownerid")},name`; // "_ownerid_value"
// ...retrieve the record with that select, then:
const owner = readLookup(record, "ownerid"); // { id, name } or null
const name = textOf(record, "name");
```

**Show a command only to some roles.** Use `currentUserHasRole` in the button's enable rule. The table's security roles still decide what the user can change:

```ts
import { currentUserHasRole } from "@core";

export function canSeeEscalate(): boolean {
  return currentUserHasRole("System Administrator", "Customer Service Manager");
}
```

**Open a dialog with values, and read them in the dialog.** The caller sends the values in `extra`. The page reads them with `readDialogData()`:

```ts
// In the command (formContext comes from the form):
import { openRecordDialog } from "@core";

await openRecordDialog(formContext, "pidev_callback_dialog_page.html", {
  title: { en: "Callback request", fr: "Demande de rappel" },
  width: 50,
  height: 60,
  extra: { source: "contact" },
});

// In the dialog page:
import { readDialogData, readSourceRecord } from "@core";

const source = readSourceRecord();          // { table, id } of the record the dialog was opened for
const from = readDialogData().get("source"); // "contact"
```
