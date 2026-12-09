---
title: "Référence"
---

> **Pour :** consulter les formats exacts, les API, les drapeaux de commande, les configurations et les conventions.
> **Résultat :** vous trouvez la signature précise, le format de fichier ou l'option dont vous avez besoin sans lire un guide au complet.

Les guides des sections précédentes (comme [Construire une fonctionnalité](/docs/fr/guide/4-build/build-a-feature/) et
[Construire un flux](/docs/fr/guide/5-flows/build-a-flow/)) présentent des mises en œuvre étape par étape.
Les formats propres au modèle de projet figurent ci-dessous, tandis que la documentation officielle complète de `@tc-program-integration/power-kit`, `power-flowkit` et des outils XrmToolBox se trouve dans [Outils](/docs/fr/tools/).

## Sujets de référence

```mermaid
flowchart TD
  REF["Référence et bibliothèques"]
  PROJECT["Projet et configuration<br/>commandes, configuration, conventions, glossaire"]
  WEB["Ressources web et Dataverse simulé<br/>synthèse, fichiers de fonctionnalité, moteur simulé"]
  PK["@tc-program-integration/power-kit (npm)<br/>API Core, kit UI React, schema-dsl"]
  PF["power-flowkit (PyPI)<br/>flowkit, actions, vérifications, empaquetage"]
  TOOLS["Outils XrmToolBox et CLI<br/>greffons, CLI xtb, synchronisation OrgChart"]

  REF --> PROJECT
  REF --> WEB
  REF --> PK
  REF --> PF
  REF --> TOOLS
```

### [Projet et configuration](/docs/fr/guide/8-reference/project/commands/)

| Page | Contenu |
|---|---|
| [Commandes](/docs/fr/guide/8-reference/project/commands/) | Chaque commande `pnpm`, `setup.cmd` et `uv`, ses options et ses prérequis |
| [Configuration](/docs/fr/guide/8-reference/project/configuration/) | Formats des fichiers de configuration : `webresources.config.mjs`, `flows.links.json`, `dist/deploy.json`, etc. |
| [Conventions](/docs/fr/guide/8-reference/project/conventions/) | Règles de nommage, style de code, discipline des validations Git et invariants d'architecture |
| [Glossaire](/docs/fr/guide/8-reference/project/glossary/) | Définitions de la terminologie Power Platform, Dataverse et du dépôt |

### [Ressources web et Dataverse simulé](/docs/fr/guide/8-reference/web-resources/core-and-ui-components/)

| Page | Contenu |
|---|---|
| [Synthèse @core et @ui](/docs/fr/guide/8-reference/web-resources/core-and-ui-components/) | Synthèse rapide d'équipe pour `@core`, `@ui` et `mock-data.json` |
| [Fichiers de fonctionnalité](/docs/fr/guide/8-reference/web-resources/feature-files/) | Anatomie d'un dossier de fonctionnalité : `config.ts`, `schema.ts`, `formState.ts`, composants de page |
| [Dataverse simulé](/docs/fr/guide/8-reference/web-resources/mock-dataverse/) | Moteur local Dataverse simulé hors ligne, fonctions d'aide aux tests et format des données d'amorçage |

### [`@tc-program-integration/power-kit` (TypeScript / npm)](/docs/fr/tools/libraries/power-kit/)

