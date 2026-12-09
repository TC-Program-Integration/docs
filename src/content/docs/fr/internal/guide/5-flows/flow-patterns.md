---
title: "Modèles de flux"
---

> **Pour :** choisir le déclencheur, les actions et la structure d'un flux avant de l'écrire. **Résultat :** le
> bloc de construction adapté à chaque besoin, accompagné d'un flux complet prêt à copier.

Voici le catalogue de ce dont un flux peut être composé. [Construire un flux](/docs/fr/internal/guide/5-flows/build-a-flow/) présente le parcours
(écrire, compiler, pousser, exécuter). Il existe des centaines de connecteurs, mais les mêmes quelques blocs couvrent presque
chaque flux. Chaque bloc `flow = Flow(...)` de ces pages est exécuté par `pnpm test:flows`, donc il compile
et passe `check()`.

```mermaid
flowchart TB
  q1{"Qu'est-ce qui le démarre ?"}
  q1 -->|"un horaire"| t1["recurrence"]
  q1 -->|"une ligne ajoutée ou modifiée"| t2["dataverse_trigger"]
  q1 -->|"une personne appuie sur un bouton"| t3["manual_trigger"]
  q1 -->|"un autre système l'appelle"| t4["http_request_trigger<br/>et response"]
  q1 -->|"un élément SharePoint ou un courriel arrive"| t5["sharepoint_trigger<br/>outlook_trigger"]
  t1 & t2 & t3 & t4 & t5 --> q2{"De quoi a-t-il besoin ?"}
  q2 -->|"des données"| d["dataverse ListRecords / GetItem<br/>sharepoint_items / http"]
  q2 -->|"une décision"| c["condition / switch"]
  q2 -->|"répéter"| l["foreach / do_until"]
  q2 -->|"aviser quelqu'un"| n["send_email, post_teams_message,<br/>connector : Approvals"]
  q2 -->|"modifier des données"| w["add_row / update_row<br/>ou dataverse CreateRecord"]
  d & c & l & n & w --> q3{"Et en cas d'échec ?"}
  q3 --> e["try_catch, catch + terminate_with_list"]
```

*Un flux est un déclencheur, quelques blocs au milieu et un plan en cas d'échec.*

## Quel bloc pour quel besoin

| Je veux… | Utiliser | Où |
|---|---|---|
| exécuter chaque jour ou chaque semaine | `recurrence` | [Déclencheurs](/docs/fr/internal/guide/5-flows/flow-patterns/01-triggers-and-data/#déclencheurs) |
| réagir à une ligne nouvelle ou modifiée, mais seulement certaines | `dataverse_trigger` avec `filter_expression` / `filter_columns` | [Déclencheurs](/docs/fr/internal/guide/5-flows/flow-patterns/01-triggers-and-data/#déclencheurs) |
| être appelé par un autre système et lui répondre | `http_request_trigger` + `response` | [Déclencheurs](/docs/fr/internal/guide/5-flows/flow-patterns/01-triggers-and-data/#déclencheurs) |
| réagir à un nouvel élément SharePoint ou à un courriel | `sharepoint_trigger`, `outlook_trigger` (+ `trigger_options` pour filtrer) | [Assistants pour les connecteurs courants](/docs/fr/internal/guide/5-flows/flow-patterns/05-connectors/#assistants-pour-les-connecteurs-courants) |
| lire des lignes, une seule ligne ou une ligne associée | `dataverse("ListRecords" / "GetItem")` | [Lire et écrire dans Dataverse](/docs/fr/internal/guide/5-flows/flow-patterns/01-triggers-and-data/#lire-dataverse) |
| créer ou mettre à jour une ligne, avec une recherche | `add_row` / `update_row`, ou `dataverse("CreateRecord" / "UpdateOnlyRecord")` | [Lire et écrire dans Dataverse](/docs/fr/internal/guide/5-flows/flow-patterns/01-triggers-and-data/#écrire-dans-dataverse) |
| faire une chose parmi deux | `condition` | [Décisions](/docs/fr/internal/guide/5-flows/flow-patterns/02-decisions-and-loops/#décisions) |
| faire une chose parmi plusieurs selon une valeur | `switch` | [Décisions](/docs/fr/internal/guide/5-flows/flow-patterns/02-decisions-and-loops/#décisions) |
| faire quelque chose pour chaque ligne | `foreach` | [Boucles](/docs/fr/internal/guide/5-flows/flow-patterns/02-decisions-and-loops/#boucles) |
| attendre que quelque chose devienne vrai | `do_until` + `delay` | [Boucles](/docs/fr/internal/guide/5-flows/flow-patterns/02-decisions-and-loops/#boucles) |
| compter, bâtir un texte, recueillir des problèmes | variables | [Variables](/docs/fr/internal/guide/5-flows/flow-patterns/03-variables-and-failure/#variables) |
| faire deux choses en même temps | `parallel(...)`, ou deux actions après la même action | [Branches parallèles](/docs/fr/internal/guide/5-flows/flow-patterns/03-variables-and-failure/#branches-parallèles) |
| gérer un échec et continuer, ou échouer clairement | `try_catch`, `catch`, `terminate_failed` | [Try, catch, finally](/docs/fr/internal/guide/5-flows/flow-patterns/03-variables-and-failure/#try-catch-finally) |
| envoyer un courriel ou un message Teams | `send_email`, `post_teams_message` | [Assistants pour les connecteurs courants](/docs/fr/internal/guide/5-flows/flow-patterns/05-connectors/#assistants-pour-les-connecteurs-courants) |
| demander une approbation | `connector(...)` | [Teams et approbations](/docs/fr/internal/guide/5-flows/flow-patterns/06-teams-and-web/#teams-et-approbations) |
| utiliser une action qu'aucun assistant ne couvre | `connector(...)` avec son JSON provenant du concepteur | [Trouver le JSON de n'importe quelle action](/docs/fr/internal/guide/5-flows/flow-patterns/05-connectors/#trouver-le-json-de-nimporte-quelle-action) |
| appeler un service web et lire sa réponse | `http` + `parse_json` | [Services web](/docs/fr/internal/guide/5-flows/flow-patterns/06-teams-and-web/#services-web) |
| rendre une exécution fiable et peu coûteuse | filtres, concurrence, limites | [Fiabilité](/docs/fr/internal/guide/5-flows/flow-patterns/04-reliability/) |
| réessayer un appel, limiter sa durée, masquer ses données dans l'historique | `with_options` | [options flowkit](/docs/fr/tools/libraries/power-flowkit/actions-and-control/) |

Chaque assistant et ses paramètres se trouvent dans la [référence flowkit](/docs/fr/tools/libraries/power-flowkit/) ; les
expressions à l'intérieur des actions (`@{formatDateTime(...)}`) sont dans [Expressions de flux](/docs/fr/tools/libraries/power-flowkit/expressions-and-checks/).

## Dans ce guide

- [1. Déclencheurs et données Dataverse](/docs/fr/internal/guide/5-flows/flow-patterns/01-triggers-and-data/)
- [2. Décisions et boucles](/docs/fr/internal/guide/5-flows/flow-patterns/02-decisions-and-loops/)
- [3. Variables, branches et échecs](/docs/fr/internal/guide/5-flows/flow-patterns/03-variables-and-failure/)
- [4. Fiabilité et coût](/docs/fr/internal/guide/5-flows/flow-patterns/04-reliability/)
- [5. Connecteurs](/docs/fr/internal/guide/5-flows/flow-patterns/05-connectors/)
- [6. Teams, approbations et services web](/docs/fr/internal/guide/5-flows/flow-patterns/06-teams-and-web/)
