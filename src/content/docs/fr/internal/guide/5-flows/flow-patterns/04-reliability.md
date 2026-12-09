---
title: "Modèles de flux : 4. Fiabilité et coût"
sidebar:
  label: "Fiabilité et coût"
---

> **Pour :** un flux destiné à tourner sans surveillance. **Résultat :** un flux qui ne boucle pas sur lui-même, supporte
> de s'exécuter deux fois, reste économique et garde les secrets hors de l'historique des exécutions. Partie 4 sur 6 de [Modèles de flux](/docs/fr/internal/guide/5-flows/flow-patterns/).

Un flux s'exécute sans surveillance, possiblement des milliers de fois, sur des données que d'autres personnes modifient. Voici les
défaillances qui apparaissent après la première semaine, et ce qui les empêche.

## Un flux qui se déclenche lui-même

Un flux déclenché lorsqu'une ligne de X est **modifiée**, et qui **met à jour** une ligne de X, se redémarre lui-même encore,
et encore, jusqu'à ce que la plateforme limite son débit. Utilisez les deux défenses :

1. **`filter_columns`** sur le déclencheur : il ne se déclenche que lorsque l'une de ces colonnes a changé. Un flux qui
   écrit dans d'autres colonnes ne se réveille pas lui-même.
2. **Une condition sur l'état**, afin qu'une deuxième exécution ne trouve rien à faire (le statut est déjà « Done »).

```python
from flowkit import Flow, chain, condition, compose, dataverse, dataverse_trigger

flow = Flow(
    name="Mark as reviewed",
    key="MarkReviewed",
    trigger=dataverse_trigger("task", "Modified", filter_columns=["prioritycode"], filter_expression="prioritycode eq 2"),
    actions=chain(
        {
            "Check_not_done": condition(
                {"and": [{"not": {"equals": ["@triggerOutputs()?['body/statecode']", 1]}}]},
                then={
                    "Add_note": dataverse(
                        "UpdateRecord",
                        {
                            "entityName": "tasks",
                            "recordId": "@triggerOutputs()?['body/activityid']",
                            "item/description": "Reviewed",  # une colonne que le déclencheur ne surveille pas
                        },
                    )
                },
                otherwise={"Skip": compose("already done")},
            ),
        }
    ),
)
```

## Exécuter la même chose deux fois, en toute sécurité

Les déclencheurs peuvent se déclencher deux fois, et vous relancerez parfois à la main une exécution échouée. Un flux qui **crée** quelque chose devrait
d'abord vérifier si l'élément existe déjà :

```python
from flowkit import Flow, chain, condition, dataverse, dataverse_trigger

flow = Flow(
    name="One welcome task per contact",
    key="WelcomeTask",
    trigger=dataverse_trigger("contact", "Added"),
    actions=chain(
        {
            "Find_existing_task": dataverse(
                "ListRecords",
                {
                    "entityName": "tasks",
                    "$select": "activityid",
                    "$filter": "_regardingobjectid_value eq @{triggerOutputs()?['body/contactid']} and subject eq 'Welcome call'",
                    "$top": 1,
                },
            ),
            "If_none_yet": condition(
                {"and": [{"equals": ["@length(outputs('Find_existing_task')?['body/value'])", 0]}]},
                then={"Create_task": dataverse("CreateRecord", {"entityName": "tasks", "item/subject": "Welcome call"})},
            ),
        }
    ),
)
```

La **mise à jour** d'une valeur peut naturellement être répétée sans danger. Un **incrément**, un **courriel** ou un **paiement** ne le peut pas :
demandez-vous « que se passe-t-il si ceci s'exécute deux fois ? » pour chacun.

## Coût et rapidité

