---
title: "Expressions et vérificateur statique"
sidebar:
  label: "Expressions et check()"
---

> **Pour :** rédiger des expressions Power Automate valides dans vos flux Python, éviter les erreurs à l'exécution et connaître les 15 règles vérifiées hors ligne par `check()`.

Les expressions suivent la [référence des fonctions du langage de définition de workflow Microsoft](https://learn.microsoft.com/azure/logic-apps/workflow-definition-language-functions-reference). Toute chaîne débutant par `@` (hors `"@@"`) ou contenant `@{...}` est inspectée par `check()`.

## Écrire les expressions en Python

| Littéral Python | Interprétation Power Automate |
|---|---|
| `"@triggerBody()?['Name']"` | Expression complète conservant son type d'origine |
| `"Bonjour @{triggerBody()?['Name']}"` | Interpolation dans une chaîne ou du HTML |
| `"@@"` | Caractère `@` littéral |
| `f"Tâche @{{items('Loop')?['subject']}} échue"` | **Doublez les accolades `{{ }}`** dans les f-strings Python |

## Lecture des valeurs

| Expression | Donnée retournée |
|---|---|
| `triggerOutputs()?['body/<colonne>']` | Colonne de la ligne déclenchant un flux Dataverse |
| `triggerBody()?['<nom>']` | Paramètre d'un déclencheur manuel ou HTTP |
| `outputs('<Action>')?['body/<colonne>']` | Colonne retournée par une action |
| `outputs('<Liste>')?['body/value']` | Tableau des lignes retournées par `list_rows` / `ListRecords` |
| `body('<Action>')` | Corps complet de réponse |
| `items('<Boucle>')` | Élément courant d'une boucle `foreach` |
| `item()` | Élément courant dans `query`, `select` et `table` |
| `variables('<Nom>')` | Valeur d'une variable initialisée |
| `result('<Portée>')` | Résultats des actions d'un bloc `scope` / `try_catch` |
| `actions('<Action>')?['status']` | Statut (`Succeeded`, `Failed`, `Skipped`, `TimedOut`) |

Préférez toujours l'opérateur sûr `?[...]` sur les propriétés facultatives (ex. lookups vides).

## Fonctions, dates et pièges fréquents

- **Valeurs vides** : `empty(x)` (textes, tableaux et objets uniquement), `coalesce(a, b, c)`, `if(test, oui, non)`, littéral **`null` (jamais `null()`)**.
- **Comparaisons et nombres** : `equals(a, b)` respecte les types (`'2'` != `2`), `div(7, 2)` renvoie un entier tronqué (utilisez `float()` pour conserver les décimales).
- **Dates et fuseaux** : Dataverse stocke les dates/heures en UTC (convertissez avec des noms de fuseaux Windows comme `'Eastern Standard Time'`). **Ne convertissez jamais une colonne « Date uniquement » (`formatDateTime(x, 'yyyy-MM-dd')`)** : cela risquerait de décaler la date d'un jour.
- **Filtres OData `$filter`** : choix (`prioritycode eq 2`), texte (`odata_quote(...)`), lookup (`_ownerid_value eq <guid>`), dates sans apostrophes (`scheduledend lt @{utcNow()}`), vide (`col eq null`).

| Symptôme dans Power Automate | Cause et solution |
|---|---|
| `"The template language function 'xyz' is not valid"` | Faute de frappe ou appel à `null()` |
| Chaîne littérale `"@{...}"` écrite | `@` oublié en début d'expression ou `@{}` sans `@` initial |
| Accolades perdues en f-string | Oubli de doubler `{{ }}` dans une f-string |
| `Terminate` échoue sur `variables()` | Remplacez par `compose()` puis `terminate_failed()`, ou utilisez `terminate_with_list()` |

## Vérificateur statique (`check()` et `FlowCheckError`)

`check(flow.definition())` retourne la liste triée des problèmes détectés avant tout déploiement (`Solution.build()` et `write_project()` lèvent `FlowCheckError` si la liste est non vide) :

| # | Règle | Erreur détectée |
|---|---|---|
| 1 | Portée `runAfter` | `runAfter` cible une action absente du même bloc |
| 2 | Bloc bloqué | Bloc non vide où chaque action possède un `runAfter` (cycle) |
| 3 | Action/déclencheur inconnu | `outputs('X')`, `body('X')`, `items('X')`, `actions('X')` ou `result('X')` sur un nom inexistant |
| 4 | Ordre d'exécution (`references.py`) | Lecture d'une action `X` qui ne précède pas l'action courante dans son graphe `runAfter` |
| 5 | Lecture de variable inconnue | `variables('X')` sans action `InitializeVariable` |
| 6 | Écriture de variable inconnue | `SetVariable`, `AppendToArrayVariable`, `AppendToStringVariable`, `IncrementVariable` ou `DecrementVariable` non initialisée |
| 7 | `Terminate` + `variables()` | Utilisation de `variables()` dans une action `Terminate` |
| 8 | Appel à `null()` | Appel à `null()` au lieu du littéral `null` |
| 9 | Fonction inconnue | Fonction absente de la liste officielle Power Automate (`src/flowkit/check/functions.py`) |
| 10 | Apostrophe non fermée | Chaîne non fermée dans une expression |
| 11 | Parenthèses/crochets déséquilibrés | `(` / `)` ou `[` / `]` non appariés |
| 12 | `InitializeVariable` imbriquée | Variable initialisée dans un `Scope`, boucle, `If` ou `Switch` |
| 13 | Initialisation en double | Même variable initialisée plusieurs fois |
| 14 | Paramètre non déclaré | `parameters('X')` absent des `environment_variables` du flux |
| 15 | `items('Boucle')` hors boucle | Référence à `items('Boucle')` en dehors de la boucle `foreach` correspondante |

```python
import unittest
from flowkit import check
from flows.overdue_tasks.flow import flow

class TestOverdueTasks(unittest.TestCase):
    def test_definition_valid(self) -> None:
        self.assertEqual(check(flow.definition()), [])
```

### Secrets dans les actions HTTP (depuis 2.6.0)

`check()` signale aussi les identifiants en clair dans `headers`, `queries` et `uri` des actions `http()` : valeurs `Bearer`/`Basic`, en-têtes comme `Authorization` ou `x-api-key`, noms de paramètres comme `api_key`, `password` ou `token`, `?password=` dans une URI et longs littéraux opaques. Les valeurs qui sont des expressions (`@parameters(...)`, `Bearer @{...}`) sont acceptées : gardez les secrets dans une [variable d'environnement](/docs/fr/tools/libraries/power-flowkit/environment-variables/) et masquez l'appel avec `runtimeConfiguration={"secureData": {"properties": ["inputs", "outputs"]}}`. Voir `examples/secure-http`.

### Instantané du schéma Dataverse (facultatif, depuis 2.6.0)

Fournissez un instantané de vos tables pour vérifier les noms de tables, les colonnes de `$select`/`$filter`/`item/<colonne>` et les valeurs de choix : `check(flow.definition(), schema=instantane)` ou `flowkit check --schema schema.json`. Sans instantané, rien de cela ne s'exécute et la bibliothèque ne contacte jamais Dataverse.

```json
{"entities": {"contoso_tasks": {"columns": ["contoso_name", "contoso_status"], "choices": {"contoso_status": [1, 2]}}}}
```

Les valeurs d'expression (`@...`) sont ignorées, tout comme les clés de recherche contenant `@odata.bind` et les colonnes commençant par `_`.
