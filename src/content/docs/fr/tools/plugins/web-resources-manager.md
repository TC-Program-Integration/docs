---
title: "Web Resources Manager"
---

> **Référence.** [TC-Program-Integration/WebResourcesManager](https://github.com/TC-Program-Integration/WebResourcesManager) (`v2.2026.11.20` + flux CLI, fork GPL-3.0 de `MscrmTools/MsCrmTools.WebResourcesManager`) : lie les ressources web Dataverse aux fichiers locaux, surveille les enregistrements, compile avant la poussée, détecte les conflits à 3 voies, crée les ressources manquantes liées et expose des commandes CLI dev/test.

- **Dépôt du greffon :** [TC-Program-Integration/WebResourcesManager](https://github.com/TC-Program-Integration/WebResourcesManager) (dérivé du commit amont `93e9bf3`)
- **Téléchargement :** [`WebResourcesManager-v2.2026.11.20.zip`](https://github.com/TC-Program-Integration/WebResourcesManager/releases/latest) (fournit les 5 DLL : `MscrmTools.WebresourcesManager.dll`, `Fizzler.dll`, `Yahoo.Yui.Compressor.dll`, `Svg.dll`, `EcmaScript.NET.dll`)
- **Compatibilité :** l'interface graphique fonctionne dans XrmToolBox officiel comme dans le fork ; le flux CLI (`xtb run webresources-manager`) utilise [TC-Program-Integration/XrmToolBox](/docs/fr/tools/xrmtoolbox-cli/overview/).
- **Vous utilisez `Power-Platform-Starter` ?** [TC-Program-Integration/Power-Platform-Starter](https://github.com/TC-Program-Integration/Power-Platform-Starter) régénère `webresources.links.xml` automatiquement lors de `pnpm build`.

## Principaux ajouts du fork

- **Flux guidé en 4 étapes (`Load → Link files → Review → Push`)** avec 5 thèmes (**Light**, **Dark**, **Midnight**, **Forest**, **Sand** + **Follow Windows**), vignettes de synthèse (*Pending push*, *Linked to disk*, *Unsaved drafts*, *All loaded*) et réouverture de la dernière solution.
- **`webresources.links.xml` partagé en équipe** : correspondance automatique, glisser-déposer, chemins confinés par `PathSafety`, balise `<BuildCommand>` exécutée avant poussée après autorisation, et création automatique des nouvelles ressources liées manquantes lors du `push`.
- **Surveillance en direct** : observateur de dossiers (rebond 500 ms), **Refresh from disk**, et préservation des brouillons non enregistrés dans l'éditeur intégré.
- **Conflits à 3 voies et comparaison** : compare `RowVersion` et contenu avant écriture, signale les modifications externes en rouge et permet de pousser vers un **autre** environnement dev/test (**Push to > Add an environment...**).
- **Pagination > 5 000 composants & fichiers `.json`** : prend en charge les grandes solutions et associe `.json` au type `Data`.

## Ouvrir, lier, éditer et pousser

1. **Ouvrir** : **Open > Solution...**, **All web resources of the organization...**, ou **Open > Local folder...** pour créer des ressources web à partir du disque.
2. **Lier** : chargez `webresources.links.xml` via **Link files > Use a links file...** ou appariez dans **Link files...**.
3. **Éditer** : utilisez votre éditeur externe (**Open in your editor**, `code` par défaut) ou les onglets intégrés (`Ctrl+S` enregistrer, `Ctrl+P` enregistrer/pousser/publier, `Ctrl+U` pousser/publier), et testez un script sur formulaire via clic droit > **Open a form using this script...**.
4. **Pousser** : **Push changes** exécute la commande de compilation si configurée, relit les fichiers, vérifie les conflits et publie vers dev/test.

### Format du fichier de liens (`webresources.links.xml`)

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

Chaque chemin `Path` est relatif au fichier XML et confiné au dépôt ; la balise facultative `<BuildCommand>` requiert une confirmation explicite (ou `--allow-repo-build` en CLI).

## Règles de sécurité

- **Environnement connecté vs poussée vers un autre / CLI** : **Push to > Add an environment...** et la sous-commande CLI `push` demandent une fois par URL s'il s'agit de dev/test et bloquent la production ou tout environnement libellé `PROD`.
- **Confinement et durcissement** : `PathSafety` refuse les chemins hors dépôt, les lecteurs XML bloquent les DTD, les requêtes échappent les jokers `LIKE` et les SVG déclarant `DOCTYPE` ne sont pas prévisualisés. Voir [Installer les greffons et règles de sécurité](/docs/fr/tools/plugins/install-and-safety/).

## Flux CLI (`xtb run webresources-manager`)

Exécutez de manière automatisée ou interactive (`-i`) avec `xtb` (`validate` par défaut) :

```powershell
xtb run webresources-manager -- validate --links C:\repo\webresources.links.xml
xtb run webresources-manager -c MyDevOrg -- list --solution MySol --links C:\repo\webresources.links.xml
xtb run webresources-manager -c MyDevOrg -- push --links C:\repo\webresources.links.xml --solution MySol --build
```

| Sous-commande | Alias | Connexion requise | Options |
|---|---|---|---|
| `validate` | — | Non | `-l`, `--links <path>` (`webresources.links.xml`) |
| `list` | `scan` | Oui | `-l`, `--links <path>`, `-f`, `--folder <dir>`, `-s`, `--solution <name\|all>` |
| `diff` | `compare` | Oui | `-l`, `--links <path>`, `-f`, `--folder <dir>`, `-s`, `--solution <name\|all>` |
| `pull` | `save` | Oui | `-l`, `--links <path>`, `-f`, `--folder <dir>` (`.`), `-s`, `--solution <name\|all>`, `--overwrite` |
| `push` | `publish`, `apply` | Oui | `-l`, `--links <path>`, `-f`, `--folder <dir>`, `-s`, `--solution <name\|all>`, `--build`, `--allow-repo-build`, `--env-type <dev\|prod>` |

Prend en charge `--json`, `--non-interactive` et `--yes`, avec code de sortie `5` en cas de production, environnement non classé sans `--env-type`, `BuildCommand` non approuvé via `--allow-repo-build`, ou écrasement local sans `--overwrite`.

## Installation, compilation et attribution

- **Installation :** suivez [Installer les greffons et règles de sécurité](/docs/fr/tools/plugins/install-and-safety/) et copiez **les 5 DLL** extraites de `WebResourcesManager-v*.zip`. Ce fork ne publie pas sur NuGet sous l'ID amont `MsCrmTools.WebResourcesManager`.
- **Compilation :** `git clone --recurse-submodules https://github.com/TC-Program-Integration/WebResourcesManager.git`, puis `dotnet build MsCrmTools.WebResourcesManager.sln -c Release` et `dotnet run --project tools/checks/WebResourcesChecks.csproj -c Release` (`34` vérifications SDK).
- **Licence :** fork modifié de [MscrmTools/MsCrmTools.WebResourcesManager](https://github.com/MscrmTools/MsCrmTools.WebResourcesManager) (Tanguy Touzard), sous licence **GPL-3.0**.
