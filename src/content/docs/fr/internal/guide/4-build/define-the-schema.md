---
title: "Définir le schéma en code"
---

> **Pour :** un projet dont les tables, colonnes et choix sont écrits en TypeScript au lieu d'être créés dans le portail Power Apps. **Résultat :** `schema/` décrit les tables, `pnpm build` le vérifie et génère `dist/schema.json`, et l'outil Schema as Code dans XrmToolBox les crée ou les met à jour dans un environnement de développement.

Personne ne modifie de XML à la main. La solution exportée de Dataverse contient encore du XML, mais uniquement comme fichier de sortie qui transporte les tables vers test et prod.

## 1. Démarrer le dossier

```powershell
pnpm schema:init --key myproject
```

La commande lit l'éditeur et ses préfixes dans `flows/solution.json` et écrit :

| Fichier | Contient |
|---|---|
| `schema/project.ts` | la clé du projet, un identifiant permanent (ne jamais le modifier) et la solution dans laquelle vont les tables |
| `schema/callback-request.ts` | une table d'exemple : celle du [tutoriel de première fonctionnalité](/docs/fr/internal/guide/3-first-feature/first-feature/) |
| `schema/index.ts` | la liste des tables et les noms importés par le reste du code |

Les tables reçoivent **une solution qui leur est propre**, jamais celle des flux : le paquet des flux est compilé sans elles, et une importation gérée de celui-ci les supprimerait. La compilation refuse le nom de la solution des flux.

## Regrouper les tables dans des dossiers

Lorsqu'un projet comporte plus qu'une poignée de tables, regroupez-les par domaine métier dans des sous-dossiers de `schema/` (par exemple `simulators/`, `requests/`, `evaluations/`). Conservez les éléments partagés dans `schema/shared/` : assistants de libellés, tables existantes, choix globaux et groupes de colonnes utilisés par plusieurs tables.

Lorsqu'une table nécessite plusieurs fichiers pour rester sous la [limite de 175 lignes](/docs/fr/internal/guide/8-reference/project/conventions/), donnez-lui son propre dossier avec un `index.ts` qui définit la table et importe ses parties :

```text
schema/
├── index.ts               la liste des tables
├── project.ts
├── shared/
│   ├── about.ts           assistants de libellés
│   └── choices.ts         choix globaux utilisés par plusieurs tables
├── simulators/
│   └── simulator.ts       un seul fichier : la table est définie ici
└── requests/
    ├── request/
    │   ├── index.ts       la table Request, important ses parties
    │   ├── intake.ts
    │   └── outcome.ts
    └── qtg-submission.ts  un seul fichier : la table est définie ici
```

`schema/index.ts` et `schema/project.ts` restent à la racine, tels que `schema:init` les écrit. La compilation charge `schema/index.ts` et suit ses importations, de sorte que les autres fichiers peuvent être déplacés (mettez à jour leurs importations relatives). Déplacer des fichiers ne modifie jamais le fichier `dist/schema.json` généré, tant que l'ordre des tables dans `index.ts` et l'ordre des colonnes restent les mêmes. Pour vérifier une réorganisation, comparez l'empreinte du fichier avant et après : `Get-FileHash dist\schema.json`.

## 2. Écrire une table

