---
title: "Schéma @schema-dsl, flowkit et outils XrmToolBox"
---

> **Pour :** consulter en un coup d'œil les constructeurs de `@schema-dsl`, les classes/fonctions Python de `flowkit` et les contrats de fichiers des outils XrmToolBox.
> **Résultat :** synthèse reliée directement à la documentation officielle des bibliothèques et greffons.

## 1. `@schema-dsl` (`schema/`)

Référence officielle complète : [DSL de schéma (`@schema-dsl`)](/docs/fr/tools/libraries/power-kit/schema-dsl/).

| Constructeur | Usage |
|---|---|
| `defineProject({ key, id, publisherFrom, solution, languages? })` | Le projet : éditeur, préfixe et solution |
| `defineSchema(project, { tables, choices?, manyToMany?, existing? })` | Assemble le schéma ; export par défaut de `schema/index.ts` |
| `table("contoso_Request", options)` | Déclare une table Dataverse (`display`, `plural`, `description`, `ownership`, `primary`, `columns`, `keys?`, `status?`) |
| `text`, `memo`, `wholeNumber`, `bigNumber`, `decimal`, `money`, `float`, `yesNo`, `date`, `choice`, `multiChoice`, `lookup`, `customer`, `file`, `image` | Constructeurs typés de colonnes |
| `globalChoice(...)`, `localChoice(...)`, `existingChoice(...)` | Jeux d'options réutilisables ou propres à une colonne |
| `validate(schema)`, `serialize(schema, generatedBy)` | Utilisés lors du build pour vérifier le schéma et écrire `dist/schema.json` |

## 2. `power-flowkit` / `flowkit` (Python)

Référence officielle complète : [`power-flowkit` (Python)](/docs/fr/tools/libraries/power-flowkit/).

| Élément | Paramètres bilingues et rôle |
|---|---|
| `Flow(name, key, trigger, actions, name_fr=None, description="", ...)` | Définit un flux Power Automate ; `name_fr` génère `<LocalizedName languagecode="1036" ... />` et `nameFr` dans `flows.json` |
| `EnvironmentVariable(schema_name, display_name, type="String", default=None, description="", display_name_fr=None, description_fr=None)` | Définit une variable d'environnement typée avec libellés `1033` et `1036` |
| `Solution(unique_name, display_name, publisher, prefix, option_prefix, display_name_fr=None, publisher_display_name=None, publisher_display_name_fr=None, ...)` | Empaquette les flux et variables en solution `.zip` non gérée et écrit chaque `flow.json` |
| `dataverse_trigger(...)`, `recurrence(...)`, `manual_trigger(...)`, `http_request_trigger(...)` | Déclencheurs de flux (voir [Flux et déclencheurs](/docs/fr/tools/libraries/power-flowkit/flows-and-triggers/)) |
| `list_rows`, `add_row`, `update_row`, `delete_row`, `send_email`, `post_teams_message`, `sharepoint_items`, `get_user` | Actions de connecteurs importées à plat depuis `flowkit` ([Connecteurs et valeurs de choix](/docs/fr/tools/libraries/power-flowkit/connectors-and-choices/)) |
| `condition`, `switch`, `foreach`, `do_until`, `scope`, `try_catch`, `terminate_failed`, `terminate_with_list`, `catch` | Contrôle de flux et gestion des erreurs ([Actions, contrôle et options](/docs/fr/tools/libraries/power-flowkit/actions-and-control/)) |
| `choice_lookup(columns, ...)` / `require_choice_values(...)` | Lecture dynamique des entiers de choix depuis `stringmaps` sans nombres magiques |
| `.expression` / `.interpolated` sur `EnvironmentVariable` | Génère `@parameters(...)` / `@{parameters(...)}` ([Expressions et vérificateur statique](/docs/fr/tools/libraries/power-flowkit/expressions-and-checks/)) |

## 3. Contrats des outils XrmToolBox

Documentation complète des outils et du CLI : [Outils libres](/docs/fr/tools/).

| Outil | Entrée produite par le dépôt | Ce qui est poussé en dev/test |
|---|---|---|
| [**Schema as Code**](/docs/fr/tools/plugins/schema-as-code/) | `dist/schema.json` (`pnpm schema:build`) | Tables, colonnes, relations et choix `1033`/`1036` |
| [**Web Resources Manager**](/docs/fr/tools/plugins/web-resources-manager/) | `dist/` + `webresources.links.xml` (`pnpm build`) | Ressources web `.html`, `.js`, `.css`, `.svg` liées à la solution |
| [**Command Buttons**](/docs/fr/tools/plugins/command-buttons/) | `dist/deploy.json` (`pnpm build`) | Boutons de barre de commandes avec libellés et info-bulles anglais (`1033`) et français (`1036`) |
| [**Flows as Code**](/docs/fr/tools/plugins/flows-as-code/) | `flows/out/*/flow.json` et `flows/out/flows.json` (`pnpm flows:build`) | Flux infonuagiques Power Automate et suivi des exécutions |
| [**Solution Delta**](/docs/fr/tools/plugins/solution-delta/) | Dossier de solution dépaqueté `pac` sous Git | Formulaires (`systemform`) et vues (`savedquery`) modifiés |
| [**OrgChart Manager Sync**](/docs/fr/guide/8-reference/tools/orgchart-manager-sync/) | Synchronisation hiérarchique Entra ID → Dataverse | Mise à jour contrôlée des gestionnaires d'utilisateurs |
