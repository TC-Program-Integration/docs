---
title: "API de base (@core)"
sidebar:
  label: "API de base (@core)"
---

> **Pour :** chaque fonction, classe, constante et type exporté par `@core` (`core/index.ts`), utilisable dans les commandes de formulaire, boîtes de dialogue, pages de navigation autonomes et modules TypeScript sans React.

`@core` ne contient aucun composant React ni dépendance UI. Tous les symboles ci-dessous sont exportés depuis `"@core"`.

## Contexte Xrm et identifiants (`xrm.ts`)

| Export | Signature / comportement |
|---|---|
| `getXrm()` | Retourne `typeof Xrm`. Cherche `window.Xrm` (formulaire/commande), puis `window.parent.Xrm` (dialogue ouvert via `Xrm.Navigation.navigateTo`, en ignorant un parent cross-origin), puis bascule sur `standaloneClient(window.GetGlobalContext())` sur une page chargée avec `ClientGlobalContext.js.aspx`. Lève `"The Power Apps client API (Xrm) is not available. Open this page from a model-driven app."` si aucun contexte n'existe. |
| `cleanGuid(id)` | Supprime `{` et `}` et passe en minuscules afin de comparer de manière fiable les GUID provenant de formulaires, recherches ou API Web. |
| `sameGuid(a, b)` | Vrai si `a` et `b` (`string \| null \| undefined`) sont non vides et identiques après `cleanGuid`. |

## Valeurs API Web (`webApi.ts`)

