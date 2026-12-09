---
title: "Schema DSL (@schema-dsl)"
sidebar:
  label: "Schema DSL (@schema-dsl)"
---

> **For:** defining Dataverse tables, columns, choices, status reasons, relationships, and alternate keys in TypeScript with `@schema-dsl`, validating rules locally, and emitting `dist/schema.json` for [Schema as Code](/docs/tools/plugins/schema-as-code/).

`@schema-dsl` has **zero runtime dependencies** on `Xrm`, React, or Node.js. Every display label in Dataverse accepts `{ en, fr }` (`Label`, both required); `Languages` defaults to `{ en: 1033, fr: 1036 }` (`DEFAULT_LANGUAGES`).

## Project & schema (`schema-dsl/model/project.ts`, `define.ts`)

| Builder | Signature & notes |
|---|---|
| `defineProject(options)` | `{ key, id, publisherFrom, solution, languages? }`. `key` is a permanent lowercase project slug (`^[a-z][a-z0-9-]{1,30}$`). `id` is a permanent GUID (used to derive form/view IDs — never change after initial creation). `publisherFrom` accepts `{ uniqueName, publisher, prefix, optionPrefix }` (can be imported directly from a JSON file or constructed inline). `solution` is `{ uniqueName, display }` and must differ from `publisherFrom.uniqueName`. `languages` defaults to `{ en: 1033, fr: 1036 }`. |
| `defineSchema(project, contents)` | `{ tables, choices?, manyToMany?, existing? }`. Global choices referenced by `choice()`/`multiChoice()` columns and existing tables referenced by `lookup()` columns are discovered automatically; pass `choices`, `manyToMany`, or `existing` for standalone additions. `tables: []` is permitted with a validation warning (pushing it deletes all solution-owned components in Dataverse!). |

Exported types: `ProjectOptions`, `Project`, `FlowsSolution`, `ValueStyle` (`"prefixed" | "raw"`), `SchemaContents`, `Schema`. Helper: `optionValue(project, n, style)` (`prefix * 10_000 + n` when `"prefixed"`, else `n`).

## Tables (`schema-dsl/model/table.ts`)

`table(schemaName, options)` returns a typed `Table` exposing compile-time property accessors (`Request.logicalName`, `Request.entitySetName`, `Request.primaryId`, `Request.columns.<code >.logicalName`, `Request.state.Active`, `Request.status.Draft`) for UI and query code:

| Option | Default | Notes |
|---|---|---|
| `display`, `plural`, `description` | *(required)* | `{ en, fr }` labels shown across views and forms. |
| `ownership` | *(required)* | `"user"` (user/team owned) or `"organization"`. Cannot change after creation. |
| `primary` | *(required)* | Must be a `text()` column (`required`/`recommended`/`none`); rendered as the record name in lookups and views. |
| `columns` | *(required)* | `{ code: Column }`. Key names are used in TypeScript (`MyTable.columns.dueDate.logicalName`) and alternate key definitions. |
| `keys` | `{}` | `{ code: { display, columns: ["primary", "code", ...] } }` (`KeySpec`). 1–16 columns, max 10 alternate keys per table, max ~900 estimated index bytes (`text`: `maxLength * 2`, others `16`), allowed on `text`, `wholeNumber`, `decimal`, `date`, `lookup`, `choice`. |
| `status` | `undefined` | Custom `statusReasons(...)` added to built-in `Active` (`0`/`1`) and `Inactive` (`1`/`2`). |
| `audit` | `true` | Tracks column history when environment auditing is enabled. |
| `notes`, `activities` | `false` | Enables Dataverse notes/attachments or activities (cannot be disabled once enabled in Dataverse). |
| `quickCreate` | `true` | Allows Quick Create forms. |
| `changeTracking`, `duplicateDetection` | `false` | Dataverse sync change tracking and duplicate detection flags. |
| `entitySetName` | English plural of logical name | Overrides the generated Web API entity set name. |
| `previously` | `undefined` | Prior schema name when renaming an existing table cleanly. |

## Column builders (`schema-dsl/columns/`)

Every column builder takes `(schemaName, options)` where common `ColumnOptions` are `display`, `description`, `required` (`"none"` default \| `"recommended"` \| `"required"`), `audit` (`true`), `searchable` (`true`, **except `file` and `image` which default `false`**), and `previously`:

