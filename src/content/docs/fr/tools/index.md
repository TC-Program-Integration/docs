---
title: "Outils libres"
---

> **Pour :** développeurs, créateurs Power Platform et auteurs de greffons XrmToolBox adoptant l'écosystème libre de TC Program Integration. **Résultat :** un point d'entrée unique pour découvrir les dix dépôts publics, choisir entre adoption autonome ou clé en main et voir comment les outils s'articulent.

L'équipe maintient dix dépôts publics libres (*open source*) dans l'organisation GitHub [TC-Program-Integration](https://github.com/TC-Program-Integration) : un modèle de projet Power Platform clé en main, une bibliothèque TypeScript/React/schéma sur npm, une bibliothèque Python sur PyPI, un fork CLI de XrmToolBox, cinq greffons Dataverse GUI + CLI (`xtb`), ainsi qu'un kit d'interface WinForms partagé.

## Deux façons d'adopter les outils

- **Modulaire / autonome (« dans votre propre dépôt »)** : installez [`@tc-program-integration/power-kit`](/docs/fr/tools/libraries/power-kit/) depuis npm, [`power-flowkit`](/docs/fr/tools/libraries/power-flowkit/) depuis PyPI ou n'importe quel greffon ci-dessous dans votre projet existant. Aucun des deux paquets n'impose XrmToolBox ni le socle de départ : les ressources web se téléversent aussi via `make.powerapps.com` ou `pac`, et les solutions de flux produites sont des archives `.zip` Dataverse standard.
- **Clé en main (« tout intégré »)** : cliquez sur **Use this template** dans [`TC-Program-Integration/Power-Platform-Starter`](https://github.com/TC-Program-Integration/Power-Platform-Starter) pour démarrer un projet complet reliant `esbuild`, aperçu local simulé, Vitest/Playwright, Schema as Code, flux Python et vérifications automatisées prêts pour votre équipe.

## Catalogue des outils

| Dépôt | Dernière version | Licence | Rôle | Documentation / installation |
|---|---|---|---|---|
| [Power-Platform-Starter](https://github.com/TC-Program-Integration/Power-Platform-Starter) | `v2.6.1` | MIT | Dépôt modèle GitHub clé en main pour ressources web React, flux en code, aperçu local et tests | [Modèle GitHub](https://github.com/TC-Program-Integration/Power-Platform-Starter) |
| [power-kit](https://github.com/TC-Program-Integration/power-kit) | `v2.5.1` | MIT | `@tc-program-integration/power-kit` sur npm : Core API TypeScript sans alias requis, kit UI React bilingue et DSL de schéma | [`@tc-program-integration/power-kit`](/docs/fr/tools/libraries/power-kit/) |
| [power-flowkit](https://github.com/TC-Program-Integration/power-flowkit) | `v2.5.2` | MIT | `power-flowkit` sur PyPI : DSL Python sans dépendance externe pour vérifier et empaqueter les flux Power Automate | [`power-flowkit`](/docs/fr/tools/libraries/power-flowkit/) |
| [XrmToolBox](https://github.com/TC-Program-Integration/XrmToolBox) | `v1.2026.9.78-cli.1` | GPL-3.0 | Fork de `MscrmTools/XrmToolBox` ajoutant `XrmToolBox.Cli.exe` (`xtb`) et les interfaces d'extensibilité CLI | [Vue d'ensemble CLI](/docs/fr/tools/xrmtoolbox-cli/overview/) |
| [FlowsAsCode](https://github.com/TC-Program-Integration/FlowsAsCode) | `v1.10.1` | MIT | Éditer, comparer, extraire, pousser, créer et suivre les flux infonuagiques de solution depuis des fichiers JSON locaux (`xtb run flows-as-code`) | [Flows as Code](/docs/fr/tools/plugins/flows-as-code/) |
| [CommandButtons](https://github.com/TC-Program-Integration/CommandButtons) | `v1.5.1` | MIT | Synchroniser les boutons modernes de barre de commandes depuis `dist/deploy.json` (`xtb run command-buttons`) | [Command Buttons](/docs/fr/tools/plugins/command-buttons/) |
| [SchemaAsCode](https://github.com/TC-Program-Integration/SchemaAsCode) | `v0.5.1` | MIT | Synchroniser tables, colonnes, choix, raisons de statut, relations et clés depuis `dist/schema.json` (`xtb run schema-as-code`) | [Schema as Code](/docs/fr/tools/plugins/schema-as-code/) |
| [SolutionDelta](https://github.com/TC-Program-Integration/SolutionDelta) | `v0.5.1` | MIT | Pousser les formulaires et vues modifiés dans Git depuis un dossier dépaqueté avec `pac` (`xtb run solution-delta`) | [Solution Delta](/docs/fr/tools/plugins/solution-delta/) |
| [WebResourcesManager](https://github.com/TC-Program-Integration/WebResourcesManager) | `v2.2026.11.20` | GPL-3.0 | Fork de `MscrmTools/MsCrmTools.WebResourcesManager` ajoutant liens de fichiers, surveillance, compilation avant poussée, 5 thèmes et `xtb run webresources-manager` | [Web Resources Manager](/docs/fr/tools/plugins/web-resources-manager/) |
| [XrmTools.UI](https://github.com/TC-Program-Integration/XrmTools.UI) | `v1.4.1` | MIT | Kit UI WinForms C# 7.3 partagé (5 thèmes, bannières guidées, visionneuse diff, dialogues de sécurité) compilé dans les greffons | [XrmTools.UI](/docs/fr/tools/plugins/xrmtools-ui/) |

## Vue d'ensemble de l'architecture

```mermaid
flowchart LR
  STARTER["Power-Platform-Starter<br/>(Modèle clé en main optionnel)"] -. préconfigure .-> PK["@tc-program-integration/power-kit (npm)"]
  STARTER -. préconfigure .-> PF["power-flowkit (PyPI)"]

  PK --> BUILD["Sorties de compilation<br/>schema.json, deploy.json, JS/CSS/HTML"]
  PF --> FLOWS["flow.json + <Solution>_v.zip"]
  PAC["pac solution sync"] --> UNPACK["Formulaires et vues dépaquetés"]

  BUILD -->|Portail, pac ou XrmToolBox| SC["Schema as Code / Power Apps"]
  BUILD --> CB["Command Buttons"]
  BUILD --> WR["Web Resources Manager"]
  FLOWS -->|make.powerapps.com, pac ou XrmToolBox| FC["Flows as Code"]
  UNPACK --> SD["Solution Delta"]

  HOST["XrmToolBox GUI ou xtb CLI"] --> SC
  HOST --> CB
  HOST --> WR
  HOST --> FC
  HOST --> SD

  SC --> DEV["Environnement Dataverse"]
  CB --> DEV
  WR --> DEV
  FC --> DEV
  SD --> DEV
```

## Compatibilité GUI et CLI

- **XrmToolBox bureau (`XrmToolBox.exe`)** : les cinq greffons déclarent leurs commandes CLI par métadonnées d'exportation MEF (`CliCommandName`, `CliWorkflowType`) plutôt que d'imposer les interfaces du fork directement sur leur classe principale. La même DLL compilée se charge sans modification dans **XrmToolBox officiel** comme dans le fork [TC-Program-Integration/XrmToolBox](https://github.com/TC-Program-Integration/XrmToolBox).
- **CLI sans interface et interactif (`XrmToolBox.Cli.exe` / `xtb`)** : l'exécution des commandes en terminal ou CI (`xtb run flows-as-code`, `xtb run schema-as-code`, etc.) utilise l'hôte CLI fourni par `TC-Program-Integration/XrmToolBox`.

## Pour commencer

- Construire des ressources web TypeScript/React ou des schémas Dataverse : [`@tc-program-integration/power-kit`](/docs/fr/tools/libraries/power-kit/), [Vitrine interactive et galerie](/docs/fr/tools/libraries/power-kit/showcase/) et [Recettes et modèles](/docs/fr/tools/libraries/power-kit/recipes/).
- Écrire et vérifier des flux Power Automate en Python : [`power-flowkit`](/docs/fr/tools/libraries/power-flowkit/), [Installation et démarrage rapide](/docs/fr/tools/libraries/power-flowkit/getting-started/) et [Livre de recettes](/docs/fr/tools/libraries/power-flowkit/cookbook/).
- Démarrer un dépôt complet préconfiguré : [TC-Program-Integration/Power-Platform-Starter](https://github.com/TC-Program-Integration/Power-Platform-Starter).
- Automatiser Dataverse depuis le terminal ou en CI : [Vue d'ensemble CLI](/docs/fr/tools/xrmtoolbox-cli/overview/) et [Installer les greffons et règles de sécurité](/docs/fr/tools/plugins/install-and-safety/).
- Ajouter le support CLI à vos greffons ou réutiliser nos composants WinForms : [Créer des greffons CLI](/docs/fr/tools/xrmtoolbox-cli/building-cli-plugins/) et [XrmTools.UI](/docs/fr/tools/plugins/xrmtools-ui/).
