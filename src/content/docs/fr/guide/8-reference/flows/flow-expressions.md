---
title: "Expressions de flux"
---

> **Référence.** Les fonctions que vous utilisez le plus dans les actions de flux, avec des exemples et les pièges qui les entourent.
> La liste complète se trouve dans la
> [référence des fonctions d'expression de workflow](https://learn.microsoft.com/azure/logic-apps/workflow-definition-language-functions-reference) de Microsoft.

## Les écrire en Python

La valeur d'une action est un texte. C'est une **expression** lorsqu'elle commence par `@`, et elle peut contenir des expressions
à l'intérieur d'un texte avec `@{ ... }` :

| Vous écrivez | Résultat |
|---|---|
| `"@triggerBody()?['Name']"` | la valeur elle-même (un nombre reste un nombre) |
| `"Hello @{triggerBody()?['Name']}"` | du texte avec la valeur insérée |
| `"@@"` | un `@` littéral |

Dans une **f-string** Python, les accolades doivent être doublées : `f"Task @{{items('Loop')?['subject']}} is due"`. Si vous
construisez une expression par morceaux, gardez ces morceaux dans des variables (`task = "items('For_each_task')"`) et
`pnpm flows:build` vérifiera tout de même les noms.

## Lire des valeurs

| Expression | Donne |
|---|---|
| `triggerOutputs()?['body/<column>']` | une colonne de la ligne qui a démarré un flux Dataverse |
| `triggerBody()?['<name>']` | une entrée d'un flux manuel ou HTTP |
| `outputs('<Action>')?['body/<column>']` | une colonne de la ligne retournée par une action |
| `outputs('<List>')?['body/value']` | le tableau de lignes retourné par une liste |
| `body('<Action>')` | le corps de la réponse d'une action |
| `items('<Loop>')` | l'élément courant de cette boucle (fonctionne dans les boucles imbriquées) |
| `item()` | l'élément courant à l'intérieur de `query`, `select` et `table` |
| `variables('<Name>')` | une variable |
| `result('<Scope>')` | les résultats de chaque action d'une étendue, pour la gestion des erreurs |
| `actions('<Action>')?['status']` | `Succeeded`, `Failed`, `Skipped`... |

`?[...]` lit une propriété **de façon sécuritaire** : si quoi que ce soit en chemin est vide, le résultat est vide et non une erreur.
Utilisez-le toujours sur des données susceptibles d'être absentes ; n'utilisez `[...]` sans le point d'interrogation que pour ce qui doit exister.

## Valeurs vides et manquantes

| Expression | Usage |
|---|---|
| `empty(x)` | vrai pour un texte vide, un tableau vide, un objet vide ou rien |
| `coalesce(a, b, c)` | le premier d'entre eux qui n'est pas vide |
| `if(test, yes, no)` | l'une de deux valeurs |
| le littéral `null` | une valeur vide à **écrire**. Il n'y a **pas** de fonction `null()` : la vérification de flowkit la refuse. |

```python
"@coalesce(triggerOutputs()?['body/pidev_phone'], 'no phone')"
"@if(empty(triggerOutputs()?['body/pidev_notes']), 'none', triggerOutputs()?['body/pidev_notes'])"
```

## Comparer

`equals(a, b)`, `not(x)`, `and(a, b)`, `or(a, b)`, `greater`, `greaterOrEquals`, `less`, `lessOrEquals`,
`contains(collection, value)`, `startsWith`, `endsWith`. **Les types comptent :** `equals('2', 2)` est faux. Une colonne Choix
est un nombre ; une colonne de recherche est un texte.

Dans une `condition(...)`, les mêmes comparaisons s'écrivent sous forme de dictionnaire :
`{"and": [{"greater": ["@length(variables('Problems'))", 0]}]}`.

## Texte

| Fonction | Exemple | Donne |
|---|---|---|
| `concat(a, b)` | `concat('Hello ', 'Ana')` | `Hello Ana` |
| `substring(text, start, length)` | `substring('Callback', 0, 4)` | `Call` |
| `replace(text, old, new)` | `replace('a-b', '-', ' ')` | `a b` |
| `toLower` / `toUpper` / `trim` | `toUpper('ab')` | `AB` |
| `split(text, sep)` / `join(array, sep)` | `join(variables('Names'), ', ')` | `a, b, c` |
| `indexOf(text, find)` | | position, `-1` si absent |
| `length(text)` | | nombre de caractères |
| `string(x)` | | toute valeur en texte |

## Collections

| Fonction | Donne |
|---|---|
| `length(array)` | nombre d'éléments |
| `first(array)` / `last(array)` | le premier ou le dernier élément |
| `take(array, n)` / `skip(array, n)` | les n premiers / tous sauf les n premiers |
| `union(a, b)` / `intersection(a, b)` | éléments combinés / communs |
| `contains(array, value)` | vrai si présent |
| `createArray(a, b)` | un nouveau tableau |
| `range(start, count)` | `[start, start+1, ...]` |

## Nombres

`add`, `sub`, `mul`, `div`, `mod`, `min`, `max`, `int(x)`, `float(x)`, `rand(min, max)`. `div(7, 2)` vaut `3` lorsque les deux sont
des entiers : convertissez d'abord avec `float` pour conserver la fraction.

## Dates et heures

| Fonction | Exemple | Donne |
|---|---|---|
| `utcNow()` | | l'heure actuelle, en UTC, sous forme de texte ISO |
| `addDays(ts, n)` | `addDays(utcNow(), -7)` | n jours plus tard (négatif : plus tôt) ; aussi `addHours`, `addMinutes` |
| `startOfDay(ts)` / `startOfMonth(ts)` | | minuit / le premier jour |
| `formatDateTime(ts, 'yyyy-MM-dd')` | | `2026-10-12` |
| `convertTimeZone(ts, 'UTC', 'Romance Standard Time')` | | le même instant dans un autre fuseau |
| `dayOfWeek(ts)` | | 0 (dimanche) à 6 |

- Dataverse stocke les **heures en UTC**. Affichez-les aux personnes dans leur fuseau horaire avec `convertTimeZone`.
- Une colonne **date seule** n'a ni heure ni fuseau : formatez-la avec `formatDateTime(x, 'yyyy-MM-dd')` et ne la
  convertissez **jamais** (elle se décalerait d'une journée).
- Dans un `$filter` OData, une date est le texte ISO **sans guillemets** : `scheduledend lt @{utcNow()}`.
- Les noms de fuseaux horaires sont les noms Windows (`Pacific Standard Time`), et non `America/Los_Angeles`.

## Filtres OData (`$filter`)

| Besoin | Écrire |
|---|---|
| un choix | `prioritycode eq 2` |
| un texte | `subject eq 'Welcome call'` (une apostrophe à l'intérieur est doublée : `odata_quote(...)`) |
| une colonne de recherche | `_ownerid_value eq <guid>` (sans guillemets) |
| les lignes actives | `statecode eq 0` |
| plusieurs critères | `a eq 1 and (b eq 2 or c eq 3)` |
| commence par | `startswith(subject, 'Call')` |
| contient | `contains(subject, 'urgent')` |
| vide | `pidev_phone eq null` |

## Pièges

| Symptôme | Cause |
|---|---|
| « The template language function 'xyz' is not valid » | une faute de frappe, ou une fonction qui n'existe pas (`null()`) |
| Le résultat est le texte `@{...}` lui-même | la valeur n'était pas une expression : `@{}` ne fonctionne qu'à l'intérieur d'un texte, et `@` doit être le premier caractère |
| Une f-string perd ses accolades ou échoue | des accolades doublées `{{ }}` sont nécessaires dans les f-strings |
| `equals` est faux pour des valeurs qui semblent égales | types différents : `'2'` et `2` |
| Une date est décalée d'un jour | une colonne date seule a été convertie entre fuseaux horaires |
| L'exécution échoue sur une colonne de recherche vide | le chemin a été lu avec `[...]` au lieu de `?[...]` |
| Un message de `Terminate` ne s'évalue pas | il utilisait `variables()` : mettez d'abord le texte dans un `compose` (`terminate_with_list` le fait) |
