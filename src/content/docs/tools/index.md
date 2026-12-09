---
title: "Open-source tools"
---

> **For:** developers, Power Platform makers, and XrmToolBox plugin authors using TC Program Integration's open-source tools. **Result:** one place to find every repository, install it, and see how the pieces fit together.

The team maintains nine public open-source repositories in the
[TC-Program-Integration GitHub organization](https://github.com/TC-Program-Integration): a CLI-enabled XrmToolBox fork, five Dataverse XrmToolBox plugins (supporting both the desktop GUI and the `xtb` CLI), a shared WinForms UI kit, a TypeScript web-resource/schema library, and a Python cloud-flow library.

## Tool catalog

| Repository | Latest | License | What it does | Install / distribute |
|---|---|---|---|---|
| [XrmToolBox](https://github.com/TC-Program-Integration/XrmToolBox) | `v1.2026.9.78-cli.1` | GPL-3.0 | Fork of `MscrmTools/XrmToolBox` adding `XrmToolBox.Cli.exe` (`xtb`) and plugin CLI extensibility interfaces | [XrmToolBox CLI overview](/docs/tools/xrmtoolbox-cli/overview/) |
| [FlowsAsCode](https://github.com/TC-Program-Integration/FlowsAsCode) | `v1.10.1` | MIT | Edit, diff, pull, push, create, and monitor solution cloud flows from local JSON files (`xtb run flows-as-code`) | [Flows as Code](/docs/tools/plugins/flows-as-code/) |
| [CommandButtons](https://github.com/TC-Program-Integration/CommandButtons) | `v1.5.1` | MIT | Sync model-driven modern command bar buttons from `dist/deploy.json` (`xtb run command-buttons`) | [Command Buttons](/docs/tools/plugins/command-buttons/) |
| [SchemaAsCode](https://github.com/TC-Program-Integration/SchemaAsCode) | `v0.5.1` | MIT | Sync tables, columns, choices, status reasons, relationships, and keys from `dist/schema.json` (`xtb run schema-as-code`) | [Schema as Code](/docs/tools/plugins/schema-as-code/) |
| [SolutionDelta](https://github.com/TC-Program-Integration/SolutionDelta) | `v0.5.1` | MIT | Push git-changed forms and views from a `pac`-unpacked solution folder (`xtb run solution-delta`) | [Solution Delta](/docs/tools/plugins/solution-delta/) |
| [WebResourcesManager](https://github.com/TC-Program-Integration/WebResourcesManager) | `v2.2026.11.20` | GPL-3.0 | Fork of `MscrmTools/MsCrmTools.WebResourcesManager` adding file links, live watch, build-before-push, 5 themes, and `xtb run webresources-manager` | [Web Resources Manager](/docs/tools/plugins/web-resources-manager/) |
| [XrmTools.UI](https://github.com/TC-Program-Integration/XrmTools.UI) | `v1.4.1` | MIT | Shared C# 7.3 WinForms UI kit (5 themes, guided banners, diff viewer, safety prompts) compiled into plugins | [XrmTools.UI](/docs/tools/plugins/xrmtools-ui/) |
| [power-kit](https://github.com/TC-Program-Integration/power-kit) | `v2.5.0` | MIT | `@tc-program-integration/power-kit` on npm: TypeScript Core API, bilingual React UI kit, and schema DSL | [`@tc-program-integration/power-kit`](/docs/tools/libraries/power-kit/) |
| [power-flowkit](https://github.com/TC-Program-Integration/power-flowkit) | `v2.5.1` | MIT | `power-flowkit` on PyPI: Python standard-library DSL that validates and builds Power Automate cloud flows | [`power-flowkit`](/docs/tools/libraries/power-flowkit/) |

## How the pieces fit together

```mermaid
flowchart LR
  PK["@tc-program-integration/power-kit"] --> BUILD["Project build outputs<br/>schema.json, deploy.json, webresources.links.xml"]
  PF["power-flowkit"] --> FLOWS["flows.links.json and flow.json"]
  PAC["pac solution sync"] --> UNPACK["Unpacked forms and views"]

  BUILD --> SC["Schema as Code"]
  BUILD --> CB["Command Buttons"]
  BUILD --> WR["Web Resources Manager"]
  FLOWS --> FC["Flows as Code"]
  UNPACK --> SD["Solution Delta"]

  HOST["XrmToolBox GUI or xtb CLI"] --> SC
  HOST --> CB
  HOST --> WR
  HOST --> FC
  HOST --> SD

  SC --> DEV["Dataverse dev or test"]
  CB --> DEV
  WR --> DEV
  FC --> DEV
  SD --> DEV
```

## GUI and CLI compatibility

- **Desktop XrmToolBox (`XrmToolBox.exe`)**: All five plugins declare their CLI entry points via MEF export metadata (`CliCommandName`, `CliWorkflowType`) rather than requiring the fork-only interfaces on their main plugin class. The exact same compiled plugin DLL runs cleanly in **standard upstream XrmToolBox** as well as in the [TC-Program-Integration/XrmToolBox](https://github.com/TC-Program-Integration/XrmToolBox) fork.
- **Headless and interactive CLI (`XrmToolBox.Cli.exe` / `xtb`)**: Running plugin subcommands from a terminal or CI script (`xtb run flows-as-code`, `xtb run schema-as-code`, etc.) uses the CLI host included in `TC-Program-Integration/XrmToolBox`.

## Next steps

- Installing the CLI host or automating Dataverse from a terminal: [XrmToolBox CLI overview](/docs/tools/xrmtoolbox-cli/overview/) and [CLI command reference](/docs/tools/xrmtoolbox-cli/commands/).
- Adding the five plugins and understanding their write-safety guards: [Install plugins & shared safety rules](/docs/tools/plugins/install-and-safety/).
- Building TypeScript/React web resources or Dataverse schemas: [`@tc-program-integration/power-kit`](/docs/tools/libraries/power-kit/) and [Install & bundler setup](/docs/tools/libraries/power-kit/getting-started/).
- Authoring and checking Power Automate cloud flows in Python: [`power-flowkit`](/docs/tools/libraries/power-flowkit/) and [Install & quickstart](/docs/tools/libraries/power-flowkit/getting-started/).
- Writing your own dual GUI + CLI plugin or using our shared WinForms controls: [Building CLI-enabled plugins](/docs/tools/xrmtoolbox-cli/building-cli-plugins/) and [XrmTools.UI](/docs/tools/plugins/xrmtools-ui/).
