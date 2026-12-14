---
title: "Migration from v1 (acc) to v2"
sidebar:
  label: "Migration (v1 to v2)"
---

The data in use is in the **acc** environment. `pnpm migrate` turns it into v2 rows. The command **never connects to
Dataverse**: it reads files exported with Microsoft's Configuration Migration Tool (CMT) and writes a CMT package that
a person imports. Both ends use CMT, which ships with pac (`pac tool cmt`).

:::note
First step: aircraft types and simulators. Tried in dev on 2026-11-24 with 5 simulators: the CMT exports read as
expected; choice values, date-only values (no day shift), lookups inside the package and lookups to existing
enterprises were stored correctly; a second import updated the 10 rows and added none. Then the full load: 138
aircraft types and 260 simulators, no duplicates, new rows created with their fixed ids, every filled-column count
equal to the package minus the issues list.

Step 2 (evaluations and schedule entries) tried in dev on 2026-11-24 with 4 visits, the four flows off: fixed ids
kept, active and inactive statuses, completed dates, entries at 08:00 to 17:00 Eastern in winter and in daylight time,
people linked to users or kept as labels; a second import updated the 9 rows and added none; no flow ran. The full
load waits for the lead (names for CK, JB, EP, BC; the 2026 visits, which no loaded source holds).
:::

:::caution
Dev's enterprises are not acc's: they have other ids and lack four operators used by 38 simulators (two Air Canada
sites, CAE YUL INC, Helisim). Those operators stay empty in dev. Each environment is matched against its own export.
:::

## Steps

1. **Export acc (read-only).** Run `pac tool cmt`, choose *Export data*, sign in to acc, and load the schema
   `flows/lib/migration/export-schemas/acc-simulators.xml`. Save the zip as `flows/out/migration/in/acc.zip`.
2. **Export the target's enterprises.** Same, signed in to the target (dev first), with
   `target-enterprises.xml`. Save as `flows/out/migration/in/target.zip`. Operators are matched against these rows.
3. **Build the package.**

   ```text
   pnpm migrate --acc flows/out/migration/in/acc.zip --target flows/out/migration/in/target.zip --subset 5
   ```

   Leave out `--subset` for every simulator. The command prints the rows per table and the issues per kind, and writes
   `nsep-migration.zip` and `issues.csv` to `flows/out/migration` (git ignores `flows/out`: the files hold real data).
4. **Review `issues.csv`** with the lead.
5. **Import into dev.** `pac tool cmt`, *Import data*, sign in to dev, choose `nsep-migration.zip`. Check the rows in
   the app. Test and production get the same package only after it has been proven in dev and approved.

| Option | Meaning |
|---|---|
| `--acc <zip>` | The CMT export of acc. |
| `--target <zip>` | The CMT export of the target's `nopspi_enterprises`. |
| `--out <dir>` | Output folder; default `flows/out/migration`. |
| `--subset <n>` | Only the n lowest TC IDs and the aircraft types they use, to try an import. |
| `--today <YYYY-MM-DD>` | The cut-over day; a date last certified after it is left empty and listed. Default today. |

## Rules

- **Re-runs update.** The key columns (TC ID, aircraft type name) are marked for CMT to match on, so importing again
  updates the rows that exist, even when they have another id, instead of adding them.
- **Ids are fixed on create.** Each row's id is derived from its key and written the way CMT's own exports write it
  (as the record id and as the primary key field), so a new environment gets the same ids every time.
- **Aircraft types** come from acc `nopspi_simulatoraircrafttype`, one per name.
- **Simulators** come from acc `cr161_simulators`, one per TC ID. A TC ID that is not a number (the placeholder) is not
  migrated. The operator is matched to the target's enterprise by id, then by name; no or several matches leave it
  empty. Qualification level and evaluation frequency keep their order (v1 632980000 + n becomes 897630000 + n). A
  date last certified in the future is left empty.
- **Everything left out or empty** is one row in `issues.csv` (table, key, kind, detail).

  ```csv
  table,key,kind,detail
  simulators,"TC ID ABC",tc-id-not-numeric,"Not migrated: the TC ID is not a number."
  ```

