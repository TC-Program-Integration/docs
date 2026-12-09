---
title: "Start a new project"
---

> **For:** whoever creates a new project from the starter. **Needs:** a laptop set up as in
> [install](/docs/internal/guide/2-set-up/01-install/), and access to the dev environment. **Result:** a project of your
> own, linked to the starter's kit, green on every check, with your access in dev confirmed.
> Once per project.

```mermaid
flowchart LR
  a["1. Publisher, prefix,<br/>solution in dev"] --> b["2. Get the starter<br/>release zip or clone"]
  b --> c["3. setup.cmd,<br/>record the kit"]
  c --> d["4. Your settings<br/>name, prefix, solution"]
  d --> e["5. First green run<br/>+ pnpm dv:access"]
  e --> f["6. Example feature,<br/>git"]
```

*The six steps below.*

## 1. Choose the publisher and create the solution in dev

Every component you add to Dataverse belongs to a **publisher**, whose **prefix** starts every
custom name (`pidev_...`). Use your team's existing publisher when there is one:

```powershell
pnpm dv:q tools/queries/publishers.xml
```

(Run it from any project made from the starter, or after step 3.) Note the publisher's
`uniquename` (no spaces), `customizationprefix` and `customizationoptionvalueprefix`. If there is
none, create one with the solution below (**New publisher**: display name, name, a prefix of 2 to
8 lowercase characters, a choice value prefix).

Then create the project's solution in **dev**:

1. [https://make.powerapps.com](https://make.powerapps.com) → pick the dev environment (top right) → **Solutions** →
   **New solution**.
2. A display name and a name (for example `SiteVisits`), the publisher above, version `1.0.0.0`.
3. Create it. Every table, column, web resource and flow of the project goes in this solution.

## 2. Get the starter

You need two folders side by side: **the starter**, kept untouched (later kit updates come from
it), and **your project**, a copy of it.

| From | Do |
|---|---|
| the starter's release zip (from its GitHub Releases page; ask your mentor for the link) | unzip it to `..\pp-starter-react`, then copy that folder to `..\my-project` |
| a clone of the starter's repository | `git clone <starter repository> pp-starter-react`, then copy it without its git history: `robocopy pp-starter-react my-project /E /XD .git` |

The release zip has been through every check (`pnpm release`), so prefer it. Keep the project out
of OneDrive and out of paths with `(` `)`.

## 3. Install and record the kit

In the project folder, before changing any file:

```powershell
.\setup.cmd                              # packages and offline tests, as in install
pnpm kit:update ..\pp-starter-react      # records which kit version your project starts from
pnpm install                             # the power-kit from npm (see below)
pnpm kit:status                          # "Kit <version> from pp-starter-react. 0 kit file(s) differ from it"
```

The **kit** is the part every project shares with the starter. The core, the UI kit and the schema
builders are the npm package `@tc-program-integration/power-kit`, and flowkit is the Python package
`power-flowkit`: their sources are the [power-kit](https://github.com/TC-Program-Integration/power-kit) and [power-flowkit](https://github.com/TC-Program-Integration/power-flowkit) repositories, `pnpm install` and `uv sync` take
them from npm and PyPI at the versions the starter uses. A project
never changes them: see [change the power-kit](/docs/internal/guide/7-maintain/change-the-power-kit/). The rest
of the kit (the flow build, `tools/`, the test helpers, the configs) stays copied in your project, and
`kit.json` records the version of each file, so a later `pnpm kit:update` brings in the starter's
fixes without losing your changes. That is why this first update runs before any edit: apart from
the package, it only records. Later updates:
[update the kit](/docs/internal/guide/7-maintain/update-the-kit/). What the kit is for:
[how the project works](/docs/internal/guide/1-learn/02-how-the-project-works/#the-shared-kit).

The other way round, a kit file you fix in your project can go back to the starter as a pull request
(`pnpm kit:push --pr`, optionally from a `pre-push` hook). Set it up, and list the files that are only
yours under `exclude`, with [send kit changes back](/docs/internal/guide/7-maintain/send-kit-changes-back/).

## 4. Your settings

| File | Set |
|---|---|
| `package.json` | `name` and `description` |
| `webresources.config.mjs` | `prefix`: the publisher's prefix |
| `flows/solution.json` | `uniqueName` and `displayName` (the solution from step 1), `publisher` (the publisher's **unique name**), `publisherDisplayName`, `prefix`, `optionPrefix` |

A `flows/solution.json` with the settings filled in (made-up names):

```json
{
  "uniqueName": "pidev_callbacks",
  "displayName": "Callbacks",
  "publisher": "pidev_publisher",
  "publisherDisplayName": "Example publisher",
  "prefix": "pidev",
  "optionPrefix": 10000,
  "version": "1.0.0.0"
}
```

Every setting is described in [configuration](/docs/internal/guide/8-reference/project/configuration/).

## 5. First green run, and your access

Sign in to dev if you have not ([install, step 3](/docs/internal/guide/2-set-up/01-install/#3-sign-in-to-dataverse-with-pac)), then:

```powershell
pnpm check              # format, lint, types, tests, flow checks, docs build
pnpm test:dataverse     # the example feature's tables exist in dev
pnpm build              # dist/, webresources.links.xml, dist/deploy.json
pnpm dv:access          # your user, roles, the publisher and the solution
```

`pnpm dv:access` reads dev through pac and prints one line per check: `ok`, `NO`, or `?` when it could not read (the line says why). It also lists your teams.

| Check | Fix when it says NO |
|---|---|
| your user exists and is enabled | ask the environment's admin to add you |
| you have **System Customizer** (directly or through a team) | ask the admin for the role; other roles: `--roles "System Customizer,Basic User"` |
| the publisher with your `prefix` exists | check `prefix` in `webresources.config.mjs` (step 4) |
| the solution named in `flows/solution.json` exists | check `uniqueName` (step 4), or create the solution (step 1) |

All of it passes before you write any code; if not, see
[troubleshooting](/docs/internal/guide/9-help/troubleshooting/). Checking someone else's access:
[deploy, before you start](/docs/internal/guide/6-ship/deploy/#before-you-start).

## 6. The example feature, and git

`quick-task` is a working feature: a command that opens a React dialog creating a task regarding
the current record. Its page also has a "Component showcase" under the form, which shows every
UI kit component with sample data. Read it once (its `config.ts`, then `QuickTaskPage.tsx`), then
keep it as a reference or remove it:

- delete `src/features/quick-task/`, `test/unit/quick-task.test.tsx`, `test/e2e/quick-task.spec.ts`;
- remove `"quick-task"` from `features` and from `buttons` in `webresources.config.mjs`.

The `flows/examples/` folder is never built by default and can stay.

Put the project under version control:

```powershell
git init
pnpm install            # now that there is a .git folder, this installs the git hooks
git add .
git commit -m "Start from the Power Platform starter"
```

The hooks run on your laptop: before a commit, the staged files are formatted and linted; before a
push, `pnpm check` runs. CI runs the same checks on every push
([test and check](/docs/internal/guide/4-build/test-and-check/)). `.gitignore` already leaves out `node_modules/`,
build output (`dist/`, `flows/out/`), test results and the files setup writes.

**Next:** [your first feature](/docs/internal/guide/3-first-feature/first-feature/) · [build a feature](/docs/internal/guide/4-build/build-a-feature/) ·
[deploy your first solution](/docs/internal/guide/6-ship/deploy/01-first-time/)
