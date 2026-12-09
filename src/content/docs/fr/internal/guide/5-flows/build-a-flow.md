---
title: "Construire un flux"
---

> **Pour :** ajouter ou modifier un flux infonuagique Power Automate. **Résultat :** un flux écrit en Python,
> vérifié par `pnpm flows:build`, poussé vers dev, exécuté une fois et confirmé avec `pnpm dv:verify`.

Vous écrivez les flux en Python avec `flowkit`, et non dans le concepteur. Le flux est révisé dans git, compilé
de la même manière pour chaque environnement et vérifié avant d'atteindre Dataverse. Cette page présente tout le
parcours. Les sous-pages détaillent l'art d'écrire les étapes.

```mermaid
flowchart LR
  ex["flows/examples/*"] -->|"copier"| py["flows/my-flow/flow.py"]
  py --> chk{"pnpm flows:build"}
  chk -->|"problèmes signalés"| py
  chk -->|"ok"| js["flows/out/KEY/flow.json<br/>flows/out/flows.json"]
  js -->|"Flows as Code : Push changes<br/>dev et test uniquement"| fl["Flux dans dev"]
  fl --> runs["Onglet Runs : statut et erreur"]
  fl --> ver["pnpm dv:verify"]
  fl -.->|"exportation et importation de solution"| prod["Test et prod"]
```

*D'un fichier Python à un flux en cours d'exécution. Le concepteur sert à lire les exécutions, pas à modifier le flux.*

## 1. Partir d'un exemple

Copiez l'exemple le plus proche de votre besoin dans un nouveau dossier sous `flows/` :

```powershell
Copy-Item flows\examples\overdue-tasks flows\my-flow -Recurse
```

| Exemple | Ce qu'il montre |
|---|---|
| `flows/examples/overdue-tasks` | Un seul fichier : un horaire en semaine, une requête Dataverse avec `$expand`, une boucle, un courriel Outlook, `catch()` et `terminate_with_list()`. |
| `flows/examples/stale-visits` | Un flux découpé en modules (`settings.py`, `expressions.py`, `steps/`). Il est parcouru en détail dans [Un exemple complet](/docs/fr/internal/guide/5-flows/build-a-flow/02-complete-example/). |
| `flows/examples/intake-webhook` | Une adresse web appelée par d'autres systèmes : un déclencheur HTTP, un `switch`, `try_catch` et une `response` dans les deux issues. |

Modifiez ensuite `name`, `key` (en PascalCase, unique : il nomme le dossier de sortie et les références de
connexion) et `description` dans `Flow(...)`.

## 2. Écrire les étapes

Rédigez d'abord les étapes en mots, puis transformez chacune d'elles en une action nommée dans `chain({...})`.
Comment procéder, dans l'ordre :

- [Écrire les étapes](/docs/fr/internal/guide/5-flows/build-a-flow/01-write-the-steps/) : comment les fichiers d'un flux sont organisés, la méthode, l'ajout d'une étape.
- [Un exemple complet](/docs/fr/internal/guide/5-flows/build-a-flow/02-complete-example/) : chaque fichier de `stale-visits`.
- [Règles et tests](/docs/fr/internal/guide/5-flows/build-a-flow/03-rules-and-testing/) : quelle action utiliser, les règles, les tests unitaires.
- [Modèles de flux](/docs/fr/internal/guide/5-flows/flow-patterns/) : chaque bloc de construction (déclencheurs, boucles, switch, try/catch, courriel, HTTP),
  chacun avec un flux qui compile.
