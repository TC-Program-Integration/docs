---
title: "Compilation, solutions multiples et liens"
sidebar:
  label: "Empaquetage et solutions"
---

> **Pour :** générer une ou plusieurs archives `.zip` de solutions Dataverse avec `Solution`, `load_settings()`, `solutions_for()` et `write_project()`, et synchroniser `flows.links.json` pour [Flows as Code](/docs/fr/tools/plugins/flows-as-code/).

## Solution unique (`flowkit.build.solution`)

```python
Solution(
    unique_name: str,
    display_name: str,
    publisher: str,
    prefix: str,
    option_prefix: int,
    display_name_fr: str | None = None,
    publisher_display_name: str | None = None,
    publisher_display_name_fr: str | None = None,
    version: str = "1.0.0.0",
    flows: list[Flow] = ...,
    home_unique_name: str | None = None,
    home_prefix: str | None = None,
)
```

| Membre | Rôle |
|---|---|
| `solution.validate()` | Valide `publisher`, `unique_name`, `prefix` (`2–8` caractères minuscules), `version` (`a.b.c.d`), unicité des clés `key`, cohérence et préfixe `<flow_prefix>_` des variables d'environnement. |
| `solution.zip_name()` | `"<unique_name>_<version_avec_tirets_bas>.zip"`. |
| `solution.home_name` / `solution.flow_prefix` | Nom et préfixe de la solution principale servant de graine commune aux flux partagés. |
| `solution.write_zip(out_dir)` | Écrit l'archive `.zip` **non gérée** (`[Content_Types].xml`, `solution.xml`, `customizations.xml`, `Workflows/*.json`, `environmentvariabledefinitions/*`). Ne lance pas `check()` seule. |
| `solution.build(out_dir)` | Appelle `write_project([self], out_dir)[0][1]` : valide, exécute `check()`, écrit `out/<Cle>/flow.json`, `out/flows.json` et le `.zip`. |

## Projets multi-solutions (`settings.py`, `membership.py`, `output.py`)

Un projet peut définir une **solution principale** et des **solutions supplémentaires** (`"solutions"` dans `solution.json`). Chaque flux partagé est vérifié et écrit une seule fois dans `out/<Cle>/flow.json`, puis empaqueté dans chaque archive qui l'inclut.

### Format `solution.json`

```json
{
  "uniqueName": "ContosoCore",
  "displayName": "Contoso Core Flows",
  "displayNameFr": "Flux principaux Contoso",
  "version": "1.0.0.0",
  "publisher": "contosopublisher",
  "publisherDisplayName": "Contoso Publisher",
  "publisherDisplayNameFr": "Éditeur Contoso",
  "prefix": "contoso",
  "optionPrefix": 12345,
  "solutions": [
    {
      "uniqueName": "ContosoOnboarding",
      "displayName": "Onboarding Flows",
      "displayNameFr": "Flux d'intégration",
      "version": "1.0.0.0",
      "flows": ["welcome-email", "provision-access"]
    }
  ]
}
```

Les solutions supplémentaires héritent de l'éditeur et du préfixe de la solution principale si omis et doivent lister explicitement `"flows": [...]`.

| Fonction (module) | Rôle |
|---|---|
| `load_settings(path_or_dict)` (`flowkit`) | Lit `solution.json` en `ProjectSettings(home, extra)`. |
| `override_home(settings, **changes)` (`flowkit.build`) | Surcharge certains champs de `home` sans modifier `extra`. |
| `solutions_for(settings, flows, known)` (`flowkit`) | Construit `(list[Solution], warnings)` (solution principale en premier). Exige un `workflow_id` fixe pour tout flux présent dans plus d'une solution et avertit si un préfixe secondaire diffère du préfixe principal. |
| `write_project(solutions, out_dir, only=None)` (`flowkit`) | Valide, exécute `check()` une fois par flux distinct, écrit `out/<Cle>/flow.json`, `out/flows.json` et chaque archive sélectionnée (`only`). |

## Fichier de liens Flows as Code (`flowkit.build.links`)

- `LINKS_FILE` (`"flows.links.json"`), `BUILD_COMMAND` (`"pnpm flows:build"`), `LinkedFlow`, `LinksUpdate`.
- `linked_flows(solutions)` déduplique les flux construits sous forme de `LinkedFlow(id, name, file, description)`.
- `update_links(path, flows)` met à jour les entrées par `id`, préserve les entrées manuelles et clés existantes, trie par nom puis `id` et n'écrit sur disque que si le texte change réellement.

## Exemple de script de compilation autonome

```python
from pathlib import Path
from flowkit import load_flow, load_settings, solutions_for, write_project
from flowkit.build.links import LINKS_FILE, linked_flows, update_links

root = Path("flows")
files = sorted(p for p in root.glob("*/flow.py") if p.parent.name not in {"out", "examples"})
flows = {p.parent.name: load_flow(p) for p in files}

settings = load_settings(root / "solution.json")
solutions, warnings = solutions_for(settings, flows, known=set(flows))
for w in warnings:
    print(f"Avertissement : {w}")

built = write_project([s for s in solutions if s.flows], root / "out")
update_links(root / LINKS_FILE, linked_flows([s for s, _ in built]))
```