| Page | Contenu |
|---|---|
| [API de base (`@core`)](/docs/fr/tools/libraries/power-kit/core-api/) | `getXrm()`, API Web Dataverse, cache `Metadata`, dialogues, `createThen`, `executeBatch`, client autonome |
| [UI : formulaires, mise en page et rétroaction](/docs/fr/tools/libraries/power-kit/ui-forms-and-layout/) | Spécifications de champs (`text`, `choice`, `lookup`…), `Field`, `FormContext`, `Page`, `SaveBar`, `Alert`, `Badge`, `Spinner` |
| [UI : données, graphiques, dialogues et icônes](/docs/fr/tools/libraries/power-kit/ui-data-and-dialogs/) | `DataTable`, `ItemList`, `DescriptionList`, `Pagination`, `Chart`, `Modal`, `ConfirmDialog`, `Tabs` et icônes |
| [UI : planificateur et grille d'équipe](/docs/fr/tools/libraries/power-kit/ui-scheduler/) | `SchedulerCalendar`, `TeamGrid`, arithmétique de dates sans fuseau et interactions clavier |
| [Bilinguisme, thèmes et accessibilité](/docs/fr/tools/libraries/power-kit/theming-and-accessibility/) | `LanguageProvider`, `SettingsButton`, thèmes sombre/contraste élevé, jetons `--pp-*` et points de rupture |
| [DSL de schéma (`@schema-dsl`)](/docs/fr/tools/libraries/power-kit/schema-dsl/) | DSL TypeScript pour définir tables, colonnes, choix, raisons de statut, clés et relations dans `schema/*.ts` |

### [`power-flowkit` (Python / PyPI)](/docs/fr/tools/libraries/power-flowkit/)

| Page | Contenu |
|---|---|
| [`power-flowkit` (Vue d'ensemble)](/docs/fr/tools/libraries/power-flowkit/) | Architecture et sommaire de la documentation Python officielle de `flowkit` |
| [Flux et déclencheurs](/docs/fr/tools/libraries/power-flowkit/flows-and-triggers/) | Classe `Flow`, IDs déterministes, déclencheurs, `trigger_options` et `load_flow()` |
| [Actions, contrôle et options](/docs/fr/tools/libraries/power-flowkit/actions-and-control/) | `chain`, variables, boucles, constructeurs de conditions, `with_options`, `try_catch`, `catch` et `terminate_*` |
| [Expressions et vérificateur statique](/docs/fr/tools/libraries/power-flowkit/expressions-and-checks/) | Syntaxe des expressions Power Automate, filtres OData, pièges fréquents et les 15 règles `check()` |
| [Architecture des modules et contribution](/docs/fr/tools/libraries/power-flowkit/contributing/) | Structure interne de `src/flowkit/` et vérifications locales pour contributeurs |

### [Outils](/docs/fr/tools/)

| Page | Contenu |
|---|---|
| [Outils libres](/docs/fr/tools/) | Tous les dépôts publics : fork CLI de XrmToolBox, greffons GUI/CLI, `XrmTools.UI`, `power-kit` et `power-flowkit` |
| [Outils XrmToolBox](/docs/fr/guide/8-reference/tools/overview/) | Intégration dans le modèle de projet, installation et règles de sécurité pour dev et test |
| [Schema as Code](/docs/fr/tools/plugins/schema-as-code/) | Synchronise les définitions de tables et de colonnes de `dist/schema.json` vers Dataverse |
| [Web Resources Manager](/docs/fr/tools/plugins/web-resources-manager/) | Pousse, crée et publie les ressources web compilées depuis `webresources.links.xml` |
| [Command Buttons](/docs/fr/tools/plugins/command-buttons/) | Synchronise les boutons de barre de commandes définis dans `dist/deploy.json` vers les applications pilotées par modèle |
| [Flows as Code](/docs/fr/tools/plugins/flows-as-code/) | Pousse les définitions de flux infonuagiques depuis `flows.links.json`, crée les connexions et affiche l'historique d'exécution |
| [Solution Delta](/docs/fr/tools/plugins/solution-delta/) | Pousse les formulaires et vues modifiés dans Git depuis un dossier dépaqueté `pac` |
| [OrgChart Manager Sync](/docs/fr/guide/8-reference/tools/orgchart-manager-sync/) | Prévisualise et applique la hiérarchie des gestionnaires d'utilisateurs depuis l'organigramme d'entreprise dans Dataverse |
| [OrgChart Sync (CLI)](/docs/fr/guide/8-reference/tools/orgchart-sync/) | Outil d'exploration en ligne de commande et générateur de plan de synchronisation derrière OrgChart Manager Sync |

## Recherche rapide

| J'ai besoin de... | Consulter |
|---|---|
| Vérifier les drapeaux de commande ou les paramètres d'installation | [Commandes](/docs/fr/guide/8-reference/project/commands/) |
| Examiner le schéma d'un fichier de configuration | [Configuration](/docs/fr/guide/8-reference/project/configuration/) |
| Vérifier les règles de codage du projet avant une revue de code | [Conventions](/docs/fr/guide/8-reference/project/conventions/) |
| Comprendre un terme ou un acronyme | [Glossaire](/docs/fr/guide/8-reference/project/glossary/) |
| Interroger ou modifier des enregistrements Dataverse dans React | [API de base (`@core`)](/docs/fr/tools/libraries/power-kit/core-api/) |
| Choisir un champ de formulaire ou un bouton UI existant | [UI : formulaires, mise en page et rétroaction](/docs/fr/tools/libraries/power-kit/ui-forms-and-layout/) |
| Choisir une grille, un dialogue ou un composant de graphique | [UI : données, graphiques, dialogues et icônes](/docs/fr/tools/libraries/power-kit/ui-data-and-dialogs/) |
| Vérifier les exportations requises pour une nouvelle fonctionnalité | [Fichiers de fonctionnalité](/docs/fr/guide/8-reference/web-resources/feature-files/) |
| Utiliser Dataverse simulé dans des tests unitaires ou d'aperçu | [Dataverse simulé](/docs/fr/guide/8-reference/web-resources/mock-dataverse/) |
| Définir une nouvelle table, colonne ou recherche en TypeScript | [DSL de schéma (`@schema-dsl`)](/docs/fr/tools/libraries/power-kit/schema-dsl/) |
| Rédiger un flux Power Automate en Python | [`power-flowkit` (Python)](/docs/fr/tools/libraries/power-flowkit/) |
| Ajouter des politiques de nouvelle tentative ou des conditions de déclenchement à un flux | [Actions, contrôle et options](/docs/fr/tools/libraries/power-flowkit/actions-and-control/) |
| Écrire une expression Power Automate | [Expressions et vérificateur statique](/docs/fr/tools/libraries/power-flowkit/expressions-and-checks/) |
| Déployer des ressources web, des boutons, un schéma ou des flux | [Outils XrmToolBox](/docs/fr/guide/8-reference/tools/overview/) |
