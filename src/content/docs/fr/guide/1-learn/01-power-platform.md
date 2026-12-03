---
title: "Power Platform pour développeurs web"
---

> **Pour :** les développeurs habitués au web moderne (TypeScript, React, REST, Git) qui découvrent
> Dataverse et Power Apps. **Résultat :** vous reliez chaque terme Power Platform à son équivalent web.

## Correspondance des concepts

| Terme Power Platform | Équivalent web | Rôle dans ce projet |
|---|---|---|
| **Dataverse** | Base PostgreSQL + API OData/REST + contrôle d'accès par rôle | Stocke les tables, colonnes, choix bilingues (`1033` / `1036`), relations et permissions |
| **Table** (*entity*) et **colonne** (*attribute*) | Table SQL et colonne | Nom logique en minuscules avec préfixe d'éditeur (ex. `app_visite`, `app_sujet`) |
| **Choix** (*Choice* / *Picklist*) | `ENUM` entier + libellés localisés | Stocke un entier (`0`, `1`, `2`) et affiche le libellé anglais (`1033`) ou français (`1036`) selon l'utilisateur |
| **Recherche** (*Lookup*) | Clé étrangère (`FOREIGN KEY`) | Liée à l'écriture via `@odata.bind` (ex. `{"primarycontactid@odata.bind": "/contacts(guid)"}`) |
| **Application pilotée par modèle** (*model-driven app*) | Interface d'administration générée à partir du schéma | Fournit vues, formulaires natifs, barre de commandes, authentification Entra ID et navigation |
| **Ressource web** (*web resource*) | Fichiers statiques (`.html`, `.js`, `.css`, `.svg`) hébergés dans Dataverse | Exécute nos dialogues React et nos scripts de boutons dans le navigateur de l'utilisateur |
| **Flux infonuagique** (*cloud flow* Power Automate) | Travail d'arrière-plan / webhook orchestré | Réagit aux événements Dataverse ou à un horaire ; écrit ici en Python avec `flowkit` |
| **Solution** | Paquet de déploiement versionné | Regroupe tables, ressources web, boutons, variables d'environnement et flux entre **dev**, **test** et **prod** |

## Environnements et cycle de promotion

Un projet travaille habituellement avec trois environnements Dataverse :

1. **Dev** (non géré / *unmanaged*) : environnement où les outils XrmToolBox poussent vos ressources web,
   boutons, tables et flux pendant le développement.
2. **Test / AQ** (géré / *managed*) : reçoit la solution exportée depuis dev pour les essais d'acceptation.
3. **Prod** (géré / *managed*) : reçoit la même solution gérée vérifiée ; aucune modification manuelle n'y est permise.

:::note[Préfixe d'éditeur]

Chaque solution possède un **éditeur** (*publisher*) doté d'un préfixe court comme `new` ou `app`. Toutes les
tables, colonnes, ressources web et variables d'environnement créées pour le projet portent ce préfixe
(par exemple `new_/quick-task.html` ou `app_priorite`) afin d'éviter toute collision avec Microsoft ou d'autres solutions.

:::

## Langues dans Dataverse (anglais 1033 et français 1036)

Dataverse identifie chaque langue par son code LCID Microsoft :

- **`1033`** : anglais (`en-CA` / `en-US`)
- **`1036`** : français (`fr-CA` / `fr-FR`)

L'API cliente `Xrm.Utility.getGlobalContext().userSettings.languageId` indique la langue active de
l'utilisateur dans Power Apps. Le socle `@core` et le kit `@ui` lisent automatiquement cette valeur afin
d'afficher l'interface, les options de liste déroulante et les messages d'erreur dans la bonne langue, tout en
permettant de basculer en direct grâce à `<LanguageSwitch />` ou `<SettingsButton />`. Consultez
[Bilinguisme anglais et français](/docs/fr/guide/4-build/bilingual-english-french/) pour tous les détails.
