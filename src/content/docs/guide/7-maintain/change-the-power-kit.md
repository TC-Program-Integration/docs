---
title: "Change the power-kit"
---

> **For:** anyone whose project needs something new or fixed in the core (`@core`), the UI kit
> (`@ui`), the schema builders (`@schema-dsl`) or flowkit (`flowkit`, for the flows). **Needs:** a
> checkout of the starter beside your project, and for the publish step, a maintainer of the npm
> organization and of the PyPI project. **Result:** the change is in a published version of
> `@tc-program-integration/power-kit` or `power-flowkit`, and your project uses it.

The core, the UI kit and the schema builders are one npm package, `@tc-program-integration/power-kit`.
Its only source is the starter's `packages/power-kit/`. flowkit is the Python package `power-flowkit`,
imported as `flowkit`; its only source is the starter's `packages/flowkit/`. A project installs them
from npm and PyPI, like React, and never changes them. So a change always takes the same road, even
when only one project needs it today:

```mermaid
flowchart LR
  s["1. Starter<br/>packages/power-kit or packages/flowkit<br/>change, test, pull request"] --> r["2. Release<br/>pnpm version, push the tag,<br/>publish to npm and PyPI"]
  r --> u["3. Your project<br/>pnpm kit:update"]
  u --> f["4. Your feature<br/>uses it"]
```

:::caution
Do not build it in your project first. There is no `src/core`, `src/ui`, `src/schema-dsl` or
`flows/lib/flowkit` in a project any more, and a copy or a patch of a package in `node_modules` or
`.venv` is lost at the next install. A test fails on both (see [The safeguards](#the-safeguards)).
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
4. For flowkit: change or add the helper in `packages/flowkit/src/flowkit/`, with a test in the
   matching folder of `packages/flowkit/tests/` and a row in the
   [flowkit reference](/docs/guide/8-reference/flows/flowkit/).
5. `pnpm check`, then open a pull request and merge it.

## 2. Release and publish

In the starter, on `main` with the change merged:

```powershell
pnpm version minor                                          # or patch for a fix; runs the upgrade check
git push --follow-tags                                      # the kit and its v* tag
pnpm --filter @tc-program-integration/power-kit publish     # asks for your npm two-step code
npm view @tc-program-integration/power-kit version          # the new version
uv build --package power-flowkit --clear -o packages/flowkit/dist   # the flowkit wheel and source
uv publish packages/flowkit/dist/*                          # asks for your PyPI token
```

`pnpm version` gives both packages the starter's version, so the kit and the packages always share
a number. Details in [release](/docs/guide/6-ship/release/#4-in-the-starter-publish-the-kit-packages).
A published version cannot be changed: a mistake is fixed with the next version.

## 3. Take it in your project

```powershell
pnpm kit:update ..\Power-Platform-Starter
pnpm install
uv sync
pnpm check
```

`kit:update` sets the power-kit's new version in `package.json` and pins `power-flowkit` at it in
`pyproject.toml` (and updates the other kit files); `pnpm install` fetches the first from npm, `uv sync`
the second from PyPI. See [update the kit](/docs/guide/7-maintain/update-the-kit/).

## 4. Use it

Import it by its short name, as anything else of the kit:

```ts
import { NewThing } from "@ui";
```

```python
from flowkit import new_helper
```

Commit the update and the feature that uses it on the same branch of your project.

## The safeguards

Every project runs `test/unit/power-kit-boundary.test.ts` and `test/unit/flowkit-boundary.test.ts`
(kit files) with `pnpm check`. They fail when:

| What it finds | What to do instead |
|---|---|
| a `src/core`, `src/ui` or `src/schema-dsl` folder | move the code to the starter's `packages/power-kit/` (step 1) |
| the package installed from `file:`, `link:`, git or a workspace (anything but a published version) | publish it (step 2), then `pnpm kit:update` |
| a pnpm patch or override of the package | make the fix in the starter (step 1) |
| an import that reaches into `node_modules/@tc-program-integration/...` | import from `@core`, `@ui` or `@schema-dsl` |
| a `flows/lib/flowkit` or `flows/templates` folder | move the code to the starter's `packages/flowkit/` (step 1) |
| a `lib.flowkit` import under `flows/` | import from `flowkit` |
| `power-flowkit` not pinned as `power-flowkit==x.y.z`, or taken from a path, git or another index (`[tool.uv.sources]`) | publish it (step 2), then `pnpm kit:update` |

The pull request template asks the same question, and `kit:push` never sends the package: it is not
a file of your project ([send kit changes back](/docs/guide/7-maintain/send-kit-changes-back/)
covers the kit files that are).

**Next:** [update the kit](/docs/guide/7-maintain/update-the-kit/).
