---
title: "Change the power-kit"
---

> **For:** anyone whose project needs something new or fixed in the core (`@core`), the UI kit
> (`@ui`) or the schema builders (`@schema-dsl`). **Needs:** a checkout of the starter beside your
> project, and for the publish step, a member of the npm organization. **Result:** the change is in
> a published version of `@tc-program-integration/power-kit`, and your project uses it.

The core, the UI kit and the schema builders are one npm package, `@tc-program-integration/power-kit`.
Its only source is the starter's `packages/power-kit/`. A project installs it from npm, like React,
and never changes it. So a change always takes the same road, even when only one project needs it
today:

```mermaid
flowchart LR
  s["1. Starter<br/>packages/power-kit<br/>change, test, pull request"] --> r["2. Release<br/>pnpm version, push the tag,<br/>publish to npm"]
  r --> u["3. Your project<br/>pnpm kit:update"]
  u --> f["4. Your feature<br/>uses it"]
```

:::caution
Do not build it in your project first. There is no `src/core`, `src/ui` or `src/schema-dsl` in a
project any more, and a copy or a patch of the package in `node_modules` is lost at the next
install. A test fails on both (see [The safeguards](#the-safeguards)).
:::

## 1. Make the change in the starter

On a branch of the starter:

1. Change or add the code in `packages/power-kit/` (`core/`, `ui/` or `schema-dsl/`), following
   [the conventions](/docs/guide/8-reference/project/conventions/). A new UI component follows
   [add a UI component](/docs/guide/4-build/add-a-ui-component/).
2. Test it: a unit test in `test/unit/core/`, `test/unit/ui/` or `test/unit/schema-dsl/`.
3. A component also gets a panel in the example feature's showcase (`src/features/quick-task/page/showcase/`)
   and a row in [UI components](/docs/guide/8-reference/web-resources/ui-components/) or
   [UI components (data)](/docs/guide/8-reference/web-resources/ui-components-data/); a core function
   gets its row in [Core API](/docs/guide/8-reference/web-resources/core-api/).
4. `pnpm check`, then open a pull request and merge it.

## 2. Release and publish

In the starter, on `main` with the change merged:

```powershell
pnpm version minor                                          # or patch for a fix; runs the upgrade check
git push --follow-tags                                      # the kit and its v* tag
pnpm --filter @tc-program-integration/power-kit publish     # asks for your npm two-step code
npm view @tc-program-integration/power-kit version          # the new version
```

`pnpm version` gives the package the starter's version, so the kit and the package always share
a number. Details in [release](/docs/guide/6-ship/release/#4-in-the-starter-publish-the-kit-package).
A published version cannot be changed: a mistake is fixed with the next version.

## 3. Take it in your project

```powershell
pnpm kit:update ..\Power-Platform-Starter
pnpm install
pnpm check
```

`kit:update` sets the package's new version in `package.json` (and updates the other kit files);
`pnpm install` fetches it from npm. See [update the kit](/docs/guide/7-maintain/update-the-kit/).

## 4. Use it

Import it by its short name, as anything else of the kit:

```ts
import { NewThing } from "@ui";
```

Commit the update and the feature that uses it on the same branch of your project.

## The safeguards

Every project runs `test/unit/power-kit-boundary.test.ts` (a kit file) with `pnpm check`. It fails when:

| What it finds | What to do instead |
|---|---|
| a `src/core`, `src/ui` or `src/schema-dsl` folder | move the code to the starter's `packages/power-kit/` (step 1) |
| the package installed from `file:`, `link:`, git or a workspace (anything but a published version) | publish it (step 2), then `pnpm kit:update` |
| a pnpm patch or override of the package | make the fix in the starter (step 1) |
| an import that reaches into `node_modules/@tc-program-integration/...` | import from `@core`, `@ui` or `@schema-dsl` |

The pull request template asks the same question, and `kit:push` never sends the package: it is not
a file of your project ([send kit changes back](/docs/guide/7-maintain/send-kit-changes-back/)
covers the kit files that are).

**Next:** [update the kit](/docs/guide/7-maintain/update-the-kit/).
