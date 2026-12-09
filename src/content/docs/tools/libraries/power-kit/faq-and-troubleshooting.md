---
title: "FAQ & troubleshooting"
sidebar:
  label: "FAQ & troubleshooting"
---

> **For:** resolving common TypeScript, bundler, `Xrm`, styling, and upgrade questions when using `@tc-program-integration/power-kit`.

## Do I need `@core` / `@ui` aliases? (`v2.5.0` vs. `v2.5.1+`)

- **`v2.5.1+` (current)**: **No.** Internal cross-layer imports in `ui/` were switched to relative paths, so importing `@tc-program-integration/power-kit/core`, `@tc-program-integration/power-kit/ui`, and `@tc-program-integration/power-kit/schema-dsl` works out of the box with standard `tsconfig.json`, `esbuild`, and `Vite`.
- **`v2.5.0` (previous)**: Required mapping `@core` in `tsconfig.json` and your bundler because six `ui/` files imported `@core`. Upgrade to `^2.5.1` to drop that requirement.

## `Cannot find module 'chart.js'` or `react-big-calendar`?

`react`, `react-dom`, `chart.js`, `react-big-calendar`, and `@types/xrm` are all declared as **optional** peer dependencies in `v2.5.1+`.
- If you only use `/core` or `/schema-dsl`, you do not need any UI peers.
- If a page imports `<Chart />`, install `chart.js`.
- If a page imports `<SchedulerCalendar />`, install `react-big-calendar` (and `@types/react-big-calendar`).

## Why does the Save button stay disabled on `<SaveBar />`?

`useSaveBar()` starts in `"loading"` phase intentionally so users cannot click **Save** before async metadata (`Metadata.columnOptions`, lookups, existing record values) finishes loading. Call `bar.ready()` inside `useEffect` once initial loading completes (even on static forms with zero network calls), or call `bar.loadFailed(error)` on error.

## CSS tokens (`--pp-*`) or custom styles don't override kit defaults

`esbuild` and `Vite` order bundled CSS according to **import order**. Always import your page's custom stylesheet **after** all `@tc-program-integration/power-kit/ui` imports:

```tsx
import { Page, Field } from "@tc-program-integration/power-kit/ui";
import "./page.css"; // overrides --pp-accent, --pp-chart-1, etc. cleanly
```

## `"The Power Apps client API (Xrm) is not available"`

Dataverse web resources access `Xrm` in one of three ways checked by `getXrm()`:
1. **Form command script** (`window.Xrm` directly available).
2. **Modal iframe dialog** opened via `Xrm.Navigation.navigateTo` (reads `window.parent.Xrm`).
3. **Full-page navigation web resource** (`target: 1`) — must include `<script src="../ClientGlobalContext.js.aspx"></script>` in the HTML `<head>` so `window.GetGlobalContext()` exists for the built-in same-origin Web API client.

Wait to call `mountPage()` / `getXrm()` outside Power Apps without a mock; in local dev or Vitest, stub `window.Xrm` first (see [Recipes](/docs/tools/libraries/power-kit/recipes/#recipe-5-local-browser-preview-without-a-live-dataverse-org) and [Testing](/docs/tools/libraries/power-kit/testing-and-contributing/)).

## Does the UI kit work under strict Content Security Policy (CSP)?

Yes. Every `ui/` component is built with strict React JSX markup and sibling `.css` stylesheets—zero `style={...}` props, zero inline `<style>` injection, zero `dangerouslySetInnerHTML`, and zero dynamic `eval`.

## How do I keep web resource bundle sizes small?

- Enable `minify: true` and `"process.env.NODE_ENV": '"production"'` in `esbuild` so React strips dev warnings.
- Never bundle `Chart` or `SchedulerCalendar` into simple dialog pages unless that page actually renders a chart or scheduler—each page's entry point tree-shakes down to only what it imports.
- Keep `schema-dsl` strictly inside Node build scripts (`schema/`), never importing it in browser web resources.

## Vite 8 CSS minifier error on `::picker(select)`?

Vite 8 enables LightningCSS minification by default, which rejects the modern customizable-`<select>` selector `::picker(select):not(:popover-open)` inside `@tc-program-integration/power-kit/ui`. If your app builds with Vite 8, install `esbuild` as a dev dependency and set `build: { cssMinify: "esbuild" }` in `vite.config.ts`.
