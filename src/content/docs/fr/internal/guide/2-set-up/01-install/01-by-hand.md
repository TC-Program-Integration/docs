---
title: "Installer manuellement"
---

> **Pour :** toute personne dont `setup.cmd` s'est arrêté à une étape, ou qui veut installer ou réparer un seul outil
> isolément. **Résultat :** les mêmes outils que `setup.cmd` installe, chacun vérifié. Aucun droit d'administrateur.

`setup.cmd` effectue tout cela pour vous ([installation](/docs/fr/internal/guide/2-set-up/01-install/)). Utilisez cette page pour l'étape qu'il
n'a pas pu exécuter, puis relancez `.\setup.cmd` : il reprend là où il s'est arrêté.

## Avant d'installer quoi que ce soit : vérifier ce qui est déjà présent

Un ordinateur portable de travail possède souvent déjà certains de ces outils (un projet antérieur, le script d'une autre équipe,
l'image du service TI). Installer par-dessus est la cause la plus fréquente de problèmes, alors regardez d'abord. Dans PowerShell :

```powershell
foreach ($tool in "scoop","git","nvm","node","pnpm","uv","python","pac","code","claude") {
  $found = Get-Command $tool -ErrorAction SilentlyContinue
  $where = if ($found) { $found[0].Source } else { "-- not found" }
  "{0,-8} {1}" -f $tool, $where
}
```

| Vous voyez | Cela signifie | Action |
|---|---|---|
| un chemin | installé et dans le `PATH` | ignorez son étape d'installation ; vérifiez la version plus tard à la section 6 |
| `-- not found` | non installé, **ou** installé mais absent du `PATH` | cherchez son dossier (tableau ci-dessous) avant d'installer |

| Outil | Dossier à vérifier | Si le dossier existe mais la commande est introuvable |
|---|---|---|
| Scoop | `$HOME\scoop` | ajoutez `$HOME\scoop\shims` au `PATH` utilisateur (voir section 1) ; ne relancez pas l'installateur |
| Git | `$HOME\scoop\apps\git`, `C:\Program Files\Git` | ajoutez son dossier `cmd` au `PATH`, ou `scoop install git` |
| nvm | `$HOME\scoop\apps\nvm`, `$env:NVM_HOME` | inutile ; s'il bloque des outils, `.\setup.cmd -Clean` le supprime |
| Node | `$HOME\scoop\apps\nodejs-lts` | doit être en v24 ; un second Node (nvm, un vieil installateur) peut le masquer : `Get-Command node -All` |
| pnpm | `$HOME\scoop\apps\nodejs-lts`, corepack | `corepack enable pnpm` ; `Get-Command pnpm -All` affiche chaque copie, et la première doit s'exécuter |
| uv, Python | `$HOME\scoop\apps\uv`, `$HOME\.local\bin` | `scoop reset uv`, ou ajoutez `$HOME\.local\bin` au `PATH` |
| pac | dossier d'extension VS Code `$HOME\.vscode\extensions\microsoft-isvexptools.powerplatform-vscode-*`, `$HOME\.dotnet\tools` | utilisez le terminal de VS Code, ou ajoutez `$HOME\.dotnet\tools` au `PATH` |
| VS Code | `$HOME\scoop\apps\vscode` | `scoop reset vscode` ; la commande est `code` |
| Claude Code CLI | non installé par ce projet | installez-le selon ses instructions officielles, puis `Get-Command claude` |

### Règles qui évitent la plupart des problèmes d'installation

1. **Vérifiez, puis installez.** N'exécutez jamais un installateur pour un outil que `Get-Command` trouve déjà.
2. **« Not recognized » est un message lié au `PATH`**, pas à une absence d'installation. Vérifiez le dossier, puis appelez le programme par son chemin complet. Si cela fonctionne, corrigez le `PATH` ; ne réinstallez pas.
3. **Un installateur qui s'arrête sur un dossier existant le protège.** Ne supprimez pas le dossier pour le faire disparaître. Regardez à l'intérieur, puis renommez-le (`Rename-Item <folder> <folder>.old`) si vous avez vraiment besoin d'une installation propre.
4. **Un nouveau terminal est nécessaire après chaque installation** (ou mettez à jour `$env:Path` comme à la section 1). De nombreux signalements « ça ne s'est pas installé » proviennent d'une ancienne fenêtre.
5. **Deux copies d'un même outil se masquent mutuellement.** `Get-Command <tool> -All` liste chaque copie dans l'ordre du `PATH` ; la première s'exécute. Supprimez celle que vous ne vouliez pas garder (`scoop uninstall <tool>`).
6. **`Set-ExecutionPolicy` décide uniquement quels scripts PowerShell peuvent s'exécuter.** Cela ne répare pas une entrée manquante dans le `PATH`, un dossier non vide ou un programme absent. Utilisez `-Scope CurrentUser` (ou `-Scope Process` pour une fenêtre) ; jamais administrateur.
7. **Pas de droits d'administrateur.** Si une instruction indique « Exécuter en tant qu'administrateur », arrêtez : il existe une méthode au niveau utilisateur (Scoop, l'extension VS Code, une entrée `PATH` utilisateur), ou demandez au service TI.
8. **Mandataire d'entreprise ou téléchargement bloqué** (délais expirés, erreurs de certificat ou 403) : l'outil ne s'est pas installé, donc le dossier est partiel. Signalez le texte d'erreur au service TI, et ne supprimez le dossier partiel qu'après l'avoir examiné.
9. **Modifiez une seule chose à la fois, puis relancez la vérification ci-dessus.** Coller un correctif destiné à un autre problème (un changement de politique, une réinstallation) masque la véritable cause.
10. **Conservez la sortie.** Lorsque vous demandez de l'aide, collez la commande en échec et son message complet ainsi que le résultat de la vérification ci-dessus.

## 1. Installer Scoop

[Scoop](https://scoop.sh) installe des outils en ligne de commande dans votre propre dossier (`C:\Users\<vous>\scoop`)
et les ajoute à votre `PATH`, ce qui fonctionne sans droits d'administrateur.

**Scoop est déjà installé ?** Si la vérification ci-dessus a trouvé `scoop`, sautez cette section. Si elle ne l'a pas trouvé, mais que le dossier `$HOME\scoop` existe, l'installateur s'arrête avec un message signalant un dossier non vide. Cela ne signifie pas que Scoop est manquant : cela signifie que Scoop est installé et que seul son dossier `shims` manque dans le `PATH` :

```powershell
$shims = "$HOME\scoop\shims"
$user = [Environment]::GetEnvironmentVariable("Path", "User")
if (($user -split ";") -notcontains $shims) { [Environment]::SetEnvironmentVariable("Path", "$user;$shims", "User") }
$env:Path += ";$shims"
scoop --version
```

Si `scoop` demeure introuvable, `& "$HOME\scoop\shims\scoop.ps1" --version` indique s'il s'exécute tout court. Seulement lorsque le dossier est vide ou corrompu : renommez-le (`Rename-Item "$HOME\scoop" scoop.old`), puis installez. Sinon, dans une fenêtre PowerShell normale :

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
Invoke-RestMethod -Uri https://get.scoop.sh | Invoke-Expression
```

Puis Git (Scoop lui-même en a besoin pour ajouter des compartiments et pour se mettre à jour), et le compartiment « extras » pour les applications
telles que VS Code :

```powershell
scoop install git
scoop bucket add extras
```

Ouvrez un **nouveau** terminal après chaque groupe d'installations ci-dessous afin qu'il voie le nouveau `PATH`.

## 2. Les outils

| Outil | Nécessaire pour | Installation |
|---|---|---|
| Node 24 et pnpm | compilation, aperçu, tests | [section 3](#3-node-24-et-pnpm) |
| uv et Python | flux, site de documentation | [section 4](#4-python-avec-uv) |
| Power Platform CLI (pac) | lecture de Dataverse, connexion | [section 5](#5-power-platform-cli-pac) |
| VS Code | édition | `scoop install vscode` (compartiment extras) ; acceptez les extensions recommandées par le dossier |
| Microsoft Edge | tests navigateur | déjà présent sur Windows |

## 3. Node 24 et pnpm

Le projet utilise Node 24 (inscrit dans `.nvmrc` et dans `engines` de `package.json`). Installez exactement cette
version avec scoop, et bloquez-la afin que `scoop update` ne la déplace pas vers la suivante :

```powershell
scoop install nodejs-lts@24.21.0
scoop hold nodejs-lts
node --version           # v24.x
```

pnpm est fourni avec Node 24 par l'entremise de corepack, qui exécute exactement la version de pnpm que le projet verrouille dans
`package.json` (`packageManager`) :

```powershell
corepack enable pnpm
pnpm --version
```

Si `corepack enable` est refusé, `scoop install pnpm` installe pnpm séparément. N'installez pas
pnpm ou corepack avec `npm install -g`.

**Vous utilisez déjà nvm ?** `nvm install 24` et `nvm use 24` fonctionnent aussi, mais la vérification de sécurité de nvm (sur certains
ordinateurs) bloque tout outil qu'il n'a pas installé lui-même, et nvm peut sélectionner un autre Node par dossier.
Lorsque cela se produit, `.\setup.cmd -Clean` supprime nvm et installe Node 24 à la manière de scoop.

## 4. Python avec uv

[uv](https://docs.astral.sh/uv/) installe Python et les outils Python, et crée les environnements
virtuels :

```powershell
scoop install uv
uv python install 3.12           # Python lui-même ; ou : scoop install python
```

Les outils Python du projet sont répertoriés dans `pyproject.toml` et verrouillés dans `uv.lock` : Black, Ruff et
Pyright pour `flows/`. Une seule commande crée le dossier `.venv` et les installe :

```powershell
uv sync
```

Il n'y a rien à activer : les scripts `pnpm` pour les flux et la documentation passent par `uv run`, qui utilise
cet environnement. Relancez `uv sync` après avoir récupéré une modification de `pyproject.toml` ou `uv.lock`.

## 5. Power Platform CLI (pac)

pac est le moyen utilisé par les outils pour lire Dataverse. Sans droits d'administrateur, installez l'extension VS Code
**Power Platform Tools** (elle inclut pac et s'installe pour votre utilisateur). Son terminal dispose de `pac` dans le
`PATH` ; pour un terminal ordinaire, utilisez le terminal intégré de VS Code ou installez pac comme
outil .NET (ce que fait `setup.cmd`) :

```powershell
scoop install dotnet-sdk
dotnet tool install --global Microsoft.PowerApps.CLI.Tool
```

## 6. Vérifier

Ouvrez un **nouveau** terminal et exécutez chacune de ces commandes ; chacune affiche une version (`pac` affiche son aide) :

```powershell
scoop --version; git --version; nvm version; node --version; pnpm --version; uv --version; pac
```

Si `python` ouvre le Microsoft Store, utilisez `py` à la place, ou désactivez les « Alias d'exécution d'application » pour python
dans les Paramètres Windows. Pour tout mettre à jour plus tard : `scoop update *`.

Relancez ensuite `.\setup.cmd` : il installe les paquets du projet et exécute les tests. Ensuite,
[connectez-vous avec pac](/docs/fr/internal/guide/2-set-up/01-install/#3-se-connecter-à-dataverse-avec-pac).
