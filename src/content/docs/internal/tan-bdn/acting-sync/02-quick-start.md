---
title: "Acting assignments sync (SharePoint to Dataverse): Quick start: push the flow"
sidebar:
  label: "Quick start: push the flow"
---

> Part 2 of 3 of [Acting assignments sync (SharePoint to Dataverse)](/docs/internal/tan-bdn/acting-sync/).

## Quick start: push the flow

The flow is declared in `flows/acting-sync-daily/flow.py`, which only declares the flow; the
steps it runs are in `flows/lib/acting_sync/` (layout in [the flow and operation](/docs/internal/tan-bdn/acting-sync/03-flow-and-operation/#the-code)). `pnpm flows:build` writes
`flows/out/ActingSync/flow.json` (the generated JSON is at the end of this page); change `flow.py` and
rebuild rather than editing the JSON by hand. How flows are written and pushed:
[Build a flow](/docs/internal/guide/5-flows/build-a-flow/).

1. In make.powerapps.com, dev environment, make sure the TAN-BDN Acting Sync flow exists in the
   solution, with a SharePoint and a Dataverse connection for the account the flow should run as. The
   connection references the flow uses are `nopspi_ActingSyncDataverse` and `nopspi_ActingSyncSharePoint`
   (the prefix comes from `flows/solution.json`).
2. `pnpm flows:build`.
3. In XrmToolBox (Flows as Code, connected to dev): pick the solution, **Link to existing file**
   `flows/out/ActingSync/flow.json`, **Push changes**.
4. `pnpm dv:verify` should show the flow `ok` and on. Run it once (from Power Automate), then read the
   run in Flows as Code's **Runs** tab (an unmatched row shows as a warning on a succeeded run) ([when a flow fails](/docs/internal/guide/6-ship/when-a-flow-fails/)). Check that every row whose end date has passed is Inactive,
   and that the rows the warning lists as not matched are the ones you expect.
5. For test and prod, the flow travels with the solution (the plugin refuses production).

Two names in the JSON are inferred, not checked: the table's entity set
`nopspi_actingassignmentses` and the lookup names `nopspi_Position` / `nopspi_Actor`. If the first
run fails on them, run `pnpm dv:q tools/queries/acting-entity-set.xml` and send the output.

The steps below describe what the flow does, for reading or rebuilding it by hand.

---

**Previous:** [Source, Dataverse table and user match](/docs/internal/tan-bdn/acting-sync/01-data-model/) · **Next:** [The flow, dev and prod, and later](/docs/internal/tan-bdn/acting-sync/03-flow-and-operation/)
