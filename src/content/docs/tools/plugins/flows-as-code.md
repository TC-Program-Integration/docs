---
title: "Flows as Code"
---

> **Reference.** [TC-Program-Integration/FlowsAsCode](https://github.com/TC-Program-Integration/FlowsAsCode) (`v1.10.3` + CLI workflow, MIT license): edit, diff, pull, push, create, toggle, and inspect Dataverse solution cloud flows from local JSON files without exporting and importing a solution.

- **Plugin repository:** [TC-Program-Integration/FlowsAsCode](https://github.com/TC-Program-Integration/FlowsAsCode)
- **Download / package:** [`FlowsAsCode-v1.10.3.zip`](https://github.com/TC-Program-Integration/FlowsAsCode/releases/latest) · NuGet ID `TCProgramIntegration.FlowsAsCode`
- **Compatibility:** GUI works in upstream XrmToolBox and the fork; CLI workflow (`xtb run flows-as-code`) uses [TC-Program-Integration/XrmToolBox](/docs/tools/xrmtoolbox-cli/overview/).
- **Using `Power-Platform-Starter`?** [TC-Program-Integration/Power-Platform-Starter](https://github.com/TC-Program-Integration/Power-Platform-Starter) maintains `flows.links.json` automatically via `pnpm flows:build` (or use standalone `power-flowkit` [`update_links()`](/docs/tools/libraries/power-flowkit/building-and-packaging/)).

## Guided 4-step UI

Flows as Code organizes work into a 4-step guided workspace (**Load flows → Local files → Review & edit → Push**), with a **Theme** switcher (5 themes + Follow Windows), environment safety chip, **Help** (`F1`), **More** menu, clickable summary tiles (*Changed locally*, *With errors*, *In sync*, *All flows*), and live **Flows** / **Runs** tabs.

## Flows tab

| Action | Does |
|---|---|
| **Load flows** | **Flows of a solution...** or **All cloud flows of the organization**. Reopens the last solution on connect; lists recent solutions. |
| **Folder...** | Select the local folder containing flow JSON files and `flows.links.json`. |
| right-click > **Link to an existing file...** | Bind a cloud flow to an existing JSON file in the folder (such as `out/<key>/flow.json`). |
| **Save to folder** | Writes Dataverse definitions as formatted `<flow name>.json` files, offers to link matching existing files, and updates `flows.links.json`. |
| **Push changes** | Validates, optionally builds, checks for concurrent server edits, and updates ticked flows (below). |
| **More > Create new flows...** | Creates flows listed in `flows.links.json` that do not exist yet in Dataverse, plus missing prerequisites (below). |
| **More > Connection references in solution...** | Inspects and binds unbound connection references (reusing existing connections or opening Power Apps). |
| **More > Turn on ticked flows** / **Turn off ticked flows** | Bulk activates or deactivates selected flows one by one after validating connection references. |
| **Compare** | Line diff against Dataverse (`XrmTools.UI` compare form or external diff tool). |
| **Refresh from disk** | Reloads every linked file (for example after a `git pull` or branch switch). |
| right-click > **Add to solution...** / **Remove from this solution** | Manage unmanaged solution membership for flows (below). |
| **Settings** | **Build command...**, **Build folder...**, **Editor command...**, **Compare tool...**, **Forget environment answers**. |

Paths in `flows.links.json` are normalized and restricted inside the linked folder. Indentation and line-ending changes are ignored when detecting modifications; saved files trigger an automatic file watcher (**Watching N file(s)**).

### Links file format (`flows.links.json`)

```json
{
  "buildCommand": "uv run python build.py",
  "flows": [
    {
      "file": "out/OverdueTasks/flow.json",
      "id": "9b898176-5724-5bb8-8793-4f4962f3f13e",
      "name": "Overdue task reminder",
      "description": "Emails owners of overdue open tasks."
    }
  ]
}
```

- `file` is relative to the folder containing `flows.links.json`.
- `buildCommand` (optional) runs before pushes once approved (in `Power-Platform-Starter`, this defaults to `pnpm flows:build`).
- `description` (optional) sets the flow description when **Create new flows...** provisions a new workflow in Dataverse.

## What one push does

```mermaid
sequenceDiagram
  actor Dev as You
  participant X as Flows as Code
  participant F as flows/out/KEY/flow.json
  participant O as Dataverse (dev or test)
  Dev->>X: Push changes
  X->>F: buildCommand, then check JSON
  X->>O: Re-read flow: changed on server?
  alt Changed by someone else
    X-->>Dev: Unticked, compare first
  else Unchanged
    X->>O: Turn flow off
    X->>O: Update definition
    X->>O: Turn flow back on
    X-->>Dev: Pushed (or warning if flow remains OFF)
  end
```

- **Build first**: runs the allow-once `buildCommand` in `flows.links.json` (aborts on build failure).
- **Pre-push checks**: valid JSON, trigger present, `runAfter` references valid sibling actions, and every connector declared in `connectionReferences`.
- **Off → update → on**: active flows are deactivated before updating `clientdata` and turned back on afterward; inactive flows stay off. Failures while turning back on clearly report the flow as **OFF**.
- **Error details**: error notices capture Dataverse `0x...` codes and Power Automate codes (`BadRequest`, `InvalidOpenApiFlow`, `InvalidRequestContent`) with copyable diagnostics.

## Create new flows

**More > Create new flows...** (or Step 4 **Create new flows...**) creates flows declared in `flows.links.json` whose ID is missing from the organization inside the loaded solution (created **off**, keeping deterministic IDs across environments):

1. Missing **environment variables** are created from the flow file's parameter metadata (display name, type, default value, description).
2. Missing **connection references** are created and auto-bound when possible from `.flows/connections.<env>.json`, `flows.links.json`, or existing bound references for the same connector.
3. Optional `"description"` in the link entry is written onto the created flow, and **Also add to other solutions...** adds the created flows and prerequisites to additional unmanaged solutions.

## Solutions of a flow

A cloud flow can belong to multiple unmanaged solutions without copying or losing run history:

- **Add to solution...** adds selected unmanaged flows (and by default their existing connection references and environment variables) to one or more other unmanaged solutions without calling Dataverse's recursive "add required components".
- **Remove from this solution** removes the flow only from the currently loaded solution (refused if it is the flow's last solution).

## Runs tab

Reads recent runs of the listed flows from the Dataverse `flowrun` table (read-only, safe on any environment including production):

| Control / Column | Details |
|---|---|
| **Fields** | Flow, Status, Start, Duration, Trigger, Error code, Error message (up to 5,000 newest runs) |
| **Filters** | **All runs** / **Failed only**, **Last N days** (`1`, `3`, `7`, `14`, `28`, `60`), **Failed first** |
| **Actions** | Double-click opens the run in Power Automate; right-click > **Copy error** (`Ctrl+C`) copies structured diagnostics |

## CLI (`xtb run flows-as-code`)

Run headlessly or interactively (`-i`) with `XrmToolBox.Cli.exe` (`xtb`). Omitting a subcommand runs `validate` by default:

```powershell
xtb run flows-as-code -- validate --folder C:\repo\flows
xtb run flows-as-code -c MyDevOrg -- list --folder C:\repo\flows --solution MySol
xtb run flows-as-code -c MyDevOrg -- push --folder C:\repo\flows --solution MySol --build
```

| Subcommand | Aliases | Requires connection | Options |
|---|---|---|---|
| `validate` | — | No | `-f`, `--folder <dir>` (default `.`) |
| `list` | `scan`, `status` | Yes | `-f`, `--folder <dir>`, `-s`, `--solution <name\|all>` |
| `diff` | `compare` | Yes | `-f`, `--folder <dir>`, `-s`, `--solution <name\|all>` |
| `pull` | `save` | Yes | `-f`, `--folder <dir>`, `-s`, `--solution <name\|all>`, `--overwrite` |
| `push` | `apply` | Yes | `-f`, `--folder <dir>`, `-s`, `--solution <name\|all>`, `--build`, `--allow-repo-build`, `--env-type <dev\|prod>` |
| `create` | `new` | Yes | `-f`, `--folder <dir>`, `-s`, `--solution <name>`, `--env-type <dev\|prod>`, `--flow "<name>;<name>"` |
| `turn-on` | `enable` | Yes | `-f`, `--folder <dir>`, `-s`, `--solution <name\|all>`, `--env-type <dev\|prod>`, `--flow "<name>;<name>"` |
| `turn-off` | `disable` | Yes | `-f`, `--folder <dir>`, `-s`, `--solution <name\|all>`, `--env-type <dev\|prod>`, `--flow "<name>;<name>"` |

`create` is **Create new flows...** without the window: it creates, off, the flows of `flows.links.json` that the solution does not have, with their missing environment variables and connection references first. A new connection reference is bound to a connection the other references of its connector use, skipping those you may not use; when none fits, it is created unbound. `--flow` limits `create`, `turn-on` and `turn-off` to the flows named, picked without a prompt.

Supports `--json` / `--format json`, `--non-interactive`, and `--yes`. In `--non-interactive` mode, missing `--env-type dev` (on unclassified URLs), `--env-type prod`, untrusted `buildCommand` without `--allow-repo-build`, or `pull` over locally modified files without `--overwrite` fail closed (exit code `5`).

## Install and build

- **Install:** follow [Install plugins & shared safety rules](/docs/tools/plugins/install-and-safety/) to extract `FlowsAsCode.dll` (and review dev/test write rules).
- **Build from source:** clone with submodules (`git clone --recurse-submodules https://github.com/TC-Program-Integration/FlowsAsCode.git`), build [TC-Program-Integration/XrmToolBox](/docs/tools/xrmtoolbox-cli/overview/) first so `XrmToolBox.Extensibility.dll` is available, then run `dotnet build FlowsAsCode.sln -c Release` and `dotnet run --project tools/checks/FlowChecks.csproj -c Release`.
