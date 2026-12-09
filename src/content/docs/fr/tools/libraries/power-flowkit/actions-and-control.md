---
title: "Actions, contrôle et options"
sidebar:
  label: "Actions et contrôle"
---

> **Pour :** enchaîner les actions avec `chain()`, déclarer des variables, construire boucles/conditions/branches parallèles, appliquer tentatives et délais via `with_options()`, effectuer des appels HTTP et gérer les erreurs.

Alias de types exportés depuis `flowkit` :

- `Json` : `str | int | float | bool | Mapping[str, Json] | Sequence[Json] | None`
- `Action` : `dict[str, Json]`
- `Actions` : `dict[str, Action]`
- `RunAfter` : `dict[str, Json]`

## Ordonnancement et `runAfter` (`ordering.py`)

| Fonction | Comportement |
|---|---|
| `chain(actions)` | Relie chaque action à la précédente via `"runAfter": {précédente: ["Succeeded"]}` (`{}` sur la première). **Toute action ayant déjà un `runAfter`** (`catch()`, branches `parallel()`) conserve ses dépendances sans interrompre ni décaler la chaîne principale. |
| `ok(*names)` | `{name: ["Succeeded"]}` — après la réussite de toutes les actions nommées. |
| `failed(name)` | `{name: ["Failed"]}` — uniquement en cas d'échec de `name`. |
| `when(name, *statuses)` | `{name: list(statuses) or list(ANY_STATUS)}`. Statuts valides : `"Succeeded"`, `"Failed"`, `"Skipped"`, `"TimedOut"`. Sans argument, s'exécute quel que soit le résultat. |
| `ANY_STATUS` | `["Succeeded", "Failed", "Skipped", "TimedOut"]`. |

Omettez `after` à l'intérieur de `chain()` et ne le fournissez que lorsque vous sortez de l'ordre séquentiel.

## Variables (`variables.py`)

| Fonction | Signature et notes |
|---|---|
| `init_variable` | `init_variable(name, kind="array", value=None, after=None)` — Types : `"array"`, `"string"`, `"integer"`, `"float"`, `"boolean"`, `"object"`. Valeur vide par défaut selon le type (`[]`, `""`, `0`, `False`, `{}`). **Doit obligatoirement se trouver au premier niveau du flux** (vérifié par `check()`). |
| `set_variable` | `set_variable(name, value, after=None)` |
| `append_to_array` | `append_to_array(name, value, after=None)` |
| `append_to_string` | `append_to_string(name, value, after=None)` |
| `increment_variable` | `increment_variable(name, value=1, after=None)` |
| `decrement_variable` | `decrement_variable(name, value=1, after=None)` |

## Contrôle de flux et données (`control.py`, `data.py`)

