---
title: "Set up the XrmToolBox tools"
sidebar:
  label: "XrmToolBox tools"
---

> **For:** installing, updating or repairing the project's XrmToolBox plugins. **Result:** they
> show in XrmToolBox's **Tools** list and `xtb plugin list`, connected to dev and pointed at the project.

The plugins are installed directly into XrmToolBox's **Plugins folder**; XrmToolBox loads every plugin DLL it finds there at startup (and the four original plugins also ship `.nupkg` assets for NuGet / the XrmToolBox Tool Library).

| Tool | Release page | Files that go in the Plugins folder |
|---|---|---|
| [Web Resources Manager](/docs/tools/plugins/web-resources-manager/) | [TC-Program-Integration/WebResourcesManager](https://github.com/TC-Program-Integration/WebResourcesManager/releases/latest) | `MscrmTools.WebresourcesManager.dll`, `Fizzler.dll`, `Yahoo.Yui.Compressor.dll`, `Svg.dll`, `EcmaScript.NET.dll` |
| [Command Buttons](/docs/tools/plugins/command-buttons/) | [TC-Program-Integration/CommandButtons](https://github.com/TC-Program-Integration/CommandButtons/releases/latest) | `CommandButtons.dll` |
| [Flows as Code](/docs/tools/plugins/flows-as-code/) | [TC-Program-Integration/FlowsAsCode](https://github.com/TC-Program-Integration/FlowsAsCode/releases/latest) | `FlowsAsCode.dll` |
| [Schema as Code](/docs/tools/plugins/schema-as-code/) | [TC-Program-Integration/SchemaAsCode](https://github.com/TC-Program-Integration/SchemaAsCode/releases/latest) | `SchemaAsCode.dll` |
| [Solution Delta](/docs/tools/plugins/solution-delta/) | [TC-Program-Integration/SolutionDelta](https://github.com/TC-Program-Integration/SolutionDelta/releases/latest) | `SolutionDelta.dll` |

The project manifest is `tools/xrmtoolbox/tools.json` ([configuration](/docs/internal/guide/8-reference/project/configuration/#toolsxrmtoolboxtoolsjson)). Public tools (`"private": false`) download without GitHub sign-in; private internal plugins (when configured in your project manifest) use `gh auth login` or `$env:GH_TOKEN`. Local developer overrides can be added in gitignored `tools/xrmtoolbox/tools.local.json`.

## 1. Find the Plugins folder

Start `XrmToolBox.exe` once and close it: the first start creates the folder.

| XrmToolBox | Plugins folder |
|---|---|
| installed the usual way | `%AppData%\MscrmTools\XrmToolBox\Plugins` |
| portable (settings kept next to the program) | the `Plugins` folder next to `XrmToolBox.exe` |

Paste `%AppData%\MscrmTools\XrmToolBox` in the File Explorer address bar to check: if it holds a
`Plugins` folder, that is the one.

## 2. Put the tools there

Close XrmToolBox completely first: it locks the DLLs it has loaded.

**With the script** (what [Install](/docs/internal/guide/2-set-up/01-install/#2-install-xrmtoolbox-and-the-teams-tools) does),
from the project folder:

```powershell
tools\xrmtoolbox\install.cmd                                       # latest releases
tools\xrmtoolbox\install.cmd -PluginsFolder D:\XrmToolBox\Plugins  # a portable XrmToolBox
tools\xrmtoolbox\install.cmd -Zip C:\Downloads\CommandButtons.zip  # a zip you were sent
```

**By hand**, when the script cannot run:

1. Download the zip of each tool from its release page (table above).
2. Unblock each zip: right-click > **Properties** > tick **Unblock** > **OK**, or
   `Unblock-File C:\Downloads\*.zip`. Windows blocks downloaded files, and XrmToolBox then skips
   the DLLs without a message.
3. Copy the DLLs straight into the Plugins folder, not into a subfolder.
4. Delete older copies the browser renamed, such as `FlowsAsCode (1).dll`: two copies of one tool
   stop it from loading.

To update a tool, do the same with the new release; the files are replaced.

## 3. Check and connect

1. Start XrmToolBox. The three tools are in the **Tools** list (search their name).
2. Connect to **dev** with your own work account (**Connect** at the top).
3. Open each tool once. The first time it meets an environment, it asks whether it is development
   or test; production is refused.

## 4. Point each tool at the project

Each tool remembers its settings per computer, so you do this once.

| Tool | First time | Page |
|---|---|---|
| Web Resources Manager | **Open > Solution...** (your solution), then **Link files** (arrow) > **Use a links file...** > the project's `webresources.links.xml` | [Web Resources Manager](/docs/tools/plugins/web-resources-manager/) |
| Command Buttons | the project folder (or its `dist` folder), the app and the solution | [Command Buttons](/docs/tools/plugins/command-buttons/) |
| Flows as Code | **Load flows > Flows of a solution...**, then **Folder...** > the project's `flows` folder | [Flows as Code](/docs/tools/plugins/flows-as-code/) |

Run `pnpm build` before: it writes `webresources.links.xml` and `dist/deploy.json`, which the first
two read.

## A tool does not show

| Check | Fix |
|---|---|
| the DLLs are in a subfolder of Plugins | move them to the Plugins folder itself |
| the DLLs are still blocked (right-click > **Properties** shows **Unblock**) | unblock them, or run `install.cmd`, which does it |
| a renamed copy is there (`(1).dll`) | delete it |
| XrmToolBox was open while you copied | close it, copy again, start it |
| it is the wrong Plugins folder | check step 1; a portable XrmToolBox ignores `%AppData%` |
