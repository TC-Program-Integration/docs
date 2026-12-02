---
title: "Installer et se connecter"
---

> **Pour :** configurer un poste Windows 10 ou 11 à neuf, vérifier l'installation, installer les outils
> XrmToolBox et se connecter à Dataverse avec `pac`. **Résultat :** toutes les vérifications locales passent et votre poste est prêt.

## 1. Installation automatisée (`setup.cmd`)

Aucun droit d'administrateur n'est requis. Placez le dossier du projet **en dehors de OneDrive** et d'un
chemin contenant des parenthèses `(` ou `)`, ouvrez PowerShell dans le dossier et exécutez :

```powershell
.\setup.cmd
```

`setup.cmd` installe chaque outil dans votre profil utilisateur avec [Scoop](https://scoop.sh) :

- **PowerShell 7**, **Git**, **gh**, **Node.js 24**, **pnpm**, **uv** et **Python 3.12+**
- *(Optionnel)* **Power Platform CLI (`pac`)** et **Ollama** pour le clavardage IA local de la documentation
- Puis exécute `pnpm install`, `uv sync`, `pnpm exec playwright install chromium` et lance les tests hors ligne

| Option | Effet |
|---|---|
| `-SkipBrowser` | Ignore le téléchargement de Chromium ; les tests navigateur utilisent Microsoft Edge |
| `-SkipDocsChat` | Ignore l'installation d'Ollama et du modèle de clavardage IA |
| `-Doctor` | Vérifie tout sans rien modifier et écrit `doctor-report.txt` |
| `-Clean` | Nettoie une installation conflictuelle de Node / nvm / pnpm |

Si le réseau d'entreprise bloque le téléchargement de Chromium, `setup.cmd` détecte Microsoft Edge et vous propose de l'utiliser à la place (ou passez `.\setup.cmd -SkipBrowser`). À la fin, si `gh` n'est pas encore connecté ou si les greffons d'équipe n'ont pas pu être téléchargés depuis GitHub, l'assistant vous propose d'exécuter `gh auth login` puis affiche les commandes pour finaliser.

Si une politique d'entreprise bloque l'amorçage initial de Scoop, exécutez une seule fois :

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
Invoke-RestMethod -Uri https://get.scoop.sh | Invoke-Expression
```

Puis relancez `.\setup.cmd`.

### Quelque chose cloche ? Lancez le diagnostic (`-Doctor`)

```powershell
.\setup.cmd -Doctor
```

Le mode `-Doctor` vérifie chaque binaire, les paquets Node/Python, le navigateur Playwright et l'authentification
`pac`, et affiche la commande exacte pour réparer un élément précis (ou installation manuelle via `pnpm install` + `uv sync`).

## 2. Installer XrmToolBox et les outils de l'équipe

Téléchargez **XrmToolBox** (aucun droit administrateur requis) et installez les greffons utilisés pour pousser vers **dev** et **test** :

| Outil XrmToolBox | Fichier lu dans le projet | Usage |
|---|---|---|
| **Schema as Code** | `schema/out/schema.json` | Crée ou met à jour les tables, colonnes et choix bilingues (`1033`/`1036`) |
| **Web Resources Manager** | `dist/` et `webresources.links.xml` | Téléverse et publie les ressources web HTML, JS, CSS et SVG |
| **Command Buttons** | `dist/deploy.json` | Crée ou met à jour les boutons de barre de commandes (`label`, `labelFr`, `tooltip`, `tooltipFr`) |
| **Flows as Code** | `flows/out/*/flow.json` | Pousse les flux Power Automate en dev et inspecte leurs exécutions |

## 3. Se connecter à Dataverse avec `pac`

Pour utiliser les commandes de lecture (`pnpm dv:q`, `pnpm dv:access`, `pnpm dv:pull`, `pnpm dv:verify`), authentifiez-vous :

```powershell
pac auth create --environment https://votre-org-dev.crm3.dynamics.com
pac org who
pnpm dv:q tools/queries/my-user.xml
pnpm dv:access
```

:::caution[Accès en lecture seule par CLI]

Les scripts du dépôt n'appellent Dataverse qu'en **lecture seule** via `pac`, sous votre propre compte.
Ne stockez jamais de secret client ni de jeton dans le dépôt.

:::