| Issue kind | Meaning |
|---|---|
| `tc-id-not-numeric` | Not migrated; the lead gives it a real or Proposed simulator. |
| `inactive-in-acc`, `duplicate-tc-id` | Not migrated. |
| `no-operator`, `operator-not-in-target`, `operator-ambiguous` | Operator left empty. |
| `no-aircraft-type` | Aircraft type left empty. |
| `no-qualification-level`, `unknown-qualification-level` | Level left empty. |
| `no-frequency`, `unknown-frequency` | Frequency left empty. |
| `no-date-last-certified`, `bad-date-last-certified`, `last-certified-in-future` | Date left empty. |

## Step 2: evaluations and schedule entries

Design and decisions: `notes/migration/evaluations.md`. The evaluations come from the SharePoint plan through the
[history import](/docs/internal/nsep/operations/import-history/), not from the acc certifications, which only give the NOIR ID.

1. **Read SharePoint (read-only)** with Microsoft Graph: the PlanFromApp list and the 2025 tracker as JSON, and the
   final planner workbook of each year. Save them in `flows/out/migration/in/sharepoint/`.
2. **Run the history import** with the initials map from the lead, writing `report.md`, `evaluations.csv` and
   `entries.csv` to `flows/out/migration/history/`.
3. **Export with CMT (read-only):** the target with `target-evaluations.xml` (its users and simulators), saved as
   `flows/out/migration/in/target-evaluations.zip`; acc with `acc-certifications.xml`, saved as
   `flows/out/migration/in/acc-certifications.zip`.
4. **Build the package.**

   ```text
   pnpm migrate --step evaluations --history flows/out/migration/history `
     --target flows/out/migration/in/target-evaluations.zip --acc flows/out/migration/in/acc-certifications.zip --subset 5
   ```

   `--visits list:2994,list:3001` picks given visits instead of `--subset`. `--skip <visit ids>` leaves out visits
   that are already in the target under another key, such as an evaluation that step 3 made from the Request Tracker
   (same simulator, a day apart). Before importing, compare the package with every evaluation of the target.

   A year's planner gives only the visits of that year up to today: later dates come from the PlanFromApp list,
   because they moved (the 2026 exemption). In 2026 the past visits come from the planner of 2026-09-15.
5. **Turn off** NSEP Evaluation completed, NSEP Evaluation schedule, NSEP Schedule entry moved and NSEP Schedule check
   in the target, **import** with CMT, check, then **turn them on**. Imported rows must not start them: on a re-import
   Evaluation completed would overwrite the simulators' dates and add evaluations.

:::caution
Every import of this step, including a re-run, happens with the four flows off.
:::

| Rule | |
|---|---|
| Keys | An evaluation's id comes from its visit id (`list:<SharePoint item id>` for the list), which CMT also matches on; an entry's id from the visit id and the person, so re-imports update. |
| Simulator | Found by TC ID in the target export; a visit whose TC ID is not a simulator there is not migrated. |
| Status | The v2 status reasons; Completed and Cancelled are inactive. A Completed evaluation gets its planned end as completed on. |
| Entries | 08:00 to 17:00 Eastern on the evaluation's days, stored in UTC; a person not found in the target keeps the text as the label. The name is the evaluation, the first day and the person: CMT matches a row whose id the target lacks by its name, and the evaluation's name alone repeats across the visits of one simulator (the first full load moved 14 entries onto other visits that way). |
| NOIR ID | From the acc certification of the same TC ID on the same day, else the same month; several values leave it empty. |

| Issue kind (step 2) | Meaning |
|---|---|
| `simulator-not-in-target`, `duplicate-visit`, `bad-planned-start` | Evaluation not migrated. |
| `unknown-type`, `unknown-status` | Recurrent or Planned used. |
| `bad-planned-end`, `bad-travel-days` | The value left out (end = start). |
| `noir-ambiguous` | NOIR ID left empty. |
| `certification-not-matched` | An acc certification matches no evaluation; the lead decides if one is missing. |
| `person-not-in-target`, `entry-without-person`, `duplicate-entry` | Entry person left empty (text kept as label), or entry not migrated. |

## Step 3: requests from the Request Tracker

Design: `notes/migration/requests.md`. The tracker's rows become requests, with their QTG submissions and, when they
have an evaluation start date, evaluations; this is where the 2026 visits are. It needs the schema with the request
status On hold, the request types Upgrade and Relocation, and the column Priority level.

1. **Read the tracker (read-only)** with Microsoft Graph into `flows/out/migration/in/sharepoint/requests.json`.
2. **Export the target with CMT** using `target-evaluations.xml` (users, simulators, enterprises).
3. **Build the package.**

   ```text
   pnpm migrate --step requests --tracker flows/out/migration/in/sharepoint/requests.json `
     --target flows/out/migration/in/target-evaluations.zip --people flows/out/migration/in/people.json `
     --history flows/out/migration/history --subset 5
   ```

   `--people` maps the tracker's Assigned names to user e-mails (the lead confirms it); `--history` keeps a visit the
   plan already has from being made twice.
4. **Turn off** NSEP Request status, NSEP QTG review, NSEP Request share, NSEP Deadlines and the four flows of step 2,
   **import**, check, **turn them on**.

| Rule | |
|---|---|
| Keys | The request's id comes from the tracker item id (`tracker:<id>`), the QTG submission's from the request and its number, the evaluation's from the same `tracker:<id>` as its visit id. |
| Simulator | The target's simulator of the TC ID, else a Proposed simulator made in the same package (`NEW-TRK-<id>` when the TC ID is empty). |
| Status and type | As in the design note; Delayed becomes On hold, Completed is inactive. |
| Operator, sponsor, lead | Matched by name (enterprises) or through the people map (users); no match puts the text in the details. A sponsor with no match becomes a new enterprise (the lead's choice until a customer list exists). |
| Details | The tracker's notes, then the values v2 has no column for (LOI acknowledged, LOC, folder link, serial, FAA ID, builder). |

## ICAO aircraft types from Databricks (proof of concept)

The ICAO aircraft types come from the Canadian Civil Aircraft Register in Databricks, not from acc. Design, findings and
the automated sync to come: `notes/inputs/aircraft-types-databricks.md`.

1. **Export (read-only).** In Databricks, run the saved query **Aircraft Types** and download the result as CSV, saved
   as `flows/out/migration/in/databricks/aircraft-types.csv`.
2. **Build the package.**

   ```text
   pnpm migrate --step icao-types --register flows/out/migration/in/databricks/aircraft-types.csv `
     --out flows/out/migration/icao-types
   ```

   One row of `nopspi_icaoaircrafttype` per ICAO type designator (556 in November 2026). No target export is needed.
