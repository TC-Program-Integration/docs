---
title: "API Core (packages/power-kit/core)"
sidebar:
  label: "API Core"
---

> **Référence.** Chaque fonction du socle partagé (`@core`). Importez-les depuis `"@core"`.
> Chacune possède un test unitaire dans `test/unit/core/`.

## Xrm et identifiants (`xrm.ts`)

| Fonction | Utilisation |
|---|---|
| `getXrm()` | L'API cliente, depuis la page ou son cadre parent (dialogues). Lorsque ni l'un ni l'autre ne possède d'objet Xrm natif mais que la page dispose de `GetGlobalContext` (une page de navigation chargée avec `ClientGlobalContext.js.aspx`), elle retourne plutôt le client autonome décrit ci-dessous. Lève un message explicite sinon. |
| `cleanGuid(id)` | Supprime `{}` et met en minuscules, afin que les identifiants issus des formulaires, des recherches et de la Web API soient égaux à la comparaison. |
| `sameGuid(a, b)` | Compare deux identifiants quelles que soient leurs accolades ou leur casse. |

## Valeurs de la Web API (`webApi.ts`)

| Fonction | Utilisation |
|---|---|
| `DataRecord` | Le type d'un enregistrement provenant de la Web API : `Record<string, unknown>`. |
| `readLookup(record, "ownerid")` | `{ id, name }` d'une recherche tirée d'un enregistrement récupéré (sélectionnez `_ownerid_value`), ou `null`. |
| `textOf(record, property)` | Une propriété texte, `""` lorsqu'elle est absente ou n'est pas du texte. |
| `lookupValueProperty("ownerid")` | `"_ownerid_value"`, la propriété à inclure dans `$select`. |
| `formattedValue(record, property)` | Le texte affiché d'un choix, d'une recherche ou d'une date. |
| `bindPath(entitySet, id)` | `"/accounts(<id>)"` pour `<nav>@odata.bind`. Préférez `Metadata.recordPath`, qui trouve le nom de jeu d'entités. |
| `odataString(value)` | Une valeur mise entre guillemets et échappée pour `$filter`. Utilisez-la toujours pour les saisies utilisateur. |
| `getJson<T>(path, version?)` | Requête GET sur un chemin sous `/api/data/<version>/` que `Xrm.WebApi` n'encapsule pas (métadonnées). Version par défaut `WEB_API_VERSION` (`"v9.2"`). Lève `WebApiError`, qui porte le code HTTP `status`. |

## Métadonnées (`metadata.ts`), mises en cache par page

| Fonction | Utilisation |
|---|---|
| `Metadata.entity(table)` | Nom de jeu d'entités, colonne de clé primaire et colonne de nom principal. |
| `Metadata.recordPath(table, id)` | La valeur `@odata.bind` avec le véritable nom de jeu d'entités (`task` → `tasks`, pluriels personnalisés...). |
| `Metadata.columnOptions(table, column, language?)` | Options d'une colonne Choix, Statut ou Oui/Non, dans l'ordre de la colonne, en `language` (`"en"` ou `"fr"`, par défaut : `currentUserLanguage()`). Lit `LocalizedLabels` (1033/1036) depuis une seule requête de métadonnées mise en cache, avec repli sur `UserLocalizedLabel` et `"No"`/`"Yes"` ou `"Non"`/`"Oui"`. |
| `Metadata.recordOptions(table, filter?, language?)` | Enregistrements actifs sous forme d'options (id, nom principal), triés par nom ; les lignes sans nom utilisent `"(no name)"` ou `"(sans nom)"`. |
| `Metadata.manyToMany(schemaName)` | La définition d'une relation N:N, ou `null` lorsqu'elle n'existe pas. Elle contient les noms logiques des deux tables et les deux noms de propriétés de navigation (`Entity1NavigationPropertyName`, `Entity2NavigationPropertyName`), ceux utilisés dans `$expand`. |
| `Metadata.clearCache()` | Oublie ce qui a été mis en cache (tests, ou après un changement de métadonnées dans la même session). |

## Dialogues et navigation (`navigation.ts`)

