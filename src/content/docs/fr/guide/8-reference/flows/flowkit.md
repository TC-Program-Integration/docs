---
title: "flowkit"
---

> **Référence.** Chaque assistant dans `packages/flowkit/src/flowkit/` ([où chacun se trouve](/docs/fr/guide/8-reference/flows/flowkit-layout/)). Un fichier de flux, `flows/<name>/flow.py`, importe
> ce qu'il utilise (`from flowkit import Flow, chain, recurrence`) et définit `flow = Flow(...)`.
> Comment en écrire un : [Construire un flux](/docs/fr/guide/5-flows/build-a-flow/).

Le XML de la solution se trouve dans `packages/flowkit/src/flowkit/templates/*.xml` (rempli avec des `${placeholders}`), et non en Python ;
modifiez ces fichiers pour changer ce que contient le paquet.

Chaque assistant d'action retourne un dictionnaire simple au format de définition de Power Automate. Les assistants qui
acceptent `after` définissent le `runAfter` de l'action ; omettez-le à l'intérieur de `chain()`.

## Flow

```python
Flow(name, key, trigger, actions, name_fr=None, description="", workflow_id=None, connection_label=None)
```

| Champ | Signification |
|---|---|
| `name` | nom d'affichage dans Power Automate (LCID 1033) |
| `name_fr` | nom d'affichage français facultatif (LCID 1036) écrit dans `<LocalizedNames>` de `customizations.xml` et sous `nameFr` dans `flows/out/flows.json` |
| `key` | identifiant en PascalCase ; les références de connexion sont nommées `<prefix>_<key><Connector>` |
| `trigger` | le résultat d'un assistant de déclencheur |
| `actions` | habituellement `chain({...})` |
| `description` | affichée dans la solution |
| `workflow_id` | GUID fixe ; dérivé par défaut de la solution et de `key`, de sorte que les réimportations mettent à jour le même flux |
| `connection_label` | les noms d'affichage des références de connexion sont `<label> - <Connector>` ; par défaut `name` |
| `environment_variables` | les [variables d'environnement](#variables-denvironnement) que lisent les actions ; chacune est un paramètre du flux. Par défaut : aucune. |
| `connection_references` | un dictionnaire associant le nom du connecteur (l'identifiant de connexion, p. ex. `shared_sharepointonline`) au nom logique d'une référence de connexion existante. Ce connecteur utilise le nom fourni au lieu du nom généré `<prefix>_<key><Connector>`, ce qui permet à un flux déjà déployé de conserver ses références de connexion. Par défaut : aucun (chaque connecteur est généré). |

## Déclencheurs

| Assistant | Déclencheur |
|---|---|
| `recurrence(frequency="Hour", interval=1, time_zone="Eastern Standard Time", hours=None, minutes=None, week_days=None)` | une planification. `frequency` : Minute, Hour, Day, Week, Month. `hours`/`minutes` fixent l'heure ; `week_days` (`["Monday", ...]`) les jours pour Week. |
| `dataverse_trigger(table, message="Added", scope="Organization", filter_columns=None, filter_expression=None)` | une ligne change. `table` : nom logique. `message` : Added, Modified, AddedOrModified, Deleted. `scope` : User, BusinessUnit, ParentChildBusinessUnits, Organization. |
| `manual_trigger(inputs=None)` | démarré manuellement ; `inputs` est `{"name": "string" \| "number" \| "boolean"}` |
| `http_request_trigger(schema=None, method="POST")` | un autre système appelle l'adresse web du flux (premium). Répondez avec `response(...)`. `schema` décrit le corps de la requête. |
| `sharepoint_trigger(site, list_id, message="Created")` | interroge (chaque minute) la création (`"Created"`) ou la création/modification (`"Modified"`) d'un élément SharePoint |
| `outlook_trigger(folder="Inbox", with_attachment=False)` | interroge la boîte `folder` pour détecter un nouveau courriel (V3) |
| `trigger_options(trigger, conditions=None, split_on=None, concurrency=None)` | ajoute des options au résultat d'un assistant de déclencheur : [voir les options de flowkit](/docs/fr/guide/8-reference/flows/flowkit-options/#options-de-déclencheur) |

## Ordonnancement

| Assistant | Produit |
|---|---|
| `chain({name: action, ...})` | chaque action s'exécute après la réussite de la précédente. Une action qui possède déjà `runAfter` (un `catch`, une branche parallèle) le conserve et ne fait pas avancer la chaîne. |
| `ok(*names)` | `runAfter` : après que ces actions ont réussi |
| `failed(name)` | `runAfter` : uniquement lorsque celle-ci a échoué |
| `when(name, *statuses)` | `runAfter` : après que `name` s'est terminée avec l'un des statuts (`Succeeded`, `Failed`, `Skipped`, `TimedOut`) ; sans statut, quel que soit le résultat |

## Actions de connecteur

| Assistant | Action |
|---|---|
| `connector(connection, operation, parameters, after=None, **extra)` | n'importe quel connecteur, p. ex. `connector("shared_office365", "SendEmailV2", {...})` |
| `dataverse(operation, parameters, after=None)` | Dataverse : `ListRecords`, `GetItem`, `CreateRecord`, `UpdateOnlyRecord` (Mettre à jour une ligne), `UpdateRecord` (Mettre à jour ou insérer une ligne), `DeleteRecord`. `entityName` est le **nom de l'ensemble d'entités** (*entity set name*) ; les colonnes sont `item/<column>` ; les colonnes de recherche `item/<NavigationProperty>@odata.bind` avec `/<entityset>(<id>)`. |
| `list_rows(entity, select=None, filter_=None, top=None, order_by=None, expand=None, fetch_xml=None, after=None)` | Dataverse Lister les lignes. `entity` est le nom de l'ensemble d'entités ; `select` une liste de colonnes séparées par des virgules ; `filter_` un filtre OData ; `expand` un `$expand` OData ; `fetch_xml` une requête FetchXML. |
| `add_row(entity, columns)` / `update_row(entity, record_id, columns)` / `delete_row(entity, record_id)` | Dataverse Ajouter / Mettre à jour / Supprimer une ligne. `columns` est `{column: value}` (le préfixe `item/` est ajouté). `update_row` échoue lorsque la ligne n'existe pas (`UpdateOnlyRecord`). |
| `perform_action(name, inputs=None)` | Dataverse : exécuter l'action non liée `name` ; `inputs` est `{parameter: value}` |
| `sharepoint_items(site, list_id, after=None, minimum_items=5000)` | tous les éléments d'une liste SharePoint, paginés |
| `send_email(to, subject, body, importance="Normal")` | Outlook Envoyer un courriel (V2). `to` : adresses séparées par `;`. `body` : HTML. `importance` : Low, Normal, High. |
| `post_teams_message(team_id, channel_id, message)` | Teams : publier `message` (HTML) dans un canal en tant que bot Flow |
| `get_user(user)` / `get_manager(user)` | Utilisateurs Office 365 : profil / gestionnaire de `user` (courriel ou identifiant) |

**Vérifié par rapport à la référence des connecteurs de Microsoft :** les identifiants d'opération et les clés de paramètres de tous les assistants ci-dessus,
à l'exception des deux éléments ci-dessous. **Non documentés là-bas ; confirmez-les donc avec « Aperçu du code » (*Peek code*) avant la première utilisation :** les clés de canal Teams
(`body/recipient/groupId`, `body/recipient/channelId`, `body/messageBody`) et le préfixe `item/` des entrées de
`perform_action`. `UpdateRecord` crée la ligne lorsqu'elle est absente ; les anciens exemples l'utilisent pour mettre à jour.

Connecteurs dotés d'un nom court dans les noms de références de connexion (`CONNECTORS`) :
Dataverse, SharePoint, Outlook (`shared_office365`), Teams, Office365Users, Approvals. Les autres
utilisent l'identifiant du connecteur sans `shared_`.

## Actions intégrées

| Assistant | Action |
|---|---|
| `compose(value)` | Composer (*Compose*) |
| `init_variable(name, kind="array", value=None)` | Initialiser une variable ; `kind` : array, string, integer, float, boolean, object |
| `set_variable(name, value)` / `append_to_array(name, value)` | Définir une variable / Ajouter à une variable tableau |
| `foreach(items, actions, concurrency=None)` | Appliquer à chacun ; `concurrency=1` exécute les éléments un à la fois |
| `condition(expression, then, otherwise=None, after=None)` | Condition ; `expression` comme `{"and": [{"greater": ["@length(...)", 0]}]}`, ou construite avec [`and_`, `equals`...](/docs/fr/guide/8-reference/flows/flowkit-options/#constructeurs-de-conditions) |
| `query(source, where)` | Filtrer un tableau (`where` utilise `item()`) |
| `select(source, value)` | Sélectionner (*Select*) |
| `terminate_failed(code, message)` | Mettre fin avec le statut Échec (*Failed*) ; `message` devient l'erreur de l'exécution. `message` ne peut pas utiliser `variables()` (l'exécution échoue avec « The following functions could not be evaluated: variables »). |
| `terminate_succeeded()` / `terminate_cancelled()` | Mettre fin avec le statut Réussite (*Succeeded* — sortie anticipée, les actions non exécutées sont ignorées) / Annulé (*Cancelled*) |
| `increment_variable(name, value=1)` / `decrement_variable(name, value=1)` | Incrémenter / Décrémenter une variable (entier ou flottant) |
| `append_to_string(name, value)` | Ajouter à une variable chaîne |
| `terminate_with_list(variable, code, name="Report_problems")` | Deux actions, `<name>_message` et `<name>` : joint les entrées de la variable tableau (`a \| b`) dans un Compose, puis met fin en statut Échec avec ces entrées comme erreur. Utilisez-le pour signaler ce que `catch()` a recueilli. |

## Structure et données

| Assistant | Action |
|---|---|
| `parallel(after, branches)` | branches qui démarrent ensemble dès que `after` est satisfait (`after` est `ok("A")`, ou `{}` pour le début du flux). Décomposez-le dans `chain()` : `**parallel(ok("A"), {"B": ..., "C": ...})` ; l'action suivante attend les deux avec `after=ok("B", "C")`. |
| `scope(actions, after=None)` | Étendue (*Scope*) : un groupe qui réussit ou échoue d'un seul bloc |
| `try_catch(name, attempt, handle, finally_=None)` | les trois étendues `Try_<name>`, `Catch_<name>` (s'exécute quand le try a échoué ou expiré) et `Finally_<name>` (toujours). Lisez l'échec avec `@result('Try_<name>')`. |
| `switch(expression, cases, default=None)` | Commutateur (*Switch*) ; `cases` associe une valeur à ses actions (nommées `Case_1`, `Case_2`...). Les valeurs conservent leur type : une colonne Choix exige des clés entières. |
| `do_until(expression, actions, count=60, timeout="PT1H")` | Exécuter jusqu'à (*Do until*) ; les deux limites sont toujours définies |
| `delay(count, unit="Minute")` / `delay_until(timestamp)` | Délai / Différer jusqu'à |
| `parse_json(content, schema)` | Analyser le JSON |
| `table(source, columns, format_="HTML")` | Créer un tableau HTML / tableau CSV ; `columns` est `{header: expression}` |
| `http(method, uri, headers=None, body=None, queries=None, **extra)` | HTTP (premium). Les arguments nommés supplémentaires s'appliquent à l'action, p. ex. `runtimeConfiguration`. |
| `response(status_code=200, body=None, headers=None)` | Réponse à un flux `http_request_trigger` |
| `respond_to_powerapp(outputs, types=None)` | Répondre à une Power App ou à un flux ; `outputs` est `{name: value}`, `types` le type de chacun (`string` par défaut). Sa structure JSON provient d'un exemple communautaire, et non de la référence de Microsoft : vérifiez-la avec Aperçu du code. |

Ces mécanismes sont expliqués, avec des flux complets, dans [Modèles de flux](/docs/fr/guide/5-flows/flow-patterns/).

## Options et conditions

Nouvelles tentatives, délai d'expiration, données masquées (`with_options`), conditions de déclenchement (`trigger_options`) et constructeurs de conditions
(`and_`, `equals`, ...) : voir [Options de flowkit](/docs/fr/guide/8-reference/flows/flowkit-options/).

## Gestion des erreurs

`catch(action, into, context="")` retourne `{"Record_error_<action>": ...}` : une action qui s'exécute
uniquement lorsque `action` échoue et ajoute `<context><action> failed: <error message>` à la variable
tableau `into`. Décomposez-la après l'action :

```python
"Add_row": dataverse("CreateRecord", {...}),
**catch("Add_row", "Problems", "Item @{items('For_each')?['ID']}: "),
```

Terminez le flux par une `condition` dont la branche `then` est `terminate_with_list("Problems", "MyCode")` lorsque la variable n'est pas vide.

## Expressions

`odata_quote(expression)` produit `'@{replace(<expression>, '''', '''''')}'` : une valeur à l'intérieur d'un
filtre OData dont les apostrophes sont échappées. Les expressions elles-mêmes sont celles de Power Automate : voir
[Expressions de flux](/docs/fr/guide/8-reference/flows/flow-expressions/).

## Vérifications

`check(definition)` retourne une liste triée de problèmes (`packages/flowkit/src/flowkit/check/`) ;
`Solution.build` lève `FlowCheckError` avec ceux-ci et `pnpm flows:build` s'arrête. Chaque règle détecte
une erreur que Power Automate ne signalerait qu'à l'enregistrement ou à l'exécution :

| Règle | Le message commence par |
|---|---|
| un `runAfter` nommant une action qui n'est pas dans la même étendue (niveau supérieur, étendue, boucle, branche de condition, cas de commutateur) | `<path>: runAfter '<x>' is not in the same scope` |
| une étendue où chaque action a un `runAfter`, de sorte qu'aucune ne peut démarrer | `no action starts the scope` |
| `outputs()`, `body()`, `items()`, `actions()` ou `result()` nommant une action ou un déclencheur qui n'existe pas | `outputs('<x>'): no action or trigger has that name` |
| `outputs()`, `body()`, `actions()` ou `result()` dans une action nommant une action du flux qui ne s'exécute pas avant elle : ni sur son chemin `runAfter` (à travers les actions précédentes et celles qu'elles contiennent), ni sur le chemin du conteneur où elle se trouve. Les déclencheurs sont toujours autorisés ; un nom absent du flux est signalé par la ligne ci-dessus | `<path> reads "<x>", which does not run before it` |
| `variables()` nommant une variable qu'aucune action Initialiser une variable ne crée | `variables('<x>'): not initialized` |
| Set, Append to array, Append to string, Increment ou Decrement sur une variable jamais initialisée | `SetVariable '<x>': not initialized` |
| `variables()` à l'intérieur d'un Terminate, qui ne peut pas l'évaluer | `a Terminate cannot evaluate variables()` |
| un appel `null()` : cette fonction n'existe pas, écrivez le littéral `null` | `null(): there is no null() function` |
| une fonction que Power Automate ne possède pas (`toTitle()`, `sum()` ; insensible à la casse) | `<name>(): not a Power Automate expression function` |
| un guillemet non fermé dans une expression | `a quote is not closed` |
| `(` et `)`, ou `[` et `]`, qui ne correspondent pas dans une expression | `'(' and ')' do not match` |
| une action Initialiser une variable à l'intérieur d'une étendue, d'une boucle ou d'une condition | `Initialize variable must be at the top level` |
| la même variable initialisée deux fois | `<action>: variable '<x>' is initialized more than once` |
| `parameters('<x>')` (une variable d'environnement) que le flux ne déclare pas | `parameters('<x>'): not declared in the flow's parameters` |
| `items('<Loop>')` utilisé en dehors de cette boucle | `items('<Loop>'): used outside the '<Loop>' loop` |

Les expressions sont toute chaîne commençant par `@` (sauf `@@`) et tout `@{...}` à l'intérieur d'une chaîne.
Les fonctions connues se trouvent dans `packages/flowkit/src/flowkit/check/functions.py` ; si Power Automate en ajoute une, ajoutez-la
à cet endroit. Comment corriger chaque problème : [Construire un flux](/docs/fr/guide/5-flows/build-a-flow/#3-compiler-et-vérifier).

## Variables d'environnement

```python
EnvironmentVariable(schema_name, display_name, type="String", default=None, description="",
                    display_name_fr=None, description_fr=None)
```

| Champ ou attribut | Signification |
|---|---|
| `schema_name` | `<prefix>_<name>` dans une solution (le préfixe est celui de l'éditeur, dans `flows/solution.json`) ; lettres, chiffres et `_` |
| `display_name` / `display_name_fr` | le nom anglais (1033) dans Power Automate (sans apostrophe), et l'élément `<label>` français (1036) facultatif dans la solution |
| `type` | `"String"` (par défaut), `"Number"`, `"Boolean"`, `"JSON"` : les codes de type Dataverse 100000000 à 100000003 |
| `default` | la valeur de développement : `str`, `int`, `bool`, ou le texte JSON pour `"JSON"` ; doit correspondre à `type`. `None` : aucune valeur par défaut |
| `description` / `description_fr` | affichée dans les métadonnées des paramètres du flux et dans la solution (1033 et `<label>` 1036 facultatif) |
| `.parameter_name` | `<display_name> (<schema_name>)`, le nom du paramètre |
| `.expression` | `@parameters('<parameter_name>')` : une entrée complète |
| `.interpolated` | `@{parameters('<parameter_name>')}` : à l'intérieur d'un texte |

Les `parameters` du flux reçoivent une entrée par variable, à côté de `$connections` et `$authentication` :
`{"defaultValue": ..., "type": ..., "metadata": {"schemaName": ..., "description": ...}}`. Le type est
`String`, `Int` (Number), `Bool` (Boolean) ou `Object` (JSON). Number, Boolean et JSON ne sont pas encore
vérifiés sur un flux en dev. `Solution` écrit `environmentvariabledefinitions/<schema name>/environmentvariabledefinition.xml`
et un `RootComponent` de type 380 pour chaque variable déclarée par un flux ; le même nom de schéma déclaré
deux fois avec d'autres réglages lève `ValueError`. Comment l'utiliser : [Variables d'environnement](/docs/fr/guide/5-flows/environment-variables/).

## Valeurs de choix

Le nombre derrière une étiquette de choix, recherché à l'exécution dans la table `stringmap` à partir de l'étiquette anglaise. Comment
l'utiliser : [Valeurs de choix](/docs/fr/guide/5-flows/choice-values/).

| Assistant | Produit |
|---|---|
| `choice_lookup(columns, name="Choice_values", language=1033)` | trois actions en chaîne : `List_<name>` (les options des colonnes dans `language`, depuis les stringmaps), `Select_<name>` (un texte `"<table>\|<column>\|<label>":<number>` par option) et `<name>` (les options en un seul objet). `columns` est une liste de noms logiques `(table, column)` (`ChoiceColumn`). |
| `require_choice_values(keys, name="Choice_values")` | `If_<name>_missing` : lorsqu'une clé `(table, column, label)` est absente du résultat de recherche (null), termine l'exécution en Échec avec le code `ChoiceValueMissing` et un message énumérant les clés manquantes |
| `choice_value_expr(table, column, label, name="Choice_values")` | `@outputs('<name>')?['<table>\|<column>\|<label>']` : le nombre, en tant que valeur complète |
| `choice_value_text(table, column, label, name="Choice_values")` | `@{outputs(...)}` : le nombre, à l'intérieur d'un texte |
| `choice_value(table, column, label, name="Choice_values")` | l'expression sans le `@` : `outputs('<name>')?['<table>\|<column>\|<label>']` |

La table et la colonne sont des noms logiques (lettres, chiffres et `_`) ; `name` est un nom commençant par une lettre. Les étiquettes sont échappées
(une apostrophe est doublée). La recherche n'a pas de règle de vérification propre : `check()` couvre les expressions qu'elle construit.

## Solution

`flows/build-all.py` (`pnpm flows:build`) emballe les flux dans une `Solution` remplie à partir de
`flows/solution.json` :

```python
Solution(unique_name, display_name, publisher, prefix, option_prefix,
         display_name_fr=None, publisher_display_name=None, publisher_display_name_fr=None,
         version="1.0.0.0", flows=[...]).build(out_dir)
```

`build` valide les noms (noms uniques de l'éditeur et de la solution composés de lettres, chiffres et `_`,
préfixe de 2 à 8 lettres minuscules ou chiffres, version `a.b.c.d`, clés de flux distinctes), vérifie chaque
flux, puis écrit `<out>/<key>/flow.json`, `<out>/flows.json` et `<out>/<UniqueName>_<version>.zip`
(les points dans la version deviennent `_`) : une solution non gérée contenant les flux et leurs références de
connexion. Le zip sert à la première importation d'un flux ; par la suite, l'outil
[Flows as Code](/docs/fr/guide/8-reference/tools/flows-as-code/) pousse `flow.json`. Options : [commandes](/docs/fr/guide/8-reference/project/commands/#flux).

Lorsqu'il y a plusieurs solutions, `build-all` appelle plutôt les fonctions ci-dessous. Un flux peut appartenir à plus d'une
solution : il est vérifié et écrit une seule fois, et le zip de chaque solution contient ses propres flux.

```python
settings = load_settings(Path("flows/solution.json"))         # ProjectSettings: la solution principale et les solutions supplémentaires
solutions, warnings = solutions_for(settings, flows, known)   # flows: {folder: Flow}; known: chaque dossier
for solution, zip_path in write_project(solutions, Path("flows/out")):
    print(zip_path)
```

| Fonction | Effet |
|---|---|
| `load_settings(path_or_dict)` | lit `flows/solution.json` dans `ProjectSettings` (`home`, `extra`). Lève `ValueError` si une clé manque, si une solution supplémentaire n'a pas de `flows`, ou si deux solutions partagent le même nom. |
| `override_home(settings, **changes)` | une copie où la solution principale prend les valeurs fournies (`None` conserve celles du fichier) ; `build-all` l'utilise pour les options de ligne de commande. |
| `solutions_for(settings, flows, known)` | les objets `Solution`, la solution principale en premier, avec leurs flux et les avertissements. Lève `ValueError` pour un dossier inconnu, ou pour un flux présent dans deux solutions sans `workflow_id` fixe. Une solution sans flux chargé revient vide. |
| `write_project(solutions, out_dir, only=None)` | vérifie chaque flux une fois, écrit chaque `<out>/<key>/flow.json` une fois ainsi que `<out>/flows.json`, puis un zip par solution. `only` écrit une seule solution. Retourne des paires `(solution, chemin du zip)`. |

Chaque `Solution` possède `home_unique_name` et `home_prefix` (`None` sur la solution principale elle-même). L'identifiant d'un flux est
dérivé du nom unique de la solution principale, de sorte qu'il est identique dans chaque solution ; le JSON du flux utilise le
préfixe de la solution principale (`flow_prefix`). [Un même flux dans plusieurs solutions](/docs/fr/guide/6-ship/deploy/#un-même-flux-dans-plusieurs-solutions)
explique les règles.
