---
title: "Install plugins & shared safety rules"
sidebar:
  label: "Install & safety"
---

> **For:** installing any of the five open-source plugins into XrmToolBox and understanding the safety guards they share. **Result:** plugins loaded in XrmToolBox (GUI and `xtb` CLI) with dev/test write protection active.

## Standalone installation

Each plugin compiles to a portable .NET Framework 4.8 assembly inside XrmToolBox's **Plugins** folder:

| Location type | Plugins folder path |
|---|---|
| Standard installation | `%AppData%\MscrmTools\XrmToolBox\Plugins` |
| Portable installation | `Plugins\` folder next to `XrmToolBox.exe` |

### From GitHub Releases (available now)

1. Close `XrmToolBox.exe` and any running `XrmToolBox.Cli.exe` process so DLLs are not locked.
2. Download the latest `-v*.zip` archive from the plugin's GitHub Releases page:
   - [Flows as Code releases](https://github.com/TC-Program-Integration/FlowsAsCode/releases/latest) (`FlowsAsCode.dll`)
   - [Command Buttons releases](https://github.com/TC-Program-Integration/CommandButtons/releases/latest) (`CommandButtons.dll`)
   - [Schema as Code releases](https://github.com/TC-Program-Integration/SchemaAsCode/releases/latest) (`SchemaAsCode.dll`)
   - [Solution Delta releases](https://github.com/TC-Program-Integration/SolutionDelta/releases/latest) (`SolutionDelta.dll`)
   - [Web Resources Manager releases](https://github.com/TC-Program-Integration/WebResourcesManager/releases/latest) (all 5 DLLs: `MscrmTools.WebresourcesManager.dll`, `Fizzler.dll`, `Yahoo.Yui.Compressor.dll`, `Svg.dll`, `EcmaScript.NET.dll`)
3. Unblock downloaded files so Windows does not silently skip them:

   ```powershell
   Unblock-File "$HOME\Downloads\*.zip"
   ```

4. Extract the DLL files **directly into** the `Plugins` folder (not inside a nested subfolder, and without browser-renamed duplicates such as `FlowsAsCode (1).dll`).
5. Start `XrmToolBox.exe` (or run `xtb plugin rescan` if using `XrmToolBox.Cli.exe`).

### Via NuGet / XrmToolBox Tool Library

The four original plugins also produce `.nupkg` assets (`TCProgramIntegration.FlowsAsCode`, `TCProgramIntegration.CommandButtons`, `TCProgramIntegration.SchemaAsCode`, `TCProgramIntegration.SolutionDelta`) on each GitHub Release, packaged in `lib/net48/Plugins/` layout for NuGet and the XrmToolBox Tool Library.

## Shared safety rules

All five plugins enforce the same write-safety and host-trust model:

- **Development and test only**: Each plugin asks once per environment URL whether it is **Development or test** or **Production**, and remembers the answer locally. Production environments—and any connection labelled `PROD` in XrmToolBox—are refused. Web Resources Manager asks when you push to **another** environment or run `xtb run webresources-manager -- push`. In CLI `--non-interactive` mode, missing classification or `--env-type prod` exits with code `5`.
- **Uses your XrmToolBox connection**: None of the plugins ever ask for or store credentials. Writes use your active connection and Dataverse security role.
- **No silent overwrites**: Just before writing or deleting, plugins re-read the target records or components in Dataverse. Anything changed on the environment since the scan is unticked/skipped or requires explicit conflict confirmation.
- **No silent deletes**: Command Buttons, Flows as Code, Solution Delta, and Web Resources Manager push flows never delete components. Schema as Code keeps deletes **blocked by default** per environment; enabling deletes shows live row/data counts and requires typing the environment's exact name to proceed.
- **Trusted repository build commands only**: Plugins that read a `<BuildCommand>` or `buildCommand` from a links file display the command and require explicit confirmation the first time and whenever it changes (or `--allow-repo-build` in non-interactive CLI mode).
- **Path confinement & XML hardening**: Local links in `webresources.links.xml`, `flows.links.json`, and `pac` solution folders are validated via `PathSafety` so relative paths cannot escape the repo folder. XML readers disable DTDs (`DtdProcessing.Prohibit`), `LIKE` filters escape wildcards, and Web Resources Manager refuses to preview SVGs containing `DOCTYPE`.

## Shared 5-theme UI

All five plugins compile [XrmTools.UI](/docs/tools/plugins/xrmtools-ui/) and share a persisted theme setting (`%AppData%\MscrmTools\XrmToolBox\Settings\XrmTools.Theme.txt`): **Light**, **Dark**, **Midnight**, **Forest**, **Sand**, plus **Follow Windows**. Switching theme in any plugin header (**Theme** or **More > Theme**) updates dialogs, lists, compare windows, and help windows across tools.
