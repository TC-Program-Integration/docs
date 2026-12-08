---
title: "Référence"
---

> **Pour :** consulter les formats exacts, les API, les drapeaux de commande, les configurations et les conventions.
> **Résultat :** vous trouvez la signature précise, le format de fichier ou l'option dont vous avez besoin sans lire un guide au complet.

Les guides des sections précédentes (comme [Construire une fonctionnalité](/docs/fr/guide/4-build/build-a-feature/) et
[Construire un flux](/docs/fr/guide/5-flows/build-a-flow/)) présentent des mises en œuvre étape par étape.
Cette section de référence contient les spécifications techniques, les options et les définitions de contrats.

## Sujets de référence

```mermaid
flowchart TD
  REF["Référence"]
  PROJECT["Projet et configuration<br/>commandes, configuration, conventions, glossaire"]
  WEB["Ressources web et UI<br/>API Core, composants, Dataverse simulé"]
  SCHEMA["Schéma<br/>schema-dsl"]
  FLOWS["Flux<br/>flowkit, options, expressions"]
  TOOLS["Outils<br/>greffons XrmToolBox, CLI de synchronisation"]

  REF --> PROJECT
  REF --> WEB
  REF --> SCHEMA
  REF --> FLOWS
  REF --> TOOLS
```

### [Projet et configuration](/docs/fr/guide/8-reference/project/commands/)

| Page | Contenu |
|---|---|
| [Commandes](/docs/fr/guide/8-reference/project/commands/) | Chaque commande `pnpm`, `setup.cmd` et `uv`, ses options et ses prérequis |
| [Configuration](/docs/fr/guide/8-reference/project/configuration/) | Formats des fichiers de configuration : `webresources.config.mjs`, `flows.links.json`, `dist/deploy.json`, etc. |
| [Conventions](/docs/fr/guide/8-reference/project/conventions/) | Règles de nommage, style de code, discipline des validations Git et invariants d'architecture |
| [Glossaire](/docs/fr/guide/8-reference/project/glossary/) | Définitions de la terminologie Power Platform, Dataverse et du dépôt |

### [Ressources web et UI](/docs/fr/guide/8-reference/web-resources/core-api/)

| Page | Contenu |
|---|---|
| [API Core](/docs/fr/guide/8-reference/web-resources/core-api/) | Fonctions utilitaires d'exécution `@microsoft/power-platform-core` : client Web API Dataverse, utilisateur courant, recherches |
| [Composants UI](/docs/fr/guide/8-reference/web-resources/ui-components/) | Champs de formulaire, boutons, libellés bilingues et composants de notification |
| [Listes, tableaux, graphiques, dialogues](/docs/fr/guide/8-reference/web-resources/ui-components-data/) | Affichage de données, fenêtres modales, onglets et composants de mise en page complexes |
| [Fichiers de fonctionnalité](/docs/fr/guide/8-reference/web-resources/feature-files/) | Anatomie d'un dossier de fonctionnalité : `config.ts`, `schema.ts`, `formState.ts`, composants de page |
| [Dataverse simulé](/docs/fr/guide/8-reference/web-resources/mock-dataverse/) | Moteur local Dataverse simulé hors ligne, fonctions d'aide aux tests et format des données d'amorçage |

### [Schéma](/docs/fr/guide/8-reference/schema/schema-dsl/)

| Page | Contenu |
|---|---|
| [DSL de schéma](/docs/fr/guide/8-reference/schema/schema-dsl/) | DSL TypeScript pour définir les tables, colonnes, choix, clés et relations dans `schema/*.ts` |

### [Flux](/docs/fr/guide/8-reference/flows/flowkit/)

| Page | Contenu |
|---|---|
| [flowkit](/docs/fr/guide/8-reference/flows/flowkit/) | DSL Python pour les flux infonuagiques Power Automate : `Flow`, `chain`, déclencheurs et actions de connecteurs |
| [Options flowkit](/docs/fr/guide/8-reference/flows/flowkit-options/) | Options d'action (`retries`, `timeout`, `secure`), options de déclencheur et constructeurs de conditions |
| [Structure de flowkit](/docs/fr/guide/8-reference/flows/flowkit-layout/) | Structure interne des modules de `src/flowkit/` pour les personnes contributrices et responsables |
| [Expressions de flux](/docs/fr/guide/8-reference/flows/flow-expressions/) | Syntaxe des expressions de définition de flux de travail Power Automate et fonctions intégrées |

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
| Interroger ou modifier des enregistrements Dataverse dans React | [API Core](/docs/fr/guide/8-reference/web-resources/core-api/) |
| Choisir un champ de formulaire ou un bouton UI existant | [Composants UI](/docs/fr/guide/8-reference/web-resources/ui-components/) |
| Choisir une grille, un dialogue ou un composant de graphique | [Listes, tableaux, graphiques, dialogues](/docs/fr/guide/8-reference/web-resources/ui-components-data/) |
| Vérifier les exportations requises pour une nouvelle fonctionnalité | [Fichiers de fonctionnalité](/docs/fr/guide/8-reference/web-resources/feature-files/) |
| Utiliser Dataverse simulé dans des tests unitaires ou d'aperçu | [Dataverse simulé](/docs/fr/guide/8-reference/web-resources/mock-dataverse/) |
| Définir une nouvelle table, colonne ou recherche en TypeScript | [DSL de schéma](/docs/fr/guide/8-reference/schema/schema-dsl/) |
| Rédiger un flux Power Automate en Python | [flowkit](/docs/fr/guide/8-reference/flows/flowkit/) |
| Ajouter des politiques de nouvelle tentative ou des conditions de déclenchement à un flux | [Options flowkit](/docs/fr/guide/8-reference/flows/flowkit-options/) |
| Écrire une expression Power Automate | [Expressions de flux](/docs/fr/guide/8-reference/flows/flow-expressions/) |
| Déployer des ressources web, des boutons, un schéma ou des flux | [Outils XrmToolBox](/docs/fr/guide/8-reference/tools/overview/) |
