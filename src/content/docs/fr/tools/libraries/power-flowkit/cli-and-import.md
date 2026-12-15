---
title: "Ligne de commande, import et détection de dérive"
sidebar:
  label: "CLI, import et diff"
---

> **Pour :** utiliser `power-flowkit` depuis le terminal (`flowkit`), convertir en Python un flux conçu dans le concepteur et détecter la dérive entre votre code et un flux déployé. Disponible depuis `v2.6.0`.

La commande `flowkit` (ou `python -m flowkit`) suit l'organisation de projet déjà utilisée par la bibliothèque : `flows/<nom>/flow.py`, `flows/solution.json` et une sortie dans `flows/out/`.

| Commande | Rôle | Code de sortie |
|---|---|---|
| `flowkit new <nom>` | Crée `flows/<nom>/flow.py` (et `flows/solution.json` s'il manque). N'écrase jamais un flux existant. | `1` si le nom est invalide ou le flux existe |
| `flowkit check [chemins] [--schema FICHIER]` | Charge chaque flux et affiche les problèmes trouvés par `check()`. Les chemins peuvent être un dossier de flux, un dossier de flux ou des fichiers `flow.py` (défaut `./flows`). | `1` s'il y a un problème |
| `flowkit build [--flows-dir D] [--out D] [--only SOLUTION]` | Vérifie chaque flux, puis écrit `out/<Clé>/flow.json`, `out/flows.json` et un zip par solution. Affiche les avertissements de `solutions_for()`. | `1` en cas d'erreur de vérification ou de paramètres |
| `flowkit diff <déployé> [--flow DOSSIER] [--format text\|json]` | Compare un flux construit avec un `flow.json` exporté, une définition seule ou un zip de solution. | `0` identique, `1` dérive |
| `flowkit import <export> [options]` | Écrit `flows/<nom>/flow.py` à partir d'un flux exporté. | `1` en cas d'erreur, ou avec `--strict` si quelque chose n'est pas converti |

## Détecter la dérive avec `flowkit diff`

```powershell
flowkit build
flowkit diff solution-exportee.zip --flow overdue-tasks
flowkit diff flux-deploye.json --flow overdue-tasks --format json   # pour l'intégration continue
```

Les différences indiquent le chemin, par exemple `actions.List_rows.inputs.parameters.table: 'a' -> 'b'`, `actions.Foo: added` (seulement dans le flux déployé) ou `actions.Bar: removed`. L'ordre des clés est ignoré, pas celui des listes. Les valeurs que Power Automate ajoute seul sont ignorées : le `defaultValue` de `$connections` et `$authentication`, et chaque `operationMetadataId`. Dans un zip contenant plusieurs flux, le flux est choisi par son GUID de flux de travail, puis par son nom.

## Importer un flux conçu dans le concepteur

```powershell
flowkit import export.zip --workflow Overdue --name "Overdue tasks"
flowkit import flow.json --strict            # CI : échoue si quelque chose n'est pas converti
flowkit import flow.json --stdout            # affiche au lieu d'écrire
```

| Option | Signification |
|---|---|
| `--name`, `--key`, `--folder` | Nom affiché, clé PascalCase et nom de dossier (valeurs par défaut tirées du nom du fichier) |
| `--workflow TEXTE` | Partie du nom du fichier de flux, pour un zip contenant plusieurs flux |
| `--flows-dir D` | Dossier où écrire `flows/<dossier>/flow.py` (défaut `flows`) |
| `--force` | Écrase un `flow.py` existant |
| `--stdout` | Affiche le fichier au lieu de l'écrire |
| `--strict` | N'écrit rien et sort avec `1` si une action, un déclencheur ou une partie de la définition n'est pas converti |

Principes de conversion :

- Un appel d'assistant (`compose`, `foreach`, `condition`, `dataverse`, `send_email`, `http`, `recurrence`...) n'est écrit **que si l'assistant réel reconstruit exactement l'action exportée**. Sinon l'action reste un dict brut accompagné du commentaire `# unmapped: <type>` : aucune clé n'est jamais perdue.
- Les actions de connecteur utilisent un assistant précis s'il convient (Dataverse, `send_email` d'Outlook, Teams, Office 365 Users, `sharepoint_items`), sinon `connector()`.
- Une portée dont toutes les actions s'enchaînent est écrite avec `chain()`. Toute autre portée reçoit un `runAfter` explicite sur chaque action et aucun `chain()`, car `chain()` rattacherait des actions au mauvais prédécesseur.
- Les noms de références de connexion existants sont repris dans `connection_references`.
- Ce qu'un `Flow` ne peut pas contenir (`parameters` supplémentaires, `outputs`, `staticResults`) est signalé comme non converti et noté en tête de fichier.

Le résultat est un **point de départ** : lisez les commentaires `# unmapped:`, puis lancez `flowkit check` et `flowkit diff` contre l'export (aucune différence attendue).

## Exemples

`examples/error-handling`, `examples/parallel-branches` et `examples/secure-http` du dépôt contiennent chacun un `flow.py` et un README ; un test les construit tous.
