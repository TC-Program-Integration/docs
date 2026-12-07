---
title: "Change the power-kit"
---

> **For:** anyone whose project needs something new or fixed in the core (`@core`), the UI kit
> (`@ui`), the schema builders (`@schema-dsl`) or flowkit (`flowkit`, for the flows). **Needs:** a
> checkout of the [power-kit repository](https://github.com/TC-Program-Integration/power-kit), and for the
> release step, the right to push a tag there. **Result:** the change is in a published version of
> `@tc-program-integration/power-kit` or `power-flowkit`, and your project uses it.

The core, the UI kit and the schema builders are one npm package, `@tc-program-integration/power-kit`;
flowkit is the Python package `power-flowkit`, imported as `flowkit`. Their only source is the public
[power-kit repository](https://github.com/TC-Program-Integration/power-kit) (`packages/power-kit/` and
`packages/flowkit/`). The starter and every project install them from npm and PyPI, like React, and never
change them. So a change always takes the same road, even when only one project needs it today:

```mermaid
flowchart LR
  s["1. power-kit<br/>change, test, pull request"] --> r["2. Release<br/>pnpm version, push the tag:<br/>GitHub publishes"]
  r --> t["3. Starter<br/>uses the new version"]
  t --> u["4. Your project<br/>pnpm kit:update"]
  u --> f["5. Your feature<br/>uses it"]
```

:::caution
Do not build it in your project first. There is no `src/core`, `src/ui`, `src/schema-dsl` or
`flows/lib/flowkit` in a project any more, and a copy or a patch of a package in `node_modules` or
`.venv` is lost at the next install. A test fails on both (see [The safeguards](#the-safeguards)).
:::

## 1. Make the change in power-kit

On a branch of the power-kit repository (`pnpm install` and `uv sync` once):

1. Change or add the code in `packages/power-kit/` (`core/`, `ui/` or `schema-dsl/`), following
   [the conventions](/docs/guide/8-reference/project/conventions/). A new UI component follows
   [add a UI component](/docs/guide/4-build/add-a-ui-component/).
2. Test it: a unit test in `test/unit/core/`, `test/unit/ui/` or `test/unit/schema-dsl/`.
3. For flowkit: change or add the helper in `packages/flowkit/src/flowkit/`, with a test in the
   matching folder of `packages/flowkit/tests/`.
4. `pnpm check`, then open a pull request; CI runs the same checks. Merge it.

## 2. Release

In power-kit, on `main` with the change merged:

```powershell
pnpm version patch                                   # or minor for an addition: both packages, one tag
git push --follow-tags                               # GitHub checks, then publishes to npm and PyPI
npm view @tc-program-integration/power-kit version   # a few minutes later: the new version
(irm https://pypi.org/pypi/power-flowkit/json).info.version   # the same for flowkit
```

Both packages always share a number. The **Publish** workflow of power-kit runs every check, then
publishes both with trusted publishing (npm and PyPI trust that workflow, so no token is stored).
A published version cannot be changed: a mistake is fixed with the next version.

## 3. Use it in the starter

On a branch of the starter, raise the versions it uses: `"@tc-program-integration/power-kit": "^x.y.z"` in
`package.json` and `"power-flowkit==x.y.z"` in `pyproject.toml`, then `pnpm install` and `uv sync`. A new component
also gets a panel in the example feature's showcase (`src/features/quick-task/page/showcase/`) and a row in
[UI components](/docs/guide/8-reference/web-resources/ui-components/) or
[UI components (data)](/docs/guide/8-reference/web-resources/ui-components-data/); a core function gets its row in
[Core API](/docs/guide/8-reference/web-resources/core-api/), a flowkit helper in the
[flowkit reference](/docs/guide/8-reference/flows/flowkit/). `pnpm check`, merge, and release the kit
([release](/docs/guide/6-ship/release/)).

## 4. Take it in your project

```powershell
pnpm kit:update ..\Power-Platform-Starter
pnpm install
uv sync
pnpm check
```

`kit:update` copies the starter's power-kit range into `package.json` and its `power-flowkit` pin into
`pyproject.toml` (and updates the other kit files); `pnpm install` fetches the first from npm, `uv sync`
the second from PyPI. See [update the kit](/docs/guide/7-maintain/update-the-kit/). A project that cannot wait
for the starter may also raise the same two versions itself, to a published version.

## 5. Use it

Import it by its short name, as anything else of the kit:

```ts
import { NewThing } from "@ui";
```

```python
from flowkit import new_helper
```

Commit the update and the feature that uses it on the same branch of your project.

## The safeguards

Every project, and the starter, runs `test/unit/power-kit-boundary.test.ts` and `test/unit/flowkit-boundary.test.ts`
(kit files) with `pnpm check`. They fail when:

| What it finds | What to do instead |
|---|---|
| a `src/core`, `src/ui` or `src/schema-dsl` folder | move the code to power-kit's `packages/power-kit/` (step 1) |
| the package installed from `file:`, `link:`, git or a workspace (anything but a published version) | publish it (step 2), then use the published version |
| a pnpm patch or override of the package | make the fix in power-kit (step 1) |
| an import that reaches into `node_modules/@tc-program-integration/...` | import from `@core`, `@ui` or `@schema-dsl` |
| a `flows/lib/flowkit` or `flows/templates` folder | move the code to power-kit's `packages/flowkit/` (step 1) |
| a `lib.flowkit` import under `flows/` | import from `flowkit` |
| `power-flowkit` not pinned as `power-flowkit==x.y.z`, or taken from a path, git or another index (`[tool.uv.sources]`) | publish it (step 2), then pin the published version |

The pull request templates ask the same question, and `kit:push` never sends the packages: they are not
files of your project ([send kit changes back](/docs/guide/7-maintain/send-kit-changes-back/)
covers the kit files that are).

**Next:** [update the kit](/docs/guide/7-maintain/update-the-kit/).
