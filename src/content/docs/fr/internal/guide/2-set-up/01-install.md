---
title: "Installer et se connecter"
---

> **Pour :** toute personne qui configure un ordinateur portable de travail Windows. **Résultat :** les outils installés, les
> paquets du projet installés et testés, XrmToolBox avec les outils de l'équipe et pac connecté à
> dev. Une fois par ordinateur ; la connexion une fois par environnement. Aucun droit d'administrateur n'est requis.

```mermaid
flowchart LR
  a["1. setup.cmd<br/>outils + paquets + XrmToolBox + greffons"] --> b["2. pac auth create<br/>se connecter à dev"]
  b --> c["3. Commencer à travailler<br/>pnpm xrm, pnpm dv:preview"]
```

*Les quatre étapes ci-dessous. Lorsqu'une étape échoue, exécutez le diagnostic avant de modifier quoi que ce soit.*

## 1. Exécuter setup.cmd

Double-cliquez sur `setup.cmd` dans le dossier du projet, ou exécutez-le depuis un terminal ouvert à cet endroit :

```powershell
.\setup.cmd
```

Il installe uniquement ce qui manque, pour votre utilisateur : Scoop, PowerShell 7, Git, Node 24, pnpm, uv et Python. Ensuite, il
installe les paquets du projet (`pnpm install`, `uv sync`) et exécute les tests hors ligne. Il peut être relancé sans
risque : ce qui est déjà présent et fonctionne est laissé intact. Enfin, il vérifie que Node et pnpm fonctionnent également
dans un nouveau terminal, pas seulement dans cette fenêtre.

| Option | Effet |
|---|---|
| `-SkipBrowser` | ignore le téléchargement de Chromium ; les tests navigateur utilisent alors Microsoft Edge |
| `-Doctor` | vérifie tout sans rien modifier (ci-dessous) |
| `-Clean` | nettoie sans demander une installation conflictuelle de Node et pnpm (ci-dessous) |

Les options se placent après le nom : `.\setup.cmd -SkipBrowser`.

Avant d'installer, il recherche les causes habituelles de problèmes : une fenêtre administrateur, un dossier de
projet dans OneDrive ou contenant `(` `)` dans son chemin, peu d'espace disque, aucun accès aux sites de
téléchargement. Une étape échouée est marquée **FAIL** avec **What to do** en dessous. Une étape qui dépend d'une étape
échouée est ignorée, et relancer `setup.cmd` reprend là où il s'est arrêté. Tout est consigné dans
`setup.log` dans le dossier du projet : envoyez ce fichier lorsque vous demandez de l'aide.

**Pourquoi `setup.cmd` et non `setup.ps1` ?** Windows refuse d'exécuter un script PowerShell provenant d'un
téléchargement ou d'une archive zip (« n'est pas signé numériquement » / *is not digitally signed*). `setup.cmd` lance `setup.ps1` avec cette vérification
désactivée pour cette fenêtre uniquement, et ne modifie aucun paramètre. Si la politique de votre ordinateur bloque
également `setup.cmd`, exécutez `Unblock-File .\setup.ps1` et réessayez, ou demandez au service TI.

**Node 24, et un seul.** Le projet utilise Node 24 (`.nvmrc`, `package.json`). Lorsque l'installation détecte un
autre Node, un `pnpm` qui ne s'exécute pas, ou nvm qui bloque des outils (« NVM blocked package-manager
execution », NVM4306), elle liste les problèmes et demande confirmation avant de les nettoyer. Si vous acceptez (ou si vous avez lancé
`.\setup.cmd -Clean`), elle désinstalle nvm ainsi que Node et pnpm de scoop, retire nvm de votre `PATH`
utilisateur, puis installe Node 24 avec scoop et pnpm via corepack. Les autres projets qui utilisaient nvm
utilisent alors ce Node 24 également. Répondez non si nvm est géré pour vous, et adressez-vous à votre administrateur.

### Quelque chose ne va pas ? Exécutez le diagnostic

```powershell
.\setup.cmd -Doctor
```