| Fonction | Signature et comportement |
|---|---|
| `foreach` | `foreach(items, actions, after=None, concurrency=None)` — Boucle Appliquer à chacun. Définissez `concurrency=1` dès que le corps écrit dans une variable partagée. |
| `condition` | `condition(expression, then, otherwise=None, after=None)` — Condition Si/Sinon. Utilisez les [constructeurs de conditions](#constructeurs-de-conditions) ci-dessous. |
| `switch` | `switch(expression, cases, default=None, after=None)` — Génère `Case_1`, `Case_2`, … enveloppés dans `chain()`. Respectez strictement le type JSON : passez des **clés entières** (`{1: ..., 2: ...}`) pour une colonne Choix. |
| `do_until` | `do_until(expression, actions, count=60, timeout="PT1H", after=None)` — Boucle Répéter jusqu'à avec double plafond obligatoire (`count` et durée ISO 8601). |
| `scope` | `scope(actions, after=None)` — Bloc Étendue regroupant plusieurs actions sous un même statut. |
| `try_catch` | `try_catch(name, attempt, handle, finally_=None)` — Crée `Try_<name>`, `Catch_<name>` (sur `Failed`/`TimedOut`, lisible via `@result('Try_<name>')`) et `Finally_<name>` optionnel (`ANY_STATUS`). Déployez avec `**try_catch(...)` dans `chain()`. Ajoutez un `terminate_failed()` dans `handle` si une erreur capturée doit marquer l'exécution en échec. |
| `parallel` | `parallel(after, branches)` — Déclenche plusieurs branches simultanément après `after`. Faites suivre d'une action avec `after=ok("BrancheA", "BrancheB")` pour synchroniser. |
| `delay` / `delay_until` | `delay(count, unit="Minute", after=None)` (`Second`, `Minute`, `Hour`, `Day`, `Week`, `Month`) / `delay_until(timestamp, after=None)`. |
| `compose` | `compose(value, after=None)` — Évalue et nomme un résultat intermédiaire lisible via `@outputs('<Nom>')`. |
| `query` / `select` | `query(source, where, after=None)` (Filtrer un tableau) / `select(source, value, after=None)` (Sélectionner). |
| `parse_json` | `parse_json(content, schema, after=None)` — Analyse du JSON selon un schéma. |
| `table` | `table(source, columns, format_="HTML", after=None)` — Tableau HTML ou CSV mappant `{en_tête: expression_item}`. |

## Web et réponses (`web.py`)

| Fonction | Notes |
|---|---|
| `http` | `http(method, uri, headers=None, body=None, queries=None, after=None, **extra)` — Requête HTTP **premium**. Masquez les secrets avec `with_options(..., secure=True)`. |
| `response` | `response(status_code=200, body=None, headers=None)` — Répond à `http_request_trigger()`. |
| `respond_to_powerapp` | `respond_to_powerapp(outputs, types=None, after=None)` — Réponse à Power Apps ou à un flux parent (`"string"`, `"number"`, `"boolean"`). Vérifiez la forme JSON avec « Aperçu du code » lors d'un premier usage. |

## Constructeurs de conditions

| Constructeur | Effet |
|---|---|
| `and_(*terms)` / `or_(*terms)` / `not_(term)` | Combinateurs booléens. |
| `equals`, `greater`, `greater_or_equals`, `less`, `less_or_equals` | Comparaisons typées. |
| `contains(collection, value)` | Recherche dans texte, tableau ou objet. |
| `is_empty(value)` | Teste `empty(...)`. **Uniquement pour textes, tableaux et objets : `empty()` échoue à l'exécution sur un entier ou un choix !** |
| `is_null(value)` | Teste `equals(@<value>, None)`. **Toujours utiliser `is_null` pour un nombre, un choix ou un oui/non.** |
| `odata_quote(expression)` | Échappe les apostrophes pour injecter une expression dans un filtre OData entre guillemets simples. |

## Options d'action

`with_options(action, retries=None, retry_interval="PT20S", timeout=None, secure=False, tracked=None)` configure et retourne une action :

| Paramètre | Défaut | Effet |
|---|---|---|
| `retries` | `None` | Politique fixe (`retries=0` désactive les tentatives). |
| `retry_interval` | `"PT20S"` | Intervalle ISO 8601 entre tentatives (`PT20S`, `PT1M`…). |
| `timeout` | `None` | Délai limite ISO 8601 (`PT10M` → statut `TimedOut`). |
| `secure` | `False` | Active `secureData` sur `inputs` et `outputs` dans l'historique d'exécution. |
| `tracked` | `None` | Propriétés suivies `{nom: expression}` dans la télémétrie d'exécution. |

```python
from flowkit import send_email, with_options

mail_fiable = with_options(
    send_email("user@contoso.com", "Alerte", "<p>Vérification.</p>"),
    retries=3,
    retry_interval="PT30S",
    timeout="PT2M",
    secure=True,
)
```

## Gestion des erreurs et arrêt (`errors.py`)

| Fonction | Comportement |
|---|---|
| `catch(action, into, context="")` | Exécute `Record_error_<action>` uniquement sur `failed(action)` et ajoute `"<context><action> failed: <erreur>"` au tableau `into` sans stopper la boucle. Déployez avec `**catch(...)` dans `chain()`. |
| `terminate_failed(code, message, after=None)` | Termine l'exécution avec statut `Failed`. **Ne jamais appeler `variables()` dans `message`** : Power Automate ne sait pas évaluer `variables()` dans une action `Terminate` (`check()` le refuse). |
| `terminate_with_list(variable, code, name="Report_problems")` | Crée `<name>_message` (`Compose` joignant `variable` par `" \| "`) suivi de `<name>` (`Terminate Failed`), contournant proprement la limite de `Terminate`. |
| `terminate_succeeded(after=None)` / `terminate_cancelled(after=None)` | Arrêt anticipé avec statut `Succeeded` ou `Cancelled`. |
