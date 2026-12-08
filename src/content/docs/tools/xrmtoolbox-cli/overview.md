---
title: "XrmToolBox CLI overview & install"
sidebar:
  label: "Overview & install"
---

> **For:** installing and running TC Program Integration's CLI-enabled XrmToolBox fork. **Result:** both desktop `XrmToolBox.exe` and headless/interactive `XrmToolBox.Cli.exe` (`xtb`) ready on your machine or CI runner.

[TC-Program-Integration/XrmToolBox](https://github.com/TC-Program-Integration/XrmToolBox) is a fork of [MscrmTools/XrmToolBox](https://github.com/MscrmTools/XrmToolBox) (GNU General Public License v3.0). It keeps the standard desktop Windows application intact and adds:

- **`XrmToolBox.Cli.exe`**: a headless and interactive CLI host (`xtb`) that manages saved XrmToolBox connections, plugins, Tool Library packages, Dataverse queries/solutions/publishing, configuration, and plugin workflows.
- **`XrmToolBox.Core`**: shared connection, settings, IT security policy, isolated MEF scanning (`manifest.json`), and headless plugin invocation services shared by GUI and CLI.
- **Plugin CLI extensibility**: `IXrmToolBoxCliPlugin`, `IXrmToolBoxInteractiveCliPlugin`, and `ICliInteraction` in `XrmToolBox.Extensibility`, plus metadata-based discovery via `CliPluginResolver` so plugins stay compatible with upstream XrmToolBox.

## What is in the release bundle

Every `v*` tag release publishes `XrmToolbox.zip` on [GitHub Releases](https://github.com/TC-Program-Integration/XrmToolBox/releases), containing:

- `XrmToolBox.exe` — the desktop Windows Forms application.
- `XrmToolBox.Cli.exe` — the companion command-line executable.
- All required host assemblies (excluding `.pdb` symbols and runtime `Logs/`).

Both executables share the same XrmToolBox storage root (`Connections/`, `Plugins/`, `Settings/`, `Logs/`), so a connection saved in desktop XrmToolBox is immediately usable from `XrmToolBox.Cli.exe` (and vice versa).

## Install from GitHub Releases

1. Download the latest `XrmToolbox.zip` (`v1.2026.9.78-cli.1`):
   [`https://github.com/TC-Program-Integration/XrmToolBox/releases/latest/download/XrmToolbox.zip`](https://github.com/TC-Program-Integration/XrmToolBox/releases/latest/download/XrmToolbox.zip).
2. Unblock the archive before extracting so Windows does not mark the DLLs and executables as untrusted:

   ```powershell
   Unblock-File "$HOME\Downloads\XrmToolbox.zip"
   Expand-Archive "$HOME\Downloads\XrmToolbox.zip" "$HOME\XrmToolBox" -Force
   ```

3. Optionally add a tiny `xtb.cmd` shim on your `PATH` (for example in `$HOME\bin\xtb.cmd`) so you can run `xtb` from any terminal:

   ```cmd
   @echo off
   "%USERPROFILE%\XrmToolBox\XrmToolBox.Cli.exe" %*
   ```

4. Verify both paths work:

   ```powershell
   xtb --version
   xtb config paths
   ```

:::tip[Portable vs default storage]
By default, XrmToolBox stores settings, connections, and plugins under `%AppData%\MscrmTools\XrmToolBox` (or next to `XrmToolBox.exe` if configured as portable). Pass `--override-path <dir>` (or `/overridepath:<dir>`) to isolate a directory for CI or separate environments.
:::

## Build from source

Requires the .NET SDK (Windows, targeting `.NET Framework 4.8` with bundled reference assemblies):

```powershell
git clone https://github.com/TC-Program-Integration/XrmToolBox.git
cd XrmToolBox
dotnet build XrmToolBox.sln -c Release
```

Both Release output folders are ready to run:

- `XrmToolBox\bin\Release\XrmToolBox.Cli.exe` alongside desktop `XrmToolBox.exe`
- `XrmToolBox.Cli\bin\Release\XrmToolBox.Cli.exe` (automatically stages `XrmToolBox.exe` and host assemblies during build so plugins that reference `XrmToolBox.exe` load cleanly)

Run the CLI test suite:

```powershell
dotnet test XrmToolBox.Cli.Tests/XrmToolBox.Cli.Tests.csproj -c Release --no-build
```

## License and upstream attribution

This fork is licensed under the **GNU General Public License v3.0 (GPL-3.0)** and preserves upstream copyright and attribution to Tanguy Touzard (`MscrmTools/XrmToolBox`). Modified in 2026 by TC Program Integration to add `XrmToolBox.Cli`, `XrmToolBox.Core`, and plugin CLI extensibility.
