---
title: "Installer les greffons et règles de sécurité"
sidebar:
  label: "Installation et sécurité"
---

> **Pour :** installer les cinq greffons libres dans XrmToolBox et connaître leurs garde-fous communs. **Résultat :** greffons chargés en mode GUI comme en ligne de commande (`xtb`), avec protection dev/test active.

## Installation autonome

Chaque greffon est distribué sous forme d'assemblages .NET Framework 4.8 à placer dans le dossier **Plugins** de XrmToolBox :

| Mode d'installation | Chemin du dossier Plugins |
|---|---|
| Installation standard | `%AppData%\MscrmTools\XrmToolBox\Plugins` |
| Installation portable | Dossier `Plugins\` à côté de `XrmToolBox.exe` |

### Depuis GitHub Releases

1. Fermez complètement `XrmToolBox.exe` et tout processus `XrmToolBox.Cli.exe` pour libérer les fichiers DLL.
2. Téléchargez la dernière archive `-v*.zip` depuis la page Releases du greffon voulu :
   - [Flows as Code](https://github.com/TC-Program-Integration/FlowsAsCode/releases/latest) (`FlowsAsCode.dll`)
   - [Command Buttons](https://github.com/TC-Program-Integration/CommandButtons/releases/latest) (`CommandButtons.dll`)
   - [Schema as Code](https://github.com/TC-Program-Integration/SchemaAsCode/releases/latest) (`SchemaAsCode.dll`)
   - [Solution Delta](https://github.com/TC-Program-Integration/SolutionDelta/releases/latest) (`SolutionDelta.dll`)
   - [Web Resources Manager](https://github.com/TC-Program-Integration/WebResourcesManager/releases/latest) (les 5 DLL : `MscrmTools.WebresourcesManager.dll`, `Fizzler.dll`, `Yahoo.Yui.Compressor.dll`, `Svg.dll`, `EcmaScript.NET.dll`)
3. Débloquez les archives téléchargées sous Windows :

   ```powershell
   Unblock-File "$HOME\Downloads\*.zip"
   ```

4. Extrayez les DLL **directement dans** le dossier `Plugins` (jamais dans un sous-dossier, et sans doublons renommés du type `FlowsAsCode (1).dll`).
5. Lancez `XrmToolBox.exe` (ou exécutez `xtb plugin rescan` en ligne de commande).

### Paquets NuGet / Tool Library

Les quatre greffons originaux génèrent également des paquets `.nupkg` (`TCProgramIntegration.FlowsAsCode`, `TCProgramIntegration.CommandButtons`, `TCProgramIntegration.SchemaAsCode`, `TCProgramIntegration.SolutionDelta`) sur leurs versions GitHub Releases.

## Règles de sécurité communes

- **Développement et test uniquement** : chaque outil demande une fois par adresse d'environnement s'il s'agit d'un environnement de **développement ou test** ou de **production**, et refuse la production ainsi que les connexions libellées `PROD`. En mode CLI `--non-interactive`, l'absence de `--env-type dev` (ou `--env-type prod`) retourne le code de sortie `5`.
- **Votre connexion XrmToolBox uniquement** : aucun greffon ne demande ni ne conserve de mot de passe. Toutes les écritures s'exécutent avec vos droits Dataverse.
- **Aucun écrasement silencieux** : juste avant d'écrire ou de supprimer, les outils relisent la cible dans Dataverse et décochent ou signalent les éléments modifiés par quelqu'un d'autre depuis l'analyse.
- **Aucune suppression silencieuse** : Command Buttons, Flows as Code, Solution Delta et Web Resources Manager ne suppriment rien lors d'une poussée. Schema as Code bloque les suppressions par défaut, affiche un décompte des données réelles avant de supprimer et exige la saisie exacte du nom de l'environnement.
- **Autorisation explicite des commandes du dépôt** : toute commande `<BuildCommand>` / `buildCommand` issue d'un fichier de liens doit être approuvée à la première exécution et après chaque modification (ou explicitement via `--allow-repo-build` en CLI).
- **Confinement des chemins et durcissement XML** : `PathSafety` interdit tout lien sortant du dossier du dépôt ; les lecteurs XML bloquent les DTD, les filtres `LIKE` échappent les caractères génériques et les SVG contenant `DOCTYPE` ne sont pas prévisualisés.

## Thèmes partagés

Les cinq greffons compilent [XrmTools.UI](/docs/fr/tools/plugins/xrmtools-ui/) et partagent le réglage de thème stocké dans `%AppData%\MscrmTools\XrmToolBox\Settings\XrmTools.Theme.txt` : **Light**, **Dark**, **Midnight**, **Forest**, **Sand** et **Follow Windows**.