| Faites | Parce que |
|---|---|
| filtrez dans le **déclencheur** (`filter_expression`, `filter_columns`) | une exécution qui ne démarre jamais ne coûte rien |
| utilisez `$select` uniquement pour les colonnes utilisées et `$top` uniquement pour les lignes nécessaires | moins de données à transférer et à afficher dans l'historique |
| utilisez `$filter` dans la requête, pas `query()` après avoir tout lu | c'est le serveur qui effectue le tri |
| utilisez `$expand` pour les lignes associées au lieu d'un `GetItem` par ligne | un seul appel au lieu de plusieurs |
| utilisez `query`/`select` au lieu d'une boucle qui ne fait que filtrer ou transformer | une seule action au lieu de milliers |
| utilisez `foreach` avec la concurrence par défaut lorsque les tours sont indépendants | jusqu'à 20 à la fois |
| réglez `concurrency=1` lorsque les tours partagent une variable ou doivent garder leur ordre | sinon ils s'écrasent mutuellement |
| n'utilisez `delay` et `do_until` que lorsque rien ne peut déclencher le flux à la place | une exécution en attente reste une exécution |
| ajoutez `with_options(action, retries=2, timeout="PT5M")` sur un appel susceptible d'échouer momentanément | une brève panne ne fait pas échouer l'exécution, et un appel bloqué se termine |

## Limites à connaître

| Limite | Ce que cela signifie pour vous |
|---|---|
| Une exécution dure au maximum **30 jours** | une approbation qui attend plus longtemps termine l'exécution en délai expiré |
| Un flux **synchrone** (qui répond à un appelant avec `response`) doit répondre en environ **2 minutes** | exécutez la partie lente après la réponse, ou répondez d'abord et faites rapport ensuite |
| L'historique des exécutions est conservé pendant **28 jours** | écrivez dans Dataverse ce que vous devez conserver |
| Chaque connexion a des **limites de requêtes** par période ; la licence en fixe le nombre | une boucle de milliers d'appels peut subir une limitation de débit : gardez `concurrency` modeste et le filtre serré |
| Un tableau a une taille maximale (de l'ordre de **100 000** éléments) | sélectionnez et filtrez d'abord |

Microsoft fixe ces nombres et les modifie. Consultez les valeurs actuelles dans la documentation Power Platform
(« requests limits and allocations », « limits of automated, scheduled and instant flows »)
avant de concevoir un flux autour d'une limite.

## Secrets et données dans l'historique des exécutions

L'historique des exécutions montre les entrées et sorties de chaque action à quiconque peut ouvrir l'exécution. Gardez les secrets à l'écart :

- n'écrivez jamais de mot de passe ni de clé dans `headers`, `uri` ou `body` ; placez-les dans une **variable d'environnement** ou
  une **connexion** (le connecteur les stocke pour vous) ;
- pour une action dont les entrées ou sorties sont sensibles, activez les entrées et sorties sécurisées, ce qui les masque
  dans l'historique : `with_options(action, secure=True)`, ou `runtimeConfiguration={"secureData": {"properties": ["inputs", "outputs"]}}`
  sur l'action (`connector(...)` et `http(...)` l'acceptent comme argument supplémentaire) ;
- un flux s'exécute avec **l'identité de ses connexions**, et non celle de la personne qui a provoqué l'exécution. Utilisez un compte
  de service ou d'équipe pour les connexions, afin que le flux ne s'arrête pas lorsqu'une personne quitte l'équipe et que vous sachiez de quels droits il dispose.

## Tests et débogage

Les tests unitaires ne nécessitant pas Power Automate, ainsi que la façon de lire une exécution en échec, se trouvent dans
[Règles et tests](/docs/fr/internal/guide/5-flows/build-a-flow/03-rules-and-testing/#tester-le-flux).

---

**Précédent :** [3. Variables, branches et échecs](/docs/fr/internal/guide/5-flows/flow-patterns/03-variables-and-failure/) · **Suivant :** [5. Connecteurs](/docs/fr/internal/guide/5-flows/flow-patterns/05-connectors/)
