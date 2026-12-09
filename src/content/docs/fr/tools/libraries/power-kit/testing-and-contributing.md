---
title: "Tests et contribution"
sidebar:
  label: "Tests et contribution"
---

> **Pour :** tester des applications utilisant `@tc-program-integration/power-kit` avec Vitest et jsdom, contribuer au dépôt public et publier de nouvelles versions sur npm.

## Tester une application utilisant `power-kit`

### 1. Simuler `window.Xrm` sous Vitest / jsdom

Appelez `Metadata.clearCache()` dans `beforeEach` afin qu'aucune métadonnée ou option mise en cache ne fuite d'un test à l'autre :

```ts
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Metadata, cleanGuid, currentUserLanguage } from "@core";

beforeEach(() => {
  Metadata.clearCache();
  Object.assign(window, {
    Xrm: {
      Utility: {
        getGlobalContext: () => ({
          userSettings: { userId: "{00000000-0000-0000-0000-000000000001}", userName: "User", languageId: 1036, roles: { get: () => [] } },
          organizationSettings: { uniqueName: "contoso-dev" },
          getClientUrl: () => "https://contoso-dev.crm.dynamics.com",
        }),
        getEntityMetadata: vi.fn(),
      },
      WebApi: {
        createRecord: vi.fn(),
        retrieveRecord: vi.fn(),
        retrieveMultipleRecords: vi.fn(),
        updateRecord: vi.fn(),
        deleteRecord: vi.fn(),
        online: { execute: vi.fn(), executeMultiple: vi.fn() },
      },
    },
  });
});

afterEach(() => {
  delete (window as { Xrm?: unknown }).Xrm;
});

it("détecte le français utilisateur et normalise les GUID", () => {
  expect(currentUserLanguage()).toBe("fr");
  expect(cleanGuid("{AAAAAAAA-BBBB-CCCC-DDDD-EEEEEEEEEEEE}")).toBe("aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee");
});
```

### 2. Tester les composants UI bilingues et les graphiques

- Encapsulez vos composants dans `<LanguageProvider initial="en">` ou `<LanguageProvider initial="fr">` lors des tests avec Testing Library.
- jsdom ne possédant pas de contexte `<canvas>` 2D, substituez `"chart.js"` dans les tests utilisant `<Chart />` (voir `test/helpers/fakeChartJs.ts` dans le dépôt).
- Lorsque `window.matchMedia` est absent sous jsdom, `exitMs()` vaut automatiquement `0`, ce qui évite tout délai artificiel sur `Modal`, `ConfirmDialog` et `DataTable`.

## Développer `power-kit` localement

Prérequis : **Node.js `>=24 <25`** et **pnpm `10.18.0`**.

```powershell
git clone https://github.com/TC-Program-Integration/power-kit.git
cd power-kit
pnpm install
pnpm check
```

`pnpm check` exécute l'ensemble de la chaîne de vérification CI :

| Script | Vérification |
|---|---|
| `pnpm format:check` | Formatage Prettier |
| `pnpm lint` | ESLint (`@eslint/js`, `typescript-eslint`, `jsx-a11y`, `react-hooks`, `jsdoc`) |
| `pnpm type-check` | `tsc --noEmit` sur les sources (`tsconfig.json`) et les tests (`test/tsconfig.json`) |
| `pnpm test:coverage` | Suite unitaire Vitest avec couverture V8 |

## Conventions vérifiées automatiquement

Les suites `test/unit/conventions.test.ts` et `test/unit/file-length.test.ts` garantissent :

- **Maximum 175 lignes par fichier** : découpez tout fichier dépassant 175 lignes en modules cohérents.
- **Commentaires JSDoc obligatoires** sur chaque fonction, classe, interface et type exporté.
- **Isolement des couches** : `core/` ne doit jamais importer React ni `ui/` ; `schema-dsl/` ne doit jamais importer `core/`, `ui/`, React, `Xrm` ni Node.
- **Aucun HTML en chaîne ni style en ligne** : uniquement du JSX et des feuilles `.css` importées (interdiction de `style={}`, `dangerouslySetInnerHTML`, `innerHTML`).
- **Propreté publique** : aucune URL, identifiant d'environnement ou adresse courriel interne dans ce dépôt public.

## Publication sur npm (mainteneurs)

La publication utilise l'authentification de confiance OpenID via GitHub Actions (`.github/workflows/publish.yml`), sans jeton stocké :

```powershell
pnpm version patch   # ou minor : met à jour package.json, crée un commit et un tag annoté
git push --follow-tags
```

Une version publiée sur npm étant immuable, toute correction fait l'objet d'une version suivante.
