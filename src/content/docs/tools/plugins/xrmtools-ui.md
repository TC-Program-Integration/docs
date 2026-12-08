---
title: "XrmTools.UI"
---

> **For:** plugin authors sharing TC Program Integration's WinForms UI kit, 5-theme palette system, diff viewer, and safety dialogs. **Result:** consistent, accessible plugins compiled with zero extra runtime DLLs.

[TC-Program-Integration/XrmTools.UI](https://github.com/TC-Program-Integration/XrmTools.UI) (`v1.4.1`, MIT license) is a C# 7.3 Shared Project (`XrmTools.UI.shproj` / `XrmTools.UI.projitems`) for .NET Framework 4.8 WinForms plugins. Plugins compile its source files directly into their own assembly, avoiding DLL version conflicts inside XrmToolBox's `Plugins` folder.

## Themes & styling

`Theme.cs` implements `ThemeKind` (`System`, `Light`, `Dark`, `Midnight`, `Forest`, `Sand`) and semantic `ThemePalette` tokens (`Page`, `Surface`, `Line`, `Ink`, `Disabled`, `Accent`, `Danger`, `AddedInk`, `AddedBack`, `RemovedInk`, `RemovedBack`, `ContextStripBack`, `HeaderBorder`, etc.):

- Persists the user's theme preference to `%AppData%\MscrmTools\XrmToolBox\Settings\XrmTools.Theme.txt` (`Theme.LoadSaved()`, automatically skipped in `*Check*`/`*Test*` hosts).
- Helpers: `StyleDialog`, `StyleControls`, buffered antialiased rounded buttons (`StyleButton`, `RoundRect`), `StyleTabs`, `ApplyTitleBar`, `ApplyExplorerTheme`, and `Theme.Changed` live updates.

## Included components

| File | Types | Role |
|---|---|---|
| `src\Theme.cs` | `Theme`, `ThemeKind`, `ThemePalette`, `Severity` | Fonts, semantic tokens, 5 themes + Follow Windows, dialog/control/button styling |
| `src\NoticeBar.cs` | `NoticeBar` | Compact inline dismissible banner (`Show`, `ShowError`, `ShowWithDetails`, `Dismiss`) |
| `src\NextStepBanner.cs` | `NextStepBanner` | Top instruction strip with optional action link |
| `src\StatusStripEx.cs` | `StatusStripEx` | Status strip with hidden-by-default progress bar |
| `src\StartPage.cs` | `StartPage` | Theme-aware start screen with numbered steps, recent links, and legend |
| `src\ToolbarBuilder.cs` | `ToolbarBuilder` | Fluent builder for shared toolbar groups, toggles, dropdowns, and shortcuts |
| `src\ListViewHelpers.cs` | `ListViewHelpers`, `ColumnSpec` | Weighted column sizing (`FitColumns`), header click sorting, double buffering |
| `src\TextOutputDialog.cs` | `TextOutputDialog` | Read-only log/details dialog with **Copy**, **Save as...**, and **Close** |
| `src\CompareForm.cs` | `CompareForm`, `Comparison`, `CompareOptions`, `ExternalCompareTool`, `PairFormatter` | Tabbed line-by-line diff window with optional hooks and external compare tool buttons |
| `src\Diff\LineDiff.cs` | `LineDiff`, `DiffLine`, `DiffKind` | Line diff engine (`Compute`, `WithContext`) |
| `src\HelpForm.cs` | `HelpForm` | Searchable multi-topic help window with live theme re-rendering |
| `src\ConfirmListDialog.cs` | `ConfirmListDialog` | Theme-styled confirmation dialog listing affected items and optional warning |
| `src\InputDialog.cs` | `InputDialog`, `InputBrowse` | Single-line prompt with inline validation and optional file/folder browse |
| `src\EnvironmentPrompt.cs` | `EnvironmentPrompt`, `EnvironmentAnswer` | Dev/test classification, PROD refusal, and forget-answers dialogs |
| `src\EnvironmentBadge.cs` | `EnvironmentBadge` | Always-visible toolstrip chip displaying dev/test or PROD safety status |

## Consuming in a plugin

Add `XrmTools.UI` as a git submodule at `external/XrmTools.UI` and import `XrmTools.UI.projitems` in your `.csproj`:

```xml
<PropertyGroup>
  <XrmToolsUIDir Condition="'$(XrmToolsUIDir)' == '' And Exists('$(MSBuildProjectDirectory)\..\..\external\XrmTools.UI\XrmTools.UI.projitems')">$(MSBuildProjectDirectory)\..\..\external\XrmTools.UI\</XrmToolsUIDir>
  <XrmToolsUIDir Condition="'$(XrmToolsUIDir)' == ''">$(MSBuildProjectDirectory)\..\..\..\XrmTools.UI\</XrmToolsUIDir>
</PropertyGroup>
<Import Project="$(XrmToolsUIDir)XrmTools.UI.projitems" Label="Shared" />
```

Call `Theme.LoadSaved()` at startup, call `Theme.StyleDialog(this)` on custom dialogs, and use semantic `Theme.Palette` properties instead of hardcoded colors. Keep C# syntax at language version 7.3 (`switch` expressions, `using var`, and nullable reference types are avoided so older plugin targets compile).

## Building and checks

```powershell
git clone https://github.com/TC-Program-Integration/XrmTools.UI.git
cd XrmTools.UI
dotnet build tools\checks\UiKitChecks.csproj -c Release
tools\checks\bin\Release\net48\UiKitChecks.exe
```

Runs `BannerChecks`, `DialogChecks`, `EnvironmentChecks`, `StartPageChecks`, `ThemeChecks`, and `ToolbarChecks` (`UI kit checks passed`).
