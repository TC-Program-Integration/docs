---
title: "Start here"
---

> **For:** everyone on the project, on the first day and every day after. **Result:** you know
> what you will build, the loop you will repeat, and which page answers which question.

:::note[One site for the starter guide and tools]
This guide is shared by every project built with the Power Platform Starter, alongside the open-source [Tools](/docs/tools/) documentation (`power-kit`, `power-flowkit`, and XrmToolBox CLI/plugins). Pick a topic at the top of the sidebar. To change a page, see [Write the docs](/docs/internal/guide/7-maintain/write-the-docs/).
:::

## What you build

You add features to a **model-driven app** in Power Apps:

- **Features**: a command bar button that opens a dialog, written in TypeScript and React, built
  into ordinary web resources.
- **Flows**: Power Automate cloud flows, written in Python with `flowkit` and built into flow JSON.

Both are written, previewed and tested on your laptop against mock data, then pushed to the
**dev** environment with three XrmToolBox tools, and moved to **prod** inside a solution.

## The daily loop

```mermaid
flowchart TB
  code["1. Code<br/>pnpm new:feature, pnpm dev<br/>(preview on mock data)"]
  check["2. Check<br/>pnpm check, git hooks, CI"]
  build["3. Build<br/>pnpm build: dist/, webresources.links.xml, dist/deploy.json<br/>pnpm flows:build: flows/out/*/flow.json"]
  push["4. Push to dev (XrmToolBox)<br/>Web Resources Manager: web resources<br/>Command Buttons: buttons<br/>Flows as Code: flows"]
  verify["5. Verify<br/>pnpm dv:verify<br/>Flows as Code Runs tab"]
  prod["6. Prod<br/>export the solution, import it"]
  deliver["7. Deliver<br/>pnpm release (zip + notes)"]
  code --> check --> build --> push --> verify
  verify -->|"something to fix"| code
  verify -->|"ready"| prod --> deliver
```

*Steps 1 to 5 repeat many times a day. Steps 6 and 7 happen when a piece of work is done.*

Every tool that reads Dataverse goes through pac, signed in as you, and only reads. The
XrmToolBox tools push to dev and test only and refuse production. Never work around a sign-in
or Conditional Access block: see [access and security](/docs/internal/guide/9-help/access-and-security/).

## Where to start

Read the parts in this order the first time:

| Step | Part | What you get |
|---|---|---|
| 1 | [Learn](/docs/internal/guide/1-learn/01-power-platform/) | Power Platform for web developers, how the project works, React in a web resource |
| 2 | [Set up](/docs/internal/guide/2-set-up/01-install/) | the tools on your laptop, pac signed in; then [a new project](/docs/internal/guide/2-set-up/02-start-a-new-project/) if you are the one creating it |
| 3 | [Your first feature](/docs/internal/guide/3-first-feature/first-feature/) | a small feature and flow built alone, checked by `pnpm first-feature:check` |
| 4 | [Build](/docs/internal/guide/4-build/build-a-feature/) | features, real data, UI components, tests |
| 5 | [Flows](/docs/internal/guide/5-flows/build-a-flow/) | flows as code and the patterns they use |
| 6 | [Ship](/docs/internal/guide/6-ship/deploy/) | dev, verify, prod, failed flow runs, releases |
| 7 | [Maintain](/docs/internal/guide/7-maintain/update-the-kit/) | taking the starter's newer kit, publishing the docs |

The [reference](/docs/internal/guide/8-reference/) holds exact formats and options; [help](/docs/internal/guide/9-help/troubleshooting/)
is for when you are stuck.

## I want to...

