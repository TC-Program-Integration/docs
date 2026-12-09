---
title: "Votre première fonctionnalité : 4. Le flux d'alerte"
sidebar:
  label: "Le flux d'alerte"
---

> Partie 4 de 6 de [Votre première fonctionnalité](/docs/fr/internal/guide/3-first-feature/first-feature/). Étape 7.

La plupart des vraies tâches comportent une ressource web **et** un flux. Ici, le flux réagit à ce que votre boîte de dialogue crée :
**lorsqu'une demande de rappel Urgent est créée, envoyer un courriel au propriétaire de son contact.** Vous l'écrivez en Python
avec `flowkit`, comme chaque flux de ce projet, et le prouvez par des tests qui ne nécessitent pas Power Automate.

Lisez d'abord : [Construire un flux](/docs/fr/internal/guide/5-flows/build-a-flow/) (tout le parcours, quelques minutes) et, pendant la rédaction,
[Modèles de flux](/docs/fr/internal/guide/5-flows/flow-patterns/) (chaque bloc de construction avec un extrait) et
[Écrire les étapes d'un flux](/docs/fr/internal/guide/5-flows/build-a-flow/01-write-the-steps/) (le savoir-faire).

:::tip[Vous faites la partie 2 sans la partie 1 ?]
Vous n'avez pas besoin de `src/features/callback-request/`. Lisez les noms de la table et des colonnes dans
[1. Le cahier des charges](/docs/fr/internal/guide/3-first-feature/first-feature/01-brief/#où-vont-les-données),
écrivez `flows/callback-alert/` et ses tests, puis vérifiez votre travail avec `pnpm first-feature:check --flow`
(ajoutez `--table <nom-logique>` si votre table diffère de `<prefix>_callbackrequest`).
:::

## Le cahier des charges

| # | Le flux doit |
|---|---|
| F1 | démarrer lorsqu'une **demande de rappel est ajoutée**, et uniquement lorsque sa priorité est **Urgent**. Le filtre se trouve dans le **déclencheur**, afin que les autres demandes ne démarrent jamais d'exécution. |
| F2 | lire le **contact** auquel la demande est liée, puis le **propriétaire** du contact (un utilisateur système) |
| F3 | envoyer un courriel au propriétaire via Outlook : objet `Urgent callback: <topic>`, importance High, un corps contenant le nom du contact, le sujet, le téléphone, la date préférée au format `yyyy-MM-dd` (ou « none ») et les notes |
| F4 | lorsque le propriétaire n'a **aucune adresse courriel**, terminer l'exécution en état **Failed** avec un message clair et le code `NoOwnerEmail` |
| F5 | lorsque n'importe quelle autre étape échoue, terminer l'exécution en état **Failed** avec le texte d'erreur (un bloc try/catch avec des portées *scopes*) |
| F6 | conserver chaque nom Dataverse dans `settings.py`, dans un dossier `flows/callback-alert/` (`flow.py` et `settings.py`) |

Nom du flux : *Urgent callback alert*. Clé : `CallbackAlert`.

## Étapes

1. **Partez d'un exemple.** Copiez `flows/examples/intake-webhook/` vers `flows/callback-alert/` (il montre
   `try_catch`, `switch` et `response`) et lisez `flows/examples/overdue-tasks/flow.py` (il montre les
   lectures Dataverse, une condition et un courriel Outlook). Supprimez ce dont vous n'avez pas besoin.
2. **Écrivez les paramètres.** Table, colonnes, valeur de priorité, colonne de recherche et noms de jeux
   d'entités. Une colonne de recherche se lit depuis un enregistrement sous la forme `_<column>_value` : vérifiez les vrais noms avec
   `pnpm dv:q` lorsque vous aurez la table en dev ; jusque-là, utilisez les noms du [cahier des charges](/docs/fr/internal/guide/3-first-feature/first-feature/01-brief/).
   Chaque dossier de flux est chargé comme son propre paquet Python, donc `flow.py` importe depuis
   `settings.py` avec une importation relative (`from .settings import ...`), et chaque fichier `.py`
   commence par une docstring (exigée par Ruff).
3. **Le déclencheur** (F1) : `dataverse_trigger(table, "Added", filter_expression="...")`. La table est le
   nom **logique** ; le filtre est une condition OData sur la colonne.
4. **Les lectures** (F2) : deux actions `dataverse("GetItem", {...})`. `entityName` est le nom de **jeu** d'entités ;
   `recordId` lit la colonne de recherche depuis le déclencheur : `@triggerOutputs()?['body/<column>']` ; la seconde lecture
   utilise ce que la première a retourné : `@outputs('Get_contact')?['body/<column>']`.
5. **La décision et le courriel** (F3, F4) : `condition(...)` vérifiant si le courriel du propriétaire est vide ; le
   courriel est `send_email(...)` (ou `connector("shared_office365", "SendEmailV2", {...})`) ; l'autre branche est
   `terminate_failed(code, message)`.
6. **Le chemin d'échec** (F5) : enveloppez les étapes 4 et 5 dans `try_catch(...)` ; sa partie `handle` se termine par un
   Terminate. [Modèles de flux](/docs/fr/internal/guide/5-flows/flow-patterns/03-variables-and-failure/#try-catch-finally) explique le modèle.
7. **Compilez-le souvent :** `pnpm flows:build` formate, linte, vérifie les types et **vérifie** le flux, et
   écrit `flows/out/CallbackAlert/flow.json`. Lisez ce fichier une fois : c'est ce que stocke Power Automate.

## À quoi ressemblent les deux fichiers

C'est la forme, pas le code final. Comparez avec `flows/examples/overdue-tasks/flow.py` pour les appels exacts.

`flows/callback-alert/settings.py` : chaque nom Dataverse, au même endroit. Les noms sont ceux du cahier des charges.

```python
"""Noms Dataverse et constantes du flux d'alerte de rappel urgent."""

TABLE = "pidev_callbackrequest"       # nom logique
ENTITY_SET = "pidev_callbackrequests" # nom de l'ensemble d'entités, pour les lectures
PRIORITY_COLUMN = "pidev_priority"    # colonne de choix de priorité
PRIORITY_URGENT = 2                   # la valeur Urgente du choix de priorité
CONTACT_COLUMN = "pidev_contact"      # la colonne de recherche
```

`flows/callback-alert/flow.py` : le déclencheur, les lectures, la décision et le chemin d'échec (variable `flow = Flow(...)` au niveau du module).

```python
"""Envoie un courriel au propriétaire du contact lorsqu'une demande de rappel Urgent est ajoutée."""

from flowkit import Flow, chain, dataverse_trigger, terminate_failed, try_catch

from .settings import PRIORITY_COLUMN, PRIORITY_URGENT, TABLE

trigger = dataverse_trigger(
    TABLE,
    "Added",
    filter_expression=f"{PRIORITY_COLUMN} eq {PRIORITY_URGENT}",  # F1 : seulement les demandes Urgentes
)
work = chain(
    {
        # F2 : lire le contact, puis son propriétaire (voir l'exemple de flux pour les appels dataverse("GetItem"))
        # F3/F4 : condition sur l'adresse courriel du propriétaire ; la branche vraie envoie le courriel,
        # la branche fausse est terminate_failed("NoOwnerEmail", "Le propriétaire du contact n'a pas d'adresse courriel.")
    }
)
handle = {"Stop": terminate_failed("AlertFailed", "L'alerte n'a pas pu être envoyée.")}
flow = Flow(
    name="Urgent callback alert",
    name_fr="Alerte de rappel urgent",
    key="CallbackAlert",
    description="Envoie un courriel au propriétaire du contact lorsqu'une demande de rappel Urgent est créée.",
    trigger=trigger,
    actions=try_catch("Alert", attempt=work, handle=handle),
)
```

Le bloc `work` est un espace réservé : les lectures et la condition s'écrivent comme les écrit l'exemple de flux.

## Tests

`flows/tests/test_callback_alert.py`, avec `unittest` comme dans
[Règles et tests](/docs/fr/internal/guide/5-flows/build-a-flow/03-rules-and-testing/#tester-le-flux) : chargez le flux avec
`load_flow` et inspectez son JSON. Au moins cinq tests :

| Test | Prouve |
|---|---|
| le flux passe `check(flow.definition())` | aucune référence ou variable erronée |
| le déclencheur surveille votre table, pour les lignes ajoutées, avec le filtre Urgent | F1 |
| le propriétaire est lu après le contact, et la condition après le propriétaire | F2 : l'ordre des étapes |
| le courriel est envoyé à l'adresse du propriétaire, avec l'importance High et le sujet dans l'objet | F3 |
| la branche sans courriel termine l'exécution en Failed avec `NoOwnerEmail` | F4 |
| la portée catch s'exécute lorsque la portée try échoue ou expire, et se termine par un Terminate | F5 |

Exécutez-les avec `pnpm test:flows`. `pnpm check:flows` ajoute le formatage, le linter et la vérification des types.

**Ce que ces tests ne peuvent pas prouver :** que Power Automate accepte les noms de paramètres du connecteur, et que
le courriel arrive bien. C'est l'objet du test en dev à l'étape 9 : construisez le flux une fois dans le concepteur si un nom laisse
un doute, et copiez les noms depuis son **Aperçu du code** (*Peek code*, [Modèles de flux](/docs/fr/internal/guide/5-flows/flow-patterns/05-connectors/#trouver-le-json-de-nimporte-quelle-action)).

**Suivant :** [Vérifier et montrer](/docs/fr/internal/guide/3-first-feature/first-feature/05-check-and-show/).

---

**Précédent :** [3. Tester et construire le composant](/docs/fr/internal/guide/3-first-feature/first-feature/03-tests-and-component/)
