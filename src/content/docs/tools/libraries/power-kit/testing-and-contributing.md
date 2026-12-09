---
title: "Testing & contributing"
sidebar:
  label: "Testing & contributing"
---

> **For:** writing Vitest unit tests against `@tc-program-integration/power-kit`, contributing changes back to the library repository, and releasing new npm versions.

## Testing applications that consume `power-kit`

### 1. Mocking `Xrm` in Vitest / jsdom

Call `Metadata.clearCache()` before each test so cached entity definitions or choice options never leak across test cases, and stub `window.Xrm` with the methods your page calls:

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

it("detects French user language and normalizes GUIDs", () => {
  expect(currentUserLanguage()).toBe("fr");
  expect(cleanGuid("{AAAAAAAA-BBBB-CCCC-DDDD-EEEEEEEEEEEE}")).toBe("aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee");
});
```

### 2. Testing bilingual UI components & charts

- Wrap rendered components in `<LanguageProvider initial="en">` or `<LanguageProvider initial="fr">` (remember `mountPage` wraps production apps automatically, whereas component tests render directly with `@testing-library/react`).
- Because jsdom has no `<canvas>` 2D context, mock `"chart.js"` with a lightweight fake constructor in tests covering `<Chart />` (see `test/helpers/fakeChartJs.ts` in the repository for an example).
- Components read `exitMs()` as `0` automatically when `window.matchMedia` is absent in jsdom, so `Modal`, `ConfirmDialog`, and `DataTable` exit cleanly without lingering timers.

## Developing `power-kit` locally

Requirements: **Node.js `>=24 <25`** and **pnpm `10.18.0`**.

```powershell
git clone https://github.com/TC-Program-Integration/power-kit.git
cd power-kit
pnpm install
pnpm check
```

`pnpm check` runs the full CI verification pipeline:

| Script | Check |
|---|---|
| `pnpm format:check` | Prettier formatting across the repo |
| `pnpm lint` | ESLint (`@eslint/js`, `typescript-eslint`, `jsx-a11y`, `react-hooks`, `jsdoc`) |
| `pnpm type-check` | `tsc --noEmit` on both source (`tsconfig.json`) and tests (`test/tsconfig.json`) |
| `pnpm test:coverage` | Vitest unit suite + V8 coverage (`test/unit/...`) + `pnpm build` pack check in CI |

## Code conventions enforced by tests

Automated tests (`test/unit/conventions.test.ts` and `test/unit/file-length.test.ts`) enforce these architectural rules across every PR:

- **175-line limit**: no source, test, tool, or style file may exceed 175 lines — split into focused modules.
- **Doc comments**: every exported function, class, interface, and type must carry JSDoc comments (`eslint-plugin-jsdoc`).
- **Module isolation**: `core/` cannot import React or UI modules; `schema-dsl/` cannot import `core/`, `ui/`, React, `Xrm`, or Node APIs.
- **No unsafe HTML or inline styles**: markup must be JSX and styles must live in `.css` stylesheets (`no style={}`, no HTML string concatenation, no `dangerouslySetInnerHTML`, no manual DOM element creation in `ui/`).
- **Public repository hygiene**: never commit tenant URLs, internal environment identifiers, email addresses, or secrets.

## Releasing (maintainers)

Publishing to npm uses OpenID **trusted publishing** from GitHub Actions (`.github/workflows/publish.yml`), requiring no stored npm token:

```powershell
pnpm version patch   # or minor / major: updates package.json, commits, and creates annotated tag
git push --follow-tags
```

GitHub runs `pnpm check` and publishes `@tc-program-integration/power-kit` to npm. Published npm versions are immutable; fixes ship as the next version.
