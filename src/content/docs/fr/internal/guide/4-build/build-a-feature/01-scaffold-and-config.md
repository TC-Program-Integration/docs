---
title: "Construire une fonctionnalité : 1. Squelette, configuration et schéma"
sidebar:
  label: "Squelette, configuration et schéma"
---

> Partie 1 de 5 de l'exemple complet dans [Construire une fonctionnalité](/docs/fr/internal/guide/4-build/build-a-feature/).

**La tâche.** Sur le formulaire d'un compte, une commande ouvre une boîte de dialogue qui crée une **Visite de chantier** (`pidev_sitevisit`) liée à ce compte. L'utilisateur saisit un nom, une date et un statut. Si le statut est *Cancelled* (Annulée), un motif est obligatoire. L'utilisateur coche également les inspecteurs (utilisateurs système), liés par une relation N:N. Si l'association échoue, la visite ne doit pas subsister.

« Site visit » (Visite de chantier) est un exemple pédagogique ; il ne fait pas partie du projet. Les noms de tables et de colonnes sont des exemples : utilisez les vrais noms de votre environnement ([lire des données réelles](/docs/fr/internal/guide/4-build/read-real-data/)).

```mermaid
flowchart LR
  cfg["config.ts<br/>noms"] --> sch["schema.ts<br/>ce qui doit exister"]
  cfg --> fld["fields.ts<br/>le formulaire en données"]
  rules["rules.ts<br/>validation pure"] --> page
  fld --> page["SiteVisitPage.tsx<br/>état, chargement, enregistrement, disposition"]
  kit["ui<br/>Field, Page, SaveBar..."] --> page
  core["core<br/>createThen, associate, Metadata"] --> page
  page --> idx["index.tsx<br/>monte le composant dans page.html"]
  cmd["command/index.ts<br/>ouvre page.html"] -.-> idx
```

*Les fichiers que vous allez modifier. La commande ne nécessite aucun changement.*

## 1. Générer le squelette

```powershell
pnpm new:feature site-visit "Site visit"
```

La génération crée, prêts et fonctionnels :

```
src/features/site-visit/
  config.ts                 chaque nom Dataverse utilisé par la fonctionnalité
  schema.ts                 ce que pnpm test:dataverse vérifie dans l'environnement réel
  command/index.ts          le bouton de la barre de commandes : SiteVisit.open
  page/index.tsx            le point d'entrée de la page : monte React (ne pas modifier)
  page/SiteVisitPage.tsx    le formulaire : état, chargement, validation, enregistrement, disposition
  page/fields.ts            les champs sous forme de données
  page/page.html            l'enveloppe de la page : un <div id="root">
  page/page.css             les styles propres à la page (facultatif)
  logic/rules.ts            fonctions pures : valeurs et validation
test/unit/site-visit.test.tsx
test/e2e/site-visit.spec.ts
```

et ajoute `"site-visit"` à `features` dans `webresources.config.mjs`. Les éléments sont expliqués dans [fichiers de fonctionnalité](/docs/fr/internal/guide/8-reference/web-resources/feature-files/). Vérifiez que tout fonctionne avant de modifier quoi que ce soit :

```powershell
pnpm test
pnpm dev        # puis ouvrez http://localhost:5600/?feature=site-visit
```

## 2. Indiquer ce que la fonctionnalité utilise : `config.ts`

Chaque table, colonne et valeur de choix particulière est écrite une seule fois, ici. Partez des vrais noms :

```powershell
pnpm dv:pull pidev_sitevisit --columns pidev_name,pidev_visitdate,pidev_status,pidev_cancelreason
```

La commande affiche le bloc `target` et les options de `pidev_status`. Remplacez `target` et `sourceBinding` du squelette, et ajoutez les deux noms dont la page a besoin :

```ts
  /** La table dans laquelle la page crée un enregistrement, et les colonnes qu'elle écrit. */
  target: {
    table: "pidev_sitevisit",
    columns: {
      name: "pidev_name",
      visitDate: "pidev_visitdate",
      status: "pidev_status",
      cancelReason: "pidev_cancelreason",
    },
  },

  /** L'option de statut qui demande un motif. Les autres options proviennent des métadonnées de la colonne. */
  statusCancelled: 3,

  /** Les inspecteurs sont liés par une relation N:N aux utilisateurs système. */
  inspectors: { table: "systemuser", relationship: "pidev_sitevisit_inspectors" },

  /** La recherche qui lie la visite au compte depuis lequel la boîte de dialogue a été ouverte. */
  sourceBinding: () => "pidev_Account@odata.bind",
```

- `statusCancelled` est la seule valeur d'option que le code compare directement. Les autres options de la colonne de statut ne sont jamais écrites en dur dans le code : la page les charge depuis les métadonnées de la table.
- La propriété de navigation de la colonne de recherche (`pidev_Account@odata.bind`) et le nom de la relation N:N ne figurent pas dans la sortie de `dv:pull` : trouvez-les dans Power Apps, table > **Relations** (**Relationships**). La propriété de navigation est **sensible à la casse**.

## 3. Indiquer ce qui doit exister : `schema.ts`

```ts
/**
 * @file schema.ts
 * @description Ce que la fonctionnalité Site visit s'attend à trouver dans Dataverse. `pnpm test:dataverse`
 * vérifie le fichier schema.ts de chaque fonctionnalité par rapport à l'environnement réel, de sorte qu'une
 * colonne renommée ou un choix supprimé soit détecté avant que les utilisateurs ne le voient.
 */

import type { FeatureSchema } from "@core/schema";
import { SiteVisitConfig as Config } from "./config";

const { table, columns } = Config.target;

export const schema: FeatureSchema = {
  feature: "site-visit",
  tables: [{ table, columns: Object.values(columns) }],
  // La page compare le statut à l'option Cancelled ; cette valeur doit donc exister.
  choices: [{ table, column: columns.status, values: [Config.statusCancelled] }],
  relationships: [{ schemaName: Config.inspectors.relationship }],
};
```

`pnpm test:dataverse` vérifie tout cela dans dev, en lecture seule : la table et les colonnes existent, l'option Cancelled existe, la relation N:N existe. Si quelqu'un renomme une colonne, ce test échoue avant que vos utilisateurs ne s'en aperçoivent.

---

**Précédent :** [Construire une fonctionnalité](/docs/fr/internal/guide/4-build/build-a-feature/) · **Suivant :** [2. Règles, champs et assistants de la page](/docs/fr/internal/guide/4-build/build-a-feature/02-rules-fields-page/)