| Export | Type / usage |
|---|---|
| `WEB_API_VERSION` | `"v9.2"` — version par défaut pour `getJson`. |
| `DataRecord` | `Record<string, unknown>` — ligne brute retournée par `Xrm.WebApi`. |
| `lookupValueProperty(column)` | Retourne `"_${column}_value"`, la propriété OData à demander dans `$select`. |
| `readLookup(record, column)` | Lit `_${column}_value` et son annotation `@OData.Community.Display.V1.FormattedValue` ; retourne `{ id: string; name: string } \| null`. |
| `textOf(record, property)` | Retourne `record[property]` si c'est une chaîne, sinon `""`. |
| `formattedValue(record, property)` | Retourne le libellé formaté (`@OData.Community.Display.V1.FormattedValue`) d'un choix, d'une recherche ou d'une date, ou `undefined`. |
| `bindPath(entitySetName, id)` | Retourne `"/${entitySetName}(${idSansAccolades})"` pour `@odata.bind` (préférez `Metadata.recordPath(table, id)`, qui résout le nom réel de l'ensemble d'entités). |
| `odataString(value)` | Entoure d'apostrophes et double les apostrophes internes (`'` → `''`) pour sécuriser les filtres `$filter` issus de saisies utilisateur. |
| `WebApiError` | Classe d'erreur exposant `public readonly status: number`. |
| `getJson<T>(relativeUrl, version = WEB_API_VERSION)` | Exécute un `fetch` GET même origine sous `<clientUrl>/api/data/<version>/<relativeUrl>` avec les en-têtes OData v4 et `Prefer: odata.include-annotations="*"`. Lève `WebApiError` en cas d'échec HTTP. |

## Cache de métadonnées (`metadata.ts`)

`Metadata` met en cache les résultats pendant la durée de vie de la page (une promesse rejetée est automatiquement retirée du cache) :

| Membre | Comportement |
|---|---|
| `Metadata.entity(logicalName)` | Appelle `getXrm().Utility.getEntityMetadata(logicalName)` une seule fois et retourne `EntitySetName`, `PrimaryIdAttribute` et `PrimaryNameAttribute`. |
| `Metadata.recordPath(logicalName, id)` | Retourne `"/${EntitySetName}(${id})"` pour les liaisons `@odata.bind`. |
| `Metadata.columnOptions(table, column, language?)` | Lit une fois par `table.column` les options d'un choix (`PicklistAttributeMetadata`) ou Oui/Non (`BooleanAttributeMetadata`) et les formate selon `language` (`"en"` \| `"fr"`, défaut : `currentUserLanguage()` ou `"en"`). Exploite les `LocalizedLabels` 1033/1036 avec repli sur `"No"`/`"Yes"` ou `"Non"`/`"Oui"`. Retourne `ColumnOption[]` (`{ value: string; label: string }`, `"false"` puis `"true"` pour Oui/Non). |
| `Metadata.recordOptions(table, filter?, language?)` | Interroge les lignes actives (`statecode eq 0`, combiné à `filter` via `and`) triées par nom croissant. Les noms vides deviennent `"(no name)"` ou `"(sans nom)"`. |
| `Metadata.manyToMany(schemaName)` | Lit `ManyToManyRelationshipMetadata` pour `SchemaName` ; retourne `ManyToManyRelationship \| null` (`null` sur 404). Fournit `Entity1LogicalName`, `Entity2LogicalName`, `Entity1NavigationPropertyName` et `Entity2NavigationPropertyName`. |
| `Metadata.clearCache()` | Vide les caches en mémoire (utile dans les tests unitaires ou après une modification de métadonnées). |

Types exportés : `ColumnOption`, `ManyToManyRelationship`.

## Dialogues et navigation (`navigation.ts`)

| Export | Comportement |
|---|---|
| `DialogText` | `string \| { readonly en: string; readonly fr: string }`, résolu selon `currentUserLanguage()`. |
| `SourceRecord` | `{ table: string; id: string }`. |
| `DialogOptions` | `{ title: DialogText; width?: number; height?: number; extra?: Record<string, string>; unsavedMessage?: DialogText }` — dimensions par défaut `60` × `70` %. |
| `openRecordDialog(formContext, webResourceName, options)` | Pour une commande de formulaire : vérifie que l'enregistrement possède un ID ; sinon affiche `"Enregistrez d’abord l’enregistrement."` / `"Save the record first."` (ou `unsavedMessage`) et s'arrête. Sinon ouvre `webResourceName` en dialogue modal centré (`target: 2, position: 1`) avec `table`, `cleanGuid(id)` et `options.extra`. |
| `openDialog(webResourceName, options)` | Ouvre un dialogue modal centré sans enregistrement source (uniquement `options.extra`). Affiche `openErrorDialog` en cas d'erreur d'ouverture. |
| `openPage(webResourceName, extra?)` | Ouvre `webResourceName` dans la zone principale de l'application (`target: 1`, pleine page). |
| `readDialogData(search = window.location.search)` | Extrait et analyse le paramètre URL `data` en `URLSearchParams`. |
| `readSourceRecord(search?)` | Lit `table` et `id` (nettoyé) depuis `readDialogData(search)` ; lève une erreur si la page a été ouverte sans enregistrement. |
| `openRecord(table, id)` | Ouvre le formulaire principal d'un enregistrement via `Navigation.openForm`. |

## Écritures transactionnelles et annulation (`records.ts`, `batch.ts`)

| Export | Signature / comportement |
|---|---|
| `createThen(table, payload, finish)` | Crée un enregistrement, exécute `await finish(id)`, puis retourne `id`. Si `finish` échoue, supprime l'enregistrement créé et relance `Nothing was saved: <raison>` (ou signale si la suppression de secours a échoué). |
| `associate(target, relationship, related)` | Lie `{ table, id }` aux `{ table, ids }` via une requête `Associate` (sans appel si `related.ids` est vide). |
| `updateRecord(table, id, payload)` | Appelle `getXrm().WebApi.updateRecord` : met à jour uniquement les colonnes de `payload` et échoue si la ligne n'existe pas. |
| `MAX_BATCH_OPERATIONS` | `1000` — limite Dataverse par jeu de modifications `$batch`. |
| `BatchOperation` | `{ kind: "create"; table; payload } \| { kind: "update"; table; id; payload } \| { kind: "delete"; table; id }`. |
| `executeBatch(operations)` | Applique toutes les opérations dans **un seul jeu de modifications atomique** (`executeMultiple`) et retourne les IDs des créations dans l'ordre (`[]` si vide). Refuse toute liste dépassant `1000` opérations afin de ne pas briser l'atomicité. En cas d'échec, rien n'est enregistré et le message indique `Nothing was saved: operation <index 1-based> (<kind>) failed: <message Dataverse>` (ou `(Dataverse did not say which operation failed.)`). |

:::note[Concurrence dans les lots]
Les requêtes natives `Xrm.WebApi.online.executeMultiple` ne permettent pas d'ajouter l'en-tête `If-Match`. Si la protection contre l'écrasement concurrent est critique, relisez `modifiedon` avant de lancer `executeBatch`.
:::

## Utilisateur, langue et environnement (`user.ts`, `environment.ts`, `errors.ts`)

| Export | Détails |
|---|---|
| `ENGLISH_LANGUAGE_ID` | `1033` |
| `FRENCH_LANGUAGE_ID` | `1036` |
| `UserLanguage` | `"en" \| "fr"` |
| `CurrentUser` | `{ id: string; name: string }` |
| `UserRole` | `{ id: string; name: string }` |
| `currentUser()` | `{ id, name }` (`cleanGuid(userId)`) depuis `userSettings` sans appel réseau. |
| `currentUserLanguageId()` | Code LCID de l'utilisateur (`1033` par défaut). |
| `currentUserLanguage()` | Retourne `"fr"` si `currentUserLanguageId() === 1036`, sinon `"en"`. |
| `currentUserRoles()` | Liste `UserRole[]` des rôles (directs et via équipes) depuis `userSettings.roles.get()`. |
| `currentUserHasRole(...names)` | Comparaison insensible à la casse pour règles d'affichage de boutons (les privilèges de table restent le véritable contrôle d'accès). |
| `currentUserRecord(columns)` | Lit des colonnes sur la fiche `systemuser` de l'utilisateur connecté ; retourne `{}` si l'utilisateur n'y a pas droit. |
| `EnvironmentRules` | `{ keywords: string[]; hostNames: string[] }`. |
| `defaultEnvironmentRules` | `{ keywords: ["dev", "test", "tst", "uat", "qa", "sandbox", "sbx", "preview"], hostNames: ["localhost", "127.0.0.1"] }`. |
| `isNonProduction(rules = defaultEnvironmentRules)` | Vrai sur les hôtes locaux ou lorsque l'hôte / `organizationSettings.uniqueName` contient un mot entier de `keywords` (chiffres finaux retirés : `"contoso-dev2"` correspond, `"devonshire"` non). **Sécurisé par défaut** : toute erreur retourne `false`. |
| `errorMessage(error)` | Extrait proprement un message depuis `Error`, une chaîne ou toute autre valeur (`JSON.stringify`). |

## Pages de navigation autonomes (`standaloneClient.ts`, `standaloneLookup.ts`)

Sur une ressource web pleine page ouverte avec `ClientGlobalContext.js.aspx` sans cadre `Xrm` parent, `getXrm()` fournit un client même origine implémentant les opérations requises :

| Opération prise en charge | Comportement |
|---|---|
| `WebApi.retrieveMultipleRecords(table, query?, maxPageSize?)` | Interroge directement le jeu d'entités OData et retourne `{ entities, nextLink, fetchXmlPagingCookie, moreRecords }`. |
| `WebApi.retrieveRecord(table, id, query?)` | Lit une ligne par GUID nettoyé. |
| `WebApi.createRecord(table, body)` | Envoie un POST avec `return=representation`. |
| `WebApi.updateRecord(table, id, body)` | Envoie un PATCH avec `If-Match: *` (échoue si la ligne est absente). |
| `WebApi.deleteRecord(table, id)` | Envoie un DELETE HTTP. |
| `WebApi.online.execute` | Accepte uniquement l'opération `"Associate"` (`$ref`). |
| `WebApi.online.executeMultiple` | Exécute un lot `$batch` atomique (`create`/`update`/`delete`). |
| `Utility.getEntityMetadata(table)` | Lit et met en cache `EntitySetName`, `PrimaryIdAttribute`, `PrimaryNameAttribute` et `DisplayName`. |
| `Utility.lookupObjects({ entityTypes })` | Déclenche `openStandaloneLookup(...)` pour ouvrir `<RecordPicker />` (monté automatiquement par `mountPage`). |
| `Utility.getGlobalContext()` | Retourne le contexte global encapsulé. |

Les noms de tables sont validés par `/^[a-z][a-z0-9_]*$/i` et les identifiants par format UUID (`/^[a-f0-9-]{36}$/i`) avant toute requête.

Exports du pont de recherche dans `standaloneLookup.ts` : `StandaloneLookup`, `standaloneLookupEvent` (`"standalone-record-lookup"`), `openStandaloneLookup(options)`.

## XML et `FeatureSchema` (`xml.ts`, `schema.ts`)

| Export | Détails |
|---|---|
| `XmlNode` | `{ name: string; attributes?: Record<string, string \| number>; children?: XmlNode[] }`. |
| `serializeXml(root)` | Sérialise une arborescence XML via le DOM avec échappement automatique des attributs pour vos requêtes FetchXML. |
| `FeatureSchema` | Contrat de vérification d'une fonctionnalité contre Dataverse (`feature`, `tables`, `choices?`, `records?`, `relationships?`). |

## Exemples

### Création atomique + liaisons N:N (`createThen` + `associate`)

```ts
import { associate, createThen } from "@tc-program-integration/power-kit/core";

