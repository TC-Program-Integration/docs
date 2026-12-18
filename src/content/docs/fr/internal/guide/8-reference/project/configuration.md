---
title: "Configuration"
---

> **Référence.** Chaque fichier de configuration, son format exact et les fichiers générés par la compilation pour
> les outils de déploiement.

| Fichier | Modifié par vous | Contient |
|---|---|---|
| [`webresources.config.mjs`](#webresourcesconfigmjs) | par projet | préfixe d'éditeur, fonctionnalités, boutons de barre de commandes |
| [`flows/solution.json`](#flowssolutionjson) | par projet | la solution et l'éditeur pour lesquels les flux sont compilés |
| [`kit.json`](#kitjson) | rarement | en quoi consiste le kit partagé et la version du kit installée |
| [`deploy.config.json`](#deployconfigjson) | par projet, ignoré par Git | la connexion XrmToolBox, la solution, l'application et la fonction pour `pnpm deploy:dev` |
| [`webresources.links.xml`](#webresourceslinksxml) | non : `pnpm build` l'écrit | fichiers compilés liés aux ressources web, pour Web Resources Manager |
| [`dist/deploy.json`](#distdeployjson) | non : `pnpm build` l'écrit | ressources web et boutons, pour `dv:verify` et Command Buttons |
| [`flows/out/flows.json`](#flowsoutflowsjson) | non : `pnpm flows:build` l'écrit | clé, nom et identifiant de chaque flux, pour `dv:verify` |
| [`flows.links.json`](#flowslinksjson) | via l'outil Flows as Code | fichiers de flux liés aux flux |
| [`tools/xrmtoolbox/tools.json`](#toolsxrmtoolboxtoolsjson) | lorsqu'un outil est déplacé | les outils XrmToolBox de l'équipe |
| `tools/preview/mock-data.json` | librement | données servies par l'aperçu ([format](/docs/fr/internal/guide/8-reference/web-resources/mock-dataverse/#format-du-fichier-de-données)) |
| `test/fixtures/mock-data.json` | avec les tests | données sur lesquelles reposent les tests unitaires et navigateur |
| `tools/queries/*.xml` | ajoutez les vôtres | FetchXML pour `pnpm dv:q` |
| `package.json` | nom, description, version | scripts, `react`, `react-dom` et `chart.js` (empaquetés dans les pages qui les utilisent), dépendances de dev ; `engines` et `.nvmrc` indiquent Node 24 ; `.npmrc` désactive l'avis de mise à jour de pnpm (la version est figée) |
| `tsconfig.json` | rarement | TypeScript pour `src/` : types navigateur et Xrm, mode strict, `jsx: react-jsx`, les [alias d'importation](#alias-dimportation) |
| `test/tsconfig.json` | rarement | l'étend pour les tests et les configurations, avec les types Node |
| `eslint.config.mjs` | rarement | règles de lint : typescript-eslint, hooks React, accessibilité, commentaires de documentation |
| `vitest.config.mts`, `vitest.dataverse.config.mts` | rarement | tests unitaires : jsdom, `test/unit/**/*.test.{ts,tsx}`, `test/setup.ts`, seuil de couverture ; vérifications Dataverse : Node, `test/dataverse/**/*.test.ts`, délais d'expiration longs |
| `playwright.config.ts` | rarement | tests navigateur : Edge, aperçu sur le port 5655 avec les données de test, traces en cas d'échec |
| `pyproject.toml`, `uv.lock` | rarement | outils Python et leurs paramètres (Black, Ruff, Pyright) |
| `pnpm-workspace.yaml`, `.vscode/extensions.json`, `.vscode/settings.json`, `.gitignore` | rarement | script d'installation d'esbuild autorisé, scripts superflus du site de documentation ignorés ; extensions VS Code recommandées ; paramètres de l'éditeur (formatage à l'enregistrement, interpréteur `.venv`, `python.languageServer` désactivé afin que l'extension Pyright soit le seul serveur de langage Python) ; règles de l'extension Highlight qui colorent les expressions Power Automate (`@...` et `@{...}`) à l'intérieur des chaînes Python afin qu'elles se distinguent du texte de la chaîne ; fichiers exclus par git |

## webresources.config.mjs

```js
export default {
  prefix: "pidev",                 // préfixe d'éditeur : 2 à 8 lettres minuscules ou chiffres
  features: ["quick-task"],        // dossiers de src/features/ à compiler et prévisualiser
  buttons: {                       // facultatif : boutons de barre de commandes, par fonctionnalité
    "quick-task": { label: "Quick task", table: "account" },
    // la même commande sur plusieurs tables : une liste
    // "site-visit": [{ label: "Site visit", table: "account" }, { label: "Site visit", table: "contact", location: "grid" }],
  },
};
```

| Clé | Signification |
|---|---|
| `prefix` | le préfixe d'éditeur de la solution dans laquelle vont les ressources web. Débute chaque nom de ressource web (`<prefix>_<feature>_<file>`) et est injecté dans le code sous `WEB_RESOURCE_PREFIX`. |
| `features` | fonctionnalités à compiler et prévisualiser, dans l'ordre (l'aperçu ouvre la première). `pnpm new:feature` s'y ajoute. |
| `buttons` | facultatif. Associe une fonctionnalité à un bouton, ou à une liste de boutons lorsque la même commande s'applique à plusieurs tables. |

Champs d'un bouton (types dans `webresources.config.d.mts`) :

| Champ | Requis | Signification |
|---|---|---|
| `label` | oui | le texte anglais du bouton |
| `labelFr` | non | le texte français du bouton (LCID 1036), reporté dans `dist/deploy.json` |
| `table` | oui | nom logique de la table dont la barre de commandes reçoit le bouton |
| `location` | non | `"form"` (par défaut) ou `"grid"` (la grille principale) |
| `function` | non | la fonction exportée par `command/index.ts` de la fonctionnalité ; `"open"` par défaut |
| `icon`, `tooltip`, `tooltipFr`, `sequence` | non | icône de police, description d'info-bulle anglaise/française et ordre dans la barre |

`pnpm build` vérifie chaque bouton : la fonctionnalité est dans `features`, `command.js` exporte la fonction,
`label` et `table` sont définis. Une entrée erronée provoque un avertissement et est exclue de
`dist/deploy.json`. Le nom unique du bouton est formé des parties, en lettres minuscules et chiffres
seulement : `<prefix>_<feature>_<function>_<table>` (`pidev_quicktask_open_account`).

## flows/solution.json

```json
{
  "uniqueName": "MyProjectFlows", "displayName": "My project flows",
  "publisher": "MyPublisher", "publisherDisplayName": "My publisher",
  "prefix": "pidev", "optionPrefix": 10000, "version": "1.0.0.0"
}
```

`publisher` est le nom **unique** de l'éditeur (lettres, chiffres, `_` ; repérez-le avec
`pnpm dv:q tools/queries/publishers.xml`). `uniqueName` suit la même règle. `displayNameFr` et
`publisherDisplayNameFr` (tous deux facultatifs) écrivent les entrées françaises (`languagecode="1036"`) `<LocalizedName>`
dans `solution.xml` aux côtés de l'anglais (`1033`). `prefix` comporte de 2 à 8
lettres minuscules ou chiffres. `version` suit le format `a.b.c.d` ; augmentez-la avant chaque importation en production.
`flows/build-all.py` lit chaque clé ; ses [options](/docs/fr/internal/guide/8-reference/project/commands/#flux) les surchargent.

L'objet de premier niveau est la solution **principale**. Deux clés facultatives ajoutent des solutions, afin qu'un même flux puisse
appartenir à plusieurs d'entre elles :

- `flows` : les dossiers de flux que la solution principale embarque (le dossier de `flows/<folder>/flow.py`).
  Si absent : tous les flux trouvés.
- `solutions` : une liste de solutions supplémentaires. Chacune comporte `uniqueName`, `displayName`, `version` et
  `flows` (ses dossiers). `publisher`, `publisherDisplayName`, `prefix` et `optionPrefix` sont
  hérités du niveau supérieur à moins que l'entrée ne définisse les siens.

```json
{
  "uniqueName": "MyProjectFlows", "displayName": "My project flows",
  "publisher": "MyPublisher", "prefix": "pidev", "optionPrefix": 10000, "version": "1.0.0.0",
  "flows": ["intake-webhook", "new-submission", "overdue-tasks"],
  "solutions": [
    {
      "uniqueName": "MyProjectReminders", "displayName": "My project reminders", "version": "1.0.0.0",
      "flows": ["overdue-tasks"]
    }
  ]
}
```

Ici, `overdue-tasks` figure dans les deux solutions : `MyProjectFlows` et `MyProjectReminders` reçoivent chacune une
archive zip contenant le flux. Un tel flux nécessite un `workflow_id` fixe dans son `flow.py` ; `build-all` s'arrête
sans lui. Des erreurs interrompent la compilation avec la raison : un dossier inconnu, deux solutions portant le même
`uniqueName`, une solution supplémentaire sans `flows`. Un préfixe qui diffère de celui de la solution principale génère un
avertissement. [Un flux dans plusieurs solutions](/docs/fr/internal/guide/6-ship/deploy/#un-même-flux-dans-plusieurs-solutions)
explique les règles.

## kit.json

| Clé | Dans le gabarit de départ | Dans un projet |
|---|---|---|
| `include` | fichiers et dossiers (terminés par `/`) qui constituent le kit | copiés depuis le gabarit de départ à chaque mise à jour |
| `exclude` | fichiers du kit que les projets ne prennent pas | **votre propre liste**, conservée à chaque mise à jour |
| `packageJson` | les `scripts`, `dependencies`, `devDependencies` et crochets git (`simple-git-hooks`) qu'un projet récupère | |
| `source`, `version`, `files` | | écrits par `kit:update` : le gabarit de départ, sa version et une empreinte de chaque fichier du kit tel qu'installé |
| `starterRepo`, `starter`, `autopush` | | à la main, conservés à chaque mise à jour : URL Git du gabarit de départ, ou un clone local ; `autopush` `"pr"` fait que le crochet `pre-push` ouvre une demande de tirage, `true` copie dans le clone. [Renvoyer les modifications du kit](/docs/fr/internal/guide/7-maintain/send-kit-changes-back/), [mettre à jour le kit](/docs/fr/internal/guide/7-maintain/update-the-kit/) |

## deploy.config.json

Lu par [`pnpm deploy:dev`](/docs/fr/internal/guide/6-ship/deploy/#une-seule-commande). Il nomme votre environnement, donc il est
**ignoré par Git** : copiez `deploy.config.example.json` vers `deploy.config.json` et remplissez-le. La commande refuse
de s'exécuter sans lui.

```json
{
  "cli": "C:\\Users\\you\\XrmToolBox\\XrmToolBox.Cli.exe",
  "connection": "my-dev-connection",
  "solution": "MySolution",
  "app": "my_app_unique_name",
  "function": { "dir": "function", "resourceGroup": "my-resource-group", "name": "my-function-app" }
}
```

| Clé | Requise | Sens |
|---|---|---|
| `solution` | oui | le nom unique de la solution où vont les ressources web, les boutons, le schéma et les flux |
| `cli` | non | le programme en ligne de commande de XrmToolBox. La variable d'environnement `XTB_CLI` fait la même chose |
| `connection` | non | le nom de la connexion dans XrmToolBox. La variable d'environnement `XTB_CONNECTION` fait la même chose |
| `app` | non | le nom unique de l'application : s'il est défini, l'étape des boutons de commande s'exécute |
| `function` | non | `dir` (le dossier de l'application de fonctions), `resourceGroup` et `name`, tous trois en texte : s'il est défini, l'étape de la fonction Azure s'exécute (compilation, zip, `az functionapp deployment source config-zip`) |

Une étape ne s'exécute que si le projet a ce qu'il lui faut : `schema` avec un dossier `schema/`, `flows` avec
`flows/build-all.py`, `webresources` toujours, `buttons` avec `app`, `function` avec `function`. Les clés inconnues
sont refusées. Utilisez `pnpm deploy:dev --dry-run` pour voir les commandes avant qu'il ne se passe quoi que ce soit.

## Fichiers générés par la compilation

### webresources.links.xml

À la racine du projet. Web Resources Manager le lit ([Web Resources Manager](/docs/fr/tools/plugins/web-resources-manager/)).

```xml
<?xml version="1.0"?>
<WebResourcesManagerLinks>
  <BuildCommand>pnpm build</BuildCommand>
  <Folders />
  <Links>
    <Link Name="pidev_quick_task_command.js" Path="dist/pidev_quick_task_command.js" />
    <Link Name="pidev_quick_task_page.css" Path="dist/pidev_quick_task_page.css" />
  </Links>
</WebResourcesManagerLinks>
```

`Path` est relatif au fichier. Les liens sont triés par nom. Chaque compilation réécrit les liens des fichiers
compilés et conserve `<Folders>` ainsi que tout autre lien ajouté dans l'outil. Validez-le dans Git.

### dist/deploy.json

```json
{
  "prefix": "pidev",
  "webResources": [
    { "name": "pidev_quick_task_command.js", "file": "dist/pidev_quick_task_command.js", "type": "js" }
  ],
  "commands": [{
    "feature": "quick-task", "uniqueName": "pidev_quicktask_open_account", "label": "Quick task",
    "table": "account", "location": "form", "library": "pidev_quick_task_command.js",
    "function": "QuickTask.open", "parameters": ["PrimaryControl"]
  }]
}
```

`type` vaut `js`, `html` ou `css`. `function` est `<Global>.<function>`, où le global correspond au nom de la fonctionnalité
en PascalCase. `parameters` vaut toujours `["PrimaryControl"]`. `icon`, `tooltip` et `sequence`
ne sont écrits que lorsque le bouton les définit dans `webresources.config.mjs`. Comment l'outil utilise chaque
champ : [Command Buttons](/docs/fr/tools/plugins/command-buttons/).

### flows/out/flows.json

Écrit par `pnpm flows:build` : une liste de `{ "key", "name", "workflowId" }`, un élément par flux.

### dist/schema.json

Écrit par `pnpm build` et `pnpm schema:build` lorsque le projet comporte un dossier `schema/`
([Définir le schéma](/docs/fr/internal/guide/4-build/define-the-schema/)) ; lu par l'outil XrmToolBox Schema as Code.
Jamais modifié à la main. Son format est fixé par `test/fixtures/schema/minimal.json` et `full.json`
(les vérifications de l'outil utilisent les mêmes fichiers, protégés par l'empreinte dans `test/fixtures/schema/HASH`).

```json
{ "format": "schema-as-code", "formatVersion": 1, "generatedBy": "power-platform-starter 1.6.0",
  "project": { "key": "nsep", "id": "6f1c…" },
  "publisher": { "uniqueName": "Program_Integration", "prefix": "nopspi", "optionPrefix": 89763 },
  "solution": { "uniqueName": "NSEP", "display": { "1033": "NSEP", "1036": "PNES" } },
  "languages": [1033, 1036],
  "existing": { "tables": [{ "logicalName": "systemuser", "primaryId": "systemuserid", "entitySetName": "systemusers" }], "choices": [] },
  "choices": [{ "schemaName": "nopspi_RequestType", "logicalName": "nopspi_requesttype", "display": {…}, "description": {…},
               "options": [{ "value": 897630000, "label": {…} }] }],
  "tables": [{ "schemaName": "nopspi_Request", "logicalName": "nopspi_request", "entitySetName": "nopspi_requests",
               "primaryId": "nopspi_requestid", "ownership": "user", "primary": {…}, "columns": [{…}], "status": {…}, "keys": [{…}], … }],
  "relationships": [{ "kind": "oneToMany", "schemaName": "…", "referenced": "…", "referencing": "…", "lookup": {…}, "cascade": "removeLink" },
                    { "kind": "customer", … }, { "kind": "manyToMany", "schemaName": "…", "intersect": "…", "tableA": "…", "tableB": "…" }] }
```

- Les libellés sont indexés par code de langue (`"1033"`, `"1036"`) ; les valeurs d'options sont les valeurs stockées.
- Les tables, colonnes, choix, relations et clés sont triés par nom ; les options et raisons du statut
  conservent leur ordre d'écriture (leur ordre d'affichage). Il n'y a aucun horodatage : le fichier ne change
  que lorsque le schéma change.
- Les colonnes de recherche et de client apparaissent uniquement sous `relationships`, avec leur définition de colonne,
  car Dataverse crée la colonne en même temps que sa relation.
- Un outil qui ne reconnaît pas `formatVersion` refuse le fichier.

## flows.links.json

Écrit par `pnpm flows:build` et par l'outil Flows as Code, dans le dossier que vous choisissez pour les fichiers de flux
(le dossier `flows` du projet). Validez-le dans Git.

La compilation ajoute chaque flux compilé (`id` est l'identifiant du flux de travail, `name`, `file`, et `description` lorsque le
flux en possède une) et met à jour l'entrée portant le même identifiant. Les entrées d'autres flux, les clés supplémentaires et un
`buildCommand` que vous avez défini sont conservés tels quels ; la compilation fixe `buildCommand` à `pnpm flows:build` uniquement
lorsque le fichier n'en a pas. Les entrées restent triées par nom. Un fichier qui n'est pas du JSON valide est laissé intact, et
la compilation affiche un avertissement tout en réussissant. La compilation n'écrit le fichier qu'avec le dossier de sortie par défaut
(`flows/out`) : avec `--out`, les chemins seraient faux, donc rien n'est écrit. La compilation ne l'écrit
que lorsque son contenu change.

```json
{
  "buildCommand": "pnpm flows:build",
  "flows": [{ "file": "out/OverdueTasks/flow.json", "id": "9b898176-5724-5bb8-8793-4f4962f3f13e", "name": "Overdue task reminder" }]
}
```

`file` est relatif au fichier de liens. `description` (facultatif) est attribuée à un flux que
[Créer de nouveaux flux](/docs/fr/tools/plugins/flows-as-code/#créer-de-nouveaux-flux) crée à partir du lien. `buildCommand`
(facultatif) s'exécute dans ce dossier avant chaque poussée, une fois que vous l'autorisez. Voir
[Flows as Code](/docs/fr/tools/plugins/flows-as-code/).

## tools/xrmtoolbox/tools.json

`{ "tools": [{ "name": "Flows as Code", "repo": "TC-Program-Integration/FlowsAsCode", "files": ["FlowsAsCode.dll"] }] }` :
`repo` est le dépôt GitHub dont la dernière version publiée contient le fichier zip de l'outil ; `files` sont les DLL que
l'installateur en copie. La liste : [Outils XrmToolBox](/docs/fr/internal/guide/8-reference/tools/overview/).

## Alias d'importation

Le code importe les dossiers partagés par nom, plutôt que par une chaîne de `../` :

```ts
import { createThen, openRecord } from "@core";       // core
import { checkRequired, Field, text } from "@ui";     // ui
import type { FeatureSchema } from "@core/schema";    // un fichier à l'intérieur de l'un d'eux
import { table, text } from "@schema-dsl";            // schema-dsl : les constructeurs de schéma (kit)
import { CallbackRequest } from "@schema";             // schema/index.ts : les propres tables du projet
```

Définis à quatre endroits, afin que l'éditeur, la compilation, l'aperçu et les tests s'accordent : `paths` dans `tsconfig.json`,
`aliasesFor()` dans `tools/features.mjs`, `resolve.alias` dans les deux configurations vitest. Un nouvel alias va aux quatre endroits.

## Où apparaît le préfixe

Il doit correspondre à l'éditeur de la solution. Il apparaît dans :

- les noms de ressources web : `<prefix>_<feature>_<file>` et les noms uniques des boutons (`webresources.config.mjs`) ;
- les noms de tables et de colonnes personnalisées dans `config.ts`, écrits au complet (`pidev_address`) ;
- les noms de références de connexion des flux : `<prefix>_<FlowKey><Connector>` (`flows/solution.json`).
