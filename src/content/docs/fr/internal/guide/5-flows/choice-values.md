---
title: "Valeurs de choix"
---

> **Pour :** un flux qui lit ou écrit une colonne de choix (un statut, un type, une catégorie) et ne doit pas dépendre de ses numéros.
> **Résultat :** un flux qui recherche chaque numéro au moment de l'exécution par son libellé anglais, échoue avec un message clair lorsqu'un
> libellé manque, et lit les numéros à partir de la recherche. La référence se trouve dans [flowkit](/docs/fr/tools/libraries/power-flowkit/connectors-and-choices/#recherche-dynamique-des-choix).

Une colonne de choix stocke un numéro et affiche un libellé. Les numéros sont attribués lorsque l'option est créée, ils peuvent donc
différer d'un environnement à l'autre. Un flux qui écrit `2` pour « Inactive » fonctionne dans un environnement et écrit le mauvais
statut dans un autre. À la place, le flux lit le numéro dans la table `stringmap` de Dataverse, indexée par le libellé anglais.

## 1. Rechercher les numéros

Ajoutez `choice_lookup` au début du flux, avec chaque colonne de choix utilisée par le flux sous forme `(table, column)` :

```python
from flowkit import Flow, chain, choice_lookup, choice_value_expr, compose, dataverse_trigger, require_choice_values

STATUS_KEYS = [("account", "statuscode", "Active"), ("account", "statuscode", "Inactive")]

flow = Flow(
    name="Account status message",
    key="AccountStatusMessage",
    trigger=dataverse_trigger("account", message="Modified"),
    actions=chain(
        {
            **choice_lookup([("account", "statuscode")]),
            **require_choice_values(STATUS_KEYS),
            "Active_status": compose(choice_value_expr("account", "statuscode", "Active")),
        }
    ),
)
```

`choice_lookup` ajoute trois actions : `List_Choice_values` (les options des colonnes, en anglais),
`Select_Choice_values` (un texte par option) et `Choice_values` (les options regroupées en un seul objet). Le nom vaut
`Choice_values` par défaut ; passez `name="Status"` pour obtenir `List_Status`, `Select_Status` et `Status`, pour une
deuxième recherche dans le même flux.

## 2. Exiger les valeurs

`require_choice_values` se place juste après la recherche et énumère chaque clé utilisée par le flux, sous forme
`(table, column, label)`. Lorsque l'une d'elles est absente de la recherche, l'exécution se termine en échec (*Failed*) avec le code
`ChoiceValueMissing` et un message qui nomme les clés manquantes, tel que
`Choice values not found in stringmap: account|statuscode|Inactive; `. L'exécution s'arrête là, de sorte qu'aucune action
n'utilise un numéro manquant.

## 3. Utiliser le numéro

| Vous écrivez | Dans le flux | Utilisez-le pour |
|---|---|---|
| `choice_value_expr("account", "statuscode", "Active")` | `@outputs('Choice_values')?['account\|statuscode\|Active']` | une entrée complète, telle que la colonne d'une ligne |
| `choice_value_text("account", "statuscode", "Active")` | `@{outputs('Choice_values')?['account\|statuscode\|Active']}` | à l'intérieur d'un texte plus long |

Le libellé est le libellé anglais de l'option tel qu'il figure dans le schéma (Power Apps : la colonne de la table, le libellé
de l'option). C'est la clé de la recherche, écrivez-le donc exactement comme le libellé. Les libellés comportant une apostrophe sont échappés automatiquement.

`statecode` fait exception : Dataverse définit ses numéros (`0` pour Active, `1` pour Inactive) de manière identique dans chaque
environnement, un flux peut donc les écrire directement. Toute autre colonne de choix passe par la recherche.

## 4. Les conditions de déclencheur ne peuvent pas utiliser la recherche

Les conditions d'un déclencheur sont vérifiées avant l'exécution des actions du flux, donc la recherche n'existe pas encore. Une condition
de déclencheur qui compare une colonne de choix à un numéro reste un numéro. Pour utiliser un libellé, déplacez la vérification dans le
corps du flux : une condition après la recherche, avec un Terminate Succeeded pour arrêter tôt, comme dans
[Modèles de flux](/docs/fr/internal/guide/5-flows/flow-patterns/).

## 5. Vérifier

- `choice_lookup` et `require_choice_values` lèvent une erreur lorsqu'une table ou une colonne n'est pas un nom logique, lorsque
  `name` ne commence pas par une lettre, ou lorsqu'aucune colonne ni clé n'est fournie. `pnpm flows:build` les exécute.
- Dans l'historique des exécutions, `List_Choice_values` liste les options des colonnes. Une exécution qui échoue avec
  `ChoiceValueMissing` nomme la clé absente de la recherche : vérifiez son orthographe par rapport au schéma.
- La recherche utilise le nom logique de la table. L'API Web Dataverse accepte `objecttypecode eq '<table logical name>'`
  sur `stringmaps` et renvoie le même nom logique. Vérifié en lecture seule le 2026-10-27 sur un environnement dev :
  `stringmaps?$filter=objecttypecode eq 'account' and attributename eq 'statuscode' and langid eq 1033` a renvoyé
  Active (1) et Inactive (2). Seul FetchXML requiert le code de type numérique ; l'action List rows du connecteur Dataverse utilise
  l'API Web. L'exécution du connecteur elle-même est confirmée lors de la première exécution du flux : vérifiez alors les lignes de `List_Choice_values`.

---

**Retour à :** [Construire un flux](/docs/fr/internal/guide/5-flows/build-a-flow/) · [référence flowkit](/docs/fr/tools/libraries/power-flowkit/connectors-and-choices/#recherche-dynamique-des-choix)
