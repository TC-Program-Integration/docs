---
title: "Installation et configuration"
sidebar:
  label: "Installation et configuration"
---

> **Pour :** ajouter `@tc-program-integration/power-kit` dans un projet TypeScript + React et configurer `tsconfig.json` ainsi que votre assembleur pour résoudre `@core`, `@ui` et `@schema-dsl`.

## 1. Installer le paquet et les dépendances paires

`@tc-program-integration/power-kit` requiert **Node.js `>=24 <25`** et React 19 :

```powershell
pnpm add @tc-program-integration/power-kit react react-dom
pnpm add -D typescript esbuild @types/react @types/react-dom @types/xrm
```

Installez les dépendances paires lourdes uniquement si vos pages les utilisent (ou installez toutes les `peerDependencies` si votre gestionnaire applique une résolution stricte) :

- `chart.js` (`^4.5.1`) : requis si une page importe `<Chart />`.
- `react-big-calendar` (`^1.20.0`) et `@types/react-big-calendar` : requis si une page importe `<SchedulerCalendar />`.
- `@types/xrm` (`^9.0.97`) : dépendance optionnelle fournissant les types globaux `Xrm.*`.

Avec `npm` :

```powershell
npm install @tc-program-integration/power-kit react react-dom
```

## 2. Alias obligatoires (`@core`, `@ui`, `@schema-dsl`)

:::caution[Pourquoi l'alias `@core` est indispensable dès que vous utilisez `@ui`]
Six modules dans `ui/` (`ui/form/specs.ts`, `ui/i18n/language.tsx`, `ui/record-picker/RecordPicker.tsx`, `ui/record-picker/StandaloneLookupHost.tsx`, `ui/save-bar/useSaveBar.ts` et `ui/test-data/TestDataBox.tsx`) importent directement depuis `"@core"`. Votre compilateur TypeScript et votre assembleur (`esbuild`, `vite`, `vitest`) doivent mapper `@core` vers `<paquet>/core/index.ts` (et `<paquet>/core/*`) pour résoudre ces imports internes.
:::

| Alias | Chemin cible dans le paquet | Rôle |
|---|---|---|
| `@core` | `@tc-program-integration/power-kit/core/index.ts` | Contexte Xrm, API Web, métadonnées, navigation, lots transactionnels |
| `@ui` | `@tc-program-integration/power-kit/ui/index.ts` | Composants React bilingues (formulaires, tableaux, calendrier, thèmes) |
| `@schema-dsl` | `@tc-program-integration/power-kit/schema-dsl/index.ts` | Constructeurs de schéma Dataverse, validation et sérialisation JSON |

## 3. Configurer `tsconfig.json`

Utilisez `"moduleResolution": "Bundler"`, `"jsx": "react-jsx"`, et déclarez les trois sous-chemins dans `compilerOptions.paths` :

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "lib": ["DOM", "ES2022"],
    "types": ["xrm"],
    "strict": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "paths": {
      "@core": ["./node_modules/@tc-program-integration/power-kit/core/index.ts"],
      "@core/*": ["./node_modules/@tc-program-integration/power-kit/core/*"],
      "@ui": ["./node_modules/@tc-program-integration/power-kit/ui/index.ts"],
      "@ui/*": ["./node_modules/@tc-program-integration/power-kit/ui/*"],
      "@schema-dsl": ["./node_modules/@tc-program-integration/power-kit/schema-dsl/index.ts"],
      "@schema-dsl/*": ["./node_modules/@tc-program-integration/power-kit/schema-dsl/*"]
    },
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src/**/*.ts", "src/**/*.tsx", "schema/**/*.ts"]
}
```

## 4. Configurer l'assembleur

### Script `esbuild` autonome (`build.mjs`)

Les ressources web Dataverse étant des fichiers plats sans découpage dynamique de modules ES, compilez chaque commande et chaque page React en un fichier `iife` autonome :

```js
import esbuild from "esbuild";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const kitDir = path.dirname(require.resolve("@tc-program-integration/power-kit/package.json"));

const alias = {
  "@core": path.join(kitDir, "core"),
  "@ui": path.join(kitDir, "ui"),
  "@schema-dsl": path.join(kitDir, "schema-dsl"),
};

