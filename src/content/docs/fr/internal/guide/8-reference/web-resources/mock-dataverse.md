---
title: "Dataverse simulé"
---

> **Référence.** Le faux objet `Xrm` utilisé par l'aperçu et les tests : son format de données, ce qu'il
> prend en charge et les fonctions d'aide aux tests qui s'appuient dessus.

## Fichiers

| Fichier | Rôle |
|---|---|
| `tools/preview/mock-xrm.js` | le faux objet `Xrm` (sa recherche de lignes et son filtrage sont dans `mock-query.js`) |
| `tools/preview/mock-filter.js` | lit le `$filter` OData comme Dataverse (comparaisons, `contains`/`startswith`/`endswith`, `and`/`or`/`not`, crochets) ; un filtre qu'il ne peut pas lire lève une erreur |
| `tools/preview/mock-metadata.mjs` | répond aux requêtes de métadonnées Web API (`EntityDefinitions`, choix, relations) |
| `tools/preview/mock-data.json` | données pour l'aperçu ; modifiez-le librement |
| `test/fixtures/mock-data.json` | données pour les tests ; modifiez-le uniquement avec les tests |
| `test/helpers/mockDataverse.ts` | fonctions d'aide aux tests unitaires |
| `test/e2e/helpers/featurePage.ts` | aide aux tests navigateur |

## Format du fichier de données

```json
{
  "user": { "id": "11111111-1111-1111-1111-111111111111", "fullname": "Preview User" },
  "sources": ["account", "contact"],
  "tables": {
    "account": {
      "nameField": "name",
      "records": [
        { "accountid": "a1000000-0000-0000-0000-000000000001", "name": "Air Test Ltd." },
        { "accountid": "a1000000-0000-0000-0000-000000000009", "name": "Closed", "statecode": 1 }
      ]
    },
    "task": { "nameField": "subject", "idField": "activityid", "entitySet": "tasks", "records": [] }
  },
  "choices": {
    "task.prioritycode": [[0, "Low"], [1, "Normal"], [2, "High"]],
    "isactive": "boolean"
  },
  "relationships": {
    "prefix_table1_table2": {
      "Entity1LogicalName": "prefix_table1", "Entity2LogicalName": "prefix_table2",
      "Entity1NavigationPropertyName": "prefix_table1_table2s", "Entity2NavigationPropertyName": "prefix_table2_table1s"
    }
  }
}
```

| Clé | Signification |
|---|---|
| `user` | l'utilisateur connecté (nécessite aussi un enregistrement `systemuser` pour lire ses colonnes) ; `languageId` (facultatif, `1033` par défaut ; `1036` pour le français) définit `userSettings.languageId` ; `roles` (`[{ "id", "name" }]`) est ce que retourne `currentUserRoles()`, vide par défaut |
| `previewUsers` | facultatif : utilisateurs que la liste **Preview as** de la barre d'aperçu permet de sélectionner (`[{ "id", "fullname", "languageId"? }]`) ; le changement rouvre la page sous cet utilisateur |
| `sources` | tables à partir desquelles l'aperçu propose d'ouvrir une page |
| `tables.<t>.nameField` | colonne de nom principal |
| `tables.<t>.idField` | clé primaire, `<t>id` par défaut |
| `tables.<t>.entitySet` | nom de jeu d'entités, `<t>s` par défaut |
| `tables.<t>.displayName` | nom complet facultatif de la table (`"Account"` ou `{ "en": "Account", "fr": "Compte" }`), retourné dans `EntityDefinitions` (`LocalizedLabels` 1033/1036) |
| `tables.<t>.records` | lignes ; une recherche est `{ "id": ..., "name": ... }` ; une ligne est active sauf `"statecode": 1` |
| `choices` | `"table.column"` (ou `"column"` pour toutes les tables) : `[[value, "Label", "French label"?], ...]` (ou `[value, { "en": "...", "fr": "..." }]`), ou `"boolean"` pour Oui/Non (`Yes`/`No` et `Oui`/`Non`) |
| `relationships` | définitions N:N retournées par `Metadata.manyToMany` : les deux noms logiques et les deux noms de propriétés de navigation (une définition sans eux est incomplète) |

Dans la barre d'aperçu, **Language** (`English (1033)` / `Français (1036)`, ou `&lang=fr` dans l'adresse) change le `languageId` de l'utilisateur Dynamics simulé et recharge la page, et **No source record** (ou `&hub=1` dans l'adresse) ouvre la page sans
enregistrement source, comme une page de navigation ouverte depuis le menu de l'application.

## Ce que prend en charge la simulation

