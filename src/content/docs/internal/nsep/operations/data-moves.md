---
title: "Data moves"
---

The scripts in `scripts/data-moves/` are one-off moves of data in the development environment, made for the schema
restructures of the 2026-12 audit (decisions 28, 32 and 47 of the design notes, and the simulator lists). Each one copies
existing values into the new shape of the tables, sets a form, or checks a thing before a column is deleted. They are not
flows: the deploy does not run them, and each is run by hand, in the order below.

## How they run

- **Token.** `dataverse.mjs`, the helper all the moves share, gets a bearer token from the Azure CLI
  (`az account get-access-token --resource <environment>`), so sign in with `az login` first. The environment is the
  `DATAVERSE_URL` variable, or else the development environment the flows' settings name.
- **Dry run by default.** A move prints each write and writes nothing. Add `--apply` to write.
- **Idempotent.** A row is written only when a value differs from what it should hold, so a second `--apply` writes
  nothing new.
- **Read-only checks.** `check-keys` and `frequency-check` only read; they write nothing with or without `--apply`.

```text
node scripts/data-moves/eligibility.mjs            (prints the writes)
node scripts/data-moves/eligibility.mjs --apply    (writes)
```

## The scripts

| Script | What it does |
| --- | --- |
| `aircraft-types` | Copies the register columns of each aircraft type's ICAO type onto the aircraft type and sets its Source to Manual. It creates no rows: Register rows come from the register sync. |
| `capabilities` | Sets the Capabilities of each simulator and evaluation report from its 38 yes/no capability columns. The option numbers come from `dist/schema.json`. |
| `eligibility` | Copies the 32 initial eligibility answers of each request onto its request eligibility row (one row per request, and only for a request with an answer). |
| `forms-eligibility` | Moves the Initial eligibility sections to the Request eligibility main form, and makes the request's Initial eligibility tab show a subgrid of its eligibility row. |
| `forms-capabilities` | On the simulator and evaluation report main forms, the Capabilities column replaces the retired yes/no section. |
| `forms-simulator-lists` | On the simulator main form, the airports, additional qualifications, restrictions and convertible cells show a subgrid of their new table or of the Convertible to link. |
| `request-files` | Makes a request document for each file a request holds (the request form and the SLA document) and copies the file into it. The source is Email. |
| `simulator-lists` | Turns the airports, additional qualifications and restrictions memos (one item per line) into child rows, and the convertible text into Convertible to links. Names that match no aircraft type are printed for a person to fix. |
| `next-page-routes` | For each page with a next page and no route with no answer, creates that route. A page whose route with no answer goes elsewhere is printed as a conflict and left alone. Run it before the GC Forms sync Function is deployed. |
| `issued-reports` | Sets Has an issued report on each evaluation: true when one of its reports has an issued on date. |
| `frequency-check` | Read-only: counts the simulators with no evaluation period, by their old evaluation frequency. |
| `check-keys` | Read-only: lists the duplicate rows that would stop an alternate key from being created. |

## The order

1. **Schema push.** Push the schema to the development environment (Schema as Code), so the new tables, columns and
   relationships exist.
2. **Moves.** Run the moves, each as a dry run first, then with `--apply`: `aircraft-types`, `capabilities`,
   `eligibility`, `simulator-lists`, `request-files`, `next-page-routes` and `issued-reports`. Run `check-keys` and
   `frequency-check` as often as needed.
3. **Forms.** Run `forms-eligibility`, `forms-capabilities` and `forms-simulator-lists`, each as a dry run, then with
   `--apply`, which also publishes the forms.
4. **Flows, web resources and the Function.** Deploy the flows, the web resources and the GC Forms sync Function.
5. **Deletion.** Delete the retired columns, which the schema marks with "Being retired" in their descriptions, once
   nothing reads them.

:::caution
With `--apply` the moves write to the environment they point to. Read the dry run output first, and run them only against
the development environment.
:::
