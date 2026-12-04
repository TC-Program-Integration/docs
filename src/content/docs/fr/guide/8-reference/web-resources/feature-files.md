---
title: "Fichiers de fonctionnalité"
---

> **Référence.** Contenu de chaque fichier de `src/features/<name>/`. Le gabarit `site-visit`
> (`pnpm new:feature`) sert d'exemple ci-dessous.

| Chemin | Empaqueté sous | Requis |
|---|---|---|
| `config.ts` | (importé) | oui |
| `schema.ts` | (importé par les vérifications Dataverse) | oui |
| `command/index.ts` | `<prefix>_<name>_command.js`, fonctions sur l'objet global `<Name>` | s'il y a une commande ou un script de formulaire |
| `page/index.tsx` | `<prefix>_<name>_page.js`, avec React | s'il y a une page |
| `page/<Name>Page.tsx` | (importé par `page/index.tsx`) | s'il y a une page |
| `page/fields.ts` | (importé par la page) | s'il y a un formulaire |
| `page/page.html` | `<prefix>_<name>_page.html` | s'il y a une page |
| `page/page.css` | `<prefix>_<name>_page.css`, après le CSS des composants utilisés par la page | facultatif |
| `page/*.ts(x)` | (importé par la page) | à mesure que la page grandit : un hook `useThing.ts`, `load.ts`, `formState.ts`, `testData.ts`, composants dans des sous-dossiers |
| `logic/rules.ts` | (importé par la page) | s'il y a une page |
| `images/<file>` | `<prefix>_<name>_<file>`, copié tel quel (`.svg`, `.png`, `.gif`, `.jpg`, `.jpeg`, `.ico`) | facultatif : l'icône d'un bouton de commande, un logo |
| `test/unit/<name>.test.tsx` | (non empaqueté) | oui : le gabarit l'écrit |
| `test/e2e/<name>.spec.ts` | (non empaqueté) | oui : le gabarit l'écrit |

Les dossiers ne servent qu'au code source : chaque ressource web est un seul fichier plat nommé
`<prefix>_<name>_page.html`, `<prefix>_<name>_page.js`, `<prefix>_<name>_page.css` et
`<prefix>_<name>_command.js`, plus un par image (`images/icon.svg` devient
`<prefix>_<name>_icon.svg`, listé dans `webresources.links.xml` et `dist/deploy.json` comme les autres). Ajoutez d'autres
fichiers de logique pure dans `logic/` et d'autres parties de page (composants supplémentaires, utilitaires) dans `page/` à mesure que la fonctionnalité grandit.

