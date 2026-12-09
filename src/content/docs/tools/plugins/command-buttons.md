---
title: "Command Buttons"
---

> **Reference.** [TC-Program-Integration/CommandButtons](https://github.com/TC-Program-Integration/CommandButtons) (`v1.5.2` + CLI workflow, MIT license): creates or updates Dataverse modern command bar buttons (`appaction`) from a `dist/deploy.json` manifest instead of editing them by hand in the command designer.

- **Plugin repository:** [TC-Program-Integration/CommandButtons](https://github.com/TC-Program-Integration/CommandButtons)
- **Download / package:** [`CommandButtons-v1.5.2.zip`](https://github.com/TC-Program-Integration/CommandButtons/releases/latest) · NuGet ID `TCProgramIntegration.CommandButtons`
- **Compatibility:** GUI works in upstream XrmToolBox and the fork; CLI workflow (`xtb run command-buttons`) uses [TC-Program-Integration/XrmToolBox](/docs/tools/xrmtoolbox-cli/overview/).
- **Using `Power-Platform-Starter`?** [TC-Program-Integration/Power-Platform-Starter](https://github.com/TC-Program-Integration/Power-Platform-Starter) generates `dist/deploy.json` automatically during `pnpm build`.

## Guided 4-step UI

Command Buttons guides deployment in four steps (**Get buttons → Target & check → Review → Publish**), with the **Theme** toggle (5 themes + Follow Windows), environment chip, **Help** (`F1`), **More**, clickable summary tiles (*To create*, *To update*, *Blocked / issues*, *All buttons*), filter strip (`Ctrl+F`), **Group by** (`Feature`, `Table`, `State`, `None`), column sorting, persistent selection ticks across filter/regroup changes, and a side-by-side comparison pane (`In the app now` vs `In deploy.json`).

## What it reads

Pick your project folder (or `dist` directly), the target **model-driven app**, and the **unmanaged solution** where new buttons are added (all remembered per environment). Each entry inside `deploy.json`'s `commands` array defines:

- Required: `uniqueName`, `label`, `table`, `location` (`form`, `grid`, `maingrid`, or `main grid`), `library` (JavaScript web resource name), `function`, and `parameters`.
- Optional: `feature`, `icon`, `tooltip`, `sequence` (plus optional top-level `prefix` and `webResources` validation).

Web resources must be pushed first (with [Web Resources Manager](/docs/tools/plugins/web-resources-manager/), or uploaded manually); Command Buttons only creates and updates `appaction` rows.

### Input format (`dist/deploy.json`)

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

## States

| State | Meaning | Action |
|---|---|---|
| *Missing* | No button with that `uniqueName` in the target app | **Publish selected** creates it in your solution |
| *Up to date* | Already matches `deploy.json` | None needed |
| *Different* | One or more compared fields differ (old -> new) | **Publish selected** updates only changed fields |
| *Web resource missing* | `library` does not exist in Dataverse yet | Push web resources, then reload (`F5`) |
| *Table missing* | Logical table name not found | Fix `table` in config, rebuild, reload |
| *Problem in deploy.json* | Invalid manifest entry, duplicate `uniqueName`, or unknown parameter format | Fix manifest, rebuild, reload |
| *Blocked* | Managed button, or `uniqueName` is used by another app/table/global command | Modify at source, or change `uniqueName` |

## Publish selected

1. Opens a preview showing every button to create or update, field by field.
2. Re-reads Dataverse right before writing; buttons modified externally since scan are skipped.
3. Creates missing `appaction` rows with `SolutionUniqueName`, updates changed fields on existing ones (and adds them to the solution via `AddSolutionComponentRequest` if missing), then publishes the app once via `PublishXmlRequest`.

Never deletes buttons and refuses production environments (and any environment labelled `PROD` in XrmToolBox).

## How a button is mapped

| `deploy.json` field | Dataverse `appaction` mapping |
|---|---|
| `uniqueName` | `uniquename` (create only) and `name` |
| `label` | `buttonlabeltext` |
| `table` | `context` = `1` (Entity), `contextvalue` = logical name, `contextentity` lookup |
| `location` | `form` = `0` (Form), `grid` / `maingrid` = `1` (Main grid) |
| `library`, `function` | `onclickeventjavascriptwebresourceid`, `onclickeventjavascriptfunctionname` |
| `parameters` | `onclickeventjavascriptparameters` |
| `sequence`, `icon`, `tooltip` | `sequence` (`100` on create when omitted; designer ordering preserved), `fonticon`, `buttontooltiptitle` + `buttontooltipdescription` |

### Parameter format fallback

Microsoft does not publicly document the full numeric enum in `onclickeventjavascriptparameters`. Command Buttons defaults to `PrimaryControl` = `{"type":5}` and `SelectedControl` = `{"type":12}` and accepts raw objects like `{"type":5}` verbatim. If a button runs without receiving context, create one reference button in the command designer and use **Copy parameter format from a command...** in Command Buttons to capture and reuse the environment's exact payload format locally.

## Unique names

`uniqueName` is stored verbatim. Because Dataverse enforces `uniquename` uniqueness across apps, any name already used by another app displays as *Blocked* — pick a distinct `uniqueName` (or adjust `function`/`table`).

## CLI (`xtb run command-buttons`)

Run headlessly or interactively (`-i`) with `XrmToolBox.Cli.exe` (`xtb`). Omitting a subcommand runs `validate` by default:

```powershell
xtb run command-buttons -- validate --repo C:\repo
xtb run command-buttons -c MyDevOrg -- plan --repo C:\repo --app my_app
xtb run command-buttons -c MyDevOrg -- publish --repo C:\repo --app my_app --solution MySol
```

| Subcommand | Aliases | Requires connection | Options |
|---|---|---|---|
| `validate` | — | No | `-r`, `--repo <dir>` (default `.`) |
| `plan` | `scan` | Yes | `-r`, `--repo <dir>`, `-a`, `--app <name\|id>` |
| `publish` | `push`, `apply` | Yes | `-r`, `--repo <dir>`, `-a`, `--app <name\|id>`, `-s`, `--solution <name\|id>`, `--env-type <dev\|prod>` |

Supports `--json` / `--format json`, `--non-interactive`, and `--yes`, exiting `5` if blocked on production or unclassified non-interactive environments.

## Install and build

- **Install:** see [Install plugins & shared safety rules](/docs/tools/plugins/install-and-safety/) to extract `CommandButtons.dll`.
- **Build from source:** clone with submodules (`git clone --recurse-submodules https://github.com/TC-Program-Integration/CommandButtons.git`), provide `XrmToolBox.Extensibility.dll` from [TC-Program-Integration/XrmToolBox](/docs/tools/xrmtoolbox-cli/overview/), then run `dotnet build CommandButtons.sln -c Release` and `dotnet run --project tools/mono-checks/CommandChecks.csproj -c Release` (`128` checks).
