---
title: "Install & bundler setup"
sidebar:
  label: "Install & setup"
---

> **For:** adding `@tc-program-integration/power-kit` to a TypeScript + React project and configuring `tsconfig.json` and your bundler so `@core`, `@ui`, and `@schema-dsl` resolve cleanly.

## 1. Install the package and peers

`@tc-program-integration/power-kit` targets **Node.js `>=24 <25`** and React 19:

```powershell
pnpm add @tc-program-integration/power-kit react react-dom
pnpm add -D typescript esbuild @types/react @types/react-dom @types/xrm
```

Install the optional heavy peers only if your project uses them (or install all declared peer dependencies if using strict peer checking):

- `chart.js` (`^4.5.1`): required if any page imports `<Chart />`.
- `react-big-calendar` (`^1.20.0`) and `@types/react-big-calendar`: required if any page imports `<SchedulerCalendar />`.
- `@types/xrm` (`^9.0.97`): marked optional in `peerDependenciesMeta`, needed for typing `Xrm.*` in browser code.

If your project uses `npm`:

```powershell
npm install @tc-program-integration/power-kit react react-dom
```

## 2. Required path aliases (`@core`, `@ui`, `@schema-dsl`)

:::caution[Why `@core` alias configuration is mandatory when using `@ui`]
Several modules inside `ui/` (`ui/form/specs.ts`, `ui/i18n/language.tsx`, `ui/record-picker/RecordPicker.tsx`, `ui/record-picker/StandaloneLookupHost.tsx`, `ui/save-bar/useSaveBar.ts`, and `ui/test-data/TestDataBox.tsx`) import directly from `"@core"`. Any TypeScript compiler or bundler (`esbuild`, `vite`, `vitest`) compiling `@ui` must map `@core` → `<package>/core/index.ts` (and `<package>/core/*`) so those cross-module imports resolve.
:::

| Alias | Package path | Purpose |
|---|---|---|
| `@core` | `@tc-program-integration/power-kit/core/index.ts` | Client context, Web API, metadata, navigation, batch writes |
| `@ui` | `@tc-program-integration/power-kit/ui/index.ts` | Bilingual React form, data, scheduler, and theme components |
| `@schema-dsl` | `@tc-program-integration/power-kit/schema-dsl/index.ts` | Dataverse schema builders, validator, and JSON serializer |

## 3. Configure `tsconfig.json`

Use `"moduleResolution": "Bundler"`, `"jsx": "react-jsx"`, and map the three sub-paths directly inside `compilerOptions.paths`:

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

Wait to exclude `node_modules` only from `include` globs as shown; TypeScript will follow the `paths` entries into `power-kit` during type checking (`tsc --noEmit`).

## 4. Configure your bundler

### Standalone `esbuild` script (`build.mjs`)

Dataverse web resources are served as flat named files (no ES module code splitting between chunks). Bundle command scripts and React dialog/page scripts as self-contained `iife` files and merge the CSS emitted by `power-kit` components ahead of your own page CSS:

```js
import esbuild from "esbuild";
import fs from "node:fs";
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

When a page imports `src/page/page.css` after `@ui` imports, esbuild emits a sibling `dist/contoso_dialog_page.css` file containing all component stylesheets followed by your custom overrides in cascade order. To keep generated web resources tiny, enable `--minify` in production builds (Chart.js adds ~0.4 MB unminified; `SchedulerCalendar` adds ~256 KB minified / ~79 KB gzipped only on pages that import it).

For model-driven **command scripts** (`command.ts`), set `globalName: "MyCommandNamespace"` alongside `format: "iife"` so Dataverse command handlers can invoke `MyCommandNamespace.openDialogHandler`.

### Vite or Vitest (`vite.config.ts`)

Resolve the same three folder aliases with `resolve.alias`:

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

## 5. First HTML & React page

Every UI page renders into `#root` via [`mountPage()`](/docs/tools/libraries/power-kit/ui-forms-and-layout/#layout-and-page-entry).

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <!-- Include ClientGlobalContext.js.aspx only for full-page navigation web resources -->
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
        // Optional follow-up writes against `source.id`
      });
      return { message: { en: "Callback created.", fr: "Rappel créé." } };
    } catch (error) {
      throw new Error(errorMessage(error));
    }
  });

  // Enable Save once any initial loads finish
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

For schema-only projects (`@schema-dsl`), neither React nor `Xrm` is required at runtime — import `@schema-dsl` directly in Node (`tsx` or compiled JS) to validate models and write `dist/schema.json`. See [Schema DSL (`@schema-dsl`)](/docs/tools/libraries/power-kit/schema-dsl/).