Un fichier par table (le cas d'une table dans son propre dossier est traité dans [Regrouper les tables dans des dossiers](#regrouper-les-tables-dans-des-dossiers)), listée dans `schema/index.ts` :

```ts
import { choice, date, globalChoice, lookup, table, text } from "@schema-dsl";
import { project } from "./project";
import { Simulator } from "./simulator";

export const RequestType = globalChoice(
  project,
  "nopspi_RequestType",
  { display: { en: "Request type", fr: "Type de demande" }, description: { en: "…", fr: "…" } },
  { New: [0, { en: "New simulator", fr: "Nouveau simulateur" }], Update: [1, { en: "Update", fr: "Mise à jour" }] },
);

export const Request = table("nopspi_Request", {
  display: { en: "Request", fr: "Demande" },
  plural: { en: "Requests", fr: "Demandes" },
  description: { en: "An evaluation request", fr: "Une demande d'évaluation" },
  ownership: "user",
  primary: text("nopspi_Number", { display: { en: "Number", fr: "Numéro" }, description: { en: "…", fr: "…" }, autonumber: "NSEP-{SEQNUM:5}" }),
  columns: {
    type: choice("nopspi_Type", { display: { en: "Type", fr: "Type" }, description: { en: "…", fr: "…" }, set: RequestType }),
    dueDate: date("nopspi_DueDate", { display: { en: "Due date", fr: "Date d'échéance" }, description: { en: "…", fr: "…" } }),
    simulator: lookup("nopspi_SimulatorId", { display: { en: "Simulator", fr: "Simulateur" }, description: { en: "…", fr: "…" }, target: () => Simulator }),
  },
});
```

- **Les noms** sont écrits une seule fois, comme noms de schéma (`nopspi_DueDate`) ; le nom logique correspond à leur forme en minuscules.
- **Chaque libellé et description** possède une version anglaise et française : le type exige les deux.
- **Les valeurs de choix** s'écrivent 0, 1, 2… et sont stockées sous la forme préfixe d'option de l'éditeur × 10 000 + n (897630000, 897630001…). Le code lit `RequestType.New.value`, jamais le nombre long.
- Tous les constructeurs et options : [Schema DSL](/docs/fr/tools/libraries/power-kit/schema-dsl/).

## 3. Utiliser les noms dans le code

```ts
import { Request, RequestType } from "@schema";

const set = Request.entitySetName;                      // "nopspi_requests"
const lookup = `${Request.columns.simulator.navigationProperty}@odata.bind`;
if (record.nopspi_type === RequestType.New.value) { … }
```

Une colonne renommée provoque alors une erreur de typage partout où elle est utilisée, et non un bogue découvert dans l'application.

## 4. Compiler et vérifier

```powershell
pnpm build            # ou pnpm schema:build pour le schéma seul
```

Chaque problème est affiché avec son emplacement, par exemple
`error tables.nopspi_request.columns.nopspi_phone.maxLength: The maximum length must be a whole number from 1 to 4000 (it is 0).`
Les erreurs bloquent la compilation ; les avertissements (comme un texte français identique au texte anglais) ne la bloquent pas.

## 5. Pousser vers le développement

Dans XrmToolBox, connecté à l'environnement de développement, ouvrez **Schema as Code**, sélectionnez le dossier du dépôt et cochez ce qu'il faut créer ou mettre à jour. L'outil affiche chaque différence avant d'écrire, ne touche jamais à la production et ne supprime qu'après votre confirmation. Vérifiez ensuite que l'environnement correspond aux fichiers :

```powershell
pnpm test:dataverse
```

## 6. Porter en test et en production

Exportez la solution des tables depuis l'environnement de développement (en mode géré) et importez-la, les tables avant les flux, comme indiqué dans [Exporter, importer, revenir en arrière](/docs/fr/internal/guide/6-ship/deploy/05-export-import/).

## Bon à savoir

- **Les noms ne peuvent pas changer dans Dataverse.** Renommer une colonne dans le code signifie créer une nouvelle colonne ; définissez `previously: "nopspi_OldName"` dessus et copiez les données avant de supprimer l'ancienne.
- **Les tables qui pointent l'une vers l'autre** (ou vers elles-mêmes) doivent indiquer explicitement le type de la cible, sinon TypeScript ne peut déduire aucune des deux tables : `target: (): Table => Simulator`, ou le nom logique `target: "nopspi_simulator"`.
- **Les tables dont vous n'êtes pas propriétaire** (utilisateurs, contacts, tables d'un autre projet) s'écrivent `existingTable("systemuser")` : elles peuvent servir de cibles de recherche, mais ne sont jamais modifiées.
