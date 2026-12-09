---
title: "Solution Delta"
---

> **Reference.** [TC-Program-Integration/SolutionDelta](https://github.com/TC-Program-Integration/SolutionDelta) (`v0.5.2` + CLI workflow, MIT license): pushes forms and views changed in a `pac`-unpacked git solution folder to a Dataverse dev/test environment in seconds, without running a full solution export/import.

- **Plugin repository:** [TC-Program-Integration/SolutionDelta](https://github.com/TC-Program-Integration/SolutionDelta)
- **Download / package:** [`SolutionDelta-v0.5.2.zip`](https://github.com/TC-Program-Integration/SolutionDelta/releases/latest) · NuGet ID `TCProgramIntegration.SolutionDelta`
- **Compatibility:** GUI works in upstream XrmToolBox and the fork; CLI workflow (`xtb run solution-delta`) uses [TC-Program-Integration/XrmToolBox](/docs/tools/xrmtoolbox-cli/overview/).

## Why use Solution Delta

Importing a full unpacked Dataverse solution can take minutes or hours and side-effect cloud flow states. When you only edited forms (`src/Entities/<table>/FormXml/<type>/{id}.xml`) or views (`src/Entities/<table>/SavedQueries/{id}.xml`), Solution Delta uses `git diff` against a base commit (`HEAD` by default) to push and publish only those modified records in seconds. It pairs naturally with [Web Resources Manager](/docs/tools/plugins/web-resources-manager/) and [Flows as Code](/docs/tools/plugins/flows-as-code/).

## Guided 4-step UI

Four-step guided workspace (**Choose folder → Check → Review → Push**), with the shared 5-theme header toggle (**Theme** / **More > Theme**), environment safety chip, clickable `StatTile` summary cards (*Ready to push*, *Changed on org*, *Other / skipped*, *All changed*), text/type filters, XML comparison window, row details, and live push progress bar (**BusyBar** with **Stop**).

## How it works

1. Run `pac solution sync` and commit — that commit becomes your **base** (or choose any git ref/tag such as `HEAD~1` or `last-sync`).
2. Edit unpacked form XML or saved query view XML files locally.
3. Scan with `git -c core.quotepath=off diff --name-status --no-renames <base> -- <solution folder>` (auto-locates the folder containing `Other/Solution.xml` up to 3 levels deep).
4. Review detected components:
   - **Forms**: updates `systemform.formxml` with the `<form>` element.
   - **Views**: updates `savedquery.fetchxml` and `savedquery.layoutxml`.
5. Push selected components: re-reads each target record immediately before writing (skipping external conflicts), refuses managed or production targets, and publishes only touched tables via `PublishXmlRequest`.

### Expected `pac` folder structure

Solution Delta locates the folder holding `Other/Solution.xml` (up to 3 directory levels deep) and inspects edited files matching:

```text
<solution-root>/
├── Other/Solution.xml
└── Entities/
    └── <table_logical_name>/
        ├── FormXml/
        │   └── main/{<form-guid>}.xml        # System forms (systemform)
        └── SavedQueries/{<view-guid>}.xml    # Public / saved views (savedquery)
```

### Component states

| State | Meaning |
|---|---|
| *Ready to push* | Local file changed vs base git commit and safe to overwrite server copy |
| *Changed on the organization too* | Dataverse differs from base commit too (unticked by default; inspect XML diff first) |
| *Already on the organization* | Local file already matches Dataverse |
| *Nothing to push* | Only `pac`-formatting metadata changed, not functional `<form>` / `<fetch>` / `<grid>` XML |
| *Not on the organization* | New component missing in Dataverse (create new records with solution import first) |
| *Managed* / *Use another tool* / *Not supported* | Managed component, web resource/flow, or metadata not pushed by Solution Delta |

## Automatic Dataverse XML normalizations

Observed on live Dataverse environments and handled automatically during diff and push:

- **View `<grid>` `object` & `<fetch>` `savedqueryid`**: Dataverse stores `object` (entity type code) and `savedqueryid` on live records, while `pac` omits both. Comparisons ignore them, and pushes preserve/restore them from the live Dataverse record so Dataverse accepts updates cleanly.
- **Form multi-language labels**: Dataverse returns `formxml` labels only for the reader's active language, whereas `pac` exports every language. Comparisons intersect shared languages while pushes upload your full multi-language `<form>` file.

## Scope limits

Solution Delta pushes **existing edited forms and views** (`systemform`, `savedquery`). Table/column metadata (use [Schema as Code](/docs/tools/plugins/schema-as-code/)), web resources ([Web Resources Manager](/docs/tools/plugins/web-resources-manager/)), cloud flows ([Flows as Code](/docs/tools/plugins/flows-as-code/)), deletions, and new components remain out of scope.

## CLI (`xtb run solution-delta`)

Run headlessly or interactively (`-i`) with `XrmToolBox.Cli.exe` (`xtb`). Omitting a subcommand runs `scan` by default:

```powershell
xtb run solution-delta -- scan --repo C:\repo --offline
xtb run solution-delta -c MyDevOrg -- diff --repo C:\repo --base HEAD~1
xtb run solution-delta -c MyDevOrg -- push --repo C:\repo --env-type dev
```

| Subcommand | Aliases | Requires connection | Options |
|---|---|---|---|
| `scan` | `plan` | Only when `--offline` is omitted | `-r`, `--repo <dir>` (default `.`), `-b`, `--base <ref>` (default `HEAD`), `--offline` |
| `diff` | `compare` | Yes | `-r`, `--repo <dir>`, `-b`, `--base <ref>` |
| `push` | `apply` | Yes | `-r`, `--repo <dir>`, `-b`, `--base <ref>`, `--env-type <dev\|prod>` |

Supports `--json` / `--format json`, `--non-interactive`, and `--yes`, failing closed (exit code `5`) on production or unclassified non-interactive environments.

## Install and build

- **Install:** see [Install plugins & shared safety rules](/docs/tools/plugins/install-and-safety/) to extract `SolutionDelta.dll`.
- **Build from source:** clone with submodules (`git clone --recurse-submodules https://github.com/TC-Program-Integration/SolutionDelta.git`), provide `XrmToolBox.Extensibility.dll` from [TC-Program-Integration/XrmToolBox](/docs/tools/xrmtoolbox-cli/overview/), then run `dotnet build SolutionDelta.sln -c Release` and `dotnet run --project tools/checks/DeltaChecks.csproj -c Release` (`85` checks).
