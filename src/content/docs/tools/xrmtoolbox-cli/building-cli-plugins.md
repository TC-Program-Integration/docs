---
title: "Building CLI-enabled plugins"
sidebar:
  label: "Build CLI plugins"
---

> **For:** XrmToolBox plugin authors adding headless or interactive CLI support to existing or new plugins. **Result:** a single plugin DLL that runs in upstream desktop XrmToolBox and exposes rich `xtb run <command>` workflows in `XrmToolBox.Cli.exe`.

`XrmToolBox.Extensibility` provides two ways to expose CLI commands. **Use Option A (export metadata)** if you distribute a single DLL to users on both upstream `MscrmTools/XrmToolBox` and `TC-Program-Integration/XrmToolBox`.

## Option A: Upstream-compatible metadata pattern (recommended)

Standard upstream XrmToolBox scans `Plugins/*.dll` using MEF. If an exported `IXrmToolBoxPlugin` class implements an interface from the fork (`IXrmToolBoxCliPlugin`) directly in its inheritance list, an older upstream XrmToolBox binary that lacks that type could fail to load the export.

To stay 100% compatible with both hosts:

1. Keep your exported plugin class inheriting only `PluginBase` / implementing `IXrmToolBoxPlugin`.
2. Add `[ExportMetadata("CliCommandName", "<slug>")]` and `[ExportMetadata("CliWorkflowType", "<Namespace.WorkflowClass>")]` on the plugin class.
3. Implement your CLI workflow on a separate static class marked `[PartNotDiscoverable]`.

```csharp
using System.ComponentModel.Composition;
using XrmToolBox.Extensibility;
using XrmToolBox.Extensibility.Interfaces;

namespace SamplePlugin
{
    [Export(typeof(IXrmToolBoxPlugin)),
     ExportMetadata("Name", "Sample Tool"),
     ExportMetadata("Description", "Example plugin with GUI and CLI"),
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
                Description = "Inspect target environment",
                RequiresConnection = true,
                Options = new[]
                {
                    new CliOptionDescriptor { Name = "repo", ShortName = "r", ValueName = "dir", DefaultValue = "." }
                }
            }
        };

        public static Task<int> ExecuteAsync(CliExecutionContext context, CancellationToken ct)
        {
            // Implement headless command and return an ExitCode (0 = success)
            return Task.FromResult(0);
        }

        // Optional: enables `xtb run sample-tool -i`
        public static Task<int> RunInteractiveAsync(CliExecutionContext context, CancellationToken ct)
        {
            return ExecuteAsync(context, ct);
        }
    }
}
```

`CliPluginResolver.TryResolve` looks up static methods `GetCommands` (or `GetCliCommands`), `ExecuteAsync` (or `ExecuteCliAsync`), and optional `RunInteractiveAsync`. When compiled against the fork's `XrmToolBox.Extensibility.dll`, the `TC-Program-Integration/XrmToolBox` host resolves those delegates into CLI commands, while upstream XrmToolBox simply ignores the extra MEF metadata and loads the WinForms plugin as usual.

## Option B: Direct interfaces

For plugins targeting the CLI fork exclusively, implement `IXrmToolBoxCliPlugin` (or `IXrmToolBoxInteractiveCliPlugin`) directly on your plugin class:

- `string CliCommandName { get; }`
- `IReadOnlyList<CliCommandDescriptor> GetCliCommands()`
- `Task<int> ExecuteCliAsync(CliExecutionContext context, CancellationToken cancellationToken)`
- `Task<int> RunInteractiveAsync(CliExecutionContext context, CancellationToken cancellationToken)` (on `IXrmToolBoxInteractiveCliPlugin`)

## `CliExecutionContext`

The host populates `CliExecutionContext` before calling your handler:

| Member | Purpose |
|---|---|
| `Service`, `ConnectionDetail` | Primary `IOrganizationService` and metadata (null when `RequiresConnection = false`) |
| `AdditionalConnections` | Secondary connections passed via `--additional-connection` |
| `Command`, `Options`, `Arguments`, `RawPayload` | Subcommand name, parsed `--key value` options (`GetOption`, `GetFlag`), positional args, and `/data:` payload |
| `IsJsonOutput`, `OutputFormat`, `Quiet`, `Verbose` | Output mode flags (`--json` / `--format`, `-q`, `-v`) |
| `NonInteractive`, `AutoConfirm` | Automation safety flags (`--non-interactive`, `--yes`) |
| `Interaction` | `ICliInteraction` host UI service for tables, diffs, JSON objects, and prompts |
| `EnsureConnectedAsync(...)`, `SwitchConnectionAsync(...)` | Connect or switch Dataverse organizations mid-session |
| `GetSafeEnvironmentName(...)` | Display name suitable for dev/test confirmation prompts |

## `ICliInteraction` helpers

Instead of writing raw stdout strings that break `--format json`, use `context.Interaction`:

- **Structured & formatted output**: `WriteNotice(severity, message)`, `WritePanel(title, content)`, `WriteTable(headers, rows)`, `WriteDiff(title, oldText, newText)`, `WriteObject(jsonPayload, tableFields)`.
- **Progress & input**: `ReportProgress(message, percent)`, `PromptText(...)`, `PromptSecret(...)`.
- **Confirmations**: `Confirm(...)`, `ConfirmWithText(..., expectedText, ...)` (for high-risk deletes requiring typed environment confirmation), `ConfirmList(...)`, `SelectOne(...)`, `SelectMany(...)`.

:::caution[Fail closed in non-interactive mode]
When `context.NonInteractive` is `true`, never silently default a risky decision. Require explicit flags (such as `--env-type dev`, `--allow-deletes`, or `--allow-repo-build`) and return exit code `5` if the safety condition is not met.
:::

## Building against the fork

Point your `.csproj` at `XrmToolBox.Extensibility.dll` built from [TC-Program-Integration/XrmToolBox](https://github.com/TC-Program-Integration/XrmToolBox) (with `<Private>false</Private>` so you do not ship host DLLs in your plugin folder). All five open-source plugins in the catalog include working MSBuild targets and `CliWorkflow` classes you can use as templates.
