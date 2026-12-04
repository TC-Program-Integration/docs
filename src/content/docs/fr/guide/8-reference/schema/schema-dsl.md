---
title: "DSL de schéma"
---

> **Référence.** Chaque constructeur de `@schema-dsl` (`packages/power-kit/schema-dsl/`) et ses options. Comment les utiliser :
> [Définir le schéma en code](/docs/fr/guide/4-build/define-the-schema/). Le fichier qu'ils produisent :
> [dist/schema.json](/docs/fr/guide/8-reference/project/configuration/#distschemajson).

Chaque étiquette est `{ en, fr }` ; les deux sont obligatoires. Chaque colonne accepte `display` et `description`,
en plus des options propres à son type.

## Projet et schéma

| Constructeur | Notes |
|---|---|
| `defineProject({ key, id, publisherFrom, solution, languages? })` | `publisherFrom` correspond à `flows/solution.json` (éditeur, préfixe, préfixe d'option). `solution` est `{ uniqueName, display }`, et non la solution des flux. `id` est un GUID créé par `pnpm schema:init` : ne le modifiez jamais. `languages` vaut `{ en: 1033, fr: 1036 }` par défaut. |
| `defineSchema(project, { tables, choices?, manyToMany?, existing? })` | L'exportation par défaut de `schema/index.ts`. Les choix globaux et les tables existantes utilisés par les colonnes sont détectés automatiquement. `tables: []` est permis et affiche un avertissement : le pousser supprime tout ce qui appartient à la solution. |

## Tables

`table("nopspi_Request", options)` retourne une table typée : `Request.columns.<code>.logicalName`,
`Request.entitySetName`, `Request.primaryId`, `Request.state.Active` (0), `Request.status.Draft`.

| Option | Par défaut | Notes |
|---|---|---|
| `display`, `plural`, `description` | | étiquettes |
| `ownership` | | `"user"` ou `"organization"` ; ne peut pas être modifié par la suite |
| `primary` | | une colonne `text()` : le nom affiché dans les listes et les colonnes de recherche |
| `columns` | | `{ code: column }` ; le nom du code est celui utilisé par le reste du code |
| `keys` | aucune | `{ code: { display, columns: ["primary", "code"…] } }` ; de 1 à 16 colonnes, au plus 10 clés, colonnes de type texte, nombre entier, décimal, date, recherche ou choix, environ 900 octets |
| `status` | aucun | `statusReasons(…)` : raisons de statut ajoutées aux états intégrés Actif et Inactif |
| `audit` | `true` | |
| `notes`, `activities` | `false` | ne peuvent plus être désactivés une fois activés |
| `quickCreate` | `true` | |
| `changeTracking`, `duplicateDetection` | `false` | |
| `entitySetName` | Pluriel anglais du nom logique | le nom des enregistrements pour l'API Web |
| `previously` | | l'ancien nom du schéma, lorsque cette table remplace une table renommée |

## Colonnes

Options communes : `display`, `description`, `required` (`"none"`, `"recommended"`, `"required"`,
appliqué par les applications), `audit` (`true` par défaut), `searchable` (`true` par défaut, sauf pour les colonnes fichier et image), `previously`.

**Interrogeable (`searchable`).** `searchable` détermine si la colonne est proposée dans la recherche avancée et les filtres de colonne. Dataverse n'y autorise jamais les colonnes fichier ou image ; c'est pourquoi les colonnes `file` et `image` ont `searchable: false` par défaut, et le JSON sérialisé indique `"searchable": false` pour elles. Définir `searchable: true` sur une colonne fichier ou image produit une erreur (`File and image columns can't be searchable in Dataverse: remove searchable or set it to false.`), car Dataverse l'ignorerait et le greffon Schema as Code proposerait la même modification à chaque analyse. Tout autre type de colonne est interrogeable, sauf si vous définissez `searchable: false`.

| Constructeur | Options |
|---|---|
| `text` | `maxLength` 1–4 000 (100) ; `format` `"text"`, `"email"`, `"url"`, `"phone"`, `"textArea"` ; `autonumber` comme `"REQ-{SEQNUM:5}"` : un `{SEQNUM:n}`, plus `{RANDSTRING:1-6}` et `{DATETIMEUTC:format}` |
| `memo` | `maxLength` jusqu'à 1 048 576 (2 000) |
| `wholeNumber` | `min`, `max` |
| `bigNumber` | aucune |
| `decimal` | `precision` 0–10 (2), `min`, `max` |
| `money` | `precision` 0–4 (2), `min`, `max` ; Dataverse ajoute les colonnes de devise et de taux de change |
| `float` | `precision` 0–5 (2), `min`, `max` |
| `yesNo` | `yes`, `no` (étiquettes ; Yes/Oui, No/Non), `default` (`false`) |
| `date` | `behavior` `"dateOnly"` (par défaut), `"userLocal"`, `"timeZoneIndependent"` ; `format` `"date"` ou `"dateTime"` (une colonne date seule affiche toujours une date) |
| `choice`, `multiChoice` | `set` : un `globalChoice`, un `localChoice` ou un `existingChoice` ; `default` : une valeur stockée (`Set.Key.value`) |
| `lookup` | `target` : `() => Table`, un `existingTable(…)` ou un nom logique ; `cascade` `"removeLink"` (par défaut), `"restrict"` ou `"parental"` ; `relationship` (`<prefix>_<target>_<table>_<column>` par défaut) ; `menu` (étiquette de la liste associée) |
| `customer` | un compte ou un contact ; `relationships: { account?, contact? }` |
| `file` | `maxSizeKb` jusqu'à 10 485 760 (32 768) ; non interrogeable (voir Interrogeable ci-dessus) |
| `image` | `maxSizeKb` jusqu'à 30 720 (10 240) ; `primary` : l'image de la table ; non interrogeable (voir Interrogeable ci-dessus) |

Les colonnes de recherche et les clients fournissent également `navigationProperty` (pour `@odata.bind`) et `webApiValue` (`_<name>_value`).

## Choix et raisons de statut

| Constructeur | Notes |
|---|---|
| `globalChoice(project, "nopspi_RequestType", { display, description, values? }, { Key: [n, label, description?] })` | Partagé par n'importe quelle colonne. `Set.Key.value` est la valeur stockée. |
| `localChoice(project, { Key: [n, label] }, { values? })` | Appartient à une seule colonne. |
| `existingChoice("nopspi_status")` | Un choix global que le schéma utilise mais ne possède pas : jamais modifié. |
| `statusReasons(project, { active?, inactive?, stateLabels?, values? })` | `active`/`inactive` sont `{ Key: [n, label] }` ; `stateLabels` renomme les états Actif et Inactif. Les clés ne peuvent pas être `Active` ou `Inactive`, et les valeurs ne peuvent pas être `1` ou `2`. |

`values` : `"prefixed"` (par défaut) stocke le préfixe d'option de l'éditeur × 10 000 + n, avec n de 0 à 9 999 ;
`"raw"` stocke n tel qu'écrit. Les clés sont en PascalCase. Une valeur ne peut pas être modifiée une fois créée.

## Relations et tables existantes

| Constructeur | Notes |
|---|---|
| `manyToMany("nopspi_request_inspector", tableA, tableB, { intersect?, menuA?, menuB? })` | `intersect` prend par défaut le nom du schéma en minuscules ; une table peut être liée à elle-même. |
| `existingTable("systemuser", { primaryId?, entitySetName? })` | Une cible de recherche que le schéma ne modifie jamais. |

## Autres fonctions

| Fonction | Effet |
|---|---|
| `validate(schema)` | chaque problème, sous forme `{ severity, path, message }` ; utilisé par la compilation |
| `serialize(schema, generatedBy)` | l'objet `dist/schema.json` ; utilisé par la compilation |
| `choiceOptions(set)` | les options d'un ensemble dans l'ordre où elles sont écrites |

## Exemples

Ce sont les fichiers que `pnpm schema:init` écrit, avec les noms raccourcis en `pidev`. Chaque table va dans son propre fichier, et `schema/index.ts` les liste.

`schema/project.ts` : le projet. Son `id` est créé une seule fois et ne change jamais.

```ts
import { defineProject } from "@schema-dsl";
import flowsSolution from "../flows/solution.json";

export const project = defineProject({
  key: "pidev",
  id: "3f9a2c1e-7b4d-4e8a-9c6f-2d1e0b5a8c74",
  publisherFrom: flowsSolution,
  solution: { uniqueName: "pidev_callbacks", display: { en: "Callbacks", fr: "Rappels" } },
});
```

`schema/callback-request.ts` : une table, avec un choix local, une recherche vers une table que la solution ne possède pas, et des colonnes typées.

```ts
import { choice, date, existingTable, localChoice, lookup, memo, table, text } from "@schema-dsl";
import { project } from "./project";

// Stockées comme 0, 1, 2 ("raw") : les nombres que le code et le flux comparent.
export const Priority = localChoice(
  project,
  {
    Low: [0, { en: "Low", fr: "Basse" }],
    Normal: [1, { en: "Normal", fr: "Normale" }],
    Urgent: [2, { en: "Urgent", fr: "Urgente" }],
  },
  { values: "raw" },
);

export const CallbackRequest = table("pidev_CallbackRequest", {
  display: { en: "Callback request", fr: "Demande de rappel" },
  plural: { en: "Callback requests", fr: "Demandes de rappel" },
  ownership: "user",
  primary: text("pidev_Topic", {
    display: { en: "Topic", fr: "Sujet" },
    description: { en: "What the call is about", fr: "L'objet de l'appel" },
    required: "required",
  }),
  columns: {
    preferredDate: date("pidev_PreferredDate", {
      display: { en: "Preferred date", fr: "Date souhaitée" },
      description: { en: "When to call back", fr: "Quand rappeler" },
    }),
    priority: choice("pidev_Priority", {
      display: { en: "Priority", fr: "Priorité" },
      description: { en: "How soon to call back", fr: "Dans quel délai rappeler" },
      set: Priority,
      default: Priority.Normal.value,
    }),
    notes: memo("pidev_Notes", {
      display: { en: "Notes", fr: "Notes" },
      description: { en: "What the caller said", fr: "Ce que la personne a dit" },
      maxLength: 500,
    }),
    contact: lookup("pidev_Contact", {
      display: { en: "Contact", fr: "Contact" },
      description: { en: "Who to call back", fr: "Qui rappeler" },
      target: () => existingTable("contact"),
      cascade: "restrict", // supprimer le contact est refusé tant que des demandes y pointent
    }),
  },
});
```

`schema/index.ts` : le schéma que `pnpm schema:build` vérifie et écrit dans `dist/schema.json`.

```ts
import { defineSchema } from "@schema-dsl";
import { CallbackRequest } from "./callback-request";
import { project } from "./project";

export { CallbackRequest, Priority } from "./callback-request";
export { project } from "./project";

export default defineSchema(project, {
  tables: [CallbackRequest],
});
```

**Renommer une colonne sans perdre ses données.** Donnez le nouveau nom et l'ancien dans `previously`. Schema as Code renomme alors la colonne au lieu d'en créer une nouvelle :

```ts
phone: text("pidev_Telephone", {
  display: { en: "Phone", fr: "Téléphone" },
  previously: "pidev_Phone",
  format: "phone",
}),
```

**Exclure une colonne de fichier de la recherche avancée.** Une colonne `file` ou `image` n'est jamais consultable dans Dataverse : mettez `searchable: false`, ou omettez l'option, la valeur par défaut est la même :

```ts
attachment: file("pidev_Attachment", {
  display: { en: "Attachment", fr: "Pièce jointe" },
  maxSizeKb: 5120,
  searchable: false,
}),
```
