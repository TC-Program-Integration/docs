---
title: "Commands"
---

> **Reference.** Every command of the project, its options and what it needs. Run them from the
> project folder. Which command to run when is in the guides; this page has the exact forms.

`[x]` is optional, `<x>` is a value you give. "Needs" lists what must be installed besides Node and
pnpm.

## Set up

| Command | Does | Needs |
|---|---|---|
| `setup.cmd` | One-time laptop setup. Installs only what is missing (Scoop, PowerShell 7, Git, gh, Node, pnpm, uv, Python, pac, XrmToolBox), then the packages and the Python tools, team XrmToolBox plugins, then runs the offline tests. Safe to run again: what works is left alone. Starts `setup.ps1` with the execution policy bypassed for that window only, explains each failure, and writes `setup.log`. | Windows |
| `pnpm xrm` | launches XrmToolBox after checking for and updating the team's plugins | Windows |
| `setup.cmd -SkipBrowser` | the same, without downloading Chromium; Edge runs the browser tests | Windows |
| `setup.cmd -Clean` | when Node or pnpm are mixed up (not Node 24, pnpm does not run, nvm blocking tools), clears nvm and scoop's Node and pnpm without asking, then installs Node 24 and pnpm with scoop. Without `-Clean`, setup lists the problems and asks first. | Windows |
| `setup.cmd -Doctor` | checks the laptop and the project without installing or changing anything; writes `doctor-report.txt` to send to whoever helps you | Windows |
| `tools\xrmtoolbox\install.cmd [-Force] [-Zip <zip>] [-PluginsFolder <dir>]` | installs or updates the team's [XrmToolBox tools](/docs/internal/guide/8-reference/tools/overview/#install-or-update-them). Close XrmToolBox first. | Windows |
| `pnpm install` | installs the packages and the git hooks (`prepare`) | |
| `uv sync` | creates `.venv` with the Python tools from `pyproject.toml` and `uv.lock`: Black, Ruff and Pyright for `flows/` | uv |

## Write code

| Command | Does | Needs |
|---|---|---|
| `pnpm new:feature <name> ["Title"] ["Titre"]` | creates `src/features/<name>/` from `tools/templates/feature/` (with bilingual `{ en, fr }` titles, labels and validation rules), its tests `test/unit/<name>.test.tsx` and `test/e2e/<name>.spec.ts`, and adds it to `features` in `webresources.config.mjs`. `<name>` is kebab-case (`site-visit`). It does not add a button. | |
| `pnpm dev` | starts together, in one terminal: the preview (`http://localhost:5600`) and the docs website (`http://localhost:5173`). Each output line is marked with its name. Ctrl+C stops both. Run the unit tests with `pnpm test` (or `pnpm test:watch` in its own terminal). | uv |
| `pnpm dv:preview [feature] [--port <n>] [--data <file>]` | the preview alone: every feature on mock data, rebuilt and reloaded on save; `/?feature=<name>` switches. Default port 5600, default data `tools/preview/mock-data.json`. Writes are logged, never sent. | |
| `pnpm watch` | rebuilds `dist/` on save, without format, lint or type checks | |
| `pnpm first-feature:check [name] [--web \| --flow] [--table <table>]` | checks the [first-feature exercise](/docs/internal/guide/3-first-feature/first-feature/): `--web` checks part 1 only (dialog, `CharCounter`, web checks, tests and build), `--flow` checks part 2 only (alert flow, flow checks and `flows:build`, without needing part 1), and neither checks both. `--table <table>` overrides the expected logical table name (default: `config.ts`, else `<prefix>_callbackrequest` from `flows/solution.json`). Prints `READY` or what is left. Default name `callback-request`. | Edge (unless `--flow`), uv (unless `--web`) |

## Schema

Tables, columns, choices, relationships and keys written in TypeScript: [Define the schema](/docs/internal/guide/4-build/define-the-schema/).

| Command | Does | Needs |
|---|---|---|
| `pnpm schema:init [--key <key>]` | creates `schema/` from `tools/templates/schema/`: `project.ts` (prefix from `flows/solution.json`, a new project id, a solution of its own), one example table and `index.ts`. Refuses when `schema/` exists. `<key>` defaults to the project folder's name. | |
| `pnpm schema:build [--no-type-check]` | type-checks, checks `schema/` and writes `dist/schema.json` for the Schema as Code tool. Prints each problem as `error path: message` or `warning path: message`; errors stop it. Does nothing in a project without `schema/`. Unlike `pnpm build` it doesn't clear `dist/`. | |

`pnpm build` also writes `dist/schema.json`, after the web resources.

## Check

