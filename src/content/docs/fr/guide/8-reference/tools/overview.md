---
title: "Outils XrmToolBox"
---

> **Référence.** Vue d'ensemble des outils XrmToolBox utilisés dans un projet : cinq greffons libres (documentés sous [Outils](/docs/fr/tools/)) et l'outil interne OrgChart Manager Sync. Quand utiliser les greffons de déploiement : [Déployer](/docs/fr/guide/6-ship/deploy/).

| Outil | Version | Rôle | Lit depuis le projet |
|---|---|---|---|
| [Schema as Code](/docs/fr/tools/plugins/schema-as-code/) | 0.5.1 | crée et met à jour les tables, colonnes, choix, raisons de statut, relations et clés ; supprime après confirmation | `dist/schema.json` |
| [Web Resources Manager](/docs/fr/tools/plugins/web-resources-manager/) (fork) | 2.2026.11.20 | pousse, crée et publie les ressources web liées, en exécutant d'abord `pnpm build` | `webresources.links.xml` |
| [Command Buttons](/docs/fr/tools/plugins/command-buttons/) | 1.5.1 | crée ou met à jour le bouton de barre de commandes de chaque fonctionnalité dans une application pilotée par modèle | `dist/deploy.json` |
| [Flows as Code](/docs/fr/tools/plugins/flows-as-code/) | 1.10.1 | pousse les fichiers `flow.json`, crée les nouveaux flux avec leurs références de connexion et variables d'environnement, gère les solutions et affiche les exécutions dans **Runs** | `flows.links.json` |
| [Solution Delta](/docs/fr/tools/plugins/solution-delta/) | 0.5.1 | pousse les formulaires et vues modifiés d'un dossier dépaqueté avec `pac` sans importer la solution | dossier Git dépaqueté `pac` |
| [OrgChart Manager Sync](/docs/fr/guide/8-reference/tools/orgchart-manager-sync/) | 1.7.1 | prévisualise, puis définit le gestionnaire (*Manager*) de chaque utilisateur à partir de l'OrgChart de l'entreprise ; ne fait pas partie du déploiement d'une fonctionnalité | une exploration OrgChart ou `orgchart-sync-plan.csv` |

L'outil en ligne de commande sous-jacent possède sa propre page :
[OrgChart Sync (ligne de commande)](/docs/fr/guide/8-reference/tools/orgchart-sync/). Les cinq greffons libres exposent aussi des commandes `xtb run <commande>` sous [CLI XrmToolBox](/docs/fr/tools/xrmtoolbox-cli/overview/).

```mermaid
flowchart LR
  B[pnpm build] --> L[webresources.links.xml] --> W[Web Resources Manager]
  B --> S[dist/schema.json] --> T[Schema as Code]
  B --> D[dist/deploy.json] --> C[Command Buttons]
  F[pnpm flows:build] --> J["flows/out/&lt;key&gt;/flow.json"] --> A[Flows as Code]
  T --> DEV[(Dataverse dev ou test)]
  W --> DEV
  C --> DEV
  A --> DEV
```

*Chaque outil prend un fichier généré par la compilation et le pousse vers un environnement de développement ou de test.*

## Règles de sécurité communes

- **Développement et test uniquement.** Chaque outil demande une seule fois par adresse d'environnement s'il s'agit de dev ou de
  test et mémorise la réponse. La production est refusée, tout comme un environnement libellé PROD dans
  XrmToolBox. La production reçoit ses changements par exportation et importation de solution
  ([Déployer](/docs/fr/guide/6-ship/deploy/)). Web Resources Manager pose cette question lorsque vous poussez vers un **autre**
  environnement depuis sa fenêtre de poussée ou en CLI (`push`) ; l'environnement connecté en GUI n'est pas demandé, ne vous connectez donc qu'à dev.
- **Ils utilisent votre connexion XrmToolBox** et vos droits ; ils ne demandent ni ne stockent jamais de mot de passe.
  Règles de connexion : [accès et sécurité](/docs/fr/guide/9-help/access-and-security/).
- **Une commande provenant du dépôt ne s'exécute qu'une fois que vous l'avez autorisée** : la commande de compilation dans un fichier de liens est
  affichée et doit être autorisée la première fois et chaque fois qu'elle change.
- **Les modifications apportées par quelqu'un d'autre ne sont pas écrasées silencieusement** : chaque outil relit l'environnement
  juste avant d'écrire et exclut, ou demande confirmation pour, ce qui a changé entre-temps.
- **Une poussée ne supprime jamais rien** dans l'environnement, sauf dans Schema as Code : là, les suppressions
  sont désactivées tant que vous ne les autorisez pas pour cet environnement, et chacune affiche ses données et vous demande de
  taper le nom de l'environnement.