- [Variables d'environnement](/docs/fr/internal/guide/5-flows/environment-variables/) : une valeur qui diffère selon l'environnement (une boîte aux lettres, une URL),
  lue par un paramètre et définie après l'importation.
- [Valeurs de choix](/docs/fr/internal/guide/5-flows/choice-values/) : le numéro d'une colonne de choix, recherché au moment de l'exécution par son libellé anglais.

Chaque assistant se trouve dans la [référence flowkit](/docs/fr/tools/libraries/power-flowkit/) ; la syntaxe des expressions est dans
[Expressions de flux](/docs/fr/tools/libraries/power-flowkit/expressions-and-checks/).

## 3. Compiler et vérifier

```powershell
pnpm flows:build                                 # chaque flows/<name>/flow.py
uv run python flows/build-all.py flows/my-flow   # un seul, vérifications et sortie uniquement
```

`pnpm flows:build` formate (Black), analyse (Ruff) et vérifie les types (Pyright) du code Python, puis exécute
`flowkit.check()` sur chaque flux. Les dossiers sous `flows/examples/` ne sont pas compilés à moins que vous ne les nommiez.
Si quelque chose ne va pas, rien n'est écrit et chaque problème est listé sous la forme `<flow name>: <problem>`.
Il détecte les erreurs que Power Automate n'afficherait autrement qu'à l'enregistrement ou à l'exécution :

| La compilation indique | Ce qui ne va pas | Correctif |
|---|---|---|
| `runAfter 'X' is not in the same scope` | une action attend une action située hors de sa boucle, de sa condition ou de sa portée | déplacez l'une des deux, ou attendez une action de la même portée |
| `no action starts the scope` | chaque action d'une portée en attend une autre | laissez `chain()` les ordonner ; retirez le `after=` superflu |
| `outputs('X'): no action or trigger has that name` (aussi `body`, `items`, `actions`, `result`) | une faute de frappe, ou l'action a été renommée | utilisez la constante de nom provenant de `expressions.py` |
| `variables('X'): not initialized` (aussi Set, Append, Increment, Decrement) | aucun `init_variable` pour elle | ajoutez `init_variable("X", kind)` au niveau supérieur |
| `Initialize variable must be at the top level` | `init_variable` à l'intérieur d'une boucle, d'une condition ou d'une portée | déplacez-le dans le `chain()` de niveau supérieur |
| `items('Loop'): used outside the 'Loop' loop` | l'élément courant de la boucle est lu après la boucle | à l'intérieur de la boucle, enregistrez la valeur dans une variable |
| `toTitle(): not a Power Automate expression function` | une fonction qui n'existe pas (la casse des noms est ignorée) | consultez [Expressions de flux](/docs/fr/tools/libraries/power-flowkit/expressions-and-checks/) |
| `'(' and ')' do not match`, `'[' and ']' do not match`, `a quote is not closed` | une expression est mal appariée | comptez les parenthèses et crochets à l'intérieur du `@{...}` indiqué |
| `null(): there is no null() function` | `null()` dans une expression | écrivez le littéral `null` |
| `a Terminate cannot evaluate variables()` | un message Terminate lit une variable | utilisez `terminate_with_list()` |

Lorsque la compilation réussit, elle écrit :

| Fichier | À quoi il sert |
|---|---|
| `flows/out/<key>/flow.json` | le flux tel que Power Automate le stocke : le fichier que vous poussez. Ne le modifiez jamais ; recompilez. |
| `flows/out/flows.json` | la clé, le nom, l'identifiant de workflow et les solutions de chaque flux, lus par `pnpm dv:verify` |
| `flows/flows.links.json` | les liens lus par Flows as Code : l'identifiant, le nom, le champ `file` et la description de chaque flux compilé sont ajoutés ou mis à jour ; les autres entrées sont conservées ([format](/docs/fr/internal/guide/8-reference/project/configuration/#flowslinksjson)). Écrit uniquement par la compilation par défaut vers `flows/out`. |
| `flows/out/<Solution>_<version>.zip` | une solution à importer par solution dans `flows/solution.json`, une façon de créer le flux la première fois ([première fois](/docs/fr/internal/guide/6-ship/deploy/04-flow-and-try/#4-le-flux)) |

Elle affiche aussi les références de connexion dont chaque flux a besoin. L'éditeur, le préfixe et la version de la
solution proviennent de `flows/solution.json`. Un flux présent dans deux solutions obtient le même `flow.json` dans
les deux archives zip, de sorte qu'il constitue un seul flux dans l'environnement. Configuration de plusieurs solutions :
[Un flux dans plusieurs solutions](/docs/fr/internal/guide/6-ship/deploy/#un-même-flux-dans-plusieurs-solutions).

## 4. Pousser et exécuter en dev

Le [greffon Flows as Code](/docs/fr/tools/plugins/flows-as-code/) pour XrmToolBox pousse
`flow.json` vers le flux dans Dataverse, sans exporter ni importer de solution.
`tools\xrmtoolbox\install.cmd` l'installe.

1. **Première fois uniquement :** créez le flux dans votre solution dev à partir de son fichier : la compilation l'a ajouté à
   `flows.links.json`, utilisez donc **More > Create new flows...** (*Plus > Créer de nouveaux flux...*) (cela crée également les références de connexion et les variables d'environnement manquantes ; connectez-les avant d'activer le flux).
   Ou importez l'archive zip de l'étape 3 une première fois et associez une connexion à chaque référence de connexion
   ([Déployer, étape 4](/docs/fr/internal/guide/6-ship/deploy/04-flow-and-try/#4-le-flux)).
2. Dans XrmToolBox, connectez-vous à dev, ouvrez **Flows as Code**, choisissez la solution et sélectionnez **Link to existing
   file** : `flows/out/<key>/flow.json`. La compilation définit déjà `buildCommand` à `pnpm flows:build` dans
   `flows.links.json` (vous l'autorisez une seule fois), de sorte que chaque envoi recompile d'abord.
3. **Push changes**. Le greffon vérifie le fichier (JSON valide, présence d'un déclencheur, `runAfter` dans le même bloc,
   toutes les connexions déclarées), désactive le flux, le met à jour, puis le réactive. Si la réactivation
   échoue, il indique que le flux est désactivé (OFF).
4. Démarrez une exécution : provoquez le déclencheur (créez la ligne, appuyez sur le bouton) ou lancez-le avec **Exécuter** (*Run*) dans Power Automate
   (le greffon dispose d'un bouton **Open in Power Automate**).

Le greffon fonctionne uniquement en dev et en test et refuse la production. Les flux parviennent en test et en prod dans la
solution, comme tout le reste ([Déployer](/docs/fr/internal/guide/6-ship/deploy/)). Si vous modifiez le flux dans le
concepteur, recopiez la modification dans `flow.py`, sinon le prochain envoi l'écrasera.

## 5. Voir l'exécution et son erreur

Dans **Flows as Code**, ouvrez l'onglet **Runs**. Il liste les exécutions récentes des flux chargés : flux, statut,
début, durée, déclencheur et erreur.

- Affichez **toutes** les exécutions (*all*) ou **en échec** seulement (*failed*), sur les 1 à 60 derniers jours (7 par défaut). Les exécutions en échec apparaissent en rouge.
- Double-cliquez sur une exécution pour l'ouvrir dans Power Automate. Chaque action affiche ses entrées, ses sorties et son statut ;
  la première action rouge est celle qui a échoué.
- **Copy error** (Ctrl+C) copie ce qu'il faut envoyer lorsque vous demandez de l'aide.

L'onglet lit la table Flow Run : elle conserve les exécutions pendant 28 jours, exige un accès en lecture et ne couvre que les flux
contenus dans des solutions. Lorsqu'elle est vide ou illisible, l'onglet l'indique, et l'historique des exécutions du flux dans Power
Automate affiche les mêmes exécutions. L'onglet n'a pas encore été testé sur un environnement réel.

Une exécution qui échoue avec seulement « BadRequest » est généralement dépourvue de `catch()` et de `terminate_with_list()` : avec
eux, l'erreur de l'exécution énumère chaque problème ([Règles](/docs/fr/internal/guide/5-flows/build-a-flow/03-rules-and-testing/)).

## 6. Vérifier l'environnement

```powershell
pnpm dv:verify                  # l'environnement auquel pac est connecté
pnpm dv:verify --env <org url>  # un autre environnement
```

La commande lit `flows/out/flows.json` et vérifie, en lecture seule via `pac`, que chaque flux existe (par
identifiant de workflow ou par nom) et qu'il est **activé** (*on*). Elle vérifie en même temps les ressources web et les boutons de `dist/deploy.json`,
donc exécutez `pnpm build` une fois au préalable : sans `dist/deploy.json`, elle s'arrête. Chaque ligne indique
`ok`, `NO` ou `?`. Consultez [Déployer : vérifier](/docs/fr/internal/guide/6-ship/deploy/#5-vérifier).

**Suivant :** [Écrire les étapes](/docs/fr/internal/guide/5-flows/build-a-flow/01-write-the-steps/) · [Déployer](/docs/fr/internal/guide/6-ship/deploy/)
