---
title: "Options de flowkit"
---

> **Référence.** Options d'exécution des actions et des déclencheurs, ainsi que les constructeurs de conditions, de `packages/flowkit/src/flowkit/`.
> Les autres assistants : [flowkit](/docs/fr/guide/8-reference/flows/flowkit/).

## Options d'action

`with_options(action, retries=None, retry_interval="PT20S", timeout=None, secure=False, tracked=None)` ajoute
des options à n'importe quelle action et la retourne :

| Argument | Effet |
|---|---|
| `retries` | combien de fois un appel échoué est relancé, espacé de `retry_interval` (ISO 8601 : `PT20S` vaut 20 secondes, `PT1M` une minute). `retries=0` désactive les nouvelles tentatives. Uniquement pour les actions qui appellent un service (un connecteur, `http`). |
| `timeout` | la durée maximale que peut prendre l'action (ISO 8601 : `PT10M`) ; passé ce délai, elle se termine en expiration (*timed out*) |
| `secure` | masque les entrées et sorties de l'action dans l'historique d'exécution |
| `tracked` | `{name: expression}` : valeurs affichées dans l'historique d'exécution pour l'action |

```python
send_email("a@contoso.com", "Subject", "<p>Body</p>")                  # sans options
with_options(send_email("a@contoso.com", "Subject", "<p>Body</p>"), retries=2, secure=True)
```

## Options de déclencheur

`trigger_options(trigger, conditions=None, split_on=None, concurrency=None)` ajoute des options au résultat d'un
assistant de déclencheur et le retourne :

| Argument | Effet |
|---|---|
| `conditions` | une liste d'expressions qui doivent **toutes** être vraies pour qu'une exécution démarre ; une exécution qui ne démarre pas ne coûte rien |
| `split_on` | une expression qui retourne un tableau : une exécution démarre par élément |
| `concurrency` | combien d'exécutions peuvent être actives en même temps (`1` : une à la fois) |

```python
trigger_options(
    sharepoint_trigger("https://contoso.sharepoint.com/sites/team", "<list id>"),
    conditions=["@not(empty(triggerOutputs()?['body/Author/Email']))"],
    concurrency=1,
)
```

## Constructeurs de conditions

Ils construisent l'`expression` de `condition(...)` sans avoir à écrire l'imbrication à la main.

| Assistant | Produit |
|---|---|
| `and_(*terms)` / `or_(*terms)` / `not_(term)` | tous / n'importe lequel / l'opposé des termes |
| `equals(a, b)`, `greater(a, b)`, `greater_or_equals(a, b)`, `less(a, b)`, `less_or_equals(a, b)` | une comparaison de deux valeurs |
| `contains(collection, value)` | le texte, tableau ou objet contient `value` |
| `is_empty("@expression")` | l'expression donne une valeur vide ou null. Uniquement pour les textes, tableaux et objets : `empty()` fait échouer l'exécution sur un nombre, un choix ou un Oui/Non |
| `is_null("@expression")` | l'expression n'a aucune valeur (`equals(x, null)`). Utilisez-le pour un choix, un nombre ou un Oui/Non, qui ne sont pas du texte : `empty()` les refuse |

```python
condition(and_(equals("@variables('Status')", "Open"), not_(is_empty("@outputs('Get_owner')?['body/mail']"))), then)
```
