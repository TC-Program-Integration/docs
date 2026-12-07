---
title: "Structure de flowkit"
---

> **Référence.** Où se trouve chaque assistant de flowkit (`packages/flowkit/src/flowkit/` du [dépôt power-kit](https://github.com/TC-Program-Integration/power-kit), publié comme `power-flowkit`), lorsque vous en ajoutez ou en modifiez un. Pour les utiliser :
> [flowkit](/docs/fr/guide/8-reference/flows/flowkit/) et [Options de flowkit](/docs/fr/guide/8-reference/flows/flowkit-options/). Un fichier de flux importe tout depuis
> `flowkit` ; les paquets ci-dessous ne servent qu'à organiser le code.

| Paquet | Contient |
|---|---|
| `types.py` | `Json`, `Action`, `Actions`, `RunAfter` |
| `actions/` | actions intégrées, sans connaissance des connecteurs : `ordering` (`ok`, `failed`, `when`, `chain`), `variables`, `control` (`foreach`, `condition`, `switch`, `scope`, `try_catch`, `parallel`, `delay`...), `data` (`compose`, `query`, `select`, `parse_json`, `table`), `web` (`http`, `response`, `respond_to_powerapp`), `errors` (`catch`, `terminate_*`), `options` (`with_options`), `conditions` (`and_`, `equals`..., `odata_quote`) |
| `connectors/` | un module par connecteur, avec ses actions et ses déclencheurs : `base` (`connector`, `CONNECTORS`), `dataverse`, `sharepoint`, `outlook`, `teams`, `users` ; et `choices` (la recherche de valeurs de choix, qui lit les stringmaps) |
| `triggers/` | déclencheurs intégrés (`recurrence`, `manual_trigger`, `http_request_trigger`) et `trigger_options` |
| `check/` | `check()` (`checker`), ses règles (`rules`) et les fonctions d'expression connues (`functions`) |
| `build/` | `Flow`, `Solution` (le zip), `EnvironmentVariable` (`environment`), `load_flow` et les assistants des gabarits XML |

Les tests se trouvent dans `flows/tests/`, dans des dossiers portant les mêmes noms (`actions/`, `connectors/`, `triggers/`, `check/`, `build/`), avec des assistants partagés dans `tests/helpers.py` ; `pnpm test:flows` les exécute.

Un nouvel assistant va dans le module correspondant à sa catégorie (un nouveau connecteur obtient son propre module dans `connectors/`), est inscrit
dans le `__init__.py` de ce paquet et dans `flowkit/__init__.py`, et reçoit un test ainsi qu'une ligne dans la
[référence flowkit](/docs/fr/guide/8-reference/flows/flowkit/). Les paquets n'importent que depuis ceux qui se trouvent au-dessus d'eux dans ce tableau, ce qui maintient les
importations exemptes de cycles.