| Fonction | Utilisation |
|---|---|
| `openRecordDialog(formContext, webResource, { title, width, height, extra, unsavedMessage })` | Depuis une commande : ouvre la page comme fenêtre modale centrée pour l'enregistrement du formulaire, à `width` x `height` pour cent de la fenêtre (60 x 70 par défaut). `title` et `unsavedMessage` acceptent une chaîne simple ou `{ en, fr }` (`DialogText`), résolue avec `currentUserLanguage()`. Demande d'abord d'enregistrer un nouvel enregistrement (par défaut `"Save the record first."` / `"Enregistrez d’abord l’enregistrement."`). Se résout à la fermeture du dialogue. |
| `openDialog(webResource, { title, width, height, extra })` | Depuis une commande sans enregistrement, p. ex. un bouton de grille qui agit sur toutes les lignes : ouvre la page comme fenêtre modale centrée avec uniquement les valeurs `extra` (`title` accepte `DialogText`). La page les lit avec `readDialogData()` ; `readSourceRecord()` lève une erreur dans ce cas. Se résout à la fermeture du dialogue. |
| `openPage(webResource, extra?)` | Ouvre la page en pleine page dans la zone principale de l'application, et non en dialogue (un calendrier, un tableau). La page lit les valeurs `extra` avec `readDialogData()`. Une page qui ne peut pas être ouverte est signalée à l'utilisateur dans sa langue Dynamics. |
| `readSourceRecord()` | Dans la page : le `{ table, id }` pour lequel elle a été ouverte. |
| `readDialogData()` | Dans la page : toutes les valeurs passées, y compris `extra`, sous forme d'`URLSearchParams`. |
| `openRecord(table, id)` | Ouvre le formulaire d'un enregistrement (p. ex. celui qui vient d'être créé). |

## Écriture (`records.ts`)

| Fonction | Utilisation |
|---|---|
| `createThen(table, payload, finish)` | Crée un enregistrement, exécute les écritures complémentaires dans `finish(id)` et retourne le nouvel identifiant. Si `finish` échoue, supprime à nouveau l'enregistrement et lève une erreur ; le message indique si la suppression a fonctionné. |
| `associate({ table, id }, relationship, { table, ids })` | Lie des enregistrements via une relation N:N (nom de schéma) en une seule requête. Ne fait rien pour un tableau `ids` vide. |
| `updateRecord(table, id, payload)` | Modifie uniquement les colonnes présentes dans `payload`. Échoue lorsque l'enregistrement n'existe pas ; n'en crée jamais un nouveau. |
| `executeBatch(operations)` | Applique plusieurs écritures en **une seule transaction Dataverse (tout ou rien)** et retourne les identifiants des lignes créées, dans l'ordre des opérations `create`. Voir ci-dessous. |

`executeBatch` accepte une liste de `BatchOperation` : `{ kind: "create", table, payload }`,
`{ kind: "update", table, id, payload }` ou `{ kind: "delete", table, id }`. Elles sont envoyées dans un seul
jeu de modifications (`Xrm.WebApi.online.executeMultiple`), de sorte que si une opération échoue, rien n'est enregistré et
l'erreur indique `Nothing was saved: operation 1 (update) failed: <Dataverse message>`. Lorsque
Dataverse ne précise pas quelle opération a échoué, le message se termine par `"(Dataverse did not say which operation failed.)"`.
Un lot contient au plus **1000 opérations** (`MAX_BATCH_OPERATIONS`,
la limite de Dataverse) ; davantage est refusé avec une erreur et n'est jamais scindé, car deux requêtes
ne seraient plus atomiques. Une liste vide retourne `[]` sans requête. Les opérations s'exécutent dans
l'ordre de la liste. Il n'y a pas de concurrence optimiste (`If-Match`) : les objets de requête natifs ne prennent pas
en charge les en-têtes, donc un appelant qui ne doit pas écraser une modification plus récente relit d'abord les lignes et compare
`modifiedon`.

## Erreurs (`errors.ts`)

| Fonction | Utilisation |
|---|---|
| `errorMessage(error)` | Le texte de tout ce qui est levé : la propriété `message` d'une erreur, une chaîne telle quelle, tout le reste en JSON. Utilisez-la dans chaque `catch (error)`. |

## L'utilisateur et l'environnement (`user.ts`, `environment.ts`)

