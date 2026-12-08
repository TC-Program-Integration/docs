---
title: "XrmToolBox tools"
---

> **Reference.** How the team's XrmToolBox tools fit into a project: five open-source plugins (documented in [Tools](/docs/tools/)) and the internal OrgChart Manager Sync tool. When to use the deployment plugins: [Deploy](/docs/guide/6-ship/deploy/).

| Tool | Version | Does | Reads from the project |
|---|---|---|---|
| [Schema as Code](/docs/tools/plugins/schema-as-code/) | 0.5.1 | creates and updates tables, columns, choices, status reasons, relationships and keys; deletes after confirmation | `dist/schema.json` |
| [Web Resources Manager](/docs/tools/plugins/web-resources-manager/) (fork) | 2.2026.11.20 | pushes, creates, and publishes linked web resources, running `pnpm build` first | `webresources.links.xml` |
| [Command Buttons](/docs/tools/plugins/command-buttons/) | 1.5.1 | creates or updates the command bar button of each feature in a model-driven app | `dist/deploy.json` |
| [Flows as Code](/docs/tools/plugins/flows-as-code/) | 1.10.1 | pushes `flow.json` files to existing flows (off, update, on), creates new flows with missing connection references and environment variables, manages solution membership, and lists recent runs in its **Runs** tab | `flows.links.json` |
| [Solution Delta](/docs/tools/plugins/solution-delta/) | 0.5.1 | pushes changed forms and views from a `pac`-unpacked solution folder without importing the solution | `pac`-unpacked git folder |
| [OrgChart Manager Sync](/docs/guide/8-reference/tools/orgchart-manager-sync/) | 1.7.1 | previews, then sets each user's Manager from the company OrgChart; not part of a feature deploy | an OrgChart crawl or `orgchart-sync-plan.csv` |

The command-line tool behind OrgChart Manager Sync has its own page:
[OrgChart Sync (command line)](/docs/guide/8-reference/tools/orgchart-sync/). All five open-source plugins also expose `xtb run <command>` subcommands under [XrmToolBox CLI](/docs/tools/xrmtoolbox-cli/overview/).

```mermaid
flowchart LR
  B[pnpm build] --> L[webresources.links.xml] --> W[Web Resources Manager]
  B --> S[dist/schema.json] --> T[Schema as Code]
  B --> D[dist/deploy.json] --> C[Command Buttons]
  F[pnpm flows:build] --> J["flows/out/&lt;key&gt;/flow.json"] --> A[Flows as Code]
  T --> DEV[(Dataverse dev or test)]
  W --> DEV
  C --> DEV
  A --> DEV
```

*Each tool takes a file the build wrote and pushes it to a development or test environment.*

## Safety rules they share

- **Development and test only.** Each tool asks once per environment address whether it is dev or
  test and remembers the answer. Production is refused, and so is an environment labelled PROD in
  XrmToolBox. Production gets its changes by solution export and import
  ([Deploy](/docs/guide/6-ship/deploy/)). The Web Resources Manager asks this when you push to **another**
  environment from its push window or via CLI `push`; the connected GUI org is not asked, so connect
  to dev only.
- **They use your XrmToolBox connection** and your rights; they never ask for or store a password.
  Sign-in rules: [access and security](/docs/guide/9-help/access-and-security/).
- **A command from the repo runs only once you allow it**: the build command in a links file is
  shown and must be allowed the first time and whenever it changes.
- **Changes made by someone else are not overwritten silently**: each tool reads the environment
  again just before writing and leaves out, or asks about, what changed since.
- **A push never deletes anything** in the environment, except in Schema as Code: there, deletes
  are off until you allow them for that environment, and each one shows its data and asks you to
  type the environment's name.

