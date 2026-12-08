---
title: "Vue d'ensemble et installation du CLI XrmToolBox"
sidebar:
  label: "Vue d'ensemble et installation"
---

> **Pour :** installer et exécuter le fork CLI de XrmToolBox maintenu par TC Program Integration. **Résultat :** l'application bureau `XrmToolBox.exe` et l'outil en ligne de commande `XrmToolBox.Cli.exe` (`xtb`) prêts localement ou en intégration continue.

[TC-Program-Integration/XrmToolBox](https://github.com/TC-Program-Integration/XrmToolBox) est un fork de [MscrmTools/XrmToolBox](https://github.com/MscrmTools/XrmToolBox) (licence GNU GPL v3.0). Il conserve intégralement l'application Windows de bureau et ajoute :

- **`XrmToolBox.Cli.exe`** : un hôte CLI sans interface et interactif (`xtb`) pour gérer les connexions enregistrées, les greffons, la Tool Library, les opérations Dataverse (requêtes, métadonnées, solutions, publication), la configuration et les flux de greffons.
- **`XrmToolBox.Core`** : les services partagés entre GUI et CLI pour les connexions, réglages, politiques de sécurité TI, analyse MEF isolée (`manifest.json`) et invocation sans interface.
- **Extensibilité CLI des greffons** : `IXrmToolBoxCliPlugin`, `IXrmToolBoxInteractiveCliPlugin` et `ICliInteraction` dans `XrmToolBox.Extensibility`, plus la découverte par métadonnées (`CliPluginResolver`) pour rester compatible avec l'amont.

## Contenu du paquet de version

Chaque version étiquetée `v*` publie `XrmToolbox.zip` sur [GitHub Releases](https://github.com/TC-Program-Integration/XrmToolBox/releases), contenant :

- `XrmToolBox.exe` — l'application WinForms de bureau.
- `XrmToolBox.Cli.exe` — l'exécutable en ligne de commande compagnon.
- Tous les assemblages hôtes requis (sans fichiers `.pdb` ni journaux `Logs/`).

Les deux exécutables partagent le même répertoire de stockage (`Connections/`, `Plugins/`, `Settings/`, `Logs/`), ce qui rend les connexions créées dans l'un immédiatement utilisables dans l'autre.

## Installation depuis GitHub Releases

1. Téléchargez la dernière archive `XrmToolbox.zip` (`v1.2026.9.78-cli.1`) :
   [`https://github.com/TC-Program-Integration/XrmToolBox/releases/latest/download/XrmToolbox.zip`](https://github.com/TC-Program-Integration/XrmToolBox/releases/latest/download/XrmToolbox.zip).
2. Débloquez l'archive avant de l'extraire afin que Windows ne bloque pas les DLL ni les exécutables :

   ```powershell
   Unblock-File "$HOME\Downloads\XrmToolbox.zip"
   Expand-Archive "$HOME\Downloads\XrmToolbox.zip" "$HOME\XrmToolBox" -Force
   ```

3. Ajoutez facultativement un raccourci `xtb.cmd` dans un dossier figurant sur votre `PATH` (par exemple `$HOME\bin\xtb.cmd`) :

   ```cmd
   @echo off
   "%USERPROFILE%\XrmToolBox\XrmToolBox.Cli.exe" %*
   ```

4. Vérifiez l'installation :

   ```powershell
   xtb --version
   xtb config paths
   ```

:::tip[Stockage standard ou isolé]
Par défaut, XrmToolBox enregistre ses réglages, connexions et greffons sous `%AppData%\MscrmTools\XrmToolBox` (ou à côté de `XrmToolBox.exe` en mode portable). Utilisez `--override-path <dir>` (ou `/overridepath:<dir>`) pour isoler un répertoire en CI ou par projet.
:::

## Compilation depuis les sources

Nécessite le SDK .NET sur Windows (ciblant `.NET Framework 4.8` via les assemblages de référence fournis) :

```powershell
git clone https://github.com/TC-Program-Integration/XrmToolBox.git
cd XrmToolBox
dotnet build XrmToolBox.sln -c Release
```

Les deux dossiers Release générés sont exploitables directement :

- `XrmToolBox\bin\Release\XrmToolBox.Cli.exe` à côté de `XrmToolBox.exe`
- `XrmToolBox.Cli\bin\Release\XrmToolBox.Cli.exe` (prépare automatiquement `XrmToolBox.exe` et les assemblages hôtes lors de la compilation afin que les greffons référençant `XrmToolBox.exe` se chargent sans erreur)

Exécuter la suite de tests CLI :

```powershell
dotnet test XrmToolBox.Cli.Tests/XrmToolBox.Cli.Tests.csproj -c Release --no-build
```

## Licence et attribution amont

Ce fork est distribué sous la licence **GNU General Public License v3.0 (GPL-3.0)** et conserve les avis de droits d'auteur de Tanguy Touzard (`MscrmTools/XrmToolBox`). Modifié en 2026 par TC Program Integration pour ajouter `XrmToolBox.Cli`, `XrmToolBox.Core` et l'extensibilité CLI des greffons.