:::caution[Searchable rule for file and image columns]
Dataverse never allows `file` or `image` columns in Advanced Find or column filters, so `file()` and `image()` default to `searchable: false`. Explicitly passing `searchable: true` fails validation with `"File and image columns can't be searchable in Dataverse: remove searchable or set it to false."`
:::

| Builder | Options & defaults |
|---|---|
| `text(name, opts)` | `maxLength` (`1–4000`, default `100`), `format` (`"text"` \| `"email"` \| `"url"` \| `"phone"` \| `"textArea"`), `autonumber` (must contain exactly one `{SEQNUM:n}`, optional `{RANDSTRING:1-6}` and `{DATETIMEUTC:format}`, requires `format: "text"`). |
| `memo(name, opts)` | `maxLength` (`1–1,048,576`, default `2000`). |
| `wholeNumber(name, opts)` | `min`, `max` (`-2,147,483,648` to `2,147,483,647`). |
| `bigNumber(name, opts)` | 64-bit integer (common options only). |
| `decimal(name, opts)` | `precision` (`0–10`, default `2`), `min`, `max`. |
| `money(name, opts)` | `precision` (`0–4`, default `2`), `min`, `max`. Dataverse auto-creates `<col>_base`. |
| `float(name, opts)` | `precision` (`0–5`, default `2`), `min`, `max`. |
| `yesNo(name, opts)` | `yes` (`{ en: "Yes", fr: "Oui" }`), `no` (`{ en: "No", fr: "Non" }`), `default` (`false`). |
| `date(name, opts)` | `behavior` (`"dateOnly"` default \| `"userLocal"` \| `"timeZoneIndependent"`), `format` (`"date"` or `"dateTime"`; `"dateOnly"` forces `"date"`). Changing `"userLocal"` later is one-way. |
| `choice(name, opts)`, `multiChoice(name, opts)` | `set` (`globalChoice`, `localChoice`, or `existingChoice`), `default?` (`Set.Key.value`). |
| `lookup(name, opts)` | `target` (`() => Table \| ExistingTable` lazy thunk or logical name string — supports circular/self-references), `cascade` (`"removeLink"` default \| `"restrict"` \| `"parental"`), `relationship?`, `menu?`. Exposes `.navigationProperty` and `.webApiValue`. |
| `customer(name, opts)` | Account/Contact polymorphic lookup. `relationships?: { account?, contact? }`. Exposes `.navigationProperty` and `.webApiValue`. |
| `file(name, opts)` | `maxSizeKb` (`1–10,485,760`, default `32,768`). Always `searchable: false`. |
| `image(name, opts)` | `maxSizeKb` (`1–30,720`, default `10,240`), `primary?: boolean` (at most one primary entity picture per table). Always `searchable: false`. |

## Choices, status reasons & relationships (`choices.ts`, `status.ts`, `define.ts`, `existing.ts`)

| Builder | Purpose |
|---|---|
| `globalChoice(project, schemaName, { display, description, values? }, { Key: [n, label, desc?] })` | Reusable choice set. Each entry becomes `MyChoice.Key` (`{ n, value, label, description }`). `values: "prefixed"` (default) computes `optionPrefix * 10_000 + n` (`0 <= n <= 9999`); `"raw"` uses `n` directly. Option keys must be `PascalCase`. |
| `localChoice(project, { Key: [n, label, desc?] }, { values? })` | Column-scoped choice set. |
| `existingChoice(name)` | References an external/built-in global choice without modifying or exporting it. |
| `choiceOptions(set)` | Returns all `ChoiceOption` items of a `ChoiceSet` in declared display order. |
| `statusReasons(project, { active?, inactive?, stateLabels?, values? })` | Custom status reasons added under Active/Inactive. Cannot reuse key names `"Active"`/`"Inactive"` or stored values `1`/`2`. |
| `manyToMany(schemaName, tableA, tableB, { intersect?, menuA?, menuB? })` | N:N relationship (self-relations allowed). `intersect` defaults to lowercased `schemaName`. |
| `existingTable(name, { primaryId?, entitySetName? })` | External/system table referenced by `lookup` or `manyToMany` without generating schema changes. Defaults to `<name>id` and simple pluralization when omitted. |

## Validation & serialization (`validate/`, `serialize/`)

