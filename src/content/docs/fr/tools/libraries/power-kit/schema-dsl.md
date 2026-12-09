---
title: "DSL de schéma (@schema-dsl)"
sidebar:
  label: "DSL de schéma (@schema-dsl)"
---

> **Pour :** modéliser des tables, colonnes, choix, raisons de statut, relations et clés alternatives Dataverse en TypeScript avec `@schema-dsl`, les valider localement et générer `dist/schema.json` pour [Schema as Code](/docs/fr/tools/plugins/schema-as-code/).

`@schema-dsl` n'a **aucune dépendance** envers `Xrm`, React ou Node.js. Chaque libellé Dataverse prend `{ en, fr }` (`Label`, tous deux obligatoires) ; `Languages` vaut `{ en: 1033, fr: 1036 }` par défaut (`DEFAULT_LANGUAGES`).

## Projet et schéma (`schema-dsl/model/project.ts`, `define.ts`)

| Constructeur | Signature et notes |
|---|---|
| `defineProject(options)` | `{ key, id, publisherFrom, solution, languages? }`. `key` est un identifiant permanent (`^[a-z][a-z0-9-]{1,30}$`). `id` est un GUID fixe servant à dériver les identifiants de formulaires/vues (ne jamais le modifier). `publisherFrom` accepte `{ uniqueName, publisher, prefix, optionPrefix }`. `solution` est `{ uniqueName, display }` et doit être distinct de `publisherFrom.uniqueName`. `languages` vaut `{ en: 1033, fr: 1036 }` par défaut. |
| `defineSchema(project, contents)` | `{ tables, choices?, manyToMany?, existing? }`. Les choix globaux et tables existantes utilisés par vos colonnes sont détectés automatiquement ; utilisez `choices`, `manyToMany` et `existing` pour les ajouts indépendants. `tables: []` déclenche un avertissement (pousser un schéma vide supprime tout ce que la solution possède). |

Types exportés : `ProjectOptions`, `Project`, `FlowsSolution`, `ValueStyle` (`"prefixed" | "raw"`), `SchemaContents`, `Schema`. Utilitaire : `optionValue(project, n, style)`.

## Tables (`schema-dsl/model/table.ts`)

`table(schemaName, options)` retourne un objet typé exposant `logicalName`, `entitySetName`, `primaryId`, `columns.<code >.logicalName`, `state`, `status`, `keys` et `settings` :

| Option | Défaut | Notes |
|---|---|---|
| `display`, `plural`, `description` | *(obligatoire)* | Libellés `{ en, fr }`. |
| `ownership` | *(obligatoire)* | `"user"` ou `"organization"` (immuable après création). |
| `primary` | *(obligatoire)* | Doit être une colonne `text()` affichée dans les listes et recherches. |
| `columns` | *(obligatoire)* | Dictionnaire `{ code: Column }`. |
| `keys` | `{}` | Clés alternatives (`{ code: { display, columns: ["primary", "code", ...] } }`) : 1 à 16 colonnes, max 10 clés par table, max ~900 octets estimés, autorisées sur `text`, `wholeNumber`, `decimal`, `date`, `lookup`, `choice`. |
| `status` | `undefined` | Raisons personnalisées via `statusReasons(...)` ajoutées à `Active` (`0`/`1`) et `Inactive` (`1`/`2`). |
| `audit` | `true` | Journalisation d'audit des modifications. |
| `notes`, `activities` | `false` | Active notes/pièces jointes ou activités (irréversible une fois activé). |
| `quickCreate` | `true` | Autorise les formulaires de création rapide. |
| `changeTracking`, `duplicateDetection` | `false` | Suivi des modifications et détection des doublons. |
| `entitySetName` | Pluriel anglais | Surcharge du nom d'ensemble OData. |
| `previously` | `undefined` | Ancien nom lors du renommage d'une table existante. |

## Constructeurs de colonnes (`schema-dsl/columns/`)

Options communes (`ColumnOptions`) : `display`, `description`, `required` (`"none"` défaut \| `"recommended"` \| `"required"`), `audit` (`true`), `searchable` (`true`, **sauf `file` et `image` qui valent `false` par défaut**) et `previously` :

:::caution[Règle `searchable` sur `file` et `image`]
Dataverse refuse toujours qu'une colonne `file` ou `image` soit indexable dans la recherche avancée. Passer `searchable: true` sur ces types échoue dès `validate()` (`"File and image columns can't be searchable in Dataverse: remove searchable or set it to false."`).
:::

