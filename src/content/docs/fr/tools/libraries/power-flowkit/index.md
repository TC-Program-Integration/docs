---
title: "power-flowkit (Python)"
sidebar:
  label: "Vue d'ensemble"
---

> **Pour :** concevoir, vérifier statiquement et empaqueter des flux infonuagiques Power Automate en Python avec [`power-flowkit`](https://github.com/TC-Program-Integration/power-flowkit). **Résultat :** documentation officielle complète de l'API, des déclencheurs/actions, du vérificateur (`check()`), des variables d'environnement, de l'empaquetage multi-solutions et des expressions (version `2.5.1`).

`power-flowkit` (importé en Python sous le nom `flowkit`) est une bibliothèque pure Python (`>=3.10`), sans aucune dépendance externe et publiée sous licence MIT. Vous décrivez vos flux en Python, les contrôlez localement avec `check()`, puis générez à la fois des archives `.zip` de solutions Dataverse non gérées prêtes à importer et des fichiers `flow.json` exploitables avec [Flows as Code](/docs/fr/tools/plugins/flows-as-code/).

## Fiche du paquet

| Propriété | Valeur |
|---|---|
| Distribution PyPI | [`power-flowkit`](https://pypi.org/project/power-flowkit/) |
| Nom d'import Python | `flowkit` (marqueur `py.typed` pour typage strict) |
| Dépôt GitHub | [TC-Program-Integration/power-flowkit](https://github.com/TC-Program-Integration/power-flowkit) |
| Dernière version | `v2.5.1` (licence MIT) |
| Compatibilité | Python `>=3.10`, bibliothèque standard uniquement |

## Chaîne de création et de livraison

```mermaid
flowchart LR
  PY["flows/<nom>/flow.py<br/>Flow(trigger=..., actions=chain(...))"] --> CHK["flowkit.check()<br/>15 règles statiques avant enregistrement"]
  CHK --> WRITE["Solution.build() / write_project()<br/>out/<Cle>/flow.json + out/flows.json + <Solution>_v.zip"]
  WRITE -->|Première importation| IMP["Power Apps > Solutions > Importer<br/>Crée flux, références et variables"]
  WRITE -->|flows.links.json + mises à jour| FC["Flows as Code<br/>xtb run flows-as-code"]
  IMP --> DV["Dataverse dev / test"]
  FC --> DV
```

Pourquoi écrire les flux en Python plutôt qu'avec le concepteur visuel ? Les définitions sont relues dans Git, reconstruites à l'identique entre dev et prod avec des GUID déterministes, et validées automatiquement avant de toucher Dataverse.

:::note[Outils complémentaires]
- Pousser des mises à jour de flux sans réimporter la solution complète et consulter l'historique : consultez [Flows as Code](/docs/fr/tools/plugins/flows-as-code/).
- Définir les tables Dataverse, ressources web et composants React en TypeScript : consultez [`@tc-program-integration/power-kit`](/docs/fr/tools/libraries/power-kit/).
:::

## Plan de la documentation

| Page | Contenu |
|---|---|
| [Installation et démarrage rapide](/docs/fr/tools/libraries/power-flowkit/getting-started/) | Installation `uv`/`pip`, écriture d'un flux autonome, `check()` et premier `.zip` |
| [Flux et déclencheurs](/docs/fr/tools/libraries/power-flowkit/flows-and-triggers/) | Classe `Flow`, GUID UUIDv5 déterministes, conservation de `connection_references`, 6 déclencheurs, `trigger_options` et `load_flow()` |
| [Actions, contrôle et options](/docs/fr/tools/libraries/power-flowkit/actions-and-control/) | `chain()`, `ok()`/`failed()`/`when()`, variables, boucles, conditions, `switch`, `try_catch`, `parallel`, `http`/`response`, `with_options()` et `catch()`/`terminate_*` |
| [Connecteurs et valeurs de choix](/docs/fr/tools/libraries/power-flowkit/connectors-and-choices/) | `connector()` générique, Dataverse (`list_rows`, `add_row`, `update_row`, `delete_row`, `perform_action`), Outlook, SharePoint, Teams, Office 365 Users et `choice_lookup()` |
| [Variables d'environnement](/docs/fr/tools/libraries/power-flowkit/environment-variables/) | `EnvironmentVariable` (`String`, `Number`, `Boolean`, `JSON`), codes de type Dataverse, libellés bilingues et XML de solution |
| [Expressions et vérificateur statique](/docs/fr/tools/libraries/power-flowkit/expressions-and-checks/) | Expressions Power Automate (`@`, `@{...}`, f-strings), filtres OData `$filter`, pièges fréquents et les 15 règles de `check()` |
| [Compilation, solutions multiples et liens](/docs/fr/tools/libraries/power-flowkit/building-and-packaging/) | `Solution`, `load_settings`, `override_home`, `solutions_for`, `write_project` et mise à jour de `flows.links.json` |
| [Architecture des modules et contribution](/docs/fr/tools/libraries/power-flowkit/contributing/) | Couches internes acycliques, gabarits XML, vérifications Black/Ruff/Pyright/unittest et publication PyPI |
