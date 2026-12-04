---
title: "History import"
---

The command reads the old schedule (the SharePoint list PlanFromApp, the frozen 2025 tracker and the Excel planners of
2023 to 2026) and prepares rows for `nopspi_evaluation` and `nopspi_scheduleentry`. It **never writes to Dataverse**:
Dataverse is reached read-only, so the command produces a report for the lead and CSV files that a reviewed step loads.

```text
node tools/import-history/cli.ts --list list.json --tracker tracker.csv `
  --planner 2024:planner-2024.xlsx --planner 2025:planner-2025.xlsx `
  --initials initials.json --simulators simulators.csv
```

| Option | Meaning |
|---|---|
| `--list <file>` | The list export, JSON (an array, or Graph's `{value: [...]}`) or CSV. Give it first: the earlier source wins on duplicates. |
| `--tracker <file>` | The 2025 tracker, JSON or CSV. |
| `--planner <year>:<file.xlsx>` | An Excel planner (first sheet), year 2023 to 2026. Repeat for each year. |
| `--initials <file>` | JSON map of initials to a user (id or e-mail): `{"AB": "name@example.org"}`. A value `label:JD, Jane Doe` keeps a former member as text on the entry (no user). Unmapped initials stay as labels and are reported. |
| `--simulators <file>` | JSON array or CSV with a `tc id` column; TC IDs not in it are reported. |
| `--out <dir>` | Where the files go. |
| `--no-dry-run` | Writes `report.md`, `evaluations.csv` and `entries.csv` to `--out`. Without it (the default) the report is printed and nothing is written. |

## What it does

- **Types and status.** Recurrent and Initial stay; Re-qual becomes Special. On the list, Complete becomes Completed,
  Proposed, Tentative, Scheduled and Booked keep their status, and Planned, Pending and empty become Planned. Any other
  list status becomes Planned and is reported. History rows (tracker, planners) dated up to today become Completed.
- **Dates.** Evaluations are whole days. Travel days come from the actual start and end against the planned ones
  (the larger side, 0 to 5), or from the travel column.
- **People.** "AB/CD/EF" gives one entry each. Placeholders ("To be determined", "Null", "New Inspector 1") make no entry.
- **Duplicates.** One row per VISIT ID, then one per TC ID and planned start; the first source wins. A list row is keyed by
  its SharePoint item id (`list:<id>`) when VISIT ID is empty, as it is on the list reloaded on 2026-11-12.
- **Planners.** A row can hold two visits (Scheduled 1st and 2nd Evaluation date, with a SES column each); the date is one day, because planners have no end date. Text where the date should be (CANCELLED, Postponed) is reported, not imported. Surnames and initials are matched without case; a space, `/`, `,` and `or` separate people.
- **Cancelled.** A planner row whose SES says Cancelled becomes a Cancelled evaluation with no entry.
- **Source.** Each row keeps its file in `source`.

## The report

Totals, then one section per problem the lead must settle: initials with no user, placeholders, TC IDs that are not
simulators, rows with no TC ID, unreadable dates (skipped), asymmetric travel, past visits that are not Complete, blocks
that include a weekend day, duplicates, the same person on two evaluations the same day, a list and a planner that
disagree on the dates, and list statuses the tool does not know.

The shape of one section (the wording and the counts are made up):

```text
Totals: 412 rows read, 398 evaluations, 14 schedule entries, 3 skipped

Placeholders (2)
  Row 118, evaluation "To be determined": no entry made.
  Row 203, inspector "New Inspector 1": no entry made.
```

The matching row of `evaluations.csv` shows the same problem, one row per entry. The column names here are illustrative; the real ones are in `tools/import-history/formats.ts`:

```csv
source,visitId,tcId,plannedStart,person,status
planner-2025.xlsx,V-2025-0147,1234,2025-03-04,AB/CD,Scheduled
```

:::caution
The header names of each format are in `tools/import-history/formats.ts` and come from the notes, not from the real
files (open question 3 of the calendar requirements). Check them against the real workbooks and edit that table only.
:::

## See the result in the local preview

A real run writes `evaluations.csv` and `entries.csv` to `--out`. To look at them on the Schedule page without touching Dataverse, turn them into preview data and start the preview on it:

```
node tools/import-history/previewCli.ts <out dir> tools/.out/history/mock-data.json
pnpm dv:preview schedule --data tools/.out/history/mock-data.json
```

The file is built on the base preview data (`tools/preview/mock-data.json`), keeps the same ids on every rebuild, and lives in `tools/.out/`, which git ignores. Entries with no person show under "Needs a person"; former members show by their initials label.