| Command | Does | Needs |
|---|---|---|
| `pnpm check` | every check CI runs except the browser tests: `check:web` and `check:flows`. CI runs it on every pull request. | uv |
| `pnpm check:web` | `format:check`, `lint`, `type-check`, `test:coverage` | |
| `pnpm check:flows` | `format:flows:check`, `lint:flows`, `type-check:flows`, `test:flows` | uv |
| `pnpm format` / `pnpm format:check` | Prettier (`.prettierrc.json`, width 120) rewrites / only checks the web code, tools and config files | |
| `pnpm lint` / `pnpm lint --fix` | ESLint (`eslint.config.mjs`) on `src/`, `test/` and `schema/` `.ts`/`.tsx`, and on `tools/` `.mjs`/`.js` (without type information): strict type-aware rules, React hooks rules, JSX accessibility, a doc comment on every function, class, method, interface and type in `src/`. `pnpm lint --fix` fixes what it can. | |
| `pnpm type-check` | TypeScript on `src/` (browser types), then on `test/` and the configs (Node types), then on the docs site's `docs/theme/` | |
| `pnpm test` | unit and component tests (`test/unit/**/*.test.{ts,tsx}`) | |
| `pnpm test:watch` | the same, rerun on save | |
| `pnpm test:coverage` | unit tests with V8 coverage; fails below the floor in `vitest.config.mts`; report in `test/.coverage/` | |
| `pnpm test:e2e` | browser tests (`test/e2e/`) on a preview with `test/fixtures/mock-data.json`, port 5655 | Edge |
| `pnpm check:all` | `check` and the browser tests (`test:e2e`): everything CI runs | Edge, uv |

Git hooks (installed by `pnpm install`): **pre-commit** runs lint-staged (`--max-arg-length 4000`, so a
commit with many files works on Windows): ESLint `--fix` and Prettier on the staged web files, Black
and Ruff `--fix` on staged Python; **pre-push** runs `node tools/kit.mjs hook`,
`pnpm format:check` and `pnpm lint`. CI runs every check (the browser tests too) on each pull request and on
main, and `pnpm check` runs them locally. The checks are explained in [The checks](/docs/internal/guide/4-build/test-and-check/02-the-checks/).

## Build

