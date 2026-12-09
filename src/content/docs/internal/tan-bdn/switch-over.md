---
title: "Switch over from the old dialog"
---

> **Guide, once.** Replaces the dialog's existing web resources with this project's. Until step 6,
> the old buttons keep working.

The command is `TanBdnRequest.open`. `page.js` contains React, so it is about 0.8 MB, or about
265 KB with `pnpm build --minify`.

The web resources now follow the starter's naming, `<prefix>_<feature>_<file>`, so they are new
web resources rather than updates of the old ones.

| Old web resource | New web resource |
|---|---|
| the command library (`TanBdnCommands.js`) | `nopspi_tan_bdn_request_command.js` |
| `nopspi_requestDialog.html` | `nopspi_tan_bdn_request_page.html` |
| `nopspi_requestDialog.js` | `nopspi_tan_bdn_request_page.js` |
| `nopspi_requestDialog.css` | `nopspi_tan_bdn_request_page.css` |

## Steps (dev first, then prod)

Steps 1 to 5 are done in dev. Prod receives the web resources and buttons with the solution
([Deploy: prod](/docs/internal/guide/6-ship/deploy/#7-prod)); then do step 5 there, and step 6 last.

```mermaid
flowchart TB
  b["1. pnpm build"] --> w["2. Web Resources Manager:<br/>create the four new web resources"]
  w --> btn["3. Command Buttons:<br/>publish the three new buttons"]
  btn --> v["4. pnpm dv:verify"]
  v --> t{"5. Create a test request<br/>with the new button: does it work?"}
  t -->|"yes"| rm["6. After prod works:<br/>remove the old buttons,<br/>then the old web resources"]
  t -->|"no"| back["Keep using the old button;<br/>it is untouched until step 6"]
```

*The order of the switch-over.*

1. `pnpm build`. The four files are in `dist/`, named `nopspi_tan_bdn_request_*`; the build also writes
   `webresources.links.xml` and `dist/deploy.json` with one button per plan table (Event Plan,
   Training Item, Operational Plan), all running `TanBdnRequest.open`.
2. In XrmToolBox, **Web Resources Manager** connected to dev: **Open > Local folder...** > `dist`,
   tick the four `nopspi_tan_bdn_request_*` files and create them in the solution; then **Link files**
   > **Use a links file...** > `webresources.links.xml`. Later changes are **Push changes**
   ([Deploy](/docs/internal/guide/6-ship/deploy/)).
3. **Command Buttons**: pick the project folder, the app and the solution. The three buttons show as
   *Missing*; **Publish selected** creates them and publishes the app. They appear next to the old
   TAN/BDN buttons, which are not changed.
4. `pnpm dv:verify`: the four web resources and the three buttons should be `ok`.
5. Open each kind of plan, click the new **TAN/BDN request** button and create a test request ("Fill
   with test data" helps). The request should appear with its transportation modes. Then
   `pnpm test:dataverse` against the environment: every check should pass.
6. Once prod works, remove the old TAN/BDN buttons in the command designer, then remove the four old
   web resources from the solution and delete them (in the browser; pac has no delete for them).

If something goes wrong at step 5, keep using the old button: nothing old changes before step 6. The
new buttons can be hidden or removed in the command designer.
