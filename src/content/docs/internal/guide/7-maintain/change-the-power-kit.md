---
title: "Change the power-kit"
---

> **For:** anyone whose project needs something new or fixed in the core (`@core`), the UI kit
> (`@ui`), the schema builders (`@schema-dsl`) or flowkit (`flowkit`, for the flows). **Needs:** a
> checkout of the package's repository, and for the release step, the right to push a tag there. **Result:** the
> change is in a published version of `@tc-program-integration/power-kit` or `power-flowkit`, and your project uses it.

Two packages, each in its own public repository:

| Package | What it is | Source | Registry |
|---|---|---|---|
| `@tc-program-integration/power-kit` | the core, the UI kit and the schema builders | [power-kit](https://github.com/TC-Program-Integration/power-kit) | npm |
| `power-flowkit` (imported as `flowkit`) | the library the flows are written with | [power-flowkit](https://github.com/TC-Program-Integration/power-flowkit) | PyPI |

The starter and every project install them from npm and PyPI, like React, and never change them. So a change always
takes the same road, even when only one project needs it today:

```mermaid
flowchart LR
  s["1. power-kit or power-flowkit<br/>change, test, pull request"] --> r["2. Release<br/>push a version tag:<br/>GitHub publishes"]
  r --> t["3. Starter<br/>uses the new version"]
  t --> u["4. Your project<br/>pnpm kit:update"]
  u --> f["5. Your feature<br/>uses it"]
```

:::caution
Do not build it in your project first. There is no `src/core`, `src/ui`, `src/schema-dsl` or
`flows/lib/flowkit` in a project any more, and a copy or a patch of a package in `node_modules` or
`.venv` is lost at the next install. A test fails on both (see [The safeguards](#the-safeguards)).
:::

## 1. Make the change

**The core, the UI kit, the schema builders:** on a branch of power-kit (`pnpm install` once):

1. Change or add the code in `core/`, `ui/` or `schema-dsl/`, following
   [the conventions](/docs/internal/guide/8-reference/project/conventions/). A new UI component follows
   [add a UI component](/docs/internal/guide/4-build/add-a-ui-component/).
2. Test it: a unit test in `test/unit/core/`, `test/unit/ui/` or `test/unit/schema-dsl/`.
3. `pnpm check`, then open a pull request; CI runs the same checks. Merge it.

**flowkit:** on a branch of power-flowkit (`uv sync` once):

1. Change or add the helper in `src/flowkit/`, with a test in the matching folder of `tests/`.
2. Run the checks (`uv run black --check .`, `uv run ruff check .`, `uv run pyright`, then the tests; the README
   lists them), then open a pull request; CI runs the same checks. Merge it.

## 2. Release

Each repository has its own version and tag. On `main` with the change merged:

```powershell
# power-kit
pnpm version patch                                   # or minor for an addition
git push --follow-tags                               # GitHub checks, then publishes to npm
npm view @tc-program-integration/power-kit version   # a few minutes later: the new version

# power-flowkit
uv version --bump patch                              # or minor
git commit -am "x.y.z"; git tag -a vx.y.z -m x.y.z  # the version uv printed; annotated, so it is pushed
git push --follow-tags                               # GitHub checks, then publishes to PyPI
(irm https://pypi.org/pypi/power-flowkit/json).info.version
```

The **Publish** workflow of each repository runs every check, then publishes with trusted publishing (npm and PyPI
trust that workflow, so no token is stored). A published version cannot be changed: a mistake is fixed with the next
version.

## 3. Use it in the starter

On a branch of the starter, raise the versions it uses: `"@tc-program-integration/power-kit": "^x.y.z"` in
`package.json` and `"power-flowkit==x.y.z"` in `pyproject.toml`, then `pnpm install` and `uv sync`. A new component
also gets a panel in the example feature's showcase (`src/features/quick-task/page/showcase/`) and a row in
[UI components](/docs/tools/libraries/power-kit/ui-forms-and-layout/) or
[UI components (data)](/docs/tools/libraries/power-kit/ui-data-and-dialogs/); a core function gets its row in
[Core API](/docs/tools/libraries/power-kit/core-api/), a flowkit helper in the
[flowkit reference](/docs/tools/libraries/power-flowkit/). `pnpm check`, merge, and release the kit
([release](/docs/internal/guide/6-ship/release/)).

## 4. Take it in your project

```powershell
pnpm kit:update ..\Power-Platform-Starter
pnpm install
uv sync
pnpm check
```

`kit:update` copies the starter's power-kit range into `package.json` and its `power-flowkit` pin into
`pyproject.toml` (and updates the other kit files); `pnpm install` fetches the first from npm, `uv sync`
the second from PyPI. See [update the kit](/docs/internal/guide/7-maintain/update-the-kit/). A project that cannot wait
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
| a `src/core`, `src/ui` or `src/schema-dsl` folder | move the code to the power-kit repository (step 1) |
| the package installed from `file:`, `link:`, git or a workspace (anything but a published version) | publish it (step 2), then use the published version |
| a pnpm patch or override of the package | make the fix in power-kit (step 1) |
| an import that reaches into `node_modules/@tc-program-integration/...` | import from `@core`, `@ui` or `@schema-dsl` |
| a `flows/lib/flowkit` or `flows/templates` folder | move the code to the power-flowkit repository (step 1) |
| a `lib.flowkit` import under `flows/` | import from `flowkit` |
| `power-flowkit` not pinned as `power-flowkit==x.y.z`, or taken from a path, git or another index (`[tool.uv.sources]`) | publish it (step 2), then pin the published version |

The pull request templates ask the same question, and `kit:push` never sends the packages: they are not
files of your project ([send kit changes back](/docs/internal/guide/7-maintain/send-kit-changes-back/)
covers the kit files that are).

**Next:** [update the kit](/docs/internal/guide/7-maintain/update-the-kit/).
