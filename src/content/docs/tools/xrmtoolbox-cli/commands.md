---
title: "CLI command reference"
sidebar:
  label: "Commands"
---

> **Reference.** Every command, global flag, and exit code supported by `XrmToolBox.Cli.exe` (`xtb`).

## Usage

```powershell
xtb <command> [subcommand] [options]
xtb run <plugin-or-command> [subcommand] [connection-options] [-i] [-- <plugin-args>]
```

## Global options

| Option | Purpose |
|---|---|
| `--override-path <dir>` | Override XrmToolBox storage root (also accepts `/overridepath:<dir>`) |
| `--format <table \| json \| csv>` | Output format (default: `table`; `--json` is shorthand for `--format json`) |
| `--non-interactive` | Fail instead of prompting for input, secrets, or confirmations (for scripts/CI) |
| `--yes` | Automatically confirm confirmation prompts when supported |
| `--verbose`, `-v` | Enable verbose diagnostic output |
| `--quiet`, `-q` | Suppress non-essential output |
| `--help`, `-h` | Show command or subcommand help |
| `--version` | Print `XrmToolBox.Cli`, `XrmToolBox.Extensibility`, and `McTools.Xrm.Connection` versions |

Common connection options accepted by Dataverse and plugin commands: `-c` / `--connection <name-or-id>`, `--connection-string <cs>`, `--url <url>`, and `--additional-connection <spec>` (to pass secondary connections to multi-environment plugins).

## `xtb connection`

Manage saved XrmToolBox connections and test Dataverse connectivity.

| Subcommand | Options | Purpose |
|---|---|---|
| `list` | `[--file <name>]` | List saved connections |
| `show` | `<name-or-id> [--file <name>]` | Show details of a connection (secrets redacted) |
| `add` | `--name <name> (--connection-string <cs> \| --url <url> ...)` | Add a connection (prefer `--password-stdin` / `--secret-stdin` over inline secrets) |
| `update` | `<name-or-id> [--new-name <n>] [--url <u>] [--timeout <hh:mm:ss>] [--use-mfa] [--client-id <g>] [--reply-url <u>]` | Update properties of a saved connection |
| `remove` | `<name-or-id> [--file <name>] [--yes]` | Remove a saved connection |
| `test` | `[<name-or-id>] [--connection-string <cs> \| --url <url> ...]` | Test connectivity and run `WhoAmI` |
| `files` | — | List registered connection files |

## `xtb plugin` and `xtb run`

Discover, install, update, uninstall, and headlessly run XrmToolBox plugins (`xtb run` is shorthand for `xtb plugin run`).

| Subcommand | Options | Purpose |
|---|---|---|
| `list` | `[--search <text>] [--category <cat>] [--cli-only] [--include-hidden]` | List installed plugins from the MEF manifest |
| `search` | `[<query>] [--category <cat>] [--mvp] [--open-source] [--updates-only]` | Search the XrmToolBox Tool Library |
| `info` | `<name-or-nuget-id>` | Show plugin metadata and its declared CLI commands |
| `install` | `<name-or-nuget-id> [--version <ver>] [--accept-license] [--defer-restart]` | Install a plugin from NuGet / Tool Library |
| `update` | `[<name-or-nuget-id> \| --all] [--accept-license] [--defer-restart]` | Update one or all installed plugins |
| `uninstall` | `<name-or-nuget-id> [--yes] [--defer-restart]` | Uninstall an installed plugin |
| `rescan` | — | Force an isolated AppDomain MEF rescan and rebuild `manifest.json` |
| `run` | `<plugin-or-command> [subcmd] [conn-opts] [-i] [-- <plugin-args>]` | Execute a CLI-enabled plugin subcommand (or `-i` for its interactive menu) |
| `invoke` | `<name-or-id> [conn-opts] [--action <method>] [--message <data>] [--timeout <sec>]` | Invoke a legacy WinForms plugin host headlessly |
| `open-gui` | `<name-or-id> [--connection <name>]` | Launch desktop `XrmToolBox.exe` directly into a plugin |

:::tip[Isolated MEF rescan]
`plugin rescan`, `install`, `update`, and `uninstall` scan `Plugins/` inside a disposable child `AppDomain` before writing `manifest.json`, so CLI operations do not leave plugin DLLs locked if another plugin is updated in the same process.
:::

## `xtb dataverse`

Built-in Dataverse utility commands (require connection options or a saved `-c` connection).

| Subcommand | Options | Purpose |
|---|---|---|
| `whoami` | — | Show connected user ID, business unit, and organization info |
| `query` | `(--fetchxml <xml> \| --file <path.xml>) [--all-pages]` | Execute a FetchXML query |
| `entities` | `[--search <text>] [--custom-only]` | List entity metadata |
| `entity` | `<logicalName> [--attributes]` | Inspect entity and attribute metadata |
| `solution list` | `[--managed \| --unmanaged]` | List Dataverse solutions |
| `solution export` | `--name <uniqueName> --output <file.zip> [--managed]` | Export a solution archive |
| `solution import` | `--file <file.zip> [--overwrite] [--publish] [--async] [--timeout <sec>]` | Import a solution archive |
| `publish` | `[--entity <logicalName> \| --all]` | Publish customizations (`PublishXml` / `PublishAllXml`) |

## `xtb config`

| Subcommand | Purpose |
|---|---|
| `paths` | Show active XrmToolBox storage directories (`Plugins`, `Settings`, `Connections`, `Logs`) |
| `get [<key>]` | Show one or all shared configuration settings |
| `set <key> <value>` | Update a setting in `XrmToolBox.Settings.xml` while preserving GUI settings |
| `security` | Show IT security registry restrictions, if configured |

## `xtb logs`

| Subcommand | Options | Purpose |
|---|---|---|
| `list` | — | List log files in `LogsPath` |
| `tail` | `<name> [--lines <n>]` | Show the last `N` lines of a log file (default: `50`) |
| `clean` | `[--days <n>]` | Delete log files older than `N` days (default from settings) |

## Exit codes

| Code | Meaning |
|---|---|
| `0` | Success |
| `1` | General error (or plugin command failure) |
| `2` | Invalid command or argument |
| `3` | Not found (missing connection, plugin, or resource) |
| `4` | Connection failed or not connected |
| `5` | Restricted or refused action (such as writing to production or missing non-interactive approval) |
| `6` | Restart required to finish a plugin file update/delete |
| `130` | Cancelled by user (`Ctrl+C` or prompt cancel) |