Il n'installe et ne modifie rien. Il vérifie la politique d'exécution, les blocages habituels, chaque outil
et sa version (Node doit être en version 24, pnpm doit s'exécuter, y compris dans un nouveau terminal), les paquets du projet (`node_modules`, `.venv`), la
connexion pac et les éventuels paramètres de mandataire (*proxy*). Il écrit `doctor-report.txt` dans le dossier du projet : envoyez ce
fichier à la personne qui vous aide.

Pour installer ou réparer un outil vous-même, suivez [installer manuellement](/docs/fr/internal/guide/2-set-up/01-install/01-by-hand/). Ce guide
commence par vérifier ce qui est déjà sur l'ordinateur, ce qui évite la plupart des problèmes d'installation.

## 2. Installer XrmToolBox et les outils de l'équipe

`setup.cmd` a déjà téléchargé XrmToolBox et installé les greffons de l'équipe pour vous.

[XrmToolBox](https://www.xrmtoolbox.com) est une application Windows qui héberge des outils pour Dataverse. Vous poussez
votre travail vers dev avec trois d'entre eux :

| Outil | Pousse |
|---|---|
| Web Resources Manager | les ressources web compilées, via `webresources.links.xml` |
| Command Buttons | les boutons de barre de commandes décrits dans `dist/deploy.json` |
| Flows as Code | les flux dans `flows/out/<key>/flow.json` ; son onglet **Runs** affiche les exécutions et les erreurs |

Pour démarrer XrmToolBox avec les dernières mises à jour des greffons :

```powershell
pnpm xrm                              # vérifie les mises à jour et lance XrmToolBox
# ou : tools\xrmtoolbox\launch.cmd
```

Cette commande vérifie les dernières versions des outils de l'équipe, télécharge toute mise à jour dans
`%AppData%\MscrmTools\XrmToolBox\Plugins` et lance XrmToolBox.

`setup.cmd` place également un raccourci **XrmToolBox** sur votre Bureau. Faites un clic droit sur le raccourci et
choisissez **Épingler à la barre des tâches** (ou **Épingler au menu Démarrer**) pour y accéder en un clic à tout moment : chaque lancement vérifie
et applique automatiquement les dernières mises à jour de greffons avant de démarrer.

Dans XrmToolBox, les outils se trouvent dans la liste **Tools**. Connectez-vous à **dev** avec votre propre compte professionnel.

Installation manuelle, XrmToolBox portable, configuration de chaque outil vers le projet, ou outil qui n'apparaît
pas : [Configurer les outils XrmToolBox](/docs/fr/internal/guide/2-set-up/01-install/02-xrmtoolbox-tools/).

Les outils poussent uniquement vers dev et test : chacun demande une fois par environnement de quel type il s'agit, et la
production est refusée.

## 3. Se connecter à Dataverse avec pac

pac (la Power Platform CLI) est le moyen utilisé par chaque commande `pnpm dv:*` et `pnpm test:dataverse` pour lire
Dataverse. Connectez-vous à dev :

```powershell
pac auth create --environment https://<org>.crm3.dynamics.com
```

Une fenêtre de navigateur s'ouvre ; connectez-vous avec votre compte professionnel. Ensuite :

```powershell
pac org who        # qui vous êtes et quel environnement est actif
```

pac conserve un profil de connexion par environnement ; le changement et la suppression de profils sont décrits dans
[commandes](/docs/fr/internal/guide/8-reference/project/commands/). pac est la seule méthode de connexion utilisée par les outils. Les autres méthodes sont
bloquées volontairement par l'organisation : lisez [accès et sécurité](/docs/fr/internal/guide/9-help/access-and-security/)
avant d'essayer autre chose, et ne contournez jamais une connexion ou un blocage d'accès conditionnel.

`pac` est introuvable ? `setup.cmd` l'installe automatiquement ; avec l'extension VS Code, vous pouvez aussi utiliser le
terminal de VS Code. Les deux méthodes sont décrites dans [installer manuellement](/docs/fr/internal/guide/2-set-up/01-install/01-by-hand/#5-power-platform-cli-pac).

## 4. Vérifier que tout fonctionne

Depuis le dossier du projet :

```powershell
pnpm dv:q tools/queries/my-user.xml     # affiche votre propre dossier utilisateur depuis Dataverse
pnpm check:all                           # toutes les vérifications et tous les tests passent
```

Lorsque les deux passent, votre ordinateur est prêt. Si l'un échoue, exécutez `.\setup.cmd -Doctor`, puis consultez le
[dépannage](/docs/fr/internal/guide/9-help/troubleshooting/).

**Suivant :** [votre première fonctionnalité](/docs/fr/internal/guide/3-first-feature/first-feature/), qui prouve que vous êtes prêt pour une
vraie tâche. Vous créez un projet ? [Démarrer un nouveau projet](/docs/fr/internal/guide/2-set-up/02-start-a-new-project/).