| Domaine | Pris en charge |
|---|---|
| `Xrm.WebApi` | `retrieveRecord`, `retrieveMultipleRecords`, `createRecord`, `updateRecord`, `deleteRecord`, `online.execute` (Associate, Disassociate), `online.executeMultiple` (requêtes de création, mise à jour et suppression, telles que les envoie `executeBatch`) |
| Options de requête | `$select`, `$top`, `$orderby` (une colonne, `asc`/`desc`), `$filter` avec des conditions `eq` / `ne` jointes par `and` |
| FetchXML (`?fetchXml=`) | `attribute`, `order`, pagination `count` / `page` (avec `moreRecords`), jointures `link-entity` internes et externes, filtres `and` / `or` imbriqués avec des conditions `eq`, `ne`, `null`, `not-null` ; tout le reste échoue au lieu de retourner des lignes non filtrées |
| `Xrm.Utility` | `getGlobalContext` (URL cliente, nom d'organisation `local-preview`, utilisateur), `getEntityMetadata` |
| `Xrm.Navigation` | `openAlertDialog`, `openConfirmDialog`, `openErrorDialog`, `openForm`, `navigateTo` |
| Requêtes de métadonnées | type d'attribut, options de choix et Oui/Non, définitions de relations N:N |

Non simulés : autres opérateurs de filtre (ils sont **ignorés**, donc un filtre sur `contains` retourne
toutes les lignes), rôles de sécurité, plugiciels, règles métier, colonnes calculées, validation côté serveur.
Les écritures ne sont pas sauvegardées par défaut : les lectures continuent de retourner les données du fichier. Un test ou une démo qui doit relire ce que la page a écrit définit d'abord `window.mockPersist = true` (l'utilitaire de test unitaire et les tests navigateur le font sur la page hôte), ou le fichier de données comporte `"persist": true` (l'hôte le définit d'après le fichier, comme le fait `pnpm dev` pour ce projet) ; alors les créations, mises à jour et suppressions modifient les données en mémoire jusqu'au rechargement de la page. Une valeur `<column>@odata.bind` devient la recherche portant le nom de la ligne cible, une ligne créée reçoit `createdon`, et une mise à jour qui définit `statecode` est vue par les filtres `statecode eq 0` ultérieurs.

## Écritures et alertes enregistrées

Les créations, mises à jour, suppressions, Associate/Disassociate, `openForm` et `navigateTo` sont enregistrés dans
l'ordre sous la forme `{ type, table, id, payload }`. Les alertes et dialogues d'erreur sont enregistrés sous forme de texte.
L'aperçu affiche les deux dans son panneau de journal et dans le terminal.

Pour faire échouer une opération, définissez un échec par nom d'opération (`createRecord`, `updateRecord`,
`deleteRecord`, `Associate`, ...) avec les aides ci-dessous. `executeMultiple` échoue dans son ensemble (rien n'est appliqué),
comme un jeu de modifications Dataverse.

## Fonctions d'aide aux tests unitaires

Depuis `test/helpers/mockDataverse.ts` :

| Aide | Rôle |
|---|---|
| `installMockDataverse(edit?)` | installe `window.Xrm` sur une copie neuve du jeu de données de test ; `edit(data)` peut d'abord le modifier. Retourne `dv`. |
| `dv.writes()` | les écritures enregistrées |
| `dv.alerts()` | les alertes et dialogues d'erreur affichés |
| `dv.fail({ createRecord: "Network error" })` | fait en sorte que ces opérations lèvent une erreur |
| `dv.data` | les données utilisées |
| `openWithRecord(table, id)` | définit l'URL qu'un dialogue reçoit de `openRecordDialog` ; appelez-la avant `render(<Page />)` |
| `loadFixture()` | une copie neuve des données de référence |
| `Ids` | identifiants d'enregistrements dans les données de test (`user`, `account`, `otherAccount`, `closedAccount`, `contact`) |

Pour agir sur une page rendue, utilisez React Testing Library (`render`, `screen`, `userEvent`) ; voir [écrire des tests](/docs/fr/internal/guide/4-build/test-and-check/01-write-tests/#2-tester-létat-et-la-page-sur-le-simulateur).

## Aide aux tests navigateur

`new FeaturePage(page, "<feature>")` depuis `test/e2e/helpers/featurePage.ts` :

| Méthode | Rôle |
|---|---|
| `open({ table, id })` | ouvre la fonctionnalité dans l'aperçu pour cet enregistrement et attend que Enregistrer soit activé |
| `field(id)` | un localisateur à l'intérieur de l'iframe de la page |
| `fill(id, text)`, `select(id, label)`, `click(id)` | actions utilisateur |
| `writes()`, `alerts()` | ce que la page a écrit et affiché |

Les dialogues du navigateur (alertes, confirmations) sont acceptés automatiquement.
