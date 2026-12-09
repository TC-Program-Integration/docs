---
title: "Web Resources Manager"
---

> **Reference.** [TC-Program-Integration/WebResourcesManager](https://github.com/TC-Program-Integration/WebResourcesManager) (`v2.2026.11.20` + CLI workflow, GPL-3.0 fork of `MscrmTools/MsCrmTools.WebResourcesManager`): links Dataverse web resources to local files, watches for edits, builds before pushing, detects 3-way conflicts, creates missing linked resources, and supports dev/test CLI automation.

- **Plugin repository:** [TC-Program-Integration/WebResourcesManager](https://github.com/TC-Program-Integration/WebResourcesManager) (forked from upstream commit `93e9bf3`)
- **Download:** [`WebResourcesManager-v2.2026.11.20.zip`](https://github.com/TC-Program-Integration/WebResourcesManager/releases/latest) (ships all 5 DLLs: `MscrmTools.WebresourcesManager.dll`, `Fizzler.dll`, `Yahoo.Yui.Compressor.dll`, `Svg.dll`, `EcmaScript.NET.dll`)
- **Compatibility:** GUI works in upstream XrmToolBox and the fork; CLI workflow (`xtb run webresources-manager`) uses [TC-Program-Integration/XrmToolBox](/docs/tools/xrmtoolbox-cli/overview/).
- **Using `Power-Platform-Starter`?** [TC-Program-Integration/Power-Platform-Starter](https://github.com/TC-Program-Integration/Power-Platform-Starter) regenerates `webresources.links.xml` automatically during `pnpm build`.

## Key additions in this fork

- **Guided 4-step workflow (`Load → Link files → Review → Push`)** with 5 themes (**Light**, **Dark**, **Midnight**, **Forest**, **Sand**, plus **Follow Windows**), summary tiles (*Pending push*, *Linked to disk*, *Unsaved drafts*, *All loaded*), and last-solution reopen.
- **Team-shared `webresources.links.xml`**: auto-match from folder, drag-and-drop linking, repo-confined paths via `PathSafety`, optional `<BuildCommand>` executed before push (after first-time approval), and creating new linked web resources directly on push.
- **Live file watching & disk refresh**: 500 ms debounced folder watcher, **Refresh from disk**, and automatic protection of unsaved in-tool editor drafts.
- **3-way conflict detection & line diff**: compares server `RowVersion` and content before pushing, highlights external edits in red, supports an external diff tool, and pushes changes safely to dev/test or **another** dev/test environment (**Push to > Add an environment...**).
- **Large solution paging & `.json` Data resources**: handles 5,000+ solution components cleanly and maps `.json` links to `Data` web resources.

## Open, link, edit, and push

1. **Open**: choose **Open > Solution...**, **All web resources of the organization...**, or **Open > Local folder...** to create web resources from disk for the first time.
2. **Link files**: load your team's `webresources.links.xml` via **Link files > Use a links file...**, or match files interactively in **Link files...**.
3. **Edit**: use your external editor (**Open in your editor**, defaulting to `code`) or built-in editor tabs (`Ctrl+S` save draft, `Ctrl+P` save/push/publish, `Ctrl+U` push & publish), and test scripts directly via right-click > **Open a form using this script...**.
4. **Push**: click **Push changes** to run any configured build command, reload linked files, verify no server conflict occurred, and publish to dev/test.

### Links file format (`webresources.links.xml`)

```xml
<?xml version="1.0"?>
<WebResourcesManagerLinks>
  <BuildCommand>pnpm build</BuildCommand>
  <Folders />
  <Links>
    <Link Name="contoso_callback_command.js" Path="dist/contoso_callback_command.js" />
    <Link Name="contoso_callback_page.css" Path="dist/contoso_callback_page.css" />
    <Link Name="contoso_callback_page.html" Path="dist/contoso_callback_page.html" />
    <Link Name="contoso_callback_page.js" Path="dist/contoso_callback_page.js" />
  </Links>
</WebResourcesManagerLinks>
```

`Path` values are resolved relative to the links file and must stay inside its folder tree; optional `<BuildCommand>` runs only after explicit user approval or `--allow-repo-build` in CLI mode.

## Safety rules

- **Connected org vs Push to another org / CLI**: **Push to > Add an environment...** and CLI `push` ask once per URL whether the environment is development or test, refusing production and `PROD`-labelled environments. Answers live under **Settings > Environment types**.
- **Confinement & hardening**: links outside the repository are rejected by `PathSafety`, XML readers prohibit DTDs, queries escape `LIKE` wildcards, and SVGs declaring `DOCTYPE` are blocked from preview. See [Install plugins & shared safety rules](/docs/tools/plugins/install-and-safety/).

## CLI (`xtb run webresources-manager`)

Run headlessly or interactively (`-i`) with `XrmToolBox.Cli.exe` (`xtb`). Omitting a subcommand runs `validate` by default:

```powershell
xtb run webresources-manager -- validate --links C:\repo\webresources.links.xml
xtb run webresources-manager -c MyDevOrg -- list --solution MySol --links C:\repo\webresources.links.xml
xtb run webresources-manager -c MyDevOrg -- push --links C:\repo\webresources.links.xml --solution MySol --build
```

| Subcommand | Aliases | Requires connection | Options |
|---|---|---|---|
| `validate` | — | No | `-l`, `--links <path>` (default `webresources.links.xml`) |
| `list` | `scan` | Yes | `-l`, `--links <path>`, `-f`, `--folder <dir>`, `-s`, `--solution <name\|all>` |
| `diff` | `compare` | Yes | `-l`, `--links <path>`, `-f`, `--folder <dir>`, `-s`, `--solution <name\|all>` |
| `pull` | `save` | Yes | `-l`, `--links <path>`, `-f`, `--folder <dir>` (default `.`), `-s`, `--solution <name\|all>`, `--overwrite` |
| `push` | `publish`, `apply` | Yes | `-l`, `--links <path>`, `-f`, `--folder <dir>`, `-s`, `--solution <name\|all>`, `--build`, `--allow-repo-build`, `--env-type <dev\|prod>` |

Supports `--json` / `--format json`, `--non-interactive`, and `--yes`, failing closed (exit code `5`) if production/unclassified without `--env-type`, untrusted repo `BuildCommand` without `--allow-repo-build`, or `pull` overwrite without `--overwrite`.

## Install, build, and attribution

- **Install:** follow [Install plugins & shared safety rules](/docs/tools/plugins/install-and-safety/) and copy **all 5 DLLs** from `WebResourcesManager-v*.zip` into `Plugins/`. This fork does not publish to NuGet under upstream's `MsCrmTools.WebResourcesManager` package ID.
- **Build from source:** clone with submodules (`git clone --recurse-submodules https://github.com/TC-Program-Integration/WebResourcesManager.git`), provide `XrmToolBox` fork assemblies, then run `dotnet build MsCrmTools.WebResourcesManager.sln -c Release` and `dotnet run --project tools/checks/WebResourcesChecks.csproj -c Release` (`34` SDK checks).
- **License:** modified fork of [MscrmTools/MsCrmTools.WebResourcesManager](https://github.com/MscrmTools/MsCrmTools.WebResourcesManager) (Tanguy Touzard), licensed under **GPL-3.0**.