3. **Import** with CMT after the schema with the table is pushed. No flow reads this table, so no flow is turned off.

| Rule | |
|---|---|
| Key | The designator, upper case: the id comes from it and CMT matches on it, so re-imports update. |
| Values | Manufacturer, category, engines, engine type and wake category: the most common value of the type's rows. Models, popular names and type certificates: the distinct values, sorted, separated by `; `. The export's `null` is no value. |
| Issues | `list-cut`: a list longer than its column is cut. `no-designator`: register rows without a designator, counted. |

### Linking the v1 aircraft types

Each v1 aircraft type points to its ICAO type (`nopspi_icaotypeid`). The mapping is reviewed by the lead in
`flows/lib/migration/data/aircraft-type-icao.csv`: one row per v1 name, with the designator, a confidence (`sure`,
`likely`, `check`, `generic`), the number of simulators using the name, and a note.

1. The lead goes through the `check` rows (and the `likely` ones), sets the designator and changes the confidence to
   `sure`. A `generic` row (a training device with no aircraft) keeps an empty designator.
2. `pnpm migrate --step type-mapping --out flows/out/migration/type-mapping` writes the package: the ICAO types the
   register lacks (E170, E190, E290, A20N, CRJ7, marked "not in the Canadian register; added by hand"), then the links,
   matched on the aircraft type's name. `check` rows are left out and listed in `issues.csv` (`mapping-to-check`).
3. Import it with CMT after the ICAO types package.

## TP 9685 QPS requirements

The QPS requirements come from the structured QPS source, not from acc: the XML that `flows/qps.py source` writes from
the TP's Word file, with the NSEP lead's decisions applied (`notes/inputs/lead-tp9685-material.md`). The source and the Word
file are internal and stay out of the repository.

1. **Build the source.** `uv run python flows/qps.py source --docx <TP 9685 Word file> --lead <lead's QPS workbook>
   --edition 3 --tables all --decisions <filled review workbook> --titles <proposed titles>` writes the XML and its
   review workbook. The lead's last reviewed workbook alone is enough to rebuild a reviewed source: a kept title is
   the title it showed, a changed one is his. `--titles` only fills titles no workbook has decided yet. `--levels
   <the lead's table levels workbook>` gives each table its proper levels (B2B: B; C3E and D3B: Level 4 with PT, ST,
   MT as marks) and corrects titles that name another table; a requirement with none of its table's levels gets them.
