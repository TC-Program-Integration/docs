---
title: "Outils libres"
---

> **Pour :** développeurs, créateurs Power Platform et auteurs de greffons XrmToolBox utilisant les outils libres de TC Program Integration. **Résultat :** un point d'entrée unique pour chaque dépôt, son installation et la façon dont les composants s'assemblent.

L'équipe maintient neuf dépôts publics libres (*open source*) dans l'organisation GitHub
[TC-Program-Integration](https://github.com/TC-Program-Integration) : un fork CLI de XrmToolBox, cinq greffons XrmToolBox pour Dataverse (compatibles avec l'interface graphique et l'outil en ligne de commande `xtb`), un kit d'interface WinForms partagé, une bibliothèque TypeScript pour les ressources web et schémas, ainsi qu'une bibliothèque Python pour les flux infonuagiques.

## Catalogue des outils

| Dépôt | Dernière version | Licence | Rôle | Installation / distribution |
|---|---|---|---|---|
| [XrmToolBox](https://github.com/TC-Program-Integration/XrmToolBox) | `v1.2026.9.78-cli.1` | GPL-3.0 | Fork de `MscrmTools/XrmToolBox` ajoutant `XrmToolBox.Cli.exe` (`xtb`) et les interfaces d'extensibilité CLI | [Vue d'ensemble et installation CLI](/docs/fr/tools/xrmtoolbox-cli/overview/) |
| [FlowsAsCode](https://github.com/TC-Program-Integration/FlowsAsCode) | `v1.10.1` | MIT | Éditer, comparer, extraire, pousser, créer et suivre les flux infonuagiques de solution depuis des fichiers JSON locaux (`xtb run flows-as-code`) | [Flows as Code](/docs/fr/tools/plugins/flows-as-code/) |
| [CommandButtons](https://github.com/TC-Program-Integration/CommandButtons) | `v1.5.1` | MIT | Synchroniser les boutons modernes de barre de commandes depuis `dist/deploy.json` (`xtb run command-buttons`) | [Command Buttons](/docs/fr/tools/plugins/command-buttons/) |
| [SchemaAsCode](https://github.com/TC-Program-Integration/SchemaAsCode) | `v0.5.1` | MIT | Synchroniser tables, colonnes, choix, raisons de statut, relations et clés depuis `dist/schema.json` (`xtb run schema-as-code`) | [Schema as Code](/docs/fr/tools/plugins/schema-as-code/) |
| [SolutionDelta](https://github.com/TC-Program-Integration/SolutionDelta) | `v0.5.1` | MIT | Pousser les formulaires et vues modifiés dans Git depuis un dossier dépaqueté avec `pac` (`xtb run solution-delta`) | [Solution Delta](/docs/fr/tools/plugins/solution-delta/) |
| [WebResourcesManager](https://github.com/TC-Program-Integration/WebResourcesManager) | `v2.2026.11.20` | GPL-3.0 | Fork de `MscrmTools/MsCrmTools.WebResourcesManager` ajoutant liens de fichiers, surveillance, compilation avant poussée, 5 thèmes et `xtb run webresources-manager` | [Web Resources Manager](/docs/fr/tools/plugins/web-resources-manager/) |
| [XrmTools.UI](https://github.com/TC-Program-Integration/XrmTools.UI) | `v1.4.1` | MIT | Kit UI WinForms C# 7.3 partagé (5 thèmes, bannières guidées, visionneuse diff, dialogues de sécurité) compilé dans les greffons | [XrmTools.UI](/docs/fr/tools/plugins/xrmtools-ui/) |
| [power-kit](https://github.com/TC-Program-Integration/power-kit) | `v2.5.0` | MIT | `@tc-program-integration/power-kit` sur npm : Core API TypeScript, kit UI React bilingue et DSL de schéma | [`@tc-program-integration/power-kit`](/docs/fr/tools/libraries/power-kit/) |
| [power-flowkit](https://github.com/TC-Program-Integration/power-flowkit) | `v2.5.1` | MIT | `power-flowkit` sur PyPI : DSL Python sans dépendance externe pour valider et générer les flux Power Automate | [`power-flowkit`](/docs/fr/tools/libraries/power-flowkit/) |

## Vue d'ensemble de l'architecture

```mermaid
flowchart LR
  PK["@tc-program-integration/power-kit"] --> BUILD["Sorties de compilation<br/>schema.json, deploy.json, webresources.links.xml"]
  PF["power-flowkit"] --> FLOWS["flows.links.json et flow.json"]
  PAC["pac solution sync"] --> UNPACK["Formulaires et vues dépaquetés"]

  BUILD --> SC["Schema as Code"]
  BUILD --> CB["Command Buttons"]
  BUILD --> WR["Web Resources Manager"]
  FLOWS --> FC["Flows as Code"]
  UNPACK --> SD["Solution Delta"]

  HOST["XrmToolBox GUI ou xtb CLI"] --> SC
  HOST --> CB
  HOST --> WR
  HOST --> FC
  HOST --> SD

  SC --> DEV["Dataverse dev ou test"]
  CB --> DEV
  WR --> DEV
  FC --> DEV
  SD --> DEV
```

## Compatibilité GUI et CLI

- **XrmToolBox bureau (`XrmToolBox.exe`)** : les cinq greffons déclarent leurs commandes CLI par métadonnées d'exportation MEF (`CliCommandName`, `CliWorkflowType`) plutôt que d'imposer les interfaces du fork directement sur leur classe principale. La même DLL compilée se charge sans modification dans **XrmToolBox officiel** comme dans le fork [TC-Program-Integration/XrmToolBox](https://github.com/TC-Program-Integration/XrmToolBox).
- **CLI sans interface et interactif (`XrmToolBox.Cli.exe` / `xtb`)** : l'exécution des commandes en terminal ou CI (`xtb run flows-as-code`, `xtb run schema-as-code`, etc.) utilise l'hôte CLI fourni par `TC-Program-Integration/XrmToolBox`.

## Pour commencer

- Installer le fork CLI ou automatiser Dataverse depuis le terminal : [Vue d'ensemble et installation CLI](/docs/fr/tools/xrmtoolbox-cli/overview/) et [Référence des commandes CLI](/docs/fr/tools/xrmtoolbox-cli/commands/).
- Installer les cinq greffons et consulter leurs garde-fous : [Installer les greffons et règles de sécurité](/docs/fr/tools/plugins/install-and-safety/).
- Construire des ressources web TypeScript/React ou des schémas Dataverse : [`@tc-program-integration/power-kit`](/docs/fr/tools/libraries/power-kit/) et [Installation et configuration](/docs/fr/tools/libraries/power-kit/getting-started/).
- Écrire et vérifier des flux Power Automate en Python : [`power-flowkit`](/docs/fr/tools/libraries/power-flowkit/) et [Installation et démarrage rapide](/docs/fr/tools/libraries/power-flowkit/getting-started/).
- Ajouter le support CLI à vos greffons ou réutiliser nos composants WinForms : [Créer des greffons CLI](/docs/fr/tools/xrmtoolbox-cli/building-cli-plugins/) et [XrmTools.UI](/docs/fr/tools/plugins/xrmtools-ui/).