| Command | Does | Needs |
|---|---|---|
| `pnpm build` | runs `format`, `lint`, `type-check` (an error stops it), then builds every feature of `webresources.config.mjs` into `dist/<prefix>_<feature>_` (`command.js`, `page.js`, `page.html`, `page.css`, and each image of the feature's `images/` folder under its own name). Prints each web resource name and each command library's `Library` and `Function`. Ends by writing [`webresources.links.xml` and `dist/deploy.json`](/docs/internal/guide/8-reference/project/configuration/#files-the-build-writes) and warning about any wrong `buttons` entry. | |
| `pnpm build --minify` | the same with minified scripts: `page.js` drops from about 730 KB to about 240 KB for the example feature. Stack traces are harder to read. | |

## Dataverse (pac, read-only)

These run FetchXML through `pac org fetch` with the pac profile you are signed in with. They only
read and never handle a password. Rules: [access and security](/docs/internal/guide/9-help/access-and-security/).
`--env <url>` uses another environment than pac's active one.

| Command | Does | Needs |
|---|---|---|
| `pnpm dv:q <file.xml \| "<fetch>…</fetch>"> [--env <url>]` | runs a query and prints the rows; also saves them to `tools/.out/last-query.txt`. A `top` attribute is turned into `count`. Ready-made queries: `tools/queries/*.xml`. | pac |
| `pnpm dv:pull <table> --columns a,b [--records <n>] [--into <mock.json>] [--name-field <c>] [--id-field <c>] [--env <url>]` | reads the table's entity set and the options of its choice columns, prints a `config.ts` block, saves `tools/.out/pull-<table>.json`. `--records` also takes n rows (check them for personal data). `--into` adds the table and choices to that mock data file. `--id-field` defaults to `<table>id` (activities such as `task` use `activityid`). | pac |
| `pnpm dv:access [email] [--roles "A,B"] [--env <url>]` | checks a user (default: you): exists, enabled, has the roles directly or through a team (default `System Customizer`), and the project's publisher and solution exist | pac |
| `pnpm dv:verify [--flows] [--env <url>]` | checks that every web resource and button of `dist/deploy.json` and every flow of `flows/out/flows.json` exists, and that the flows are on. `--flows` checks only the flows of `flows/out/flows.json`, without requiring `dist/deploy.json` or web resources. Exits 1 when something is missing. Also warns (without failing) about each environment variable of the project that has no current value, so it runs on its default: set one in each target environment before a release. Cannot see whether a web resource was published. See [Deploy: verify](/docs/internal/guide/6-ship/deploy/#5-verify). | pac |
| `pnpm test:dataverse` | checks every feature's `schema.ts` against the environment | pac |

## Flows

| Command | Does | Needs |
|---|---|---|
| `pnpm flows:build` | runs `format:flows`, `lint:flows`, `type-check:flows`, then `flows/build-all.py`: checks every flow ([checks](/docs/tools/libraries/power-flowkit/expressions-and-checks/#static-checker-check--flowcheckerror)) and writes `flows/out/<key>/flow.json` (once per flow), `flows/out/flows.json` and one `flows/out/<Solution>_<version>.zip` per solution in [`flows/solution.json`](/docs/internal/guide/8-reference/project/configuration/#flowssolutionjson), and adds the built flows to [`flows/flows.links.json`](/docs/internal/guide/8-reference/project/configuration/#flowslinksjson) (only with the default output folder). A problem stops it. | uv |
| `pnpm test:flows` | flow tests (`flows/tests/`, and a project's own tests next to its flows) | uv |
| `pnpm format:flows` / `pnpm format:flows:check` | Black (width 120) formats / only checks `flows/` | uv |
| `pnpm lint:flows` / `pnpm lint:flows --fix` | Ruff on `flows/`: imports, likely bugs, a docstring on every module, class, function and method | uv |
| `pnpm type-check:flows` | Pyright strict on `flows/` | uv |

`uv run python flows/build-all.py` takes these options (defaults from
[`flows/solution.json`](/docs/internal/guide/8-reference/project/configuration/#flowssolutionjson)):

| Option | Default |
|---|---|
| `<folder or flow.py> ...` | every `flows/<name>/flow.py` except `lib`, `examples`, `out`. The solutions then hold only these flows; a solution left empty is skipped with a message |
| `--only-solution <uniquename>` | every solution. Builds only that solution's zip, and the `flow.json` files and `flows.json` entries of its flows |
| `--publisher <uniquename>` / `--publisher-name <text>` / `--publisher-name-fr <text>` | `publisher` / `publisherDisplayName` / `publisherDisplayNameFr` of the home solution |
| `--prefix <prefix>` / `--option-prefix <n>` | `prefix` / `optionPrefix` of the home solution |
| `--solution <uniquename>` / `--solution-name <text>` / `--solution-name-fr <text>` | `uniqueName` / `displayName` / `displayNameFr` of the home solution |
| `--version <a.b.c.d>` | `version` of the home solution |
| `--out <folder>` | `flows/out` |

The overrides change the home solution only; extra solutions keep their values from
`flows/solution.json`. `--only-solution` is the solution filter; `--solution` renames the home one.
Example: `uv run python flows/build-all.py --only-solution MyProjectReminders`.

## Ship

| Command | Does | Needs |
|---|---|---|
| `pnpm deploy:dev [--only <steps>] [--dry-run] [--yes] [--allow-branch]` | deploys the project to its Dataverse dev environment in one command: `schema`, `flows`, `webresources`, `buttons` and `function`, in that order, stopping at the first failure. Then `dv:verify`, then a local tag `deployed/dev/<time>` (never pushed). The steps and the connection come from `deploy.config.json` (below). Refuses a dirty tree, and a branch other than `main` unless `--allow-branch`. Asks first, naming the XrmToolBox connection and the pac org, unless `--yes`. `--only` takes a comma-separated list of those step names. `--dry-run` prints the commands and the target, and runs nothing. A new flow is created once in the XrmToolBox window (Flows as Code, More, Create new flows...): the command only updates existing flows. | XrmToolBox CLI, uv, pac (the org shown), az (function only) |
| `pnpm version patch\|minor\|major` | sets the version in `package.json` and makes a `v<version>` git tag. First runs the upgrade check below; a failing check stops it. | git |
| `release:upgrade-check` (starter only, not sent to projects) | simulates the upgrade a project makes: copies the previous release (highest `v*` tag), records its kit as a project does, updates it from this starter's working tree, then installs and runs `pnpm check` there. Prints a line per step; takes several minutes. `--keep` leaves its temporary folder. | git, uv, Edge |
| `pnpm release` | copies the project to a clean folder, then there: `pnpm install --frozen-lockfile`, `pnpm check`, the browser tests, the build. If all pass, writes `release/<name>-<version>.zip` and `release/<name>-<version>.md` (the notes). Nothing is zipped when a check fails. | uv, Edge |
| `pnpm release --skip-e2e` | the same without the browser tests | uv |
| `pnpm release --no-check` | zip only; the notes say it was not checked | |

`pnpm deploy:dev` reads `deploy.config.json` at the project root. It is git-ignored, because it names your environment:
copy `deploy.config.example.json` and fill it in ([Configuration](/docs/internal/guide/8-reference/project/configuration/#deployconfigjson)).

Pushing a `v*` tag (`git push --follow-tags`) runs `.github/workflows/release.yml`: it checks the
tag matches `package.json`, runs `pnpm release` and attaches the zip and notes to a GitHub
Release. See [Make a release](/docs/internal/guide/6-ship/release/).

## Kit

| Command | Does |
|---|---|
| `pnpm kit:status` | which kit files you changed, and merges left to do |
| `pnpm kit:push <starter folder> [--dry-run]` | in a project: copies the kit files you changed or added into a starter checkout, without overwriting a file the starter changed too (yours goes to `<file>.push-new`). Commits nothing. See [Send kit changes back](/docs/internal/guide/7-maintain/send-kit-changes-back/). |
| `pnpm kit:push [<starter git url>] --pr [--dry-run]` | like `kit:push`, but puts the changes on the branch `kit-push/<project folder>` of the starter's git repo and opens a pull request (needs `starterRepo` in `kit.json`, or env `KIT_STARTER_REPO`, when no URL is given). Run it with `--dry-run` first: only files of every project belong in the kit (`exclude` the rest). [Send kit changes back](/docs/internal/guide/7-maintain/send-kit-changes-back/). |
| `node tools/kit.mjs hook` | the `pre-push` hook, not run by hand: lists kit changes the starter lacks, and with `autopush` sends them (`"pr"`: a pull request, `true`: a local checkout). Running it by hand does the same. |
| `pnpm kit:update <starter folder> [--dry-run] [--base <older starter folder>]` | takes the kit from a newer starter (a checkout or an unzipped release) without losing your changes. `--dry-run` shows what would happen. `--base`, first update only: the starter the project was made from. See [Update the kit](/docs/internal/guide/7-maintain/update-the-kit/). |

## Environment variables

| Variable | Read by | Effect |
|---|---|---|
| `DATAVERSE_URL` | `test:dataverse` | environment to check instead of pac's active one |
| `PAC_CONCURRENCY` | every pac tool | pac processes at once (default 6); set `1` if pac reports locked files |
| `PW_CHANNEL` | `test:e2e` | browser channel instead of Edge (`msedge`), e.g. `chrome` |
| `PW_EXECUTABLE_PATH` | `test:e2e` | path to any Chromium-based browser |
| `CI` | `test:e2e` | when set, always starts a fresh preview server |
| `KIT_STARTER_REPO`, `KIT_STARTER`, `KIT_AUTOPUSH` | `kit:push`, the `pre-push` hook | the starter's git URL, a local starter checkout, and `pr` / `1` to send on every push; override `kit.json` ([Send kit changes back](/docs/internal/guide/7-maintain/send-kit-changes-back/)) |

In PowerShell: `$env:DATAVERSE_URL="https://<org>.crm3.dynamics.com"; pnpm test:dataverse`.

## pac commands you will use

| Command | Does |
|---|---|
| `pac auth create --environment <url>` | signs in to an environment |
| `pac auth list` / `pac auth select --index <n>` / `pac auth delete --index <n>` | lists, picks or removes sign-in profiles |
| `pac org who` | shows the active user and environment |

## Examples

Run these from the project folder. Names and ids are made up.

**Run a saved query, and a short inline one:**

```powershell
pnpm dv:q tools/queries/publishers.xml
pnpm dv:q "<fetch top='5'><entity name='account'><attribute name='name'/></entity></fetch>" --env https://contoso-dev.crm3.dynamics.com
```

**Copy a table's columns and choices into the mock data, and print a `config.ts` block:**

```powershell
pnpm dv:pull pidev_callbackrequest --columns pidev_topic,pidev_priority --into tools/preview/mock-data.json
```

`--records 3` also copies three rows. Check them for personal data before you commit the file.

**Send kit changes back to the starter: look first, then send.** The `--dry-run` run lists what would be copied and changes nothing:

```powershell
pnpm kit:push ..\Power-Platform-Starter --dry-run
pnpm kit:push ..\Power-Platform-Starter
```

**Update the kit from a newer starter, when it is the first update:** `--base` names the starter the project was made from.

```powershell
pnpm kit:update ..\Power-Platform-Starter --dry-run --base ..\Power-Platform-Starter-v1.0.0
pnpm kit:update ..\Power-Platform-Starter --base ..\Power-Platform-Starter-v1.0.0
```

**Make a release.** Run the checks first, then the release, which copies the project to a clean folder and builds the archive there:

```powershell
pnpm check
pnpm release
```