| ... | Read |
|---|---|
| understand Power Platform as a web developer | [Power Platform for web developers](/docs/internal/guide/1-learn/01-power-platform/) |
| understand how this repository is built, and what each tool is for | [How the project works](/docs/internal/guide/1-learn/02-how-the-project-works/) |
| know what React can and cannot do in a web resource | [React in a web resource](/docs/internal/guide/1-learn/03-react-in-web-resources/) |
| set up my laptop and sign in | [Install](/docs/internal/guide/2-set-up/01-install/) |
| find out what is wrong with my setup | [Install: the doctor](/docs/internal/guide/2-set-up/01-install/#something-is-wrong-run-the-doctor) |
| install the XrmToolBox tools | [Install: XrmToolBox](/docs/internal/guide/2-set-up/01-install/#2-install-xrmtoolbox-and-the-teams-tools) |
| start a new project from the starter | [Start a new project](/docs/internal/guide/2-set-up/02-start-a-new-project/) |
| prove I am ready for a real task | [Your first feature](/docs/internal/guide/3-first-feature/first-feature/) |
| add a command button and dialog | [Build a feature](/docs/internal/guide/4-build/build-a-feature/) |
| look at real tables and data | [Read real data](/docs/internal/guide/4-build/read-real-data/) |
| add a form component | [Add a UI component](/docs/internal/guide/4-build/add-a-ui-component/) |
| test what I wrote, and run the checks CI runs | [Test and check](/docs/internal/guide/4-build/test-and-check/) |
| add a Power Automate flow | [Build a flow](/docs/internal/guide/5-flows/build-a-flow/) |
| find the right flow block | [Flow patterns](/docs/internal/guide/5-flows/flow-patterns/) |
| write a flow expression | [Flow expressions](/docs/tools/libraries/power-flowkit/expressions-and-checks/) |
| deploy for the first time | [Deploy your first solution](/docs/internal/guide/6-ship/deploy/01-first-time/) |
| put my work in dev and prod | [Deploy](/docs/internal/guide/6-ship/deploy/) |
| check that dev has what I built | [Deploy: verify](/docs/internal/guide/6-ship/deploy/#5-verify) |
| find out why someone cannot work in dev | [Deploy: before you start](/docs/internal/guide/6-ship/deploy/#before-you-start) (`pnpm dv:access`) |
| see why a flow run failed | [When a flow fails](/docs/internal/guide/6-ship/when-a-flow-fails/) |
| hand the project over as a checked zip | [Make a release](/docs/internal/guide/6-ship/release/) |
| take the starter's newer tools into my project | [Update the kit](/docs/internal/guide/7-maintain/update-the-kit/) |
| read the docs as a website, or change them | [Write the docs](/docs/internal/guide/7-maintain/write-the-docs/) |
| find a command, option or environment variable | [Commands](/docs/internal/guide/8-reference/project/commands/) |
| know what a config file holds | [Configuration](/docs/internal/guide/8-reference/project/configuration/) |
| know what each XrmToolBox tool reads from the project | [XrmToolBox tools](/docs/internal/guide/8-reference/tools/overview/) |
| use a core function or a form component | [Core API](/docs/tools/libraries/power-kit/core-api/), [UI components](/docs/tools/libraries/power-kit/ui-forms-and-layout/), [lists, tables, charts, dialogs and tabs](/docs/tools/libraries/power-kit/ui-data-and-dialogs/) |
| know what goes in config.ts, schema.ts, ... | [Feature files](/docs/internal/guide/8-reference/web-resources/feature-files/) |
| change mock data or use the test helpers | [Mock Dataverse](/docs/internal/guide/8-reference/web-resources/mock-dataverse/) |
| use a flowkit helper | [flowkit](/docs/tools/libraries/power-flowkit/) |
| check the rules before a review | [Conventions](/docs/internal/guide/8-reference/project/conventions/) |
| understand a word | [Glossary](/docs/internal/guide/8-reference/project/glossary/) |
| fix an error | [Troubleshooting](/docs/internal/guide/9-help/troubleshooting/) |
| know what access I need and what not to do | [Access and security](/docs/internal/guide/9-help/access-and-security/) |

## Keeping the docs right

- A change that adds a command, option, setting or function updates its reference page in the
  same commit.
- A fact goes in one page. Elsewhere, link to it.
- When you had to ask someone something, the answer belongs here.
- Diagrams are [Mermaid](https://mermaid.js.org) in a fenced block (` ```mermaid `), so they are
  text, reviewed in git and drawn by the site. Keep them small, label the arrows, and say in a
  caption what to take from them. The site loads Mermaid from a CDN, so viewing needs internet
  access; the source stays readable without it.
- Code in the docs is the real thing: the worked example is a feature that was built, linted and
  tested before it was pasted here, and the flow patterns are run by `pnpm test:flows`. When you
  change the code, change the page.
- One page covers one subject: split a long guide into sub-pages.