const id = await createThen("contoso_callbackrequest", { contoso_topic: "Renouvellement" }, async (newId) => {
  await associate({ table: "contoso_callbackrequest", id: newId }, "contoso_callbackrequest_tag", {
    table: "contoso_tag",
    ids: ["7f3c0e2a-1b2d-4e5f-8a9b-0c1d2e3f4a5b"],
  });
});
```

### Lot tout-ou-rien (`executeBatch`)

```ts
import { executeBatch } from "@tc-program-integration/power-kit/core";

const [createdId] = await executeBatch([
  { kind: "create", table: "contoso_callbackrequest", payload: { contoso_topic: "Renouvellement" } },
  { kind: "update", table: "contoso_visit", id: "2c9e1f0a-5d6b-4a7c-8e9f-1a2b3c4d5e6f", payload: { contoso_status: 2 } },
]);
```

### Filtrage OData sécurisé et FetchXML

```ts
import { lookupValueProperty, odataString, readLookup, serializeXml, textOf } from "@core";

const filterQuery = `?$select=${lookupValueProperty("ownerid")},name&$filter=contains(name,${odataString(userInput)})`;
const owner = readLookup(record, "ownerid");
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

### Commande conditionnelle ouvrant un dialogue

```ts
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

// Dans la page du dialogue
import { readDialogData, readSourceRecord } from "@tc-program-integration/power-kit/core";

const { table, id } = readSourceRecord();
const source = readDialogData().get("source");
```
