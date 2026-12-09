---
title: "Construire un flux : Règles et tests"
sidebar:
  label: "Règles et tests"
---

> **Pour :** choisir chaque action et la configurer correctement. **Résultat :** un flux qui échoue clairement lorsque les données
> sont mauvaises, et des tests qui ne nécessitent pas Power Automate. Partie 3 sur 3 de [Construire un flux](/docs/fr/internal/guide/5-flows/build-a-flow/).

## Choisir l'action

| Vous voulez | Utilisez | Notes |
|---|---|---|
| Lire des lignes | `dataverse("ListRecords", {...})` | `entityName` est le **nom d'ensemble d'entités** (le pluriel) ; utilisez `$select` uniquement pour ce dont vous vous servez ; entourez avec `odata_quote()` tout texte provenant du flux dans un `$filter` |
| Lire une ligne par identifiant | `dataverse("GetItem", {...})` | |
| Créer ou modifier une ligne | `dataverse("CreateRecord" / "UpdateOnlyRecord", {...})`, ou `add_row` / `update_row` | les colonnes s'écrivent `"item/<column>"` ; une recherche s'écrit `"item/<NavProperty>@odata.bind": "/<set>(<id>)"`. `UpdateRecord` crée aussi une ligne absente. |
| Nommer un résultat intermédiaire | `compose(value)` | relisez-le plus tard avec `outputs('Name')` |
| Conserver uniquement certains éléments d'une liste | `query(source, where)` | `where` utilise `item()` |
| Transformer la forme de chaque élément d'une liste | `select(source, value)` | |
| Effectuer une action pour chaque élément | `foreach(items, chain({...}), concurrency=1)` | `concurrency=1` lorsque la boucle modifie une variable partagée |
| Brancher | `condition(expression, then=..., otherwise=...)` | |
| Recueillir les problèmes | `init_variable` + `catch(...)` | voir les règles ci-dessous |
| Terminer l'exécution en échec | `terminate_with_list(variable, code)` | place chaque problème recueilli dans l'erreur de l'exécution |
| Lire SharePoint | `sharepoint_items(site, list_id)` | |
| Envoyer un courriel, publier dans Teams | `send_email(...)`, `post_teams_message(...)` | [Assistants pour les connecteurs courants](/docs/fr/internal/guide/5-flows/flow-patterns/05-connectors/#assistants-pour-les-connecteurs-courants) |
| Tout autre connecteur | `connector("shared_approvals", "CreateAnApproval", {...})` | prenez l'identifiant d'opération depuis **Aperçu du code** (*Peek code*) ([Connecteurs](/docs/fr/internal/guide/5-flows/flow-patterns/05-connectors/#trouver-le-json-de-nimporte-quelle-action)) |

Chacune de ces options est illustrée dans un flux complet dans [Modèles de flux](/docs/fr/internal/guide/5-flows/flow-patterns/).

## Les règles

- **Une ligne défectueuse ne doit pas arrêter les autres.** Après une écriture dans une boucle, ajoutez
  `**catch("Action", VARIABLE, context)`. Cela ajoute une action qui ne s'exécute que si l'écriture échoue et
  ajoute l'erreur à la variable tableau. Terminez le flux avec `terminate_with_list` : l'exécution échoue
  une seule fois et son erreur énumère chaque problème. Sans cela, vous ne voyez que « BadRequest ».
- **Initialisez les variables une seule fois, au niveau supérieur**, avant toute boucle ou condition :
  `init_variable("Problems", "array")`. Power Automate les refuse partout ailleurs.
- **Une action Terminate ne peut pas lire `variables()`.** `terminate_with_list` joint d'abord la liste dans un Compose.
- **Il n'existe pas de fonction `null()`.** Écrivez le littéral `null` dans une expression.
- **Entourez avec `odata_quote()` le texte provenant du flux** à l'intérieur d'un `$filter` OData. Cela échappe les apostrophes
  (`O'Brien`).
- **Les colonnes de date seule sont des jours civils, pas des instants.** Formatez-les avec
  `formatDateTime(x, 'yyyy-MM-dd')` ; ne les passez pas dans `convertFromUtc`.
- **Les propriétés de navigation des recherches sont sensibles à la casse** (`pidev_Account`, pas `pidev_account`).
- **Filtrez dans Dataverse, pas dans le flux.** `$filter` et `$select` sur l'action de liste sont plus rapides
  et moins coûteux que de tout lire puis d'utiliser `query`.
- **Ne modifiez pas le JSON généré.** Modifiez le code Python et recompilez.
- **Connexions :** chaque connecteur utilisé par le flux nécessite une référence de connexion dans la
  solution cible. La compilation affiche leurs noms.

`pnpm flows:build` vérifie celles qu'elle peut ([la liste](/docs/fr/internal/guide/5-flows/build-a-flow/#3-compiler-et-vérifier)).
Les autres ne se révèlent qu'à l'exécution ; lisez donc les [modèles de fiabilité](/docs/fr/internal/guide/5-flows/flow-patterns/04-reliability/)
avant qu'un flux ne passe en prod.

## Tester le flux

`pnpm test:flows` exécute chaque `test_*.py` sous `flows/` (ceux du kit dans `flows/tests/`, ceux du projet près de ses flux) : les tests de la construction des flux, les extraits de
[Modèles de flux](/docs/fr/internal/guide/5-flows/flow-patterns/), et les vôtres. Les tests propres à flowkit s'exécutent dans son propre dépôt,
[power-flowkit](https://github.com/TC-Program-Integration/power-flowkit). Un test n'est trouvé que dans un dossier que Python peut
importer : un dossier doté d'un fichier `__init__.py` et sans tiret dans son nom, donc pas directement dans un dossier `flows/<my-flow>/` ;
`commands.test.ts` échoue lorsqu'un fichier de test risque d'être ignoré.

Lorsque votre flux comporte une logique qui mérite d'être figée par des tests, ajoutez un test dans `flows/tests/`, nommé `test_<your flow>.py`. Chargez le
flux et vérifiez ce qui compte : qu'il passe `check()`, le déclencheur et son filtre, l'ordre des étapes, les champs
d'un courriel, le chemin d'échec. `FLOWS` (depuis `tests.helpers`) désigne le dossier `flows/`. Les tests sont exécutés depuis
`flows/`, de sorte que `tests.helpers` et vos modules `lib` s'importent sans aucune configuration ; `flowkit` est un paquet installé.

```python
"""Tests pour le flux my-flow (flows/tests/test_my_flow.py)."""

import unittest

from flowkit import check, load_flow
from tests.helpers import FLOWS

class MyFlowTest(unittest.TestCase):
    """my-flow compile et est câblé comme prévu."""

    def test_passes_the_checks(self):
        """check() ne trouve rien."""
        flow = load_flow(FLOWS / "my-flow" / "flow.py")
        self.assertEqual(check(flow.definition()), [])
```
[L'exercice de première fonctionnalité](/docs/fr/internal/guide/3-first-feature/first-feature/04-alert-flow/#tests) contient un ensemble plus complet.

## Déboguer une exécution

- **En dev**, provoquez volontairement le déclencheur (créez un enregistrement, appuyez sur le bouton), puis lisez l'exécution dans
  l'onglet Runs ([étape 5](/docs/fr/internal/guide/5-flows/build-a-flow/#5-voir-lexécution-et-son-erreur)).
- **Une valeur erronée :** ajoutez un `compose(...)` temporaire de l'expression, relancez le flux, lisez sa sortie,
  puis retirez-le.
- **Une exécution en échec en prod :** trouvez la première action rouge et lisez son erreur. La cause vient habituellement de données
  que vos enregistrements de dev n'avaient jamais (une recherche vide, un courriel manquant). Faites en sorte que le flux l'indique clairement avec
  [try et catch](/docs/fr/internal/guide/5-flows/flow-patterns/03-variables-and-failure/#try-catch-finally).

---

**Précédent :** [Un exemple complet](/docs/fr/internal/guide/5-flows/build-a-flow/02-complete-example/) · **Suivant :** [Modèles de flux](/docs/fr/internal/guide/5-flows/flow-patterns/)
