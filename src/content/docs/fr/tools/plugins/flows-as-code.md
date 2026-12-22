---
title: "Flows as Code"
---

> **Référence.** [TC-Program-Integration/FlowsAsCode](https://github.com/TC-Program-Integration/FlowsAsCode) (`v1.10.3` + flux CLI, licence MIT) : éditer, comparer, extraire, pousser, créer, activer/désactiver et inspecter les flux infonuagiques Dataverse d'une solution à partir de fichiers JSON locaux, sans exporter ni importer de solution.

- **Dépôt du greffon :** [TC-Program-Integration/FlowsAsCode](https://github.com/TC-Program-Integration/FlowsAsCode)
- **Téléchargement / paquet :** [`FlowsAsCode-v1.10.3.zip`](https://github.com/TC-Program-Integration/FlowsAsCode/releases/latest) · ID NuGet `TCProgramIntegration.FlowsAsCode`
- **Compatibilité :** l'interface graphique fonctionne dans XrmToolBox officiel comme dans le fork ; le flux CLI (`xtb run flows-as-code`) utilise [TC-Program-Integration/XrmToolBox](/docs/fr/tools/xrmtoolbox-cli/overview/).
- **Vous utilisez `Power-Platform-Starter` ?** [TC-Program-Integration/Power-Platform-Starter](https://github.com/TC-Program-Integration/Power-Platform-Starter) maintient `flows.links.json` automatiquement via `pnpm flows:build` (ou utilisez l'aide autonome [`update_links()`](/docs/fr/tools/libraries/power-flowkit/building-and-packaging/) de `power-flowkit`).

## Interface guidée en 4 étapes

Flows as Code structure le travail en 4 étapes (**Load flows → Local files → Review & edit → Push**), avec sélecteur **Theme** (5 thèmes + Follow Windows), pastille de sécurité d'environnement, aide (`F1`), menu **More**, vignettes de synthèse cliquables (*Changed locally*, *With errors*, *In sync*, *All flows*) et onglets **Flows** / **Runs**.

## Onglet Flows

| Action | Effet |
|---|---|
| **Load flows** | **Flows of a solution...** ou **All cloud flows of the organization**. Rouvre la dernière solution à la connexion ; liste les solutions récentes. |
| **Folder...** | Dossier du dépôt contenant les JSON de flux et `flows.links.json`. |
| clic droit > **Link to an existing file...** | Lie un flux à un fichier JSON existant du dossier (`out/<key>/flow.json`). |
| **Save to folder** | Écrit les définitions Dataverse sous forme de `<flow name>.json` indentés, propose de lier les fichiers existants et met à jour `flows.links.json`. |
| **Push changes** | Valide, compile si configuré, vérifie les conflits serveur et pousse les flux cochés (ci-dessous). |
| **More > Create new flows...** | Crée les flux de `flows.links.json` absents de Dataverse ainsi que leurs prérequis manquants (ci-dessous). |
| **More > Connection references in solution...** | Inspecte et associe les références de connexion non liées (réutilisation ou ouverture dans Power Apps). |
| **More > Turn on ticked flows** / **Turn off ticked flows** | Active ou désactive en lot les flux cochés après vérification des références de connexion. |
| **Compare** | Comparaison ligne par ligne contre Dataverse (fenêtre `XrmTools.UI` ou outil externe). |
| **Refresh from disk** | Relit tous les fichiers liés après un `git pull` ou changement de branche. |
| clic droit > **Add to solution...** / **Remove from this solution** | Gère l'appartenance aux solutions non gérées (ci-dessous). |
| **Settings** | **Build command...**, **Build folder...**, **Editor command...**, **Compare tool...**, **Forget environment answers**. |

Les chemins de `flows.links.json` restent confinés à l'intérieur du dossier lié. L'indentation et les fins de ligne sont ignorées lors de la détection de changements, et un observateur surveille automatiquement les sauvegardes (**Watching N file(s)**).

### Format du fichier de liens (`flows.links.json`)

```json
{
  "buildCommand": "uv run python build.py",
  "flows": [
    {
      "file": "out/OverdueTasks/flow.json",
      "id": "9b898176-5724-5bb8-8793-4f4962f3f13e",
      "name": "Overdue task reminder",
      "description": "Envoie un rappel pour les tâches échues."
    }
  ]
}
```

- `file` est relatif au dossier contenant `flows.links.json`.
- `buildCommand` (facultatif) s'exécute avant les poussées après approbation (par défaut `pnpm flows:build` dans `Power-Platform-Starter`).
- `description` (facultatif) définit la description lors de **Create new flows...**.

## Ce que fait une poussée

```mermaid
sequenceDiagram
  actor Dev as Vous
  participant X as Flows as Code
  participant F as flows/out/KEY/flow.json
  participant O as Dataverse (dev ou test)
  Dev->>X: Push changes
  X->>F: buildCommand, puis vérifier JSON
  X->>O: Relire le flux : modifié sur le serveur ?
  alt Modifié par quelqu'un d'autre
    X-->>Dev: Décoché, comparer d'abord
  else Inchangé
    X->>O: Désactiver le flux
    X->>O: Mettre à jour la définition
    X->>O: Réactiver le flux
    X-->>Dev: Poussé (ou avertissement si resté OFF)
  end
```

- **Compiler d'abord** : exécute `buildCommand` depuis `flows.links.json` après approbation initiale (annule la poussée si la compilation échoue).
- **Vérifications préalables** : JSON valide, déclencheur présent, références `runAfter` valides et chaque connecteur déclaré dans `connectionReferences`.
- **Désactiver → mettre à jour → réactiver** : les flux actifs sont désactivés avant la mise à jour de `clientdata` puis réactivés ; les flux désactivés restent désactivés. En cas d'échec à la réactivation, le rapport signale clairement le flux **OFF**.
- **Détails d'erreur** : extrait les codes Dataverse `0x...` et Power Automate (`BadRequest`, `InvalidOpenApiFlow`, `InvalidRequestContent`).

## Créer de nouveaux flux

**More > Create new flows...** crée dans la solution chargée les flux de `flows.links.json` absents de l'organisation (créés **désactivés** avec les identifiants déterministes du fichier de liens) :

1. Les **variables d'environnement** manquantes sont créées d'après les paramètres du flux.
2. Les **références de connexion** manquantes sont créées et liées automatiquement si possible depuis `.flows/connections.<env>.json`, `flows.links.json` ou des références existantes du même connecteur.
3. Le champ `"description"` éventuel est appliqué au flux et **Also add to other solutions...** ajoute le tout aux autres solutions choisies.

## Solutions d'un flux

Un flux peut appartenir à plusieurs solutions non gérées sans copie ni perte d'historique :

- **Add to solution...** ajoute les flux sélectionnés (et par défaut leurs références de connexion et variables d'environnement existantes) à d'autres solutions non gérées, sans appeler « ajouter les composants requis ».
- **Remove from this solution** retire uniquement le flux de la solution chargée (refusé s'il s'agit de sa dernière solution).

## Onglet Runs

Lit les exécutions récentes dans la table Dataverse `flowrun` (lecture seule, fonctionne sur tout environnement y compris production) :

| Élément | Détails |
|---|---|
| **Colonnes** | Flow, Status, Start, Duration, Trigger, Error code, Error message (5 000 plus récentes max) |
| **Filtres** | **All runs** / **Failed only**, **Last N days** (`1`, `3`, `7`, `14`, `28`, `60`), **Failed first** |
| **Actions** | Double-clic ouvre l'exécution dans Power Automate ; clic droit > **Copy error** (`Ctrl+C`) copie les diagnostics |

## Flux CLI (`xtb run flows-as-code`)

Exécutez de manière automatisée ou interactive (`-i`) avec `XrmToolBox.Cli.exe` (`xtb`). Sans sous-commande, `validate` s'exécute par défaut :

```powershell
xtb run flows-as-code -- validate --folder C:\repo\flows
xtb run flows-as-code -c MyDevOrg -- list --folder C:\repo\flows --solution MySol
xtb run flows-as-code -c MyDevOrg -- push --folder C:\repo\flows --solution MySol --build
```

| Sous-commande | Alias | Connexion requise | Options |
|---|---|---|---|
| `validate` | — | Non | `-f`, `--folder <dir>` (`.`) |
| `list` | `scan`, `status` | Oui | `-f`, `--folder <dir>`, `-s`, `--solution <name\|all>` |
| `diff` | `compare` | Oui | `-f`, `--folder <dir>`, `-s`, `--solution <name\|all>` |
| `pull` | `save` | Oui | `-f`, `--folder <dir>`, `-s`, `--solution <name\|all>`, `--overwrite` |
| `push` | `apply` | Oui | `-f`, `--folder <dir>`, `-s`, `--solution <name\|all>`, `--build`, `--allow-repo-build`, `--env-type <dev\|prod>` |
| `create` | `new` | Oui | `-f`, `--folder <dir>`, `-s`, `--solution <name>`, `--env-type <dev\|prod>`, `--flow "<nom>;<nom>"` |
| `turn-on` | `enable` | Oui | `-f`, `--folder <dir>`, `-s`, `--solution <name\|all>`, `--env-type <dev\|prod>`, `--flow "<nom>;<nom>"` |
| `turn-off` | `disable` | Oui | `-f`, `--folder <dir>`, `-s`, `--solution <name\|all>`, `--env-type <dev\|prod>`, `--flow "<nom>;<nom>"` |

`create` est **Create new flows...** sans la fenêtre : il crée, désactivés, les flux de `flows.links.json` absents de la solution, après leurs variables d'environnement et références de connexion manquantes. Une nouvelle référence de connexion est liée à une connexion qu'utilisent les autres références du même connecteur, en sautant celles que vous ne pouvez pas utiliser ; si aucune ne convient, elle est créée sans connexion. `--flow` limite `create`, `turn-on` et `turn-off` aux flux nommés, choisis sans invite.

Prend en charge `--json`, `--non-interactive` et `--yes`, avec échec sécuritaire (code `5`) si `--env-type` est manquant ou vaut `prod`, si `buildCommand` n'est pas autorisé via `--allow-repo-build`, ou si `pull` tente d'écraser des modifications locales sans `--overwrite`.

## Installation et compilation

- **Installation :** consultez [Installer les greffons et règles de sécurité](/docs/fr/tools/plugins/install-and-safety/) pour installer `FlowsAsCode.dll`.
- **Compilation :** clonez avec les sous-modules (`git clone --recurse-submodules https://github.com/TC-Program-Integration/FlowsAsCode.git`), compilez [TC-Program-Integration/XrmToolBox](/docs/fr/tools/xrmtoolbox-cli/overview/) pour fournir `XrmToolBox.Extensibility.dll`, puis exécutez `dotnet build FlowsAsCode.sln -c Release` et `dotnet run --project tools/checks/FlowChecks.csproj -c Release`.