2. **Build the package.**

   ```text
   pnpm migrate --step qps --source "TP9685 QPS Rev 3 source (all tables).xml" --out flows/out/migration/qps
     [--target flows/out/migration/in/qps.zip]
   ```

   The edition's qualification basis (TP 9685 Rev 3) and one row of `nopspi_qpsrequirement` per item (4,157 for
   Rev 3), parents before children. A first load needs no target export. To load an edition again, first export the
   target with `target-qps.xml` (the edition's rows and the QTG review items) and pass it as `--target`: issues.csv
   then lists what the import will leave behind (see Re-import below).
3. **Import** after the schema with the table is pushed, with CMT or with `pac data import --data <zip>
   --environment <url>` (and `pac data export --schemaFile <schema> --dataFile <zip>` for the target export).
   `pac data` is only in the Windows (.NET Framework) build of pac, such as the one the Power Platform Tools
   extension for VS Code installs, not in the cross-platform `pac` tool; it runs CMT underneath. No flow reads this
   table.
4. **Clean up** after a re-import: delete each `stale-row` and clear each `stale-value` of issues.csv in the app.

| Rule | |
|---|---|
| Key | The edition and the item id: the id comes from both and CMT matches on the item id, so a re-import of an edition updates its rows. |
| Edition | The `--edition` name (default `TP 9685 Rev 3`) with a fixed id from the name, standard TP 9685, issue from the source. |
| Values | Titles with their source, the texts, the levels (`B (R), C`) and their filter key (`\|B\|C\|`), the appendix and kind from the table id, whether the item is a requirement (it states something to check) or a heading, the TP's entry and every correction with its status. |
| Issues | `no-title`: an item the source left without a title. With `--target`: `stale-row` (a row of the edition the source no longer has, with how many QTG review items point to it) and `stale-value` (a column with a value in the target that the source now leaves empty). |
| Re-import | CMT adds and updates but never deletes, and the package leaves empty values out, so a value that became empty (a text split into sub-items, a correction no longer needed) keeps its old content, and an item id the source no longer has stays as a row. The `--target` report lists both; move a stale row's QTG review items before deleting it. |

## Backfill: what the app's views read

The app review of 2026-11-25 found pages empty because the earlier steps leave columns the flows fill later. This step
fills them once, the way the flows would, from one read-only export of the target.

1. **Export the target with CMT** using `target-backfill.xml` (simulators, requests, QTG submissions, evaluations,
   the v1 qualification bases, the calendar setting), saved as `flows/out/migration/in/backfill.zip`.
2. **Build the package.**

   ```text
   pnpm migrate --step backfill --target flows/out/migration/in/backfill.zip --out flows/out/migration/backfill
   ```

3. **Import** with CMT, with the flows **on**. Only the evaluations' completed date starts a flow: Evaluation
   completed then closes each one, sets its simulator's dates, plans the next recurrent evaluation and completes its
   request, as when a lead enters the date. No flow reacts to the other columns.

| Table | What is written |
|---|---|
| Qualification basis | One row per v1 `nopspi_qualbasis` name: the standard (v1 632980000 + n is v2 897630000 + n), issue and year (the v1 placeholder 1033 left empty). A v1 row with no standard is listed (`no-standard`). |
| Calendar setting | The one row the Schedule page reads, with the schema defaults (draft planning, warnings, month, colour by evaluation), only when the target has none. |
| Simulator | Next evaluation due = date last certified + 6, 12 or 24 months by frequency (12 when empty, listed as `no-frequency`), as Evaluation completed does. Only empty ones. |
| Request | Next due date of active requests, by the Request status rule: preliminary date (Waiting for QTG), the open QTG submission's review due (QTG review), on-site date (QTG accepted, Scheduled). Only empty ones. A request with no operator gets its simulator's operator (`backfill_links.py`); one whose simulator has none stays empty. |
| Evaluation | Completed on = the planned end (or start) of an active evaluation that ended before the day the step runs and has no completed date. The result stays empty, which the flow treats as qualified. |

## Why CMT

The project's tools read Dataverse only ([access and security](/docs/internal/guide/9-help/access-and-security/)). CMT keeps
the write in a person's hands, with Microsoft's tool, in dev or test, and gives raw values (choice numbers, lookup ids,
dates) that pac's text output does not.
