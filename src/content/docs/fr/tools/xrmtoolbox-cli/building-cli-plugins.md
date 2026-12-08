---
title: "Créer des greffons CLI"
sidebar:
  label: "Créer des greffons CLI"
---

> **Pour :** auteurs de greffons XrmToolBox souhaitant exposer des commandes CLI en plus de l'interface graphique. **Résultat :** une seule DLL compatible avec XrmToolBox officiel et avec `xtb run <commande>` sous `XrmToolBox.Cli.exe`.

`XrmToolBox.Extensibility` propose deux approches. **Choisissez l'option A (métadonnées d'exportation)** si vous distribuez une DLL unique aux utilisateurs d'amont (`MscrmTools/XrmToolBox`) et du fork CLI.

## Option A : modèle par métadonnées compatible amont (recommandé)

XrmToolBox officiel analyse `Plugins/*.dll` avec MEF. Si une classe exportée (`IXrmToolBoxPlugin`) implémente directement une interface du fork (`IXrmToolBoxCliPlugin`), un hôte amont dépourvu de cette interface risque d'ignorer l'exportation.

Pour préserver une compatibilité totale :

1. Gardez votre classe exportée dérivant uniquement de `PluginBase` / `IXrmToolBoxPlugin`.
2. Ajoutez `[ExportMetadata("CliCommandName", "<slug>")]` et `[ExportMetadata("CliWorkflowType", "<Namespace.WorkflowClass>")]`.
3. Placez la logique CLI dans une classe statique distincte décorée avec `[PartNotDiscoverable]`.

```csharp
using System.ComponentModel.Composition;
using XrmToolBox.Extensibility;
using XrmToolBox.Extensibility.Interfaces;

namespace SamplePlugin
{
    [Export(typeof(IXrmToolBoxPlugin)),
     ExportMetadata("Name", "Sample Tool"),
     ExportMetadata("Description", "Greffon d'exemple GUI + CLI"),
     ExportMetadata("SmallImageBase64", "..."),
     ExportMetadata("BigImageBase64", "..."),
     ExportMetadata("BackgroundColor", "#FFFFFF"),
     ExportMetadata("PrimaryFontColor", "#000000"),
     ExportMetadata("SecondaryFontColor", "#555555"),
     ExportMetadata("CliCommandName", "sample-tool"),
     ExportMetadata("CliWorkflowType", "SamplePlugin.SampleCliWorkflow")]
    public class SamplePlugin : PluginBase
    {
        public override IXrmToolBoxPluginControl GetControl() => new SampleControl();
    }

    [PartNotDiscoverable]
    internal static class SampleCliWorkflow
    {
        public static IReadOnlyList<CliCommandDescriptor> GetCommands() => new[]
        {
            new CliCommandDescriptor
            {
                Name = "scan",
                Description = "Analyser l'environnement cible",
                RequiresConnection = true,
                Options = new[]
                {
                    new CliOptionDescriptor { Name = "repo", ShortName = "r", ValueName = "dir", DefaultValue = "." }
                }
            }
        };

        public static Task<int> ExecuteAsync(CliExecutionContext context, CancellationToken ct)
        {
            return Task.FromResult(0);
        }

        // Facultatif : active `xtb run sample-tool -i`
        public static Task<int> RunInteractiveAsync(CliExecutionContext context, CancellationToken ct)
        {
            return ExecuteAsync(context, ct);
        }
    }
}
```

`CliPluginResolver.TryResolve` recherche les méthodes statiques `GetCommands` (ou `GetCliCommands`), `ExecuteAsync` (ou `ExecuteCliAsync`) et facultativement `RunInteractiveAsync`. Le fork résout ces délégués en commandes CLI, tandis que XrmToolBox officiel ignore les métadonnées supplémentaires et charge l'écran WinForms normalement.

## Option B : interfaces directes

Pour un greffon ciblant exclusivement le fork CLI, implémentez directement `IXrmToolBoxCliPlugin` (ou `IXrmToolBoxInteractiveCliPlugin`) sur votre classe de greffon : `CliCommandName`, `GetCliCommands()`, `ExecuteCliAsync(...)` et `RunInteractiveAsync(...)`.

## `CliExecutionContext`

| Membre | Rôle |
|---|---|
| `Service`, `ConnectionDetail` | `IOrganizationService` principal et métadonnées (`null` si `RequiresConnection = false`) |
| `AdditionalConnections` | Connexions secondaires passées via `--additional-connection` |
| `Command`, `Options`, `Arguments`, `RawPayload` | Sous-commande, options analysées (`GetOption`, `GetFlag`), arguments et charge `/data:` |
| `IsJsonOutput`, `OutputFormat`, `Quiet`, `Verbose` | Drapeaux de formatage (`--json` / `--format`, `-q`, `-v`) |
| `NonInteractive`, `AutoConfirm` | Drapeaux d'automatisation (`--non-interactive`, `--yes`) |
| `Interaction` | Service `ICliInteraction` pour tableaux, diffs, JSON et confirmations |
| `EnsureConnectedAsync(...)`, `SwitchConnectionAsync(...)` | Ouvrir ou changer de connexion en cours d'exécution |
| `GetSafeEnvironmentName(...)` | Libellé d'environnement sûr pour les invites de confirmation |

## Service `ICliInteraction`

Utilisez `context.Interaction` plutôt que d'écrire directement sur `Console.Out` afin de préserver le format `--json` :

- **Sorties structurées** : `WriteNotice`, `WritePanel`, `WriteTable`, `WriteDiff`, `WriteObject`.
- **Progression et saisie** : `ReportProgress`, `PromptText`, `PromptSecret`.
- **Confirmations** : `Confirm`, `ConfirmWithText` (saisie du nom d'environnement avant action destructrice), `ConfirmList`, `SelectOne`, `SelectMany`.

:::caution[Échec sécuritaire en mode non interactif]
Lorsque `context.NonInteractive` vaut `true`, exigez des drapeaux explicites (`--env-type dev`, `--allow-deletes`, `--allow-repo-build`) et retournez le code de sortie `5` plutôt que de supposer un accord implicite.
:::

## Compilation contre le fork

Référencez `XrmToolBox.Extensibility.dll` issu de [TC-Program-Integration/XrmToolBox](https://github.com/TC-Program-Integration/XrmToolBox) avec `<Private>false</Private>` pour éviter d'inclure les DLL hôtes dans votre dossier `Plugins`. Les cinq greffons du catalogue contiennent des configurations MSBuild et des classes `CliWorkflow` prêtes à servir de modèle.
