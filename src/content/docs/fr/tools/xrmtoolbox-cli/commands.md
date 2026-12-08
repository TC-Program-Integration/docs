---
title: "Référence des commandes CLI"
sidebar:
  label: "Commandes"
---

> **Référence.** Toutes les commandes, options globales et codes de sortie pris en charge par `XrmToolBox.Cli.exe` (`xtb`).

## Syntaxe générale

```powershell
xtb <commande> [sous-commande] [options]
xtb run <greffon-ou-commande> [sous-cmd] [options-connexion] [-i] [-- <args-greffon>]
```

## Options globales

| Option | Rôle |
|---|---|
| `--override-path <dir>` | Remplace le dossier racine XrmToolBox (accepte aussi `/overridepath:<dir>`) |
| `--format <table \| json \| csv>` | Format de sortie (par défaut : `table` ; `--json` équivaut à `--format json`) |
| `--non-interactive` | Échoue au lieu de demander une saisie, un secret ou une confirmation |
| `--yes` | Confirme automatiquement les invites lorsque cela est permis |
| `--verbose`, `-v` | Active les diagnostics détaillés |
| `--quiet`, `-q` | Masque les messages non essentiels |
| `--help`, `-h` | Affiche l'aide de la commande ou sous-commande |
| `--version` | Affiche les versions de `XrmToolBox.Cli`, `XrmToolBox.Extensibility` et `McTools.Xrm.Connection` |

Options de connexion usuelles pour les commandes Dataverse et les greffons : `-c` / `--connection <nom-ou-id>`, `--connection-string <cs>`, `--url <url>` et `--additional-connection <spec>`.

## `xtb connection`

Gérer les connexions XrmToolBox enregistrées et vérifier la connectivité Dataverse.

| Sous-commande | Options | Rôle |
|---|---|---|
| `list` | `[--file <name>]` | Lister les connexions enregistrées |
| `show` | `<name-or-id> [--file <name>]` | Afficher les détails d'une connexion (secrets masqués) |
| `add` | `--name <name> (--connection-string <cs> \| --url <url> ...)` | Ajouter une connexion (préférez `--password-stdin` / `--secret-stdin` aux secrets en argument) |
| `update` | `<name-or-id> [--new-name <n>] [--url <u>] [--timeout <hh:mm:ss>] [--use-mfa] [--client-id <g>] [--reply-url <u>]` | Mettre à jour une connexion existante |
| `remove` | `<name-or-id> [--file <name>] [--yes]` | Supprimer une connexion |
| `test` | `[<name-or-id>] [--connection-string <cs> \| --url <url> ...]` | Tester la connectivité et exécuter `WhoAmI` |
| `files` | — | Lister les fichiers de connexions enregistrés |

## `xtb plugin` et `xtb run`

Découvrir, installer, mettre à jour, désinstaller et exécuter les greffons (`xtb run` est un raccourci pour `xtb plugin run`).

| Sous-commande | Options | Rôle |
|---|---|---|
| `list` | `[--search <text>] [--category <cat>] [--cli-only] [--include-hidden]` | Lister les greffons installés selon le manifeste MEF |
| `search` | `[<query>] [--category <cat>] [--mvp] [--open-source] [--updates-only]` | Rechercher dans la Tool Library |
| `info` | `<name-or-nuget-id>` | Afficher les détails d'un greffon et ses commandes CLI |
| `install` | `<name-or-nuget-id> [--version <ver>] [--accept-license] [--defer-restart]` | Installer un greffon depuis NuGet / Tool Library |
| `update` | `[<name-or-nuget-id> \| --all] [--accept-license] [--defer-restart]` | Mettre à jour un greffon ou tous |
| `uninstall` | `<name-or-nuget-id> [--yes] [--defer-restart]` | Désinstaller un greffon |
| `rescan` | — | Forcer une réanalyse MEF isolée et reconstruire `manifest.json` |
| `run` | `<plugin-or-command> [subcmd] [conn-opts] [-i] [-- <plugin-args>]` | Exécuter une sous-commande CLI d'un greffon (ou `-i` en mode interactif) |
| `invoke` | `<name-or-id> [conn-opts] [--action <method>] [--message <data>] [--timeout <sec>]` | Invoquer un greffon WinForms classique sans interface |
| `open-gui` | `<name-or-id> [--connection <name>]` | Ouvrir `XrmToolBox.exe` directement sur un greffon |

:::tip[Analyse MEF isolée]
`plugin rescan`, `install`, `update` et `uninstall` analysent `Plugins/` dans un `AppDomain` enfant jetable avant d'écrire `manifest.json`, évitant ainsi de verrouiller les DLL si un autre greffon est mis à jour dans le même processus.
:::

## `xtb dataverse`

Commandes Dataverse intégrées (nécessitent une connexion `-c` ou des paramètres de connexion).

| Sous-commande | Options | Rôle |
|---|---|---|
| `whoami` | — | Afficher l'utilisateur, l'unité d'affaires et l'organisation connectée |
| `query` | `(--fetchxml <xml> \| --file <path.xml>) [--all-pages]` | Exécuter une requête FetchXML |
| `entities` | `[--search <text>] [--custom-only]` | Lister les métadonnées des tables |
| `entity` | `<logicalName> [--attributes]` | Inspecter une table et ses colonnes |
| `solution list` | `[--managed \| --unmanaged]` | Lister les solutions Dataverse |
| `solution export` | `--name <uniqueName> --output <file.zip> [--managed]` | Exporter une solution |
| `solution import` | `--file <file.zip> [--overwrite] [--publish] [--async] [--timeout <sec>]` | Importer une solution |
| `publish` | `[--entity <logicalName> \| --all]` | Publier les personnalisations (`PublishXml` / `PublishAllXml`) |

## `xtb config`

| Sous-commande | Rôle |
|---|---|
| `paths` | Afficher les répertoires actifs (`Plugins`, `Settings`, `Connections`, `Logs`) |
| `get [<key>]` | Afficher un ou tous les paramètres de configuration |
| `set <key> <value>` | Mettre à jour un réglage dans `XrmToolBox.Settings.xml` |
| `security` | Afficher les restrictions de registre TI configurées |

## `xtb logs`

| Sous-commande | Options | Rôle |
|---|---|---|
| `list` | — | Lister les fichiers journaux dans `LogsPath` |
| `tail` | `<name> [--lines <n>]` | Afficher les `N` dernières lignes d'un journal (`50` par défaut) |
| `clean` | `[--days <n>]` | Supprimer les journaux plus anciens que `N` jours |

## Codes de sortie

| Code | Signification |
|---|---|
| `0` | Succès |
| `1` | Erreur générale (ou échec d'une commande de greffon) |
| `2` | Commande ou argument invalide |
| `3` | Élément introuvable (connexion, greffon ou ressource) |
| `4` | Échec de connexion ou absence de connexion |
| `5` | Action bloquée ou refusée (production ou approbation non interactive manquante) |
| `6` | Redémarrage requis pour finaliser la mise à jour d'un greffon |
| `130` | Annulé par l'utilisateur (`Ctrl+C` ou refus de confirmation) |
