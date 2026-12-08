---
title: "Schéma @schema-dsl, flowkit et outils XrmToolBox"
---

> **Pour :** consulter les constructeurs du DSL de schéma TypeScript, les classes et fonctions Python de `flowkit`, ainsi que les contrats de fichiers des outils XrmToolBox.
> **Résultat :** référence complète pour modéliser les données, automatiser les flux et déployer vers dev.

## 1. `@schema-dsl` (`schema/`)

Le schéma s'écrit avec les constructeurs de `@schema-dsl`. Leur liste complète et leurs options sont dans [Schema DSL](/docs/fr/guide/8-reference/schema/schema-dsl/).

| Constructeur | Usage |
|---|---|
| `defineProject({ key, id, publisherFrom, solution })` | Le projet : éditeur, préfixe et solution |
| `defineSchema(project, { tables, choices, manyToMany, existing })` | Assemble et valide le schéma ; l'export par défaut de `schema/index.ts` |
| `table("nopspi_Request", options)` | Déclare une table Dataverse |
| `text`, `memo`, `wholeNumber`, `decimal`, `money`, `yesNo`, `date`, `choice`, `multiChoice`, `lookup`, `file`, `image`, ... | Constructeurs typés de colonnes (un par type de colonne) |
| `globalChoice(project, name, display, values)`, `localChoice(...)` | Jeux d'options partagés par des colonnes, ou propres à une colonne |
| `validate(schema)`, `serialize(schema, generatedBy)` | Utilisés par le build pour vérifier le schéma et écrire `dist/schema.json` |

## 2. `flowkit` (`src/flowkit/`)

| Élément | Paramètres bilingues et rôle |
|---|---|
| `Flow(name, *, name_fr=None, trigger, environment_variables=(), ...)` | Définit un flux Power Automate ; `name_fr` génère `<LocalizedName languagecode="1036" ... />` et `nameFr` dans `flows.json` |
| `EnvironmentVariable(schema_name, display_name, *, display_name_fr=None, description=None, description_fr=None, default_value=None)` | Définit une variable d'environnement typée avec étiquettes `1033` et `1036` |
| `Solution(unique_name, display_name, *, display_name_fr=None, publisher_display_name_fr=None, ...)` | Empaquette les flux et variables en solution `.zip` non gérée et gérée avec `Solution.xml` bilingue |
| `dataverse_trigger(...)` | Déclencheur sur création, modification ou suppression de ligne Dataverse (voir [Modèles de flux](/docs/fr/guide/5-flows/flow-patterns/)) |
| `dataverse.*`, `office365.*`, `teams.*`, `http.*` | Actions typées des connecteurs standards (modules de connecteurs sous `src/flowkit/connectors/`) |
| `condition`, `switch`, `foreach`, `do_until`, `scope`, `try_catch`, `terminate_failed` | Contrôle de flux et gestion structurée des erreurs (`src/flowkit/actions/control.py`, `errors.py`) |
| `choice_lookup(columns, ...)` | Lecture des valeurs entières de choix sans nombres magiques ([Expressions de flux](/docs/fr/guide/8-reference/flows/flow-expressions/)) |
| `.expression` / `.interpolated` sur une variable d'environnement | Lecture d'une variable d'environnement dans une expression de flux |

## 3. Contrats des outils XrmToolBox

Documentation complète des outils et du CLI : [Outils libres](/docs/fr/tools/).

| Outil | Entrée produite par le dépôt | Ce qui est poussé en dev/test |
|---|---|---|
| [**Schema as Code**](/docs/fr/tools/plugins/schema-as-code/) | `dist/schema.json` (`pnpm schema:build`) | Tables, colonnes, relations et choix `1033`/`1036` |
| [**Web Resources Manager**](/docs/fr/tools/plugins/web-resources-manager/) | `dist/` + `webresources.links.xml` (`pnpm build`) | Ressources web `.html`, `.js`, `.css`, `.svg` liées à la solution |
| [**Command Buttons**](/docs/fr/tools/plugins/command-buttons/) | `dist/deploy.json` (`pnpm build`) | Boutons de barre de commandes avec libellés et info-bulles anglais (`1033`) et français (`1036`) |
| [**Flows as Code**](/docs/fr/tools/plugins/flows-as-code/) | `flows/out/*/flow.json` et `flows/out/flows.json` (`pnpm flows:build`) | Flux infonuagiques Power Automate et suivi des exécutions |
| [**Solution Delta**](/docs/fr/tools/plugins/solution-delta/) | Dossier de solution dépaqueté `pac` sous Git | Formulaires (`systemform`) et vues (`savedquery`) modifiés |
| [**OrgChart Manager Sync**](/docs/fr/guide/8-reference/tools/orgchart-manager-sync/) | Synchronisation hiérarchique Entra ID -> Dataverse | Mise à jour contrôlée des gestionnaires d'utilisateurs |