await esbuild.build({
  entryPoints: ["src/page/index.tsx"],
  bundle: true,
  format: "iife",
  target: "es2020",
  jsx: "automatic",
  minify: true,
  alias,
  define: {
    "process.env.NODE_ENV": JSON.stringify("production"),
  },
  outfile: "dist/contoso_dialog_page.js",
});
```

Lorsque votre page importe `src/page/page.css` après ses imports `@ui`, esbuild produit `dist/contoso_dialog_page.css` avec les styles des composants en premier suivis de vos règles personnalisées. Activez la minification en production pour réduire la taille (Chart.js pèse ~0,4 Mo non minifié ; `SchedulerCalendar` ~256 Ko minifié / ~79 Ko gzip uniquement sur la page qui l'importe).

Pour les **scripts de commande** (`command.ts`), ajoutez `globalName: "MonEspaceCommande"` avec `format: "iife"` afin que la barre de commandes puisse appeler `MonEspaceCommande.monGestionnaire`.

### Vite ou Vitest (`vite.config.ts`)

```ts
import path from "node:path";
import { createRequire } from "node:module";
import { defineConfig } from "vite";

const require = createRequire(import.meta.url);
const kitDir = path.dirname(require.resolve("@tc-program-integration/power-kit/package.json"));

export default defineConfig({
  resolve: {
    alias: {
      "@core": path.join(kitDir, "core"),
      "@ui": path.join(kitDir, "ui"),
      "@schema-dsl": path.join(kitDir, "schema-dsl"),
    },
  },
});
```

## 5. Première page HTML + React

Chaque page UI démarre via [`mountPage()`](/docs/fr/tools/libraries/power-kit/ui-forms-and-layout/#mise-en-page-et-point-dentrée) sur l'élément `#root` :

```html
<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <!-- Ajouter ClientGlobalContext.js.aspx uniquement sur les pages de navigation autonomes -->
    <!-- <script src="../ClientGlobalContext.js.aspx"></script> -->
    <link rel="stylesheet" href="contoso_callback_page.css" />
    <script src="contoso_callback_page.js"></script>
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>
```

```tsx
import { useState } from "react";
import { createThen, errorMessage, readSourceRecord } from "@core";
import {
  Field,
  FormContext,
  LanguageSwitch,
  mountPage,
  Page,
  SaveBar,
  checkRequired,
  emptyValue,
  focusField,
  text,
  useSaveBar,
  useUiStrings,
  type FieldValue,
} from "@ui";

const fieldSpecs = {
  topic: text({ id: "topic", label: { en: "Topic", fr: "Sujet" }, required: true, maxLength: 200 }),
  notes: text({ id: "notes", label: { en: "Notes", fr: "Notes" }, rows: 4 }),
};

function CallbackPage() {
  const strings = useUiStrings();
  const [values, setValues] = useState<Record<string, FieldValue>>({
    topic: emptyValue(fieldSpecs.topic),
    notes: emptyValue(fieldSpecs.notes),
  });
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});

  const bar = useSaveBar(async () => {
    const check = checkRequired(fieldSpecs, values, () => true, strings);
    if (check.first) {
      setErrors(check.errors);
      focusField(fieldSpecs[check.first]);
      return false;
    }
    try {
      const source = readSourceRecord();
      await createThen("contoso_callback", { contoso_topic: String(values.topic).trim() }, async () => {
        // Écritures complémentaires éventuelles liées à source.id
      });
      return { message: { en: "Callback created.", fr: "Rappel créé." } };
    } catch (error) {
      throw new Error(errorMessage(error));
    }
  });

  return (
    <FormContext.Provider
      value={{
        specs: fieldSpecs,
        values,
        errors,
        options: {},
        locked: {},
        isVisible: () => true,
        change: (name, value) => {
          setValues((prev) => ({ ...prev, [name]: value }));
          setErrors((prev) => ({ ...prev, [name]: undefined }));
        },
      }}
    >
      <Page title={{ en: "Log callback", fr: "Enregistrer un rappel" }} titleActions={<LanguageSwitch />}>
        <Field name="topic" />
        <Field name="notes" />
        <SaveBar bar={bar} />
      </Page>
    </FormContext.Provider>
  );
}

mountPage(<CallbackPage />);
```

Pour un usage exclusivement axé sur les schémas (`@schema-dsl`), ni React ni `Xrm` ne sont nécessaires : exécutez directement Node (`tsx`) pour valider et écrire `dist/schema.json` ([DSL de schéma](/docs/fr/tools/libraries/power-kit/schema-dsl/)).
