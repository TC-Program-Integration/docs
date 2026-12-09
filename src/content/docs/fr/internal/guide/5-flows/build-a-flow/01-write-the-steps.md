---
title: "Construire un flux : Écrire les étapes"
sidebar:
  label: "Écrire les étapes"
---

> **Pour :** écrire correctement les actions d'un flux dès la première ligne. **Résultat :** un flux qui passe
> `pnpm flows:build` et s'exécute dès la première fois. Partie 1 sur 3 de [Construire un flux](/docs/fr/internal/guide/5-flows/build-a-flow/).

## Comment un flux est organisé

Un petit flux tient dans un seul fichier, `flows/<name>/flow.py`. Dès qu'il compte plus d'une poignée d'actions, découpez-le
par **responsabilité**, et non un fichier par action :

```text
flows/stale-visits/
  flow.py          le nom du flux, le déclencheur et l'ordre de ses étapes
  settings.py      tables, limites, noms de variables : le seul fichier à modifier pour recibler le flux
  expressions.py   noms d'actions (en constantes) et expressions partagées entre les étapes
  steps/
    find.py        ce qu'il faut lire
    close.py       ce qu'il faut modifier
    report.py      comment une exécution se termine
```

```mermaid
flowchart LR
  flowpy["flow.py<br/>Flow(...) et le chain() de niveau supérieur"] --> steps["steps/*.py<br/>un module par responsabilité"]
  flowpy --> expr["expressions.py<br/>noms d'actions et expressions partagées"]
  steps --> expr
  steps --> settings["settings.py<br/>tables, limites, noms de variables"]
  expr --> settings
```

*Qui importe qui.*

- `flow.py` se lit comme le canevas du concepteur : l'ordre des étapes.
- Chaque module sous `steps/` regroupe les actions d'une même responsabilité.
- Chaque nom est écrit une seule fois, sous forme de constante dans `expressions.py`. L'étape qui déclare une action et
  l'expression qui lit sa sortie (`outputs(LIST_STALE)`) ne peuvent pas diverger.
- La compilation charge le dossier du flux comme un paquet Python, les modules utilisent donc des importations relatives
  (`from .steps.find import list_stale_visits`, `from ..settings import VISIT_SET`).

[Un exemple complet](/docs/fr/internal/guide/5-flows/build-a-flow/02-complete-example/) montre chaque fichier de cette disposition.

## La méthode, dans l'ordre

```mermaid
flowchart TB
  start["Initialiser les variables<br/>(niveau supérieur uniquement)"] --> read["Lire : lister les lignes ou éléments"]
  read --> loop
  subgraph loop["Pour chaque ligne (concurrence à 1 lorsqu'elle partage une variable)"]
    direction LR
    write["Modifier quelque chose"] -->|"réussi"| nxt["Étape suivante"]
    write -->|"échoué"| rec["catch() : ajouter l'erreur<br/>à la variable Problems"]
  end
  loop --> any{"Problems non vide ?"}
  any -->|"oui"| term["terminate_with_list :<br/>faire échouer l'exécution en listant chaque problème"]
  any -->|"non"| ok["L'exécution réussit"]
```

*La forme habituelle : une ligne défectueuse est consignée, la boucle continue et l'exécution se termine en listant chaque problème.*

1. **Écrivez d'abord les étapes en mots** : le déclencheur, puis des verbes et des objets. « Chaque jour à 6 h : trouver les
   visites planifiées vieilles de plus de 30 jours ; fermer chacune ; si une fermeture échoue, faire échouer l'exécution en les listant. »
2. **Nommez chaque étape `Verb_object`** avec des traits de soulignement (`List_stale_visits`, `Close_visit`). L'historique
   des exécutions affiche ce nom, et les autres étapes s'y réfèrent.
3. **Déclarez chaque action dans une variable Python** au sein d'un module `steps/` :
   `list_stale_visits = dataverse(...)`.
4. **Listez les variables dans `chain({...})` selon l'ordre d'exécution.** `chain()` fait attendre chaque action après
   la précédente, de sorte que vous n'écrivez `runAfter` (`after=`) que pour les cas d'exception.
5. **Placez tout ce qui est utilisé deux fois dans `expressions.py`** (un nom d'action, `items('For_each_...')`, une date
   limite) et tout ce que vous pourriez changer dans `settings.py`.
6. **Exécutez `pnpm flows:build` après quelques étapes.** Une référence erronée s'arrête sur votre poste, pas à
   l'exécution ([ce qu'elle détecte](/docs/fr/internal/guide/5-flows/build-a-flow/#3-compiler-et-vérifier)).

## Ajouter une étape à un flux existant

1. Choisissez le module selon sa responsabilité, ou ajoutez-en un sous `steps/`.
2. Si une expression doit lire la sortie de l'étape, ajoutez son nom en constante dans `expressions.py`.
3. Déclarez l'action comme variable dans le module.
4. Ajoutez `NAME: variable,` au `chain()` dans `flow.py`, à l'endroit où elle doit s'exécuter. Si elle appartient à
   l'intérieur d'une boucle ou d'une condition, ajoutez-la plutôt au `chain()` propre à ce bloc.
5. Exécutez `pnpm flows:build`. Chaque problème nomme l'action et indique ce qui ne va pas.
6. Poussez et exécutez le flux ([Construire un flux, étape 4](/docs/fr/internal/guide/5-flows/build-a-flow/#4-pousser-et-exécuter-en-dev)), puis consultez
   l'exécution dans l'onglet Runs.

---

**Précédent :** [Construire un flux](/docs/fr/internal/guide/5-flows/build-a-flow/) · **Suivant :** [Un exemple complet](/docs/fr/internal/guide/5-flows/build-a-flow/02-complete-example/)