Full standalone safety details: [Install plugins & shared safety rules](/docs/tools/plugins/install-and-safety/#shared-safety-rules).

## Tables: schema.json

`pnpm build` turns `schema/*.ts` ([Define the schema](/docs/guide/4-build/define-the-schema/)) into
`dist/schema.json` ([format](/docs/guide/8-reference/project/configuration/#distschemajson)). Schema as Code compares it with the
environment, shows a state per change, and pushes the ticked ones into the solution. See
[Schema as Code](/docs/tools/plugins/schema-as-code/).

## Web resources: the links file

`pnpm build` writes `webresources.links.xml` ([format](/docs/guide/8-reference/project/configuration/#webresourceslinksxml)).
The Web Resources Manager uses it to link every built file to its web resource and to run
`pnpm build` before each push. See [Web Resources Manager](/docs/tools/plugins/web-resources-manager/).

## Command buttons: deploy.json

The `buttons` of `webresources.config.mjs` ([format](/docs/guide/8-reference/project/configuration/#webresourcesconfigmjs)) end
up in `dist/deploy.json` ([format](/docs/guide/8-reference/project/configuration/#distdeployjson)). The Command Buttons tool
compares them with the app, shows a state per button, and creates or updates them. States, the
publish steps and the parameter format: [Command Buttons](/docs/tools/plugins/command-buttons/).

## Flows: flows.links.json

`pnpm flows:build` writes `flows/out/<key>/flow.json` and adds the built flows to `flows.links.json`.
Flows as Code links each file to its flow in it ([format](/docs/guide/8-reference/project/configuration/#flowslinksjson)), runs `pnpm flows:build` before each
push, and reads recent runs in its Runs tab. See [Flows as Code](/docs/tools/plugins/flows-as-code/).

## Install or update them

Close `XrmToolBox.exe` (and any `XrmToolBox.Cli.exe` process) completely, then from the project folder:

```powershell
pnpm xrm                                                              # updates tools and starts XrmToolBox
tools\xrmtoolbox\launch.cmd                                           # same as pnpm xrm
tools\xrmtoolbox\install.cmd                                          # update tools only without launching
tools\xrmtoolbox\install.cmd -Force                                   # re-download even if version matches
tools\xrmtoolbox\install.cmd -PublicOnly                              # skip private internal plugins
tools\xrmtoolbox\install.cmd -Zip C:\Downloads\FlowsAsCode-1.10.1.zip # zips you downloaded
tools\xrmtoolbox\install.cmd -PluginsFolder D:\XrmToolBox\Plugins     # a portable XrmToolBox
```

| Option | Default | Meaning |
|---|---|---|
| `-Force` | false | re-download and overwrite even if the installed version is current |
| `-PublicOnly` | false | install only public (`"private": false`) plugins even when GitHub auth is available |
| `-Zip <zip>` | none: download | install this zip instead of downloading (a local build, or offline install) |
| `-PluginsFolder <dir>` | `%AppData%\MscrmTools\XrmToolBox\Plugins` | the Plugins folder; for a portable XrmToolBox, the one next to `XrmToolBox.exe` |

During `setup.cmd`, the installer also downloads `XrmToolbox.zip` from
[TC-Program-Integration/XrmToolBox](https://github.com/TC-Program-Integration/XrmToolBox) (with upstream fallback) so both `XrmToolBox.exe` and `XrmToolBox.Cli.exe` are installed and an `xtb` shim is created on your `PATH`.

For each tool in [`tools/xrmtoolbox/tools.json`](/docs/guide/8-reference/project/configuration/#toolsxrmtoolboxtoolsjson) (plus optional gitignored `tools/xrmtoolbox/tools.local.json` overrides), public tools download without GitHub sign-in; private internal tools (`OrgChartManagerSync`) use `gh auth login` or `$env:GH_TOKEN` and are skipped cleanly when unauthenticated. Downloaded DLLs are unblocked automatically (`Unblock-File`), renamed `(1).dll` copies are cleaned up, and up-to-date tools are skipped.

The tools then show in XrmToolBox's **Tools** list (and in `xtb plugin list --cli-only` from a terminal).