| Constructeur | Options et défauts |
|---|---|
| `text(nom, opts)` | `maxLength` (`1–4000`, défaut `100`), `format` (`"text"` \| `"email"` \| `"url"` \| `"phone"` \| `"textArea"`), `autonumber` (motif avec exactement un `{SEQNUM:n}`, `{RANDSTRING:1-6}` et `{DATETIMEUTC:format}` optionnels, exige `format: "text"`). |
| `memo(nom, opts)` | `maxLength` (`1–1 048 576`, défaut `2000`). |
| `wholeNumber(nom, opts)` | `min`, `max` (`-2 147 483 648` à `2 147 483 647`). |
| `bigNumber(nom, opts)` | Entier 64 bits (options communes uniquement). |
| `decimal(nom, opts)` | `precision` (`0–10`, défaut `2`), `min`, `max`. |
| `money(nom, opts)` | `precision` (`0–4`, défaut `2`), `min`, `max` (Dataverse ajoute `<col>_base`). |
| `float(nom, opts)` | `precision` (`0–5`, défaut `2`), `min`, `max`. |
| `yesNo(nom, opts)` | `yes` (`Yes`/`Oui`), `no` (`No`/`Non`), `default` (`false`). |
| `date(nom, opts)` | `behavior` (`"dateOnly"` défaut \| `"userLocal"` \| `"timeZoneIndependent"`), `format` (`"date"` ou `"dateTime"` ; `"dateOnly"` force `"date"`). |
| `choice(nom, opts)`, `multiChoice(nom, opts)` | `set` (`globalChoice`, `localChoice` ou `existingChoice`), `default?` (`Set.Cle.value`). |
| `lookup(nom, opts)` | `target` (`() => Table \| ExistingTable` ou nom logique), `cascade` (`"removeLink"` défaut \| `"restrict"` \| `"parental"`), `relationship?`, `menu?`. Expose `.navigationProperty` et `.webApiValue`. |
| `customer(nom, opts)` | Recherche polymorphe compte/contact ; `relationships?: { account?, contact? }`. |
| `file(nom, opts)` | `maxSizeKb` (`1–10 485 760`, défaut `32 768`), toujours `searchable: false`. |
| `image(nom, opts)` | `maxSizeKb` (`1–30 720`, défaut `10 240`), `primary?: boolean` (au plus une image principale par table), toujours `searchable: false`. |

## Choix, raisons de statut et relations (`choices.ts`, `status.ts`, `define.ts`, `existing.ts`)

| Constructeur | Rôle |
|---|---|
| `globalChoice(project, schemaName, { display, description, values? }, { Cle: [n, label, desc?] })` | Choix global réutilisable. `"prefixed"` (défaut) stocke `optionPrefix * 10_000 + n` (`0 <= n <= 9999`) ; `"raw"` stocke `n`. Clés en `PascalCase`. |
| `localChoice(project, { Cle: [n, label, desc?] }, { values? })` | Choix local à une colonne. |
| `existingChoice(name)` | Référence à un choix global externe non modifié par la solution. |
| `choiceOptions(set)` | Retourne la liste ordonnée des `ChoiceOption` d'un jeu. |
| `statusReasons(project, { active?, inactive?, stateLabels?, values? })` | Raisons ajoutées sous Actif/Inactif (interdit de réutiliser les clés `Active`/`Inactive` ou les valeurs `1`/`2`). |
| `manyToMany(schemaName, tableA, tableB, { intersect?, menuA?, menuB? })` | Relation N:N (`intersect` vaut `schemaName.toLowerCase()` par défaut). |
| `existingTable(name, { primaryId?, entitySetName? })` | Table externe/système ciblée par un `lookup` ou `manyToMany`. |

## Validation et sérialisation (`validate/`, `serialize/`)

- **`validate(schema): Problem[]`** vérifie toutes les règles localement : préfixe d'éditeur, plage `optionPrefix`, séparation des solutions flux/schéma, formatage des noms (max `50` car. tables/colonnes/choix/tables d'intersection, `100` car. clés/relations), collisions avec colonnes système Dataverse (`<lookup>name`, `<money>_base`, `<image>id`/`_url`/`_timestamp`), complétude bilingue `en`/`fr`, bornes numériques et motifs autonuméro, maximum **une** cascade `"parental"` par table (jamais vers `systemuser`, `team`, `businessunit` ou soi-même) et limite des clés à 900 octets.
- **`serialize(schema, generatedBy): Json`** génère le contrat JSON trié de façon déterministe (`format: "schema-as-code"`, `FORMAT_VERSION = 1`).

## Exemple complet et script de génération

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
// scripts/build-schema.ts (exécuté avec Node / tsx)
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

Poussez ensuite `dist/schema.json` avec `xtb run schema-as-code push` ou via XrmToolBox — consultez [Schema as Code](/docs/fr/tools/plugins/schema-as-code/).
