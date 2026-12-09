---
title: "Maintain the kit and the documentation"
---

> **For:** pulling updates to the shared kit into a project, sending a fix back to the template, and writing or publishing the bilingual documentation.
> **Result:** the shared base stays in sync across projects and the documentation stays accurate.

## 1. Update the kit in a project (`pnpm kit:update`)

When a new version of `Power-Platform-Starter` improves `@core`, `@ui`, `flowkit` or `tools/`:

```powershell
pnpm kit:update ..\Power-Platform-Starter
pnpm check
```

`kit:update` copies only the paths declared in `kit.json`, moves the npm package `@tc-program-integration/power-kit` (the core, the UI kit, the schema builders) to the starter's version and pins the Python package `power-flowkit` (flowkit) at it, without overwriting your features (`src/features/`), your configuration (`webresources.config.mjs`, `flows/solution.json`) or your schema. The documentation is not part of the kit: it lives in the docs repository.

## 2. Send a fix back to the template (`pnpm kit:push`)

If you fix a bug in a tool or a config inside a project:

```powershell
pnpm kit:push ..\Power-Platform-Starter --pr
```

This command opens a branch and a pull request against the template repository, so every project benefits. A fix or an addition to the core, the UI kit or flowkit is made in its package's own repository, [power-kit](https://github.com/TC-Program-Integration/power-kit) or [power-flowkit](https://github.com/TC-Program-Integration/power-flowkit), published, then taken with `kit:update`: the packages are not files of your project ([change the power-kit](/docs/internal/guide/7-maintain/change-the-power-kit/)).

## 3. Write the documentation

The documentation of every project lives in one public repository,
[TC-Program-Integration/docs](https://github.com/TC-Program-Integration/docs), rendered by
[Astro Starlight](https://starlight.astro.build) and published to GitHub Pages on every merge into `main`.

- The pages are in `src/content/docs/`: `guide/` (the shared guide), `tools/` (public open-source tools), unlisted internal project folders under `internal/` (excluded from public sidebar topics, search, and sitemap), and `fr/` (the French version of the same pages, at the same paths).
- Add every new page to its topic's menu in `sidebar.mjs` (the path without `.md`).
- Asides are written `:::note[Title]` ... `:::` (also `:::tip`, `:::caution`, `:::danger`).
- `pnpm check` in the docs repository builds the site and fails on a broken link or `#heading` anchor.

:::caution[The site is public]
Never write an environment address, a record or subscription id, a person's name or email, a key, or how to get access to a system.
:::

Details: [Write the docs](/docs/internal/guide/7-maintain/write-the-docs/) and
[Publish the docs](/docs/internal/guide/7-maintain/publish-the-docs/).
