---
title: "Schema as Code"
---

> **Référence.** [TC-Program-Integration/SchemaAsCode](https://github.com/TC-Program-Integration/SchemaAsCode) (`v0.5.3` + flux CLI, licence MIT) : crée et met à jour tables, colonnes, choix globaux/locaux, raisons de statut, relations et clés alternatives Dataverse à partir de `dist/schema.json` sans passer manuellement par le portail créateur.

- **Dépôt du greffon :** [TC-Program-Integration/SchemaAsCode](https://github.com/TC-Program-Integration/SchemaAsCode)
- **Téléchargement / paquet :** [`SchemaAsCode-v0.5.3.zip`](https://github.com/TC-Program-Integration/SchemaAsCode/releases/latest) · ID NuGet `TCProgramIntegration.SchemaAsCode`
- **Compatibilité :** l'interface graphique fonctionne dans XrmToolBox officiel comme dans le fork ; le flux CLI (`xtb run schema-as-code`) utilise [TC-Program-Integration/XrmToolBox](/docs/fr/tools/xrmtoolbox-cli/overview/).
- **Contrat de schéma :** générez `dist/schema.json` avec [DSL de schéma (`/schema-dsl`)](/docs/fr/tools/libraries/power-kit/schema-dsl/) dans tout projet Node, ou démarrez avec [TC-Program-Integration/Power-Platform-Starter](https://github.com/TC-Program-Integration/Power-Platform-Starter).

## Interface guidée en 4 étapes

Schema as Code propose un flux guidé en 4 étapes (**Get schema → Check → Review → Update**), avec sélecteur **Theme** (5 thèmes + Follow Windows), pastille de sécurité, indicateur de politique de suppression, vignettes de synthèse cliquables (*Ready to push*, *Confirm / delete*, *Blocked / invalid*, *All differences*), filtres par recherche/table, écarts champ par champ (`old -> new`) et journal post-poussée.

## États

| État | Signification | Action |
|---|---|---|
| *Ready* | Prêt à être poussé ; coché par défaut | Pousser les changements cochés |
| *Same* | Déjà identique à Dataverse (masqué sauf si **Show unchanged** est coché) | Aucune |
| *Adopt* | Existe dans Dataverse hors de cette solution | Cocher pour l'ajouter à la solution (sans sous-composants superflus) |
| *Needs confirmation* | Opération irréversible ou appropriation de solution (`ClaimSolution`, comportement date, changement de colonnes d'une clé) | Cocher et taper le nom de l'environnement pour confirmer |
| *Delete candidate* | Présent dans la solution du schéma, absent de `schema.json` | Voir [Suppressions](#suppressions) |
| *Take out of solution* | Absent de `schema.json` mais aussi présent dans une autre solution non gérée | Retire uniquement de cette solution ; rien n'est supprimé |
| *Blocked* | Mutation interdite par Dataverse ou dépendance bloquée | Consulter le volet de détails |
| *Invalid* | Erreur dans `dist/schema.json` | Corriger la source du schéma, recompiler, recharger (`F5`) |

Pour renommer proprement une colonne, déclarez la nouvelle colonne avec `"previously": "<old schema name>"` dans `schema.json` : Schema as Code crée la nouvelle tout en conservant l'ancienne jusqu'à la suppression après migration des données. De plus, les colonnes fichier et image ignorent automatiquement `"searchable": true` car Dataverse impose `IsValidForAdvancedFind = false`.

### Format d'entrée (`dist/schema.json`)

```json
{
  "format": "schema-as-code",
  "formatVersion": 1,
  "generatedBy": "contoso-app 1.0.0",
  "project": { "key": "contoso", "id": "3f9a2c1e-7b4d-4e8a-9c6f-2d1e0b5a8c74" },
  "publisher": { "uniqueName": "contosopublisher", "prefix": "contoso", "optionPrefix": 12345 },
  "solution": { "uniqueName": "contoso_schema", "display": { "1033": "Contoso", "1036": "Contoso" } },
  "languages": [1033, 1036],
  "existing": { "tables": [{ "logicalName": "contact", "primaryId": "contactid", "entitySetName": "contacts" }], "choices": [] },
  "choices": [],
  "tables": [{ "schemaName": "contoso_CallbackRequest", "logicalName": "contoso_callbackrequest", "entitySetName": "contoso_callbackrequests", "ownership": "user", "columns": [] }],
  "relationships": []
}
```

Utilisez [`@tc-program-integration/power-kit/schema-dsl`](/docs/fr/tools/libraries/power-kit/schema-dsl/) (`validate()` + `serialize()`) pour produire `dist/schema.json` automatiquement.

## Ordre d'application

1. Relit Dataverse juste avant d'appliquer afin d'ignorer tout composant modifié entre-temps.
2. Applique dans l'ordre des dépendances : solution / `ClaimSolution`, `Adopt`, choix globaux, tables, colonnes, raisons de statut, relations, clés, mises à jour, `PublishXmlRequest`, puis suppressions confirmées suivies d'une seconde publication.
3. Un échec ignore uniquement les éléments dépendants tout en poursuivant le reste ; **More > Publish again** republie tables et choix sans réappliquer.

Chaque schéma inscrit `Schema as Code: <key> (<id>)` dans la description de sa solution pour éviter toute collision entre schémas.

## Suppressions

Les suppressions sont **désactivées par défaut pour chaque environnement** jusqu'à l'activation via **Deletes: allowed** / **More > Allow deletes here** :

- Seuls les composants personnalisés non gérés appartenant à la solution du schéma et portant le préfixe du projet peuvent être proposés (jamais les composants Microsoft/système ni hors préfixe ; ceux partagés avec une autre solution non gérée sont simplement retirés de cette solution).
- Avant toute suppression, l'outil compte les lignes contenant réellement des données (nombre exact ou `50,000+`) et exige la **saisie exacte du nom de l'environnement**.

## Règles de sécurité

Refuse la production, les environnements libellés `PROD` et tout environnement où la solution du schéma est gérée. Exige que toutes les langues déclarées dans `schema.json` soient activées dans Dataverse. N'exécute aucun script du dépôt : il lit uniquement `dist/schema.json`. Voir [Installer les greffons et règles de sécurité](/docs/fr/tools/plugins/install-and-safety/).

## Flux CLI (`xtb run schema-as-code`)

Exécutez de manière automatisée ou interactive (`-i`) avec `xtb` (`validate` par défaut) :

```powershell
xtb run schema-as-code -- validate --repo C:\repo
xtb run schema-as-code -c MyDevOrg -- scan --repo C:\repo
xtb run schema-as-code -c MyDevOrg -- push --repo C:\repo --env-type dev
```

| Sous-commande | Alias | Connexion requise | Options |
|---|---|---|---|
| `validate` | — | Non | `-r`, `--repo <dir>` (`.`) |
| `scan` | `plan` | Oui | `-r`, `--repo <dir>` |
| `push` | `apply` | Oui | `-r`, `--repo <dir>`, `-d`, `--allow-deletes`, `--include "<nom>;<nom>"`, `--env-type <dev\|prod>` |

`--include` coche aussi les changements nommés (par nom ou chemin) : un *Adopt* ou une suppression, jamais cochés par défaut, peuvent ainsi être poussés sans la fenêtre. Une suppression exige toujours `--allow-deletes` et la confirmation saisie (`--confirm-text <environnement>`).

Prend en charge `--json`, `--non-interactive` et `--yes`. En mode non interactif, l'absence de `--env-type dev`, `--env-type prod`, les suppressions sans `-d`, ou des éléments `NeedsConfirmation` sans `--yes` échouent sûrement (code `5`).

## Installation et compilation

- **Installation :** voir [Installer les greffons et règles de sécurité](/docs/fr/tools/plugins/install-and-safety/) pour `SchemaAsCode.dll`.
- **Compilation :** `git clone --recurse-submodules https://github.com/TC-Program-Integration/SchemaAsCode.git`, puis `dotnet build SchemaAsCode.sln -c Release -m:1` et `dotnet run --project tools/checks/SchemaChecks.csproj -c Release` (`131` vérifications).
