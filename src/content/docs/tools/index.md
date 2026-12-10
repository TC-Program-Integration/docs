---
title: "Open-source tools"
---

> **For:** developers, Power Platform makers, and XrmToolBox plugin authors adopting TC Program Integration's open-source ecosystem. **Result:** one place to discover all ten repositories, choose turnkey vs. standalone adoption, and see how every tool fits together.

The team maintains ten public open-source repositories in the [TC-Program-Integration GitHub organization](https://github.com/TC-Program-Integration): a turnkey Power Platform project template, a TypeScript web-resource/UI/schema library on npm, a Python cloud-flow library on PyPI, a CLI-enabled XrmToolBox fork, five GUI + `xtb` CLI Dataverse plugins, and a shared WinForms UI kit.

## Two ways to adopt

- **Modular / standalone ("bring your own repo")**: Install [`@tc-program-integration/power-kit`](/docs/tools/libraries/power-kit/) from npm, [`power-flowkit`](/docs/tools/libraries/power-flowkit/) from PyPI, or any plugin below into your existing codebase. Neither library requires XrmToolBox or our starter template—built web resources upload through `make.powerapps.com` or `pac`, and built flow solutions import anywhere via standard `.zip` packages.
- **Turnkey template ("batteries included")**: Click **Use this template** on [`TC-Program-Integration/Power-Platform-Starter`](https://github.com/TC-Program-Integration/Power-Platform-Starter) to get pre-wired esbuild bundling, mock Dataverse preview, Vitest/Playwright harnesses, Schema as Code, Python flows, and automated checks ready for your team.

## Tool catalog

| Repository | Latest | License | What it does | Install / docs |
|---|---|---|---|---|
| [Power-Platform-Starter](https://github.com/TC-Program-Integration/Power-Platform-Starter) | `v2.6.1` | MIT | Turnkey GitHub template repository for model-driven web resources, flows as code, mock preview, and tests | [GitHub Template](https://github.com/TC-Program-Integration/Power-Platform-Starter) |
| [power-kit](https://github.com/TC-Program-Integration/power-kit) | `v2.5.1` | MIT | `@tc-program-integration/power-kit` on npm: zero-alias TypeScript Core API, bilingual React UI kit, and schema DSL | [`@tc-program-integration/power-kit`](/docs/tools/libraries/power-kit/) |
| [power-flowkit](https://github.com/TC-Program-Integration/power-flowkit) | `v2.5.2` | MIT | `power-flowkit` on PyPI: Python standard-library DSL that checks and packages Power Automate cloud flows | [`power-flowkit`](/docs/tools/libraries/power-flowkit/) |
| [XrmToolBox](https://github.com/TC-Program-Integration/XrmToolBox) | `v1.2026.9.78-cli.1` | GPL-3.0 | Fork of `MscrmTools/XrmToolBox` adding `XrmToolBox.Cli.exe` (`xtb`) and plugin CLI extensibility interfaces | [XrmToolBox CLI overview](/docs/tools/xrmtoolbox-cli/overview/) |
| [FlowsAsCode](https://github.com/TC-Program-Integration/FlowsAsCode) | `v1.10.3` | MIT | Edit, diff, pull, push, create, and monitor solution cloud flows from local JSON files (`xtb run flows-as-code`) | [Flows as Code](/docs/tools/plugins/flows-as-code/) |
| [CommandButtons](https://github.com/TC-Program-Integration/CommandButtons) | `v1.5.3` | MIT | Sync model-driven modern command bar buttons from `dist/deploy.json` (`xtb run command-buttons`) | [Command Buttons](/docs/tools/plugins/command-buttons/) |
| [SchemaAsCode](https://github.com/TC-Program-Integration/SchemaAsCode) | `v0.5.3` | MIT | Sync tables, columns, choices, status reasons, relationships, and keys from `dist/schema.json` (`xtb run schema-as-code`) | [Schema as Code](/docs/tools/plugins/schema-as-code/) |
| [SolutionDelta](https://github.com/TC-Program-Integration/SolutionDelta) | `v0.5.3` | MIT | Push git-changed forms and views from a `pac`-unpacked solution folder (`xtb run solution-delta`) | [Solution Delta](/docs/tools/plugins/solution-delta/) |
| [WebResourcesManager](https://github.com/TC-Program-Integration/WebResourcesManager) | `v2.2026.11.20` | GPL-3.0 | Fork of `MscrmTools/MsCrmTools.WebResourcesManager` adding file links, live watch, build-before-push, 5 themes, and `xtb run webresources-manager` | [Web Resources Manager](/docs/tools/plugins/web-resources-manager/) |
| [XrmTools.UI](https://github.com/TC-Program-Integration/XrmTools.UI) | `v1.4.1` | MIT | Shared C# 7.3 WinForms UI kit (5 themes, guided banners, diff viewer, safety prompts) compiled into plugins | [XrmTools.UI](/docs/tools/plugins/xrmtools-ui/) |

## How the pieces fit together

```mermaid
flowchart LR
  STARTER["Power-Platform-Starter<br/>(Optional turnkey template)"] -. pre-wires .-> PK["@tc-program-integration/power-kit (npm)"]
  STARTER -. pre-wires .-> PF["power-flowkit (PyPI)"]

  PK --> BUILD["Build outputs<br/>schema.json, deploy.json, JS/CSS/HTML"]
  PF --> FLOWS["flow.json + <Solution>_v.zip"]
  PAC["pac solution sync"] --> UNPACK["Unpacked forms & views"]

  BUILD -->|Standard upload or XrmToolBox| SC["Schema as Code / Power Apps"]
  BUILD --> CB["Command Buttons"]
  BUILD --> WR["Web Resources Manager"]
  FLOWS -->|make.powerapps.com, pac, or XrmToolBox| FC["Flows as Code"]
  UNPACK --> SD["Solution Delta"]

  HOST["XrmToolBox GUI or xtb CLI"] --> SC
  HOST --> CB
  HOST --> WR
  HOST --> FC
  HOST --> SD

  SC --> DEV["Dataverse environment"]
  CB --> DEV
  WR --> DEV
  FC --> DEV
  SD --> DEV
```

## GUI and CLI compatibility

- **Desktop XrmToolBox (`XrmToolBox.exe`)**: All five plugins declare their CLI entry points via MEF export metadata (`CliCommandName`, `CliWorkflowType`) rather than requiring the fork-only interfaces on their main plugin class. The exact same compiled plugin DLL runs cleanly in **standard upstream XrmToolBox** as well as in the [TC-Program-Integration/XrmToolBox](https://github.com/TC-Program-Integration/XrmToolBox) fork.
- **Headless and interactive CLI (`XrmToolBox.Cli.exe` / `xtb`)**: Running plugin subcommands from a terminal or CI script (`xtb run flows-as-code`, `xtb run schema-as-code`, etc.) uses the CLI host included in `TC-Program-Integration/XrmToolBox`.

## Next steps

- Building TypeScript/React web resources or Dataverse schemas: [`@tc-program-integration/power-kit`](/docs/tools/libraries/power-kit/), [Interactive UI showcase](/docs/tools/libraries/power-kit/showcase/), and [Recipes & patterns](/docs/tools/libraries/power-kit/recipes/).
- Authoring and checking Power Automate cloud flows in Python: [`power-flowkit`](/docs/tools/libraries/power-flowkit/), [Install & quickstart](/docs/tools/libraries/power-flowkit/getting-started/), and [Cookbook](/docs/tools/libraries/power-flowkit/cookbook/).
- Starting a full project repository with everything wired together: [TC-Program-Integration/Power-Platform-Starter](https://github.com/TC-Program-Integration/Power-Platform-Starter).
- Automating Dataverse from a terminal or CI runner: [XrmToolBox CLI overview](/docs/tools/xrmtoolbox-cli/overview/) and [Install plugins & shared safety rules](/docs/tools/plugins/install-and-safety/).
- Writing your own dual GUI + CLI plugin or using our shared WinForms controls: [Building CLI-enabled plugins](/docs/tools/xrmtoolbox-cli/building-cli-plugins/) and [XrmTools.UI](/docs/tools/plugins/xrmtools-ui/).