| Fonction | Utilisation |
|---|---|
| `currentUser()` | `{ id, name }` tirés du contexte client, sans requête. |
| `currentUserLanguageId()` / `currentUserLanguage()` | Le code de langue Dynamics de l'utilisateur connecté (`1033` par défaut, `1036` pour le français ; constantes `ENGLISH_LANGUAGE_ID` et `FRENCH_LANGUAGE_ID`) et `"en"` ou `"fr"` (`UserLanguage`), tirés du contexte client. |
| `currentUserRoles()` | `[{ id, name }]` : les rôles de sécurité de l'utilisateur (y compris ceux issus de ses équipes), tirés du contexte client, sans requête. |
| `currentUserHasRole(...names)` | `true` lorsque l'utilisateur détient au moins un des rôles nommés (insensible à la casse). Utilisez-la dans la règle d'activation d'une commande pour afficher un bouton à certains rôles seulement ; les privilèges sur la table demeurent le véritable contrôle d'accès. |
| `currentUserRecord(columns)` | Colonnes du propre enregistrement `systemuser` de l'utilisateur, ou `{}` lorsqu'il ne peut pas le lire. |
| `isNonProduction(rules?)` | Vrai dans une organisation hors production, selon des mots entiers de l'hôte et du nom unique de l'organisation (`contoso-dev2` correspond, `devonshire` non), ainsi que sur `localhost` (l'aperçu). Échoue en mode fermé : toute erreur signifie production. Utilisez-la pour n'afficher les utilitaires de test que là où c'est sûr. |
| `defaultEnvironmentRules` | Les mots recherchés : `dev`, `test`, `tst`, `uat`, `qa`, `sandbox`, `sbx`, `preview` ; hôtes `localhost`, `127.0.0.1`. Passez vos propres `{ keywords, hostNames }` pour les modifier. |

## FeatureSchema (`schema.ts`)

Le type du `schema.ts` d'une fonctionnalité ; voir [fichiers de fonctionnalité](/docs/fr/guide/8-reference/web-resources/feature-files/#schemats).

## Client autonome (`standaloneClient.ts`)

`getXrm()` retourne ce client pour une page de navigation sans Xrm parent. Il envoie des requêtes Web
API de même origine sous l'identité de l'utilisateur connecté, et n'implémente que ces opérations (tout le reste
est absent) :

| Opération | Utilisation |
|---|---|
| `WebApi.retrieveMultipleRecords(table, query, maxPageSize)` | `{ entities, nextLink, fetchXmlPagingCookie, moreRecords }` : les valeurs de pagination proviennent de la réponse FetchXML (`moreRecords`, le témoin de pagination) ou OData (`nextLink`). |
| `WebApi.retrieveRecord(table, id, query)` | Un enregistrement par identifiant. |
| `WebApi.createRecord(table, body)` | Crée un enregistrement et retourne `{ id, entityType }`. |
| `WebApi.updateRecord(table, id, body)` | Met à jour un enregistrement avec `PATCH` et `If-Match: *`, afin qu'un enregistrement manquant produise une erreur et non un nouvel enregistrement. |
| `WebApi.deleteRecord(table, id)` | Supprime un enregistrement. |
| `WebApi.online.execute` | L'opération `Associate` uniquement, pour un lien N:N (`$ref`). Toute autre opération lève une erreur. |
| `WebApi.online.executeMultiple(requests)` | Exactement un jeu de modifications composé de requêtes de création, mise à jour et suppression, envoyé en une seule requête `$batch` (`standaloneBatch.ts`), donc tout ou rien. Utilisé par `executeBatch` ; tout le reste lève une erreur. |
| `Utility.getEntityMetadata(table)` | Le nom de jeu d'entités ainsi que les colonnes de clé primaire et de nom principal, mis en cache par page. |
| `Utility.lookupObjects({ entityTypes })` | Ouvre le sélecteur d'enregistrement pour la première table ; se résout avec l'enregistrement choisi, ou `[]`. |
| `Utility.getGlobalContext()` | Le contexte à partir duquel le client a été construit. |

