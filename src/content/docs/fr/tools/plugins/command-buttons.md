---
title: "Command Buttons"
---

> **Référence.** [TC-Program-Integration/CommandButtons](https://github.com/TC-Program-Integration/CommandButtons) (`v1.5.2` + flux CLI, licence MIT) : crée ou met à jour les boutons modernes de barre de commandes Dataverse (`appaction`) depuis `dist/deploy.json` plutôt qu'à la main dans le concepteur de commandes.

- **Dépôt du greffon :** [TC-Program-Integration/CommandButtons](https://github.com/TC-Program-Integration/CommandButtons)
- **Téléchargement / paquet :** [`CommandButtons-v1.5.2.zip`](https://github.com/TC-Program-Integration/CommandButtons/releases/latest) · ID NuGet `TCProgramIntegration.CommandButtons`
- **Compatibilité :** l'interface graphique fonctionne dans XrmToolBox officiel comme dans le fork ; le flux CLI (`xtb run command-buttons`) utilise [TC-Program-Integration/XrmToolBox](/docs/fr/tools/xrmtoolbox-cli/overview/).
- **Vous utilisez `Power-Platform-Starter` ?** [TC-Program-Integration/Power-Platform-Starter](https://github.com/TC-Program-Integration/Power-Platform-Starter) génère `dist/deploy.json` automatiquement lors de `pnpm build`.

## Interface guidée en 4 étapes

Command Buttons déploie en quatre étapes (**Get buttons → Target & check → Review → Publish**), avec bascule **Theme** (5 thèmes + Follow Windows), pastille d'environnement, aide (`F1`), vignettes de synthèse (*To create*, *To update*, *Blocked / issues*, *All buttons*), barre de filtre (`Ctrl+F`), regroupement **Group by** (`Feature`, `Table`, `State`, `None`), tri par colonnes, sélection persistante et volet côte à côte (`In the app now` vs `In deploy.json`).

## Entrées lues

Sélectionnez le dossier du projet (ou directement `dist`), l'**application pilotée par modèle** cible et la **solution non gérée** (mémorisés par environnement). Chaque objet du tableau `commands` de `deploy.json` définit :

- Requis : `uniqueName`, `label`, `table`, `location` (`form`, `grid`, `maingrid` ou `main grid`), `library` (ressource web JS), `function` et `parameters`.
- Facultatifs : `feature`, `icon`, `tooltip`, `sequence` (ainsi que `prefix` et `webResources` au niveau racine pour validation).

Poussez les ressources web d'abord (avec [Web Resources Manager](/docs/fr/tools/plugins/web-resources-manager/) ou manuellement) : Command Buttons gère uniquement les enregistrements `appaction`.

### Format d'entrée (`dist/deploy.json`)

```json
{
  "prefix": "contoso",
  "webResources": [
    { "name": "contoso_quick_task_command.js", "file": "dist/contoso_quick_task_command.js", "type": "js" }
  ],
  "commands": [
    {
      "feature": "quick-task",
      "uniqueName": "contoso_quicktask_open_account",
      "label": "Quick task",
      "table": "account",
      "location": "form",
      "library": "contoso_quick_task_command.js",
      "function": "QuickTask.open",
      "parameters": ["PrimaryControl"]
    }
  ]
}
```

## États

| État | Signification | Action |
|---|---|---|
| *Missing* | Aucun bouton avec ce `uniqueName` dans l'application | **Publish selected** le crée dans la solution |
| *Up to date* | Correspond déjà à `deploy.json` | Aucune |
| *Different* | Au moins un champ comparé diffère (ancien -> nouveau) | **Publish selected** met à jour les champs modifiés |
| *Web resource missing* | La ressource `library` est absente de Dataverse | Poussez les ressources web puis rechargez (`F5`) |
| *Table missing* | Nom logique de table introuvable | Corrigez `table`, recompilez, rechargez |
| *Problem in deploy.json* | Entrée invalide, doublon de `uniqueName` ou format de paramètre inconnu | Corrigez le manifeste, recompilez, rechargez |
| *Blocked* | Bouton géré ou `uniqueName` utilisé par une autre application/table/commande | Modifiez à la source ou changez `uniqueName` |

## Publier la sélection

1. Affiche un aperçu détaillé de chaque création ou modification.
2. Relit Dataverse juste avant d'écrire afin d'ignorer toute commande modifiée en parallèle.
3. Crée les nouveaux `appaction` avec `SolutionUniqueName`, met à jour les champs modifiés, ajoute à la solution si nécessaire (`AddSolutionComponentRequest`), puis publie l'application une seule fois (`PublishXmlRequest`).

Ne supprime jamais de bouton et refuse la production (ainsi que tout environnement libellé `PROD`).

## Correspondance `appaction`

| Champ `deploy.json` | Mapping Dataverse `appaction` |
|---|---|
| `uniqueName` | `uniquename` (création) et `name` |
| `label` | `buttonlabeltext` |
| `table` | `context` = `1` (Entity), `contextvalue` = nom logique, lookup `contextentity` |
| `location` | `form` = `0` (Form), `grid` / `maingrid` = `1` (Main grid) |
| `library`, `function` | `onclickeventjavascriptwebresourceid`, `onclickeventjavascriptfunctionname` |
| `parameters` | `onclickeventjavascriptparameters` |
| `sequence`, `icon`, `tooltip` | `sequence` (`100` par défaut à la création ; ordre du concepteur préservé), `fonticon`, `buttontooltiptitle` + `buttontooltipdescription` |

### Format des paramètres

Microsoft ne documente pas les valeurs numériques internes de `onclickeventjavascriptparameters`. Command Buttons utilise `PrimaryControl` = `{"type":5}` et `SelectedControl` = `{"type":12}` (et accepte tout objet brut tel que `{"type":5}` tel quel). En cas d'écart sur un environnement, créez un bouton témoin dans le concepteur de commandes puis utilisez **Copy parameter format from a command...** pour réutiliser exactement sa signature.

## Noms uniques

Le `uniqueName` est utilisé tel quel. Comme Dataverse impose l'unicité de `uniquename` entre applications, un nom déjà pris ailleurs apparaît *Blocked* : choisissez un `uniqueName` distinct (ou ajustez `function`/`table`).

## Flux CLI (`xtb run command-buttons`)

Exécutez en ligne de commande ou interactivement (`-i`) avec `xtb` (`validate` par défaut) :

```powershell
xtb run command-buttons -- validate --repo C:\repo
xtb run command-buttons -c MyDevOrg -- plan --repo C:\repo --app my_app
xtb run command-buttons -c MyDevOrg -- publish --repo C:\repo --app my_app --solution MySol
```

| Sous-commande | Alias | Connexion requise | Options |
|---|---|---|---|
| `validate` | — | Non | `-r`, `--repo <dir>` (`.`) |
| `plan` | `scan` | Oui | `-r`, `--repo <dir>`, `-a`, `--app <name\|id>` |
| `publish` | `push`, `apply` | Oui | `-r`, `--repo <dir>`, `-a`, `--app <name\|id>`, `-s`, `--solution <name\|id>`, `--env-type <dev\|prod>` |

Prend en charge `--json`, `--non-interactive` et `--yes` (code de sortie `5` si bloqué sur production ou environnement non classé).

## Installation et compilation

- **Installation :** consultez [Installer les greffons et règles de sécurité](/docs/fr/tools/plugins/install-and-safety/) pour installer `CommandButtons.dll`.
- **Compilation :** `git clone --recurse-submodules https://github.com/TC-Program-Integration/CommandButtons.git`, puis `dotnet build CommandButtons.sln -c Release` et `dotnet run --project tools/mono-checks/CommandChecks.csproj -c Release` (`128` vérifications).