- **`validate(schema): Problem[]`** checks all rules locally before pushing to Dataverse:
  - Project rules: prefix `^[a-z][a-z0-9]{1,7}$` (not `mscrm*`), `optionPrefix` in `10,000..99,999`, publisher unique name, project key & GUID, schema solution `!== flowsSolution`, distinct `en`/`fr` LCIDs.
  - Naming & length rules: `<prefix>_...` prefix match, max `50` chars on tables/columns/choices/intersect tables (`100` on keys/relationships), duplicate detection, self-referential `previously`, and collisions with Dataverse-generated columns (`<lookup>name`, `<lookup>yominame`, `<money>_base`, `<image>id`, `<image>_url`, `<image>_timestamp`).
  - Label rules: non-empty `en` and `fr` strings on every user-facing name/description/label.
  - Column/relationship rules: numeric ranges & `min <= max`, autonumber placeholders, valid choice defaults, at most **one** `"parental"` lookup per child table (and never parental to `systemuser`, `team`, or `businessunit` or self), valid alternate key column types & 900-byte ceiling.
- **`serialize(schema, generatedBy): Json`** produces deterministic sorted JSON with `format: "schema-as-code"` and `FORMAT_VERSION` (`1`), preserving declared display order for choices and status reasons with zero timestamps.

## Complete example & build script

```ts
// schema/project.ts
import { defineProject } from "@tc-program-integration/power-kit/schema-dsl";

export const project = defineProject({
  key: "contoso",
  id: "3f9a2c1e-7b4d-4e8a-9c6f-2d1e0b5a8c74",
  publisherFrom: {
    uniqueName: "contoso_flows",
    publisher: "ContosoPublisher",
    prefix: "contoso",
    optionPrefix: 12345,
  },
  solution: { uniqueName: "contoso_schema", display: { en: "Callbacks schema", fr: "Schéma des rappels" } },
});
```

```ts
// schema/callback-request.ts
import { choice, date, existingTable, localChoice, lookup, memo, table, text } from "@tc-program-integration/power-kit/schema-dsl";
import { project } from "./project";

export const Priority = localChoice(
  project,
  {
    Low: [0, { en: "Low", fr: "Basse" }],
    Normal: [1, { en: "Normal", fr: "Normale" }],
    Urgent: [2, { en: "Urgent", fr: "Urgente" }],
  },
  { values: "raw" },
);

export const CallbackRequest = table("contoso_CallbackRequest", {
  display: { en: "Callback request", fr: "Demande de rappel" },
  plural: { en: "Callback requests", fr: "Demandes de rappel" },
  ownership: "user",
  primary: text("contoso_Topic", {
    display: { en: "Topic", fr: "Sujet" },
    description: { en: "What the call is about", fr: "Objet de l'appel" },
    required: "required",
  }),
  columns: {
    preferredDate: date("contoso_PreferredDate", {
      display: { en: "Preferred date", fr: "Date souhaitée" },
      description: { en: "When to call back", fr: "Quand rappeler" },
    }),
    priority: choice("contoso_Priority", {
      display: { en: "Priority", fr: "Priorité" },
      description: { en: "How soon to call back", fr: "Priorité du rappel" },
      set: Priority,
      default: Priority.Normal.value,
    }),
    notes: memo("contoso_Notes", {
      display: { en: "Notes", fr: "Notes" },
      description: { en: "Additional details", fr: "Détails supplémentaires" },
      maxLength: 500,
    }),
    contact: lookup("contoso_Contact", {
      display: { en: "Contact", fr: "Contact" },
      description: { en: "Who to call back", fr: "Personne à rappeler" },
      target: () => existingTable("contact"),
      cascade: "restrict",
    }),
  },
});
```

```ts
// scripts/build-schema.ts (run with Node / tsx)
import fs from "node:fs";
import { defineSchema, serialize, validate } from "@tc-program-integration/power-kit/schema-dsl";
import { CallbackRequest } from "../schema/callback-request";
import { project } from "../schema/project";

const schema = defineSchema(project, { tables: [CallbackRequest] });
const problems = validate(schema);
for (const p of problems) console.error(`${p.severity} ${p.path}: ${p.message}`);
if (problems.some((p) => p.severity === "error")) process.exit(1);

fs.mkdirSync("dist", { recursive: true });
fs.writeFileSync("dist/schema.json", `${JSON.stringify(serialize(schema, "my-app 1.0.0"), null, 2)}\n`);
```

Push the resulting `dist/schema.json` with `xtb run schema-as-code push` or the XrmToolBox desktop UI — see [Schema as Code](/docs/tools/plugins/schema-as-code/).
