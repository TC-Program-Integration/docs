---
title: "Solution Delta"
---

> **Référence.** [TC-Program-Integration/SolutionDelta](https://github.com/TC-Program-Integration/SolutionDelta) (`v0.5.1` + flux CLI, licence MIT) : pousse en quelques secondes les formulaires et vues modifiés dans un dossier de solution dépaqueté avec `pac` sous Git vers dev/test, sans importer la solution complète.

- **Dépôt du greffon :** [TC-Program-Integration/SolutionDelta](https://github.com/TC-Program-Integration/SolutionDelta)
- **Téléchargement / paquet :** [`SolutionDelta-v0.5.1.zip`](https://github.com/TC-Program-Integration/SolutionDelta/releases/latest) · ID NuGet `TCProgramIntegration.SolutionDelta`
- **Compatibilité :** l'interface graphique fonctionne dans XrmToolBox officiel comme dans le fork ; le flux CLI (`xtb run solution-delta`) utilise [TC-Program-Integration/XrmToolBox](/docs/fr/tools/xrmtoolbox-cli/overview/).

## Pourquoi Solution Delta

Importer une solution complète peut prendre plusieurs minutes et altérer l'état des flux. Lorsque seuls des formulaires (`src/Entities/<table>/FormXml/<type>/{id}.xml`) ou des vues (`src/Entities/<table>/SavedQueries/{id}.xml`) changent, Solution Delta s'appuie sur `git diff` depuis un commit de base (`HEAD` par défaut) pour pousser et publier uniquement ces enregistrements en quelques secondes. Il complète [Web Resources Manager](/docs/fr/tools/plugins/web-resources-manager/) et [Flows as Code](/docs/fr/tools/plugins/flows-as-code/).

## Interface guidée en 4 étapes

Espace de travail guidé en 4 étapes (**Choose folder → Check → Review → Push**), avec 5 thèmes (**Theme** / **More > Theme**), pastille de sécurité, vignettes cliquables (*Ready to push*, *Changed on org*, *Other / skipped*, *All changed*), filtres par texte/type, fenêtre de comparaison XML, détails par ligne et barre de progression avec **Stop**.

## Fonctionnement

1. Exécutez `pac solution sync` et validez dans Git : ce commit sert de **base** (ou tout autre commit/étiquette tel que `HEAD~1`).
2. Modifiez vos fichiers XML de formulaires ou vues localement.
3. Lancez l'analyse via `git -c core.quotepath=off diff --name-status --no-renames <base> -- <dossier solution>` (détecte automatiquement `Other/Solution.xml` jusqu'à 3 niveaux).
4. Passez en revue les composants détectés :
   - **Formulaires** : met à jour `systemform.formxml` avec l'élément `<form>`.
   - **Vues** : met à jour `savedquery.fetchxml` et `savedquery.layoutxml`.
5. Poussez les éléments cochés : relit chaque enregistrement juste avant écriture, refuse les cibles gérées ou production, et publie uniquement les tables touchées (`PublishXmlRequest`).

### Structure `pac` attendue

Solution Delta détecte le dossier contenant `Other/Solution.xml` (jusqu'à 3 niveaux) et analyse les fichiers modifiés correspondant à :

```text
<racine-solution>/
├── Other/Solution.xml
└── Entities/
    └── <nom_logique_table>/
        ├── FormXml/
        │   └── main/{<guid-formulaire>}.xml  # Formulaires système (systemform)
        └── SavedQueries/{<guid-vue>}.xml     # Vues enregistrées (savedquery)
```

### États des composants

| État | Signification |
|---|---|
| *Ready to push* | Fichier local modifié depuis la base Git et sûr à pousser |
| *Changed on the organization too* | Modifié aussi côté Dataverse (décoché par défaut ; comparez d'abord le diff XML) |
| *Already on the organization* | Déjà identique côté Dataverse |
| *Nothing to push* | Seules des métadonnées `pac` non fonctionnelles ont changé |
| *Not on the organization* | Nouveau composant absent de Dataverse (à créer d'abord via import de solution) |
| *Managed* / *Use another tool* / *Not supported* | Composant géré, ressource web/flux, ou type non géré par Solution Delta |

## Normalisations XML Dataverse automatiques

- **Vues `<grid>` `object` et `<fetch>` `savedqueryid`** : Dataverse stocke `object` (code d'entité) et `savedqueryid` dans les vues actives, alors que `pac` les omet. Solution Delta les ignore à la comparaison et les réinjecte automatiquement depuis l'enregistrement serveur lors de la poussée pour éviter tout refus Dataverse.
- **Libellés multilingues des formulaires** : Dataverse renvoie uniquement la langue active du lecteur sur `formxml`, tandis que `pac` exporte toutes les langues. La comparaison porte sur les langues communes tout en poussant votre `<form>` multilingue complet.

## Limites de portée

Solution Delta pousse uniquement les **formulaires et vues existants** (`systemform`, `savedquery`). Les tables/colonnes ([Schema as Code](/docs/fr/tools/plugins/schema-as-code/)), ressources web ([Web Resources Manager](/docs/fr/tools/plugins/web-resources-manager/)), flux ([Flows as Code](/docs/fr/tools/plugins/flows-as-code/)), créations et suppressions sortent du périmètre.

## Flux CLI (`xtb run solution-delta`)

Exécutez de manière automatisée ou interactive (`-i`) avec `xtb` (`scan` par défaut) :

```powershell
xtb run solution-delta -- scan --repo C:\repo --offline
xtb run solution-delta -c MyDevOrg -- diff --repo C:\repo --base HEAD~1
xtb run solution-delta -c MyDevOrg -- push --repo C:\repo --env-type dev
```

| Sous-commande | Alias | Connexion requise | Options |
|---|---|---|---|
| `scan` | `plan` | Uniquement sans `--offline` | `-r`, `--repo <dir>` (`.`), `-b`, `--base <ref>` (`HEAD`), `--offline` |
| `diff` | `compare` | Oui | `-r`, `--repo <dir>`, `-b`, `--base <ref>` |
| `push` | `apply` | Oui | `-r`, `--repo <dir>`, `-b`, `--base <ref>`, `--env-type <dev\|prod>` |

Prend en charge `--json`, `--non-interactive` et `--yes` (code `5` si bloqué sur production ou environnement non classé).

## Installation et compilation

- **Installation :** voir [Installer les greffons et règles de sécurité](/docs/fr/tools/plugins/install-and-safety/) pour `SolutionDelta.dll`.
- **Compilation :** `git clone --recurse-submodules https://github.com/TC-Program-Integration/SolutionDelta.git`, puis `dotnet build SolutionDelta.sln -c Release` et `dotnet run --project tools/checks/DeltaChecks.csproj -c Release` (`85` vérifications).
