---
title: "Schéma @schema-dsl, flowkit et outils XrmToolBox"
---

> **Pour :** consulter les constructeurs du DSL de schéma TypeScript, les classes et fonctions Python de `flowkit`, ainsi que les contrats de fichiers des outils XrmToolBox.
> **Résultat :** référence complète pour modéliser les données, automatiser les flux et déployer vers dev.

## 1. `@schema-dsl` (`schema/`)

| Constructeur | Usage |
|---|---|
| `label(en, fr?)` | Crée une étiquette localisée (`1033` + `1036` si `fr` est fourni) |
| `choiceSet(name, displayName, options)` | Déclare un jeu d'options global ou local avec valeurs entières et étiquettes bilingues |
| `table(logicalName, definition)` | Déclare une table Dataverse (`displayName`, `pluralName`, `primaryColumn`, `columns`) |
| `column.string`, `memo`, `integer`, `decimal`, `money`, `boolean`, `dateOnly`, `dateTime`, `choice`, `lookup` | Constructeurs typés de colonnes |
| `schema(\{ publisherPrefix, tables, choiceSets \})` | Assemble et valide le schéma exporté vers `schema/out/schema.json` |

## 2. `flowkit` (`flows/lib/flowkit/`)

| Élément | Paramètres bilingues et rôle |
|---|---|
| `Flow(name, *, name_fr=None, trigger, environment_variables=(), ...)` | Définit un flux Power Automate ; `name_fr` génère `<LocalizedName languagecode="1036" ... />` et `nameFr` dans `flows.json` |
| `EnvironmentVariable(schema_name, display_name, *, display_name_fr=None, description=None, description_fr=None, default_value=None)` | Définit une variable d'environnement typée avec étiquettes `1033` et `1036` |
| `Solution(unique_name, display_name, *, display_name_fr=None, publisher_display_name_fr=None, ...)` | Empaquette les flux et variables en solution `.zip` non gérée et gérée avec `Solution.xml` bilingue |
| `Recurrence`, `DataverseTrigger` | Déclencheurs planifiés ou sur création/modification/suppression de ligne Dataverse |
| `dataverse.*`, `office365.*`, `teams.*`, `http.*` | Actions typées des connecteurs standards |
| `if_`, `switch`, `for_each`, `until`, `scope`, `try_catch`, `terminate` | Contrôle de flux et gestion structurée des erreurs |
| `expr.*`, `env(var)`, `choice_lookup(table, column)` | Expressions Power Automate sécurisées et lecture des valeurs entières de choix sans nombres magiques |

## 3. Contrats des outils XrmToolBox

| Outil | Entrée produite par le dépôt | Ce qui est poussé en dev/test |
|---|---|---|
| **Schema as Code** | `schema/out/schema.json` (`pnpm schema:build`) | Tables, colonnes, relations et choix `1033`/`1036` |
| **Web Resources Manager** | `dist/` + `webresources.links.xml` (`pnpm build`) | Ressources web `.html`, `.js`, `.css`, `.svg` liées à la solution |
| **Command Buttons** | `dist/deploy.json` (`pnpm build`) | Boutons de barre de commandes avec libellés et info-bulles anglais (`1033`) et français (`1036`) |
| **Flows as Code** | `flows/out/*/flow.json` et `flows/out/flows.json` (`pnpm flows:build`) | Flux infonuagiques Power Automate et suivi des exécutions |
| **OrgChart Manager Sync** | Synchronisation hiérarchique Entra ID -> Dataverse | Mise à jour contrôlée des gestionnaires d'utilisateurs |