Il rejette tout nom de table qui ne contient pas uniquement des lettres, des chiffres et `_`, ainsi que tout identifiant d'enregistrement qui n'est pas un GUID
(les accolades sont d'abord retirées), avant toute requête.

## Recherche autonome (`standaloneLookup.ts`)

| Exportation | Utilisation |
|---|---|
| `openStandaloneLookup(options)` | Déclenche un événement `standalone-record-lookup` pour l'hôte monté et se résout avec le `Xrm.LookupValue[]` choisi (`[]` lors d'une annulation ou lorsqu'une recherche plus récente la remplace). Rejette avec `"The record picker is not available. Refresh the page."` lorsqu'aucun hôte ne répond. |
| `StandaloneLookup` | Le détail de l'événement : `table`, `info`, `base`, `request` et `resolve(records)`. |
| `standaloneLookupEvent` | Le nom de l'événement, `"standalone-record-lookup"`. |

L'hôte qui répond à l'événement est `StandaloneLookupHost` dans [Composants UI](/docs/fr/guide/8-reference/web-resources/ui-components/#pages-autonomes),
que `mountPage` monte toujours.

## XML (`xml.ts`)

| Exportation | Utilisation |
|---|---|
| `XmlNode` | Un élément structuré : `{ name, attributes?, children? }`, où un attribut est une chaîne ou un nombre. |
| `serializeXml(root)` | Sérialise un arbre `XmlNode` en chaîne de caractères, avec les valeurs d'attributs échappées. Utilisez-la pour le FetchXML au lieu de la concaténation de chaînes. |

## Ajouter au socle

`serializeXml(root)` sérialise du FetchXML structuré avec des attributs échappés. Les pages autonomes
utilisent `openStandaloneLookup(options)` pour demander la sélection d'un seul enregistrement à l'hôte de recherche React
installé par `mountPage` ; le socle ne contient aucun composant React.

Règles dans [conventions](/docs/fr/guide/8-reference/project/conventions/#le-socle-core) : aucun nom de table du projet, un commentaire de documentation indiquant
quand l'utiliser, un test unitaire, exporté depuis `index.ts` et une ligne sur cette page.
Le socle ignore tout de React ou du DOM ; les composants de formulaire se trouvent dans [Composants UI](/docs/fr/guide/8-reference/web-resources/ui-components/).

## Exemples

Les noms de tables et les identifiants sont fictifs. Chaque exemple utilise les signatures ci-dessus.

**Créer un enregistrement et ses écritures de suivi.** `createThen` annule la création si `finish` échoue :

```ts
import { createThen, associate } from "@core";

const id = await createThen("pidev_callbackrequest", { pidev_topic: "Renouvellement" }, async (newId) => {
  await associate({ table: "pidev_callbackrequest", id: newId }, "pidev_callbackrequest_tag", {
    table: "pidev_tag",
    ids: ["7f3c0e2a-1b2d-4e5f-8a9b-0c1d2e3f4a5b"],
  });
});
```

**Plusieurs écritures, tout ou rien.** `executeBatch` envoie une seule transaction. Si une opération échoue, rien n'est enregistré, et l'erreur nomme l'opération :

```ts
import { executeBatch } from "@core";

const [newId] = await executeBatch([
  { kind: "create", table: "pidev_callbackrequest", payload: { pidev_topic: "Renouvellement" } },
  { kind: "update", table: "pidev_visit", id: "2c9e1f0a-5d6b-4a7c-8e9f-1a2b3c4d5e6f", payload: { pidev_status: 2 } },
]);
// newId est l'identifiant de la ligne créée. Un échec affiche :
// "Nothing was saved: operation 2 (update) failed: <message Dataverse>"
```

Un lot accepte au plus 1000 opérations. Découpez un travail plus grand en plusieurs lots, sachant que chaque lot est atomique, et non l'ensemble du travail.

**Filtrer avec une saisie utilisateur.** Mettez toujours la saisie entre guillemets avec `odataString`, jamais par concaténation :

```ts
import { odataString } from "@core";

const term = texteSaisi; // vient de l'utilisateur
const query = `?$select=pidev_callbackrequestid,pidev_topic&$filter=contains(pidev_topic,${odataString(term)})`;
// Une apostrophe saisie, comme dans O'Brien, devient 'O''Brien' et ne peut pas modifier la requête.
```

**Lire une recherche depuis un enregistrement récupéré.** Sélectionnez la propriété `_<nom>_value`, puis lisez-la avec `readLookup` :

```ts
import { lookupValueProperty, readLookup, textOf } from "@core";

const select = `$select=${lookupValueProperty("ownerid")},name`; // "_ownerid_value"
// ...récupérez l'enregistrement avec ce select, puis :
const owner = readLookup(record, "ownerid"); // { id, name } ou null
const name = textOf(record, "name");
```

**Afficher une commande à certains rôles seulement.** Utilisez `currentUserHasRole` dans la règle d'activation du bouton. Les rôles de sécurité de la table décident toujours de ce que l'utilisateur peut modifier :

```ts
import { currentUserHasRole } from "@core";

export function canSeeEscalate(): boolean {
  return currentUserHasRole("System Administrator", "Customer Service Manager");
}
```

**Ouvrir une boîte de dialogue avec des valeurs, et les lire dans la boîte.** L'appelant envoie les valeurs dans `extra`. La page les lit avec `readDialogData()` :

```ts
// Dans la commande (formContext vient du formulaire) :
import { openRecordDialog } from "@core";

await openRecordDialog(formContext, "pidev_callback_dialog_page.html", {
  title: { en: "Callback request", fr: "Demande de rappel" },
  width: 50,
  height: 60,
  extra: { source: "contact" },
});

// Dans la page de la boîte de dialogue :
import { readDialogData, readSourceRecord } from "@core";

const source = readSourceRecord();           // { table, id } de l'enregistrement d'où la boîte a été ouverte
const from = readDialogData().get("source"); // "contact"
```
