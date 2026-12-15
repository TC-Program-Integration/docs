---
title: "power-flowkit (Python)"
sidebar:
  label: "Vue d'ensemble"
---

> **Pour :** concevoir, vérifier statiquement et empaqueter des flux infonuagiques Power Automate en Python avec [`power-flowkit`](https://github.com/TC-Program-Integration/power-flowkit) (`v2.7.0`). **Résultat :** adoption autonome sans dépendance au socle de départ, comparaison avec les alternatives et documentation complète de l'API.

`power-flowkit` (importé en Python sous le nom `flowkit`) est une bibliothèque Python (`>=3.10`) sous licence MIT sans aucune dépendance externe. Vous décrivez vos flux en Python, détectez les erreurs hors ligne via `check()` et produisez des archives `.zip` de solutions Dataverse non gérées prêtes à importer ainsi que les fichiers `flow.json`.

## Deux façons d'adopter `power-flowkit`

- **Autonome dans tout projet Python (PyPI)** : exécutez `uv add power-flowkit` ou `pip install power-flowkit`. Aucun Node.js, XrmToolBox ou dépôt modèle n'est requis : `Solution.build()` génère une archive `.zip` Dataverse standard importable via **Power Apps > Solutions > Importer une solution** ou **`pac solution import`**.
- **Socle clé en main** : partez de [`TC-Program-Integration/Power-Platform-Starter`](https://github.com/TC-Program-Integration/Power-Platform-Starter) si vous souhaitez un projet complet incluant ressources web TypeScript/React, Schema as Code et scripts automatisés.

## Pourquoi choisir `power-flowkit` ?

| Critère | `power-flowkit` (Python) | Concepteur visuel Power Automate | JSON Logic Apps brut | `pac` CLI seul |
|---|---|---|---|---|
| Relecture Git et PR | Diffs Python courts et lisibles | Diffs JSON volumineux à l'export | JSON verbeux de 200+ lignes par flux | Dépaquette/réempaquette du JSON |
| Vérification statique hors ligne | `check()` détecte 15 familles d'erreurs | Erreurs visibles à l'enregistrement/exécution | Aucune vérification Power Automate | Aucune |
| Réutilisation et boucles | Fonctions Python et constantes partagées | Copier-coller manuel entre flux | Duplication manuelle de JSON | Aucune |
| Identifiants déterministes | UUIDv5 stable par clé + solution | Nouveaux GUID aléatoires si recréé | Gestion manuelle des GUID | Conserve les GUID existants |
| Déploiement | Import `.zip` standard ou `pac` | Actions manuelles dans le portail | Empaquetage manuel de solution | Export/import de solution |

## Aperçu en 30 secondes

```python
from pathlib import Path
from flowkit import Flow, Solution, chain, dataverse, recurrence

flow = Flow(
    name="Close stale callbacks",
    key="CloseStaleCallbacks",
    trigger=recurrence("Day", 1, hours=[6]),
    actions=chain({
        "List_stale": dataverse("ListRecords", {
            "entityName": "contoso_callbacks",
            "$filter": "statecode eq 0",
        }),
    }),
)

Solution(
    unique_name="ContosoFlows",
    display_name="Contoso Flows",
    publisher="contosopublisher",
    prefix="contoso",
    option_prefix=12345,
    flows=[flow],
).build(Path("out"))
```

## Fiche du paquet

| Propriété | Valeur |
|---|---|
| Distribution PyPI | [`power-flowkit`](https://pypi.org/project/power-flowkit/) |
| Nom d'import Python | `flowkit` (marqueur `py.typed` pour typage strict) |
| Dépôt GitHub | [TC-Program-Integration/power-flowkit](https://github.com/TC-Program-Integration/power-flowkit) |
| Dernière version | `v2.7.0` (licence MIT) |
| Compatibilité | Python `>=3.10`, bibliothèque standard uniquement |

## Chaîne de création et de livraison

```mermaid
flowchart LR
  PY["flows/<nom>/flow.py<br/>Flow(trigger=..., actions=chain(...))"] --> CHK["flowkit.check()<br/>15 règles statiques avant déploiement"]
  CHK --> WRITE["Solution.build() / write_project()<br/>out/<Cle>/flow.json + out/flows.json + <Solution>_v.zip"]
  WRITE -->|Import standard| IMP["make.powerapps.com ou pac solution import<br/>Compatible tout environnement Power Platform"]
  WRITE -->|Itération dev rapide (optionnel)| FC["Flows as Code<br/>xtb run flows-as-code"]
  IMP --> DV["Dataverse dev / test / prod"]
  FC --> DV
```

## Plan de la documentation

| Page | Contenu |
|---|---|
| [Installation et démarrage rapide](/docs/fr/tools/libraries/power-flowkit/getting-started/) | Installation `uv`/`pip`, écriture d'un flux autonome, `check()` et déploiement `.zip` |
| [Livre de recettes et modèles](/docs/fr/tools/libraries/power-flowkit/cookbook/) | Sept recettes prêtes à copier : balayages + capture d'erreurs, garde anti-boucle infinie, webhook HTTP, choix dynamiques, reprise de flux existant, pipeline CI/CD GitHub Actions et import de flux du concepteur |
| [Flux et déclencheurs](/docs/fr/tools/libraries/power-flowkit/flows-and-triggers/) | Classe `Flow`, GUID UUIDv5 déterministes, conservation de `connection_references`, 6 déclencheurs, `trigger_options` et `load_flow()` |
| [Actions, contrôle et options](/docs/fr/tools/libraries/power-flowkit/actions-and-control/) | `chain()`, `ok()`/`failed()`/`when()`, variables, boucles, conditions, `switch`, `try_catch`, `parallel`, `http`/`response`, `with_options()` et `catch()`/`terminate_*` |
| [Connecteurs et valeurs de choix](/docs/fr/tools/libraries/power-flowkit/connectors-and-choices/) | `connector()` générique, Dataverse (`list_rows`, `add_row`, `update_row`, `delete_row`, `perform_action`), Outlook, SharePoint, Teams, Office 365 Users et `choice_lookup()` |
| [Variables d'environnement](/docs/fr/tools/libraries/power-flowkit/environment-variables/) | `EnvironmentVariable` (`String`, `Number`, `Boolean`, `JSON`), codes de type Dataverse, libellés bilingues et XML de solution |
| [Expressions et vérificateur statique](/docs/fr/tools/libraries/power-flowkit/expressions-and-checks/) | Expressions Power Automate (`@`, `@{...}`, f-strings), filtres OData `$filter`, pièges fréquents et les 15 règles de `check()` |
| [Compilation, solutions multiples et liens](/docs/fr/tools/libraries/power-flowkit/building-and-packaging/) | `Solution`, `load_settings`, `override_home`, `solutions_for`, `write_project` et mise à jour de `flows.links.json` |
| [FAQ et dépannage](/docs/fr/tools/libraries/power-flowkit/faq-and-troubleshooting/) | Trouver éditeur/préfixe sans le socle, Peek code pour connecteurs arbitraires, `is_null()` vs `is_empty()`, export géré et erreurs `check()` |
| [Ligne de commande, import et diff](/docs/fr/tools/libraries/power-flowkit/cli-and-import/) | La commande `flowkit` (`check`, `build`, `new`, `diff`, `import`), la détection de dérive par rapport à un flux déployé et l'import d'exports du concepteur en Python |
| [Architecture des modules et contribution](/docs/fr/tools/libraries/power-flowkit/contributing/) | Couches internes acycliques, gabarits XML, vérifications Black/Ruff/Pyright/unittest et publication PyPI |