Détails complets : [Installer les greffons et règles de sécurité](/docs/fr/tools/plugins/install-and-safety/#règles-de-sécurité-communes).

## Tables : schema.json

`pnpm build` transforme `schema/*.ts` ([Définir le schéma](/docs/fr/guide/4-build/define-the-schema/)) en
`dist/schema.json` ([format](/docs/fr/guide/8-reference/project/configuration/#distschemajson)). Schema as Code le compare avec
l'environnement, affiche un état par modification et pousse celles qui sont cochées dans la solution. Voir
[Schema as Code](/docs/fr/tools/plugins/schema-as-code/).

## Ressources web : le fichier de liens

`pnpm build` écrit `webresources.links.xml` ([format](/docs/fr/guide/8-reference/project/configuration/#webresourceslinksxml)).
Web Resources Manager l'utilise pour lier chaque fichier compilé à sa ressource web et pour exécuter
`pnpm build` avant chaque poussée. Voir [Web Resources Manager](/docs/fr/tools/plugins/web-resources-manager/).

## Boutons de commande : deploy.json

Les `buttons` de `webresources.config.mjs` ([format](/docs/fr/guide/8-reference/project/configuration/#webresourcesconfigmjs)) aboutissent
dans `dist/deploy.json` ([format](/docs/fr/guide/8-reference/project/configuration/#distdeployjson)). L'outil Command Buttons
les compare à l'application, affiche un état par bouton et les crée ou les met à jour. États, étapes de
publication et format des paramètres : [Command Buttons](/docs/fr/tools/plugins/command-buttons/).

## Flux : flows.links.json

`pnpm flows:build` écrit `flows/out/<key>/flow.json` et ajoute les flux compilés à `flows.links.json`.
Flows as Code y lie chaque fichier à son flux ([format](/docs/fr/guide/8-reference/project/configuration/#flowslinksjson)), exécute `pnpm flows:build` avant chaque
poussée et lit les exécutions récentes dans son onglet Runs. Voir [Flows as Code](/docs/fr/tools/plugins/flows-as-code/).

## Les installer ou les mettre à jour

Fermez complètement `XrmToolBox.exe` (ainsi que `XrmToolBox.Cli.exe`), puis depuis le dossier du projet :

```powershell
pnpm xrm                                                              # met à jour les outils et démarre XrmToolBox
tools\xrmtoolbox\launch.cmd                                           # identique à pnpm xrm
tools\xrmtoolbox\install.cmd                                          # met à jour les outils seulement sans lancer
tools\xrmtoolbox\install.cmd -Force                                   # retélécharge même si la version correspond
tools\xrmtoolbox\install.cmd -PublicOnly                              # ignore les greffons privés internes
tools\xrmtoolbox\install.cmd -Zip C:\Downloads\FlowsAsCode-1.10.1.zip # des zips que vous avez téléchargés
tools\xrmtoolbox\install.cmd -PluginsFolder D:\XrmToolBox\Plugins     # un XrmToolBox portable
```

| Option | Par défaut | Signification |
|---|---|---|
| `-Force` | false | retélécharger et écraser même si la version installée est à jour |
| `-PublicOnly` | false | installer uniquement les greffons publics (`"private": false`) même si une session GitHub est ouverte |
| `-Zip <zip>` | aucun : télécharger | installer ce zip au lieu de télécharger (une compilation locale ou sans réseau) |
| `-PluginsFolder <dir>` | `%AppData%\MscrmTools\XrmToolBox\Plugins` | le dossier Plugins ; pour un XrmToolBox portable, celui à côté de `XrmToolBox.exe` |

Lors de `setup.cmd`, l'installateur télécharge aussi `XrmToolbox.zip` depuis
[TC-Program-Integration/XrmToolBox](https://github.com/TC-Program-Integration/XrmToolBox) (avec repli amont) afin d'installer `XrmToolBox.exe` et `XrmToolBox.Cli.exe` et d'ajouter la commande `xtb` sur votre `PATH`.

Pour chaque outil de [`tools/xrmtoolbox/tools.json`](/docs/fr/guide/8-reference/project/configuration/#toolsxrmtoolboxtoolsjson) (et les surcharges locales facultatives `tools/xrmtoolbox/tools.local.json`), les greffons publics sont téléchargés sans connexion GitHub ; les outils internes privés (`OrgChartManagerSync`) utilisent `gh auth login` ou `$env:GH_TOKEN` et sont ignorés proprement si vous n'êtes pas authentifié. Les DLL sont débloquées automatiquement (`Unblock-File`), les doublons `(1).dll` supprimés et les outils déjà à jour ignorés.

Les outils apparaissent ensuite dans la liste **Tools** de XrmToolBox (et via `xtb plugin list --cli-only`).