`<Name>` est le nom de la fonctionnalité en PascalCase (`site-visit` → `SiteVisit`). Les fichiers qu'une fonctionnalité ne
possède pas sont ignorés par la compilation. La fonctionnalité figure dans `features` de
[`webresources.config.mjs`](/docs/fr/guide/8-reference/project/configuration/#webresourcesconfigmjs) ; son bouton de barre de commandes, le cas
échéant, dans `buttons` au même endroit.

## config.ts

Chaque nom Dataverse utilisé par la fonctionnalité, dans un seul objet. Le code, le schéma et les tests y lisent les noms,
jamais à partir de chaînes littérales ailleurs.

```ts
export const SiteVisitConfig = {
  pageWebResource: `${WEB_RESOURCE_PREFIX}_site_visit_page.html`,   // préfixe injecté par la compilation
  dialogTitle: "Site visit",
  target: {
    table: "task",                                                    // nom logique
    columns: { subject: "subject", description: "description", dueDate: "scheduledend", priority: "prioritycode" },
  },
  // La recherche vers l'enregistrement source, sous la forme "<NavigationProperty>@odata.bind"
  sourceBinding: (sourceTable: string) => `regardingobjectid_${sourceTable}_task@odata.bind`,
} as const;
```

## schema.ts

Ce que la fonctionnalité s'attend à trouver dans Dataverse ; `pnpm test:dataverse` le vérifie. Son type est
`FeatureSchema` depuis `@core/schema`. L'exemple utilise toutes les clés ; le gabarit n'écrit que
`tables` et `choices`.

```ts
export const schema: FeatureSchema = {
  feature: "site-visit",
  tables: [{ table: "task", columns: ["subject", "description", "scheduledend", "prioritycode"] }],
  choices: [{ table: "task", column: "prioritycode", values: [2], labels: ["High"] }],
  records: [{ table: "pidev_visittype", nameColumn: "pidev_name", contains: "Site inspection" }],
  relationships: [{ schemaName: "pidev_sitevisit_inspector" }],
};
```

| Clé | Vérifié |
|---|---|
| `tables` | la table existe et possède chaque colonne (toutes les colonnes manquantes sont listées) |
| `choices` | la colonne possède des options ; les `values` avec lesquelles le code compare existent ; les `labels` avec lesquels le code compare existent |
| `records` | un enregistrement dont `nameColumn` contient `contains` existe (pour les enregistrements que le code trouve par nom) |
| `relationships` | la table d'intersection de la relation N:N existe |

Construisez `tables` et `choices` à partir de `config.ts` afin que les deux ne divergent jamais.

## command/index.ts

Les fonctions exportées deviennent `<Name>.<function>` dans l'application.

```ts
export function open(primaryControl: Xrm.FormContext): Promise<void> {
  return openRecordDialog(primaryControl, Config.pageWebResource, { title: Config.dialogTitle, width: 50, height: 60 });
}
```

Le bouton l'exécute avec la bibliothèque `<prefix>_<name>_command.js`, la fonction `<Name>.open`, le paramètre
`PrimaryControl` : l'[outil Command Buttons](/docs/fr/guide/8-reference/tools/command-buttons/) écrit cela à partir de `buttons`
dans `webresources.config.mjs`. Les gestionnaires d'événements de formulaire sont exportés de la même façon.

## fields.ts

Le formulaire sous forme de données, avec les constructeurs du [kit UI](/docs/fr/guide/8-reference/web-resources/ui-components/) :

```ts
export const fieldSpecs = {
  subject: text({ id: "subject", label: "Subject", required: true, maxLength: 200 }),
  priority: choice({ id: "priority", label: "Priority", table, column: columns.priority, placeholder: "Select a priority" }),
};
export type FieldName = keyof typeof fieldSpecs;
```

La page affiche un champ avec `<Field name="subject" />` ; la vérification des champs obligatoires lit les mêmes spécifications.

## &lt;Name&gt;Page.tsx

Le composant de page. Dans une petite fonctionnalité, il regroupe tout ; lorsqu'il grandit, déplacez le comportement
dans un hook `use<Name>.ts` et les changements d'état dans un `formState.ts`, comme le ferait une plus grande page.

| Élément | Rôle |
|---|---|
| état : `values`, `errors`, `options`, `source` | ce que l'utilisateur a saisi, les messages, les listes chargées, l'enregistrement depuis lequel le dialogue a été ouvert |
| `useSaveBar(onSave)` | les états du bouton Enregistrer ; `onSave` est la fonction d'enregistrement ci-dessous |
| l'effet de chargement | lit l'enregistrement source et les options une fois, puis `bar.ready()` (ou `bar.loadFailed(error)`) |
| `isVisible(name)` | quels champs sont affichés ; un champ qui n'est pas affiché n'est pas obligatoire |
| `toValues` / `toPayload` | les valeurs typées pour les règles ; les valeurs mappées aux colonnes de `config.ts` |
| la fonction d'enregistrement | `checkRequired`, puis `rules.validate`, puis `createThen` avec les écritures complémentaires |
| `fillTestData()` | valeurs d'exemple pour le bouton de données de test (hors production uniquement) |
| le JSX retourné | `FormContext.Provider`, `Page`, `Section`, `Row`, `Field`, `SaveBar` |

## logic/rules.ts

Les valeurs du formulaire sous forme d'interface et sa validation sous forme de fonctions pures. `validate(values, today)`
retourne `{ field, message }` pour le premier problème, ou `null`. Aucun React, aucun DOM, aucun Xrm, de sorte que les tests
l'appellent directement. Les champs obligatoires sont vérifiés par `checkRequired`, et non ici.

## page/index.tsx, page.html, page.css

- `page/index.tsx` tient en une ligne, `mountPage(<YourPage />)` (depuis `@ui`) : une fois le document chargé, elle
  crée la racine React dans `#root` et rend la page dans `<StrictMode>`.
- `page.html` est une coquille : elle référence `page.css` et `page.js` par leurs noms simples (la compilation
  réécrit ceux-ci avec les noms complets `<prefix>_<name>_*` afin qu'ils se résolvent dans Dataverse) et contient
  `<div id="root">`, que React remplit.
- `page.css` ne contient que les styles propres à cette page ; les styles de chaque composant se trouvent dans son propre dossier (`packages/power-kit/ui/<name>/<name>.css`), et la compilation place ceux utilisés par la page devant ce fichier. Le balisage est en JSX et les styles appartiennent aux fichiers `.css`, jamais dans des chaînes ou des props `style`.
