---
title: "XrmTools.UI"
---

> **Pour :** auteurs de greffons souhaitant réutiliser le kit WinForms partagé de TC Program Integration (5 thèmes, visionneuse diff, bannières guidées et dialogues de sécurité). **Résultat :** des greffons cohérents et accessibles sans aucune DLL supplémentaire à distribuer.

[TC-Program-Integration/XrmTools.UI](https://github.com/TC-Program-Integration/XrmTools.UI) (`v1.4.1`, licence MIT) est un projet partagé C# 7.3 (`XrmTools.UI.shproj` / `XrmTools.UI.projitems`) pour greffons WinForms .NET Framework 4.8. Chaque greffon compile directement les fichiers sources dans son propre assemblage.

## Thèmes et style

`Theme.cs` implémente `ThemeKind` (`System`, `Light`, `Dark`, `Midnight`, `Forest`, `Sand`) ainsi que les jetons sémantiques `ThemePalette` (`Page`, `Surface`, `Line`, `Ink`, `Disabled`, `Accent`, `Danger`, `AddedInk`, `AddedBack`, `RemovedInk`, `RemovedBack`, `ContextStripBack`, `HeaderBorder`, etc.) :

- Persiste le choix utilisateur dans `%AppData%\MscrmTools\XrmToolBox\Settings\XrmTools.Theme.txt` (`Theme.LoadSaved()`, ignoré automatiquement dans les hôtes de test).
- Assistants inclus : `StyleDialog`, `StyleControls`, boutons arrondis anticrénelés (`StyleButton`, `RoundRect`), `StyleTabs`, `ApplyTitleBar`, `ApplyExplorerTheme` et mises à jour en direct via `Theme.Changed`.

## Composants inclus

| Fichier | Types | Rôle |
|---|---|---|
| `src\Theme.cs` | `Theme`, `ThemeKind`, `ThemePalette`, `Severity` | Polices, jetons de couleur, 5 thèmes + Follow Windows, style des dialogues/boutons |
| `src\NoticeBar.cs` | `NoticeBar` | Bandeau d'avis compact refermable (`Show`, `ShowError`, `ShowWithDetails`, `Dismiss`) |
| `src\NextStepBanner.cs` | `NextStepBanner` | Bandeau d'étape suivante avec lien d'action facultatif |
| `src\StatusStripEx.cs` | `StatusStripEx` | Barre d'état avec barre de progression masquée par défaut |
| `src\StartPage.cs` | `StartPage` | Écran d'accueil sensible au thème avec étapes, liens récents et légende |
| `src\ToolbarBuilder.cs` | `ToolbarBuilder` | Constructeur fluide de barre d'outils partagée |
| `src\ListViewHelpers.cs` | `ListViewHelpers`, `ColumnSpec` | Colonnes pondérées (`FitColumns`), tri par en-tête et double mise en mémoire tampon |
| `src\TextOutputDialog.cs` | `TextOutputDialog` | Fenêtre de journal en lecture seule (**Copy**, **Save as...**, **Close**) |
| `src\CompareForm.cs` | `CompareForm`, `Comparison`, `CompareOptions`, `ExternalCompareTool`, `PairFormatter` | Fenêtre diff ligne par ligne par onglets avec outil externe facultatif |
| `src\Diff\LineDiff.cs` | `LineDiff`, `DiffLine`, `DiffKind` | Moteur de comparaison (`Compute`, `WithContext`) |
| `src\HelpForm.cs` | `HelpForm` | Fenêtre d'aide avec recherche et thème dynamique |
| `src\ConfirmListDialog.cs` | `ConfirmListDialog` | Dialogue de confirmation listant tous les éléments touchés |
| `src\InputDialog.cs` | `InputDialog`, `InputBrowse` | Saisie d'une ligne avec validation et parcours fichier/dossier |
| `src\EnvironmentPrompt.cs` | `EnvironmentPrompt`, `EnvironmentAnswer` | Classification dev/test, refus PROD et oubli des réponses |
| `src\EnvironmentBadge.cs` | `EnvironmentBadge` | Pastille toujours visible indiquant l'état de sécurité de l'environnement |

## Intégration dans un greffon

Ajoutez `XrmTools.UI` en sous-module Git (`external/XrmTools.UI`) et importez `XrmTools.UI.projitems` dans votre `.csproj` :

```xml
<PropertyGroup>
  <XrmToolsUIDir Condition="'$(XrmToolsUIDir)' == '' And Exists('$(MSBuildProjectDirectory)\..\..\external\XrmTools.UI\XrmTools.UI.projitems')">$(MSBuildProjectDirectory)\..\..\external\XrmTools.UI\</XrmToolsUIDir>
  <XrmToolsUIDir Condition="'$(XrmToolsUIDir)' == ''">$(MSBuildProjectDirectory)\..\..\..\XrmTools.UI\</XrmToolsUIDir>
</PropertyGroup>
<Import Project="$(XrmToolsUIDir)XrmTools.UI.projitems" Label="Shared" />
```

Appelez `Theme.LoadSaved()` au démarrage et `Theme.StyleDialog(this)` sur vos dialogues personnalisés tout en restant en C# 7.3.

## Compilation et vérifications

```powershell
git clone https://github.com/TC-Program-Integration/XrmTools.UI.git
cd XrmTools.UI
dotnet build tools\checks\UiKitChecks.csproj -c Release
tools\checks\bin\Release\net48\UiKitChecks.exe
```

Exécute les suites `BannerChecks`, `DialogChecks`, `EnvironmentChecks`, `StartPageChecks`, `ThemeChecks` et `ToolbarChecks` (`UI kit checks passed`).
