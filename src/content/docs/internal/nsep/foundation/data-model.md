---
title: "Data model"
---

The NSEP v2 tables, written as code in `schema/` with the [Schema DSL](/docs/tools/libraries/power-kit/schema-dsl/)
(design: `notes/design/overview.md`, sections 2, 3, 5 and 7). `pnpm schema:build` (or `pnpm build`) checks
them and writes `dist/schema.json`; the Schema as Code tool in XrmToolBox pushes that file to a
development environment ([Define the schema in code](/docs/internal/guide/4-build/define-the-schema/)).

- **Solution**: `NSEPTables` (publisher `Program_Integration`, prefix `nopspi`), not the flows' `NSEP`
  solution: a managed import of the flows-only package would otherwise remove the tables.
- **Labels**: every table, column, choice and status reason has an English and a French label.
- **Choice values**: written 0, 1, 2… in `schema/` and stored as 897630000, 897630001… (option
  prefix 89763). Code reads them by name, for example `RequestType.NewSimulator.value`.
- **Dates**: date only for a day (received on, due dates, completed on, the planned start and end of
  an evaluation, which is planned in whole days); user local date and time for a moment (start and end
  of a schedule entry). Each column's description says which.
- **Status**: where a record has steps, they are Status Reasons, so finished records are inactive and
  drop out of the active views. Dataverse keeps its built-in reasons Active (1) and Inactive (2) next to
  the ones below; the flows never set them, except Active and Inactive on a simulator, where they are
  the business values.

```mermaid
erDiagram
  nopspi_enterprises ||--o{ nopspi_simulator : "operator, sponsor"
  nopspi_qualificationbasis |o--o{ nopspi_simulator : "qualification basis"
  nopspi_evaluationperiod |o--o{ nopspi_simulator : "evaluation period"
  nopspi_simulator ||--o{ nopspi_certificateextension : "simulator (required)"
  nopspi_evaluationreport |o--o{ nopspi_certificateextension : "certificate"
  nopspi_aircrafttype |o--o{ nopspi_simulator : "aircraft type"
  nopspi_simulator ||--o{ nopspi_request : "simulator (required)"
  nopspi_simulator ||--o{ nopspi_simulatorcontact : "simulator (parent)"
  nopspi_enterprises |o--o{ nopspi_request : "operator, sponsor"
  nopspi_request ||--o{ nopspi_qtgsubmission : "request (parent)"
  nopspi_simulator ||--o{ nopspi_evaluation : "simulator (required)"
  nopspi_request |o--o{ nopspi_evaluation : "request"
  nopspi_evaluation ||--o{ nopspi_evaluationreport : "evaluation (required)"
  nopspi_request |o--o{ nopspi_gcformssubmission : "request"
  nopspi_gcformsform ||--o{ nopspi_gcformssubmission : "form (restrict)"
  nopspi_gcformsform |o--o{ nopspi_gcformssynclog : "form"
  nopspi_request ||--o{ nopspi_requestdocument : "request (parent)"
  nopspi_request ||--o{ nopspi_requestmessage : "request (parent)"
  nopspi_gcformssubmission |o--o{ nopspi_requestdocument : "submission"
  nopspi_evaluation |o--o{ nopspi_scheduleentry : "evaluation"
  nopspi_evaluation |o--o{ nopspi_planchange : "evaluation"
  nopspi_scheduleentry |o--o{ nopspi_planchange : "schedule entry"
  nopspi_servicestandard {
    choice nopspi_requesttype
    choice nopspi_deadline
    yesno nopspi_sla
    int nopspi_workingdays
  }
```

People (lead, inspector, reviewer, the person of a schedule entry) are lookups to the Dataverse users
table, `systemuser`; they are left out of the diagram.

## Where the schema lives

`schema/` has one file per table, in folders by group. A table that needs several files gets a folder with an
`index.ts` (the table) and its parts beside it; parts that more than one table uses go in `shared/`. `project.ts`
stays at the top: the tools read it.

```
schema/
  index.ts                 the tables, in creation order, and the names code imports
  project.ts               the project: key, id, publisher and solution
  shared/                  about, capabilities, choices, existing
  simulators/
    simulator/             index.ts (the table), profile.ts, technical.ts
    simulator-contact.ts
    aircraft-type.ts
    qualification-basis.ts
  requests/
    request/               index.ts (the table), intake.ts, outcome.ts, application.ts, eligibility.ts, eligibility-details.ts, eligibility-choices.ts
    qtg-submission.ts
    request-document.ts
    gcforms/
      form.ts
      submission/           index.ts (the table), status.ts
      sync-log/             index.ts (the table), counts.ts
    service-standard.ts
  evaluations/
    evaluation.ts
    evaluation-planning.ts
    evaluation-report.ts
    schedule-entry.ts
  calendar/
    choices.ts
    plan-change.ts
    calendar-setting.ts
```

The flows' table module (`flows/lib/nsep/tables/`) mirrors the same groups.

## Simulator (`nopspi_simulator`)

One flight simulation training device (FSTD). It merges v1 `cr161_simulatordevices` (the technical
profile) and `cr161_simulators` (the certification cycle and qualification basis). Organization owned.
Change tracking is on: Dataverse becomes the source of truth for simulators at go-live, and a later
phase updates the original simulator register from v2 by reading what changed (TC ID is the shared key).

Status Reason: **Active** (built in), **Proposed** (intake creates a new simulator with it),
**Voluntarily suspended**, under the Active state; **Inactive** (built in).

| Column                                                                                                                                                                                                                                                                                                             | Type                          | Required    | Meaning                                                                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `nopspi_tcid`                                                                                                                                                                                                                                                                                                      | text 20, primary              | yes         | TC ID; alternate key `nopspi_Simulator_tcId`, so it is unique. Temporary `NEW-` + request number for a new simulator sent without one (see the rules below) |
| `nopspi_name`                                                                                                                                                                                                                                                                                                      | text 200                      |             | Short description, such as operator and aircraft type                                                                                                       |
| `nopspi_operatorid`                                                                                                                                                                                                                                                                                                | lookup to enterprise          | recommended | The operator                                                                                                                                                |
| `nopspi_sponsorid`                                                                                                                                                                                                                                                                                                 | lookup to enterprise          |             | The sponsor                                                                                                                                                 |
| `nopspi_aircrafttypeid`                                                                                                                                                                                                                                                                                            | lookup to aircraft type       |             | Aircraft the device simulates                                                                                                                               |
| `nopspi_manufacturer`                                                                                                                                                                                                                                                                                              | text                          |             | FSTD manufacturer                                                                                                                                           |
| `nopspi_manufacturerserial`                                                                                                                                                                                                                                                                                        | text                          |             | Manufacturer's ID or serial number                                                                                                                          |
| `nopspi_tcdesignator`                                                                                                                                                                                                                                                                                              | text                          |             | Transport Canada designator                                                                                                                                 |
| `nopspi_qualificationlevel`                                                                                                                                                                                                                                                                                        | choice Qualification level    |             | Level A to D, Level 1 to 7, MCC, IPC                                                                                                                                  |
| `nopspi_qualificationbasisid`                                                                                                                                                                                                                                                                                      | lookup to qualification basis |             | Standard the device is qualified under                                                                                                                      |
| `nopspi_naaqualificationlevel`                                                                                                                                                                                                                                                                                     | text                          |             | Level given by another country's authority                                                                                                                  |
| `nopspi_initialapprovaldate`                                                                                                                                                                                                                                                                                       | date only                     |             | Day first approved                                                                                                                                          |
| `nopspi_datelastcertified`                                                                                                                                                                                                                                                                                         | date only                     |             | Day of the last completed evaluation                                                                                                                        |
| `nopspi_evaluationfrequency`                                                                                                                                                                                                                                                                                       | choice                        |             | Every 6 months, Every 12 months, Every 24 months (to confirm; offered by the old tracker, not yet confirmed)                                                                                                                             |
| `nopspi_nextevaluationdue`                                                                                                                                                                                                                                                                                         | date only                     |             | Day the next recurrent evaluation is due: date last certified + frequency, stored (not a formula) and set by the evaluation-completed flow                  |
| `nopspi_location`, `nopspi_street`, `nopspi_cityprovince`, `nopspi_postalcode`, `nopspi_country`                                                                                                                                                                                                                   | text                          |             | Site and address of the device                                                                                                                              |
| `nopspi_aerodynamicmodel`, `nopspi_enginedatarevision`, `nopspi_flightcontroldatarevision`, `nopspi_fmsmodel`, `nopspi_hostcomputer`, `nopspi_motionsystem`, `nopspi_primaryengine`, `nopspi_systemdisplay`, `nopspi_approach1`, `nopspi_approach2`                                          | text                          |             | Technical profile                                                                                                                                           |
| `nopspi_yearofmanufacture`                                                                                                                                                                                                                                                                                         | whole number 1950-2100        |             | Year the device was built (a year in text in v1)                                                                                                            |
| `nopspi_fadecversion`, `nopspi_avionicssuite`, `nopspi_avionicsstandardrevision`, `nopspi_primarythrust`, `nopspi_alternateengine`, `nopspi_alternateenginethrust`, `nopspi_visualgroundsegment`, `nopspi_efbclass`, `nopspi_gpsmodel`, `nopspi_projector`, `nopspi_imagegenerator`, `nopspi_controlloadingsystem` | text 200                      |             | Technical profile of the Qualification Profile (FADEC, avionics, thrust, alternate engine, visual, EFB, GPS, projector, image generator, control loading)   |
| `nopspi_operatorfstdid`, `nopspi_naafstdid`, `nopspi_naaname`, `nopspi_naaqualificationbasis`, `nopspi_tcpilottyperating`, `nopspi_alternatemeansofcompliance`                                                                                                                                                     | text 200                      |             | Identifiers and approvals of the Qualification Profile: operator and NAA FSTD ids, NAA name and basis, TC pilot type rating, alternate means of compliance  |
| `nopspi_naarecurrentdue`                                                                                                                                                                                                                                                                                           | date only                     |             | Day the NAA recurrent evaluation is due                                                                                                                     |
| `nopspi_airports`, `nopspi_additionalqualifications`, `nopspi_restrictions`                                                                                                                                                                                                                                        | multiple lines 4,000          |             | Being retired: the lists are child rows (see Simulator lists), one item per line                                                                                                                                    |

**Capabilities** (`nopspi_capabilities`, multi-select, default empty): the capabilities the device is qualified for.
Its options are the global choice Capability (`nopspi_capability`, 38 options, from CAT I to Smoke). The same column
is on the evaluation report, where it holds the capabilities the evaluation confirmed. The stored value is the list of
option numbers, for example `897630000,897630003`. The 38 yes/no capability columns (`nopspi_cati` to `nopspi_smoke`)
are being retired: the data move `capabilities` copies them to this column, then they are deleted. They merged the v1
`cr161_*txt` texts of `cr161_simulatordevices` and the yes/no columns of `nopspi_certificateandreport`; HUD/HUG (a
duplicate of HUD/HGS), Exemption approval (not a capability) and Convertible (a text of the profile) are not capabilities.

Relationships: requests and evaluations point to it (deleting a simulator that has any is refused).
Its contacts are its children (deleted with it).

## Simulator lists (child tables and Convertible to)

The lists of a simulator are rows of child tables, not memos: one row per item, deleted with the simulator. The old text
columns (`nopspi_airports`, `nopspi_additionalqualifications`, `nopspi_restrictions` and `nopspi_convertible`) are being
retired; the data move `simulator-lists` copies them to these rows and links.

| Table                              | Meaning                                                              | Columns                                        |
| ---------------------------------- | -------------------------------------------------------------------- | ---------------------------------------------- |
| `nopspi_simulatorairport`          | An airport the device is used at (Simulator airport)                 | `nopspi_name` (primary), `nopspi_icaocode`, `nopspi_simulatorid` (parental) |
| `nopspi_simulatorqualification`    | One additional qualification (Additional qualification)              | `nopspi_name` (primary), `nopspi_simulatorid` (parental)                     |
| `nopspi_simulatorrestriction`      | One restriction on the device (Restriction)                          | `nopspi_name` (primary), `nopspi_details`, `nopspi_simulatorid` (parental)   |

**Convertible to** (`nopspi_simulator_aircrafttype_convertible`) is a many-to-many relationship between simulators and
aircraft types: the aircraft types a simulator converts to. It replaces the `nopspi_convertible` text of the profile.

## Simulator contact (`nopspi_simulatorcontact`)

One person to contact about a simulator, in one role. Replaces the six contact groups of the v1
qualification profile (four columns each, on the device row). User owned.

Role is one of six, with one contact per role per simulator: Operator management, Operator technical,
Operator TC representative, Sponsor management, Sponsor technical, Sponsor TC representative.

| Column               | Type                          | Required | Meaning                                     |
| -------------------- | ----------------------------- | -------- | ------------------------------------------- |
| `nopspi_name`        | text 200, primary             | yes      | Name of the contact person                  |
| `nopspi_simulatorid` | lookup to simulator, parental | yes      | The device; the contact is deleted with it  |
| `nopspi_role`        | choice Role                   | yes      | The role the person plays for the simulator |
| `nopspi_title`       | text 200                      |          | Job title                                   |
| `nopspi_phone`       | text 50, phone                |          | Phone number                                |
| `nopspi_email`       | text 200, email               |          | Email address                               |

The alternate key `nopspi_SimulatorContact_simulatorRole` (simulator + role) makes one contact per role
per simulator.

## Aircraft type (`nopspi_aircrafttype`)

An aircraft type a simulator represents, one table for two sources (decision 28). Organization owned.

The `nopspi_source` column (choice) says where a row comes from:

- **Register**: loaded from the Canadian Civil Aircraft Register by the register sync. Created and updated only by the
  sync, never by hand; a type that leaves the register is set inactive, not deleted. The sync waits for read access to
  the register from the EBIDA team; until then the list is loaded by hand from the register query.
- **Manual**: a generic, interim or new type the team adds (the default). The sync never touches it. Only the NSEP Lead
  and NSEP Integration roles create and change Manual rows; everyone reads the table.

The register columns hold the register's data for a Register row. A type is named by its full name (make, model, series,
popular name) without the register's placeholder words.

| Column                    | Type                   | Required | Meaning                                                                                                                  |
| ------------------------- | ---------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------ |
| `nopspi_name`             | text 100, primary      | yes      | Name of the type; alternate key `nopspi_AircraftType_name`, so it is unique (intake and the migration match on it)      |
| `nopspi_source`           | choice Source          | yes      | Register (created by the sync) or Manual (added by the team); default Manual                                             |
| `nopspi_icaodesignator`   | text 10                | no       | ICAO aircraft type designator, such as B738 (from the register)                                                          |
| `nopspi_manufacturer`     | text 200               | no       | The make of the type                                                                                                     |
| `nopspi_models`           | multi-line 4,000       | no       | Make, model and series of each register row, separated by `; `                                                           |
| `nopspi_popularnames`     | text 1,000             | no       | Popular names, such as DASH 8 Q400                                                                                       |
| `nopspi_category`         | text 50                | no       | Fixed wing, rotorcraft or lighter-than-air                                                                               |
| `nopspi_engines`          | text 10                | no       | Number of engines                                                                                                        |
| `nopspi_enginetype`       | text 50                | no       | Engine type                                                                                                              |
| `nopspi_wakecategory`     | text 50                | no       | ICAO wake turbulence category                                                                                            |
| `nopspi_typecertificates` | text 1,000             | no       | Canadian type certificate numbers, separated by `; `                                                                     |
| `nopspi_refreshedon`      | date only              | no       | The day the register columns were last loaded                                                                            |
| `nopspi_icaotypeid`       | lookup to ICAO aircraft type | no | Being retired: the register columns are on this table now. Kept until the aircraft types data move has read it          |

Relationships: simulators point to it (deleting a type that a simulator uses is refused). Simulators convert to
aircraft types through the Convertible to relationship (see Simulator lists).

## ICAO aircraft type (`nopspi_icaoaircrafttype`)

Being retired (decision 28): the register columns of each ICAO type are now on the aircraft type itself. The table is
kept until the aircraft types data move (`aircraft-types`) has copied them, then it is deleted with its lookup. It was
loaded from the Canadian Civil Aircraft Register in Databricks (proof of concept: `notes/inputs/aircraft-types-databricks.md`;
the load is in [the migration page](/docs/internal/nsep/operations/migration/)). Organization owned.

| Column                    | Type               | Required | Meaning                                                                           |
| ------------------------- | ------------------ | -------- | --------------------------------------------------------------------------------- |
| `nopspi_designator`       | text 10, primary   | yes      | ICAO type designator, such as B738; alternate key, so it is unique                |
| `nopspi_manufacturer`     | text 200           | no       | The make most register rows of the type give                                      |
| `nopspi_models`           | multi-line 4,000   | no       | Make, model and series of each register row, separated by `; `                    |
| `nopspi_popularnames`     | text 1,000         | no       | Popular names, such as DASH 8 Q400                                                |
| `nopspi_category`         | text 50            | no       | Fixed wing, rotorcraft or lighter-than-air                                        |
| `nopspi_engines`          | text 10            | no       | Number of engines                                                                 |
| `nopspi_enginetype`       | text 50            | no       | Engine type                                                                       |
| `nopspi_wakecategory`     | text 50            | no       | ICAO wake turbulence category                                                     |
| `nopspi_typecertificates` | text 1,000         | no       | Canadian type certificate numbers, separated by `; `                              |
| `nopspi_refreshedon`      | date only          | no       | The day the row was last loaded from Databricks                                   |

## Qualification basis (`nopspi_qualificationbasis`)

A qualification standard and issue a simulator is qualified under. Reference data, migrated from v1
`nopspi_qualbasis` (69 rows, the year 1033 fixed). Organization owned.

| Column            | Type                   | Required | Meaning                                                                                        |
| ----------------- | ---------------------- | -------- | ---------------------------------------------------------------------------------------------- |
| `nopspi_name`     | text 200, primary      | yes      | Title shown on the simulator                                                                   |
| `nopspi_standard` | choice                 |          | TP 9685 (TCCA), 14 CFR Part 60 (FAA), AC 120 (FAA), CS-FSTD (EASA), JAR-FSTD (JAA/EASA), Other |
| `nopspi_issue`    | text 50                |          | Issue or revision                                                                              |
| `nopspi_year`     | whole number 1950-2100 |          | Year the issue was published                                                                   |

Relationships: simulators point to it; QPS requirements point to the TP 9685 edition they belong to.

## QPS requirement (`nopspi_qpsrequirement`)

One item of a TP 9685 QPS table: a section, a heading, a requirement or an objective test, from the structured QPS
source (`flows/qps.py source`, reviewed by the NSEP lead). The items form a tree (`nopspi_parentid`), in the manner
of the Justice Laws XML of the regulations. Loaded with `pnpm migrate --step qps`
([migration](/docs/internal/nsep/operations/migration/)); read only in the app. Organization owned.

| Column                 | Type                                  | Required | Meaning                                                                           |
| ---------------------- | ------------------------------------- | -------- | --------------------------------------------------------------------------------- |
| `nopspi_itemid`        | text 50, primary                      | yes      | The table and label, such as `A2A-1.b.4` (a point listed in a text: `A3A-3.b.4(i)`); alternate key with the edition |
| `nopspi_editionid`     | lookup to qualification basis         | yes      | The TP 9685 edition, such as TP 9685 Rev 3                                        |
| `nopspi_qpstable`      | text 10                               |          | The QPS table, such as A2A (a part numbered again from 1 is `D1B-2`)              |
| `nopspi_appendix`      | choice (QPS appendix)                 |          | The device and aircraft of the table (A to F)                                     |
| `nopspi_kind`          | choice                                |          | General requirements, Objective tests, Functions and subjective tests             |
| `nopspi_label`         | text 50                               |          | The item's number, unique among its siblings, such as 1.b.4                       |
| `nopspi_parentid`      | lookup to QPS requirement             |          | The item it is under                                                              |
| `nopspi_title`         | text 400                              |          | The short title (marginal note)                                                   |
| `nopspi_titlesource`   | choice                                |          | TP, Lead, Other table, Proposed, Draft                                            |
| `nopspi_text`, `nopspi_testdetails`, `nopspi_tolerance`, `nopspi_conditions`, `nopspi_notes` | multiple lines 10,000 | | The texts of the item, as in the TP |
| `nopspi_levels`        | text 200                              |          | The levels it applies to, a mark after its level: `B (R), C, D`                   |
| `nopspi_levelskey`     | text 100                              |          | The levels between bars, `\|B\|C\|D\|`, to filter by level                        |
| `nopspi_soc`, `nopspi_heading`, `nopspi_reserved` | yes/no      |          | A statement of compliance is needed; a section, category or heading that only groups items; a reserved number |
| `nopspi_requirement`   | yes/no                                |          | The item states something to check; the opposite of heading (a reserved number is neither). The review checklist lists these |
| `nopspi_depth`, `nopspi_order` | whole number                  |          | 1 for a section, 2 for 1.a…; the item's place in its table                        |
| `nopspi_tpentry`, `nopspi_correction` | text 400, text 400     |          | The entry the TP prints (a number or a heading), and how the source corrected it (with the lead's decision) |

## Evaluation period (`nopspi_evaluationperiod`)

A rule for how often a simulator is re-evaluated: CARs 606.03, a national exemption, a BASA SIP agreement or an
exemption for one device (decision 26; [Evaluation periods](/docs/internal/nsep/lifecycle/evaluation-periods/)). Organization owned,
with notes for the signed document. A simulator points to one row (`nopspi_evaluationperiodid`) and holds the foreign
authority's expiry in `nopspi_foreignvalidto`.

| Column | Type | Required | Meaning |
| --- | --- | --- | --- |
| `nopspi_name` | text 200, primary | yes | Shown on the simulator |
| `nopspi_reference` | text 100 | yes | CARs 606.03, NCR-024-2026, FAA BASA SIP |
| `nopspi_scope` | choice | yes | All devices of its kind, One device |
| `nopspi_devicekind` | choice | yes | Flight simulator, Flight training device, Any device |
| `nopspi_rule` | choice | yes | Months after the evaluation, Foreign authority's expiry |
| `nopspi_months` | whole number 1-120 | | Months between evaluations |
| `nopspi_effectivefrom`, `nopspi_effectiveto` | date only | | When the rule applies |
| `nopspi_standard` | yes/no | | The period a new simulator of its kind gets |
| `nopspi_reason` | memo 4,000 | | Why, and the conditions |

## Certificate extension (`nopspi_certificateextension`)

An extension or exemption letter on a simulator's certificate; the certificate-extended flow moves the simulator's next
evaluation due and the report's valid to when it is later. User owned, with notes for the letter.

| Column | Type | Required | Meaning |
| --- | --- | --- | --- |
| `nopspi_name` | text 100, primary | yes | Letter number |
| `nopspi_kind` | choice | yes | Extension, Exemption |
| `nopspi_simulatorid` | lookup simulator (restrict) | yes | The simulator |
| `nopspi_evaluationreportid` | lookup evaluation report (restrict) | | The certificate extended |
| `nopspi_grantedon` | date only | | Day the letter was signed |
| `nopspi_validtobefore` | date only | | The date before the letter (filled in by the flow) |
| `nopspi_validto` | date only | yes | The new last day in force |
| `nopspi_reason` | memo 4,000 | | Why it was granted |
## Enterprise (`nopspi_enterprises`, existing)

An operator or sponsor organisation. Owned by the NOIR solution (SurveillancePlanningandTracking):
the schema declares it as an existing table (`existingTable`, primary key `nopspi_enterprisesid`, entity
set `nopspi_enterpriseses`) and only points lookups at it; it never creates or changes it. NOIR must
be installed wherever NSEP is (open decision 8 of the design).

## Request (`nopspi_request`)

One request to NSEP. Merges v1 `cr161_nseprequests` and `cr161_newsimulatorevaluationrequest`; no
data migrated. User owned.

Status Reason (design section 3), set by the request-status and qtg-review flows:

| Status               | State    | Value     |
| -------------------- | -------- | --------- |
| Received             | Active   | 897630000 |
| Waiting for QTG      | Active   | 897630001 |
| QTG review           | Active   | 897630002 |
| Changes required     | Active   | 897630003 |
| QTG accepted         | Active   | 897630004 |
| Scheduled            | Active   | 897630005 |
| Information required | Active   | 897630009 |
| On hold              | Active   | 897630010 |
| Completed            | Inactive | 897630006 |
| Rejected             | Inactive | 897630007 |
| Withdrawn            | Inactive | 897630008 |

| Column                             | Type                                           | Required    | Meaning                                                                                                          |
| ---------------------------------- | ---------------------------------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------- |
| `nopspi_number`                    | text 20, primary, autonumber `NSEP-{SEQNUM:5}` |             | Request number, given by Dataverse on create                                                                     |
| `nopspi_type`                      | choice Request type                            | yes         | New simulator, Recurrent, Change, Voluntary suspension, Reinstatement, Upgrade, Relocation                     |
| `nopspi_simulatorid`               | lookup to simulator                            | yes         | The device; intake creates a Proposed simulator for a new one                                                    |
| `nopspi_operatorid`                | lookup to enterprise                           | recommended | The operator making the request                                                                                  |
| `nopspi_contactname`               | text 200                                       |             | Who to write to                                                                                                  |
| `nopspi_contactemail`              | text 200, email                                |             | Gets the acknowledgement                                                                                         |
| `nopspi_contactphone`              | text 50, phone                                 |             | Phone number of the contact                                                                                      |
| `nopspi_sla`                       | yes/no                                         |             | The operator has a service level agreement                                                                       |
| `nopspi_receivedon`                | date only                                      | yes         | Day the request arrived                                                                                          |
| `nopspi_leadid`                    | lookup to user                                 |             | NSEP lead in charge                                                                                              |
| `nopspi_inspectorid`               | lookup to user                                 |             | Inspector assigned by the lead                                                                                   |
| `nopspi_preliminaryevaluationdate` | date only                                      |             | Set when the lead accepts the request                                                                            |
| `nopspi_onsitedate`                | date only                                      |             | Day the on-site evaluation starts                                                                                |
| `nopspi_nextduedate`               | date only                                      |             | The next day something is due on the request, set by the flows, never by hand (the Overdue view reads it)       |
| `nopspi_details`                   | multiple lines 10,000                          |             | What the operator asks for                                                                                       |
| `nopspi_requestform`               | file                                           |             | Being retired: files are request documents. The file received by intake                                                                                      |
| `nopspi_sladocument`               | file                                           |             | Being retired: files are request documents. The signed agreement                                                                                             |
| `nopspi_refunddue`                 | yes/no                                         |             | 50% refund owed after five QTG reviews                                                                           |
| `nopspi_paymentconfirmedon`        | date only                                      |             | Day the payment was confirmed                                                                                    |
| `nopspi_receiptnumber`             | text 50                                        |             | The payment's receipt number, as finance gives it; set by NSEP staff                                             |
| `nopspi_invoicetype`               | choice (local)                                 |             | What the invoice is for: Application fee (897630000), Cost recovery (897630001), Refund (897630002)              |
| `nopspi_rejectionreason`           | choice (local)                                 |             | QTG reviews exhausted (897630000), Inspection not successful (897630001), Other (897630002)                      |
| `nopspi_intakeissues`              | multiple lines 10,000                          |             | Written by intake: one line per failed check (design section 4); read by the lead; empty when every check passed |
| `nopspi_requestedevaluationdate`   | date only                                      |             | Day the operator asks for                                                                                        |
| `nopspi_priority`                  | choice                                         |             | Regular, Expedited                                                                                               |
| `nopspi_prioritylevel`             | choice                                         |             | The lead's ranking: 1 (most urgent), 2, 3, 4, NA when it does not apply                                          |
| `nopspi_sponsorid`                 | lookup to enterprise                           |             | The sponsor named in the Letter of Intent                                                                        |
| `nopspi_affectstraining`           | yes/no                                         |             | The change affects pilot training and checking                                                                   |
| `nopspi_trainingchanges`           | multiple lines 4,000                           |             | How training and checking change                                                                                 |
| `nopspi_impactsmqtg`               | yes/no                                         |             | The change impacts the MQTG                                                                                      |
| `nopspi_dynamicschanges`           | yes/no                                         |             | The change alters flight or ground dynamics                                                                      |
| `nopspi_modificationdescription`   | multiple lines 4,000                           |             | Description of the modification or update                                                                        |
| `nopspi_typerating`                | text 100                                       |             | Associated aircraft type rating                                                                                  |
| `nopspi_authorityid`               | text 100                                       |             | The device's id with the local or foreign authority                                                              |
| `nopspi_approvalauthority`         | text 200                                       |             | TCCA operations approval authority                                                                               |
| `nopspi_evaluationroute`           | choice (local)                                 |             | Canada, Foreign, BASA SIP: picks the documents the emails ask for; empty is Canada                              |
| `nopspi_deviceuse`                 | choice (local)                                 |             | Approved training program, Dry lease only, Other purposes (cost recovered)                                       |
| `nopspi_qtgcommitment`             | choice (local)                                 |             | Where the QTG tests are run: Factory (45 days before) or On site (30 days before)                                |
| `nopspi_qtgpresentation`           | choice (local)                                 |             | How the QTG tests are presented: Manual tests, Automatic tests                                                   |
| `nopspi_costrecoverycontact`       | multiple lines 2,000                           |             | Foreign evaluation: who signs and pays the Cost Recovery Form (company, name, position, address, email, phone)   |
| `nopspi_amcrequested`              | multiple lines 4,000                           |             | The alternate means of compliance the operator asks for                                                          |
| `nopspi_airportscenes`              | multiple lines 4,000                           |             | BASA SIP: the Canadian airport scenes the device will use                                                        |
| `nopspi_canadiancompanies`         | multiple lines 4,000                           |             | BASA SIP: the Canadian companies that will use the device                                                        |
| `nopspi_applicantlegalname`        | text 200                                       |             | Initial eligibility: legal name of the applicant submitting the Letter of Intent                                 |
| `nopspi_applicanttype`             | choice (local)                                 |             | Legal form: Corporation (897630000), Partnership, Individual, Government entity, Other legally recognized organization (897630004) |
| `nopspi_applicantisoperator`, `nopspi_applicantissponsor` | yes/no                 |             | Whether the applicant will be the operator named on the FSTD certificate; whether the applicant will act as sponsor |
| `nopspi_eligibilitycertificate`    | choice (local)                                 |             | Certificate held or active application under TP 9685 Rev 3 §2.6: Private Operator Certificate (CAR Part VI) (897630000), Air Operator Certificate (CAR Part VII), Flight Training Unit Operator Certificate (CAR Part IV), Canadian ATO certificate (CAR Part IV), Foreign equivalent ATO certificate, Transport Canada ATO Pilot Project participant, Type Rating Training Organization certification, None of the above (897630007) |
| `nopspi_approvedtrainingprogram`, `nopspi_trainingprogram` | yes/no; multiple lines 2,000 |    | Whether the FSTD is for a TC-approved flight training program; program and approval authority identified         |
| `nopspi_useflightcrewtraining`, `nopspi_usepilotproficiencycheck`, `nopspi_useskillsassessment`, `nopspi_uselicenceissuance`, `nopspi_usetyperatingendorsement`, `nopspi_userecencyactivity`, `nopspi_useothercreditactivity` | yes/no | | Regulatory credit uses under the CARs (flight-crew training, PPC, skills assessment, licence issuance, type-rating endorsement, recency/qualification, other CAR Part IV/VI/VII credit) |
| `nopspi_qpsappendix`              | choice (QPS appendix)                          |             | Requested TP 9685 QPS chapter and appendix (A to F)                                                              |
| `nopspi_currentqpsproposed`, `nopspi_deviationoramcrequested` | yes/no                  |             | Current applicable QPS proposed; deviation or alternate means of compliance requested                            |
| `nopspi_managementrepresentative`  | text 200                                       |             | Name and position of the sponsor's management representative                                                       |
| `nopspi_qtgincludesobjectivetests`, `nopspi_independentvalidationdata`, `nopspi_operationstaskscompleted`, `nopspi_designatedpilotsqualified` | yes/no | | QTG includes objective tests; independent validation data proposed; Operations Tasks completed; designated pilots qualified |
| `nopspi_supportsrecurrentcycle`, `nopspi_recurrentresourcesready`, `nopspi_pathwayconfirmedwithnsep`, `nopspi_declarationconfirmed` | yes/no | | Sponsor supports 6/12-month recurrent cycle; recurrent resources available; regulatory pathway confirmed with NSEP; declaration confirmed |
| `nopspi_ownershipandauthority`, `nopspi_certificateappstatus`, `nopspi_foreigncertificatedetails`, `nopspi_qtgvalidationnotes`, `nopspi_foreignacceptancescope` | multiple lines 4,000 | | Conditional follow-up notes: ownership and operational authority; certificate application status; foreign ATO certificate details; QTG validation notes; foreign/BASA acceptance scope |
| `nopspi_otherapplicanttypedetails` | multiple lines 2,000                           |             | Follow-up when Applicant type is Other legally recognized organization: legal form and governing registration     |

From `nopspi_requestedevaluationdate` on, the columns are the request's own Letter of Intent answers (the form:
`notes/intake/form-spec.md`): decisions 27 and 30 added the application answers (`nopspi_evaluationroute` to
`nopspi_canadiancompanies`), and decision 39 added the 32 initial eligibility columns for the **New simulator** branch
(`nopspi_applicantlegalname` to `nopspi_otherapplicanttypedetails`). Answers that describe the device (aircraft type,
manufacturer, type and level, location, qualification standard) are not copied onto the request: intake fills them on a
new Proposed simulator, and for a known simulator lists the differences in Intake issues.

The 32 initial eligibility columns (`nopspi_applicantlegalname` to `nopspi_otherapplicanttypedetails`) are being retired:
the answers are one row per request in [Request eligibility](#request-eligibility-nopspi_requesteligibility) (decision 47).
The request's two file columns (`nopspi_requestform` and `nopspi_sladocument`) are being retired too: the files are
[request documents](#request-document-nopspi_requestdocument).

Relationships: QTG submissions, request documents and request messages are its children; evaluations may point to it.
Its request eligibility row is its child (one row per request).

## Request eligibility (`nopspi_requesteligibility`)

The 32 initial eligibility answers (answers 41 to 72) of a New simulator request, on their own table (decision 47). One
row per request: a 1:1 child with a required parental lookup `nopspi_requestid` (deleting the request deletes its row),
and an alternate key on that lookup, so a second row for one request is refused. The intake writes the row after it
creates the request, when the request is for a New simulator or when one of the answers is given. The columns keep the
names and types the request had (the same descriptions), so the form and the reports read them by the same names.
User owned.

| Column             | Type                        | Required | Meaning                                                              |
| ------------------ | --------------------------- | -------- | -------------------------------------------------------------------- |
| `nopspi_name`      | text 20, primary            |          | Number, given by Dataverse on create (ELIG-00001)                    |
| `nopspi_requestid` | lookup to request, parental | yes      | The request the answers belong to; one row per request               |

The other columns are the 32 answers, with the names and types the request had (the same list as above, from
`nopspi_applicantlegalname` to `nopspi_otherapplicanttypedetails`). An alternate key on the request lookup makes one row
per request.

Decision 32 now reads: every question has a column on its answer table (the request, or the request eligibility for the
initial eligibility answers). The data move `eligibility` copies the existing values from the request into rows.

## QTG submission (`nopspi_qtgsubmission`)

One QTG submitted for a request, and its review. Replaces the v1 review counter, `cr161_temp`, the
dates parsed from approvals and the five MQTG file slots. User owned.

| Column              | Type                        | Required | Meaning                                                                         |
| ------------------- | --------------------------- | -------- | ------------------------------------------------------------------------------- |
| `nopspi_name`       | text 100, primary           |          | Set by the qtg-review flow: request number and submission number                |
| `nopspi_requestid`  | lookup to request, parental | yes      | The request; the submission is deleted, shared and assigned with it             |
| `nopspi_number`     | whole number 1-99           | yes      | 1, 2, 3…; alternate key `nopspi_QtgSubmission_requestNumber` (request + number) |
| `nopspi_receivedon` | date only                   | yes      | Day the QTG arrived                                                             |
| `nopspi_reviewdue`  | date only                   |          | Day the review must be done, from the service standard                          |
| `nopspi_reviewerid` | lookup to user              |          | Who reviews it                                                                  |
| `nopspi_outcome`    | choice                      |          | Accepted, Changes required; empty while the review is open                      |
| `nopspi_decidedon`  | date only                   |          | Day the outcome was set (for the paused days)                                   |
| `nopspi_comments`   | multiple lines 10,000       |          | Reviewer's comments                                                             |
| `nopspi_appendix`   | choice (QPS appendix)       |          | The TP 9685 appendix the review checks (A to F); the checklist button sets it from the simulator |
| `nopspi_file`       | file, up to 1 GB            |          | The QTG as submitted                                                            |

Relationships: its QTG review items are its children (the checklist of the review).

## QTG review item (`nopspi_qtgreviewitem`)

One QPS objective test checked in the review of a QTG submission. The **Build review checklist** button of the
submission adds one per test of its appendix at its simulator's level ([QTG review](/docs/internal/nsep/lifecycle/qtg-review/));
together they are the compliance matrix of the review. User owned.

| Column                  | Type                                   | Required | Meaning                                                                    |
| ----------------------- | -------------------------------------- | -------- | -------------------------------------------------------------------------- |
| `nopspi_name`           | text 450, primary                      |          | The item id and title, such as `A2A-1.b.4 Normal take-off`; set by the button |
| `nopspi_submissionid`   | lookup to QTG submission, parental     | yes      | The submission reviewed                                                    |
| `nopspi_requirementid`  | lookup to QPS requirement, restrict    | yes      | The test checked; alternate key with the submission, so a test is there once |
| `nopspi_status`         | choice                                 |          | Compliant, Compliant with observation, Non-compliant or insufficient evidence, Not applicable; empty until reviewed |
| `nopspi_qtgreference`   | text 200                               |          | Where the QTG shows the test (section, page)                               |
| `nopspi_evidence`       | multiple lines 4,000                   |          | What the QTG shows                                                         |
| `nopspi_finding`        | multiple lines 4,000                   |          | What is missing or wrong, for the operator                                 |
| `nopspi_order`          | whole number                           |          | The test's place in its QPS table, to sort the checklist                   |

## GC Forms form (`nopspi_gcformsform`)

The register of the GC Forms forms that the sync Function reads: one row per form, kept by the Program
Integration team. Organization owned.

The GC Forms tables, and the request documents, are written by the GC Forms sync Function
(`functions/gcforms-sync/`, coming); the intake-gcforms flow only sets a document's request. The Function writes the key facts it reads
from the Key Vault secret's tags and the results of its runs; it never stores a key or an answer here.

| Column                             | Type                      | Required | Meaning                                                                                                                                                                                                                                                        |
| ---------------------------------- | ------------------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `nopspi_name`                      | text 200, primary         |          | The form's name for the team                                                                                                                                                                                                                                   |
| `nopspi_formid`                    | text 100                  | yes      | The GC Forms form id; alternate key `nopspi_GcFormsForm_formId`, so one row per form                                                                                                                                                                           |
| `nopspi_titleen`, `nopspi_titlefr` | text 400                  |          | The form's title in each language, as GC Forms shows it                                                                                                                                                                                                        |
| `nopspi_keyvaultsecretname`        | text 127                  | yes      | Name of the Key Vault secret that holds the form's API key; never the key itself                                                                                                                                                                               |
| `nopspi_active`                    | yes/no, default Yes       |          | The Function reads only active forms; the PI team sets it                                                                                                                                                                                                      |
| `nopspi_keyid`                     | text 100                  |          | Written by the Function from the secret's tags: the key's id, not the secret                                                                                                                                                                                   |
| `nopspi_keyissuedon`               | date only                 |          | Written by the Function from the secret's `issuedOn` tag                                                                                                                                                                                                       |
| `nopspi_rotationperioddays`        | whole number 30-730       |          | Days between two keys; 365 when empty (the DSL has no whole-number default). The Function warns before the rotation is due                                                                                                                                     |
| `nopspi_rotationwarnedon`          | date only                 |          | Last day the Function warned about the rotation                                                                                                                                                                                                                |
| `nopspi_lastsuccesson`             | date and time, user local |          | Last run that read the form without error                                                                                                                                                                                                                      |
| `nopspi_lastcheckedon`             | date and time, user local |          | Last empty run: a run that found no new submission for the form, without error                                                                                                                                                                                 |
| `nopspi_lasterror`                 | multiple lines 2,000      |          | The error of the last failed run; no answer or personal data                                                                                                                                                                                                   |
| `nopspi_lasterroron`               | date and time, user local |          | When the last error was set                                                                                                                                                                                                                                    |
| `nopspi_documentelements`          | multiple lines 2,000      |          | JSON map of the form's file elements: element id to document kind (`Qtg`, `ModificationSheet`, `SlaAgreement`, `Other`, `CostRecoveryForm`). Written by each generation from the file questions' `nopspi_documentkind` (entries of older versions stay). A file from an element not listed is `Other`. An invalid map is ignored, with a warning in the run summary, and every file is `Other` |

## GC Forms submission (`nopspi_gcformssubmission`)

One decrypted GC Forms submission, staged by the sync Function and turned into a request by the
intake-gcforms flow. Organization owned.

The Function creates the row with Status Receiving, then sets Received, which starts the flow. The flow
sets Processed when the request exists, or Failed with the reason. A submission whose checksum fails gets
Integrity Invalid and Status Problem, and it is never confirmed to GC Forms. The Function deletes Processed
rows, with their answers, after the retention period (90 days by default). No confirmation code and no key
material are stored.

| Column                   | Type                                                    | Required | Meaning                                                                                                             |
| ------------------------ | ------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------- |
| `nopspi_name`            | text 200, primary                                       |          | Set by the Function: the form's name and the submission name                                                        |
| `nopspi_formid`          | lookup to GC Forms form, restrict                       | yes      | The form; restrict, not parental: deleting a form does not delete its staged submissions                            |
| `nopspi_gcformid`        | text 100                                                | yes      | The GC Forms form id, copied from the form; first part of the alternate key                                         |
| `nopspi_submissionname`  | text 100                                                | yes      | The GC Forms submission name, such as `01-08-a571`; second part of the alternate key                                |
| `nopspi_createdat`       | date and time, user local                               |          | The instant GC Forms created the submission                                                                         |
| `nopspi_formversion`     | whole number 1-10,000                                   |          | The GC Forms version of the form the answers were given on                                                          |
| `nopspi_answers`         | multiple lines 1,048,576                                |          | The decrypted answers as JSON, keyed by element id                                                                  |
| `nopspi_requestid`       | lookup to request                                       |          | The request intake created from the submission; set by the intake-gcforms flow                                      |
| `nopspi_integrity`       | choice: Valid, Invalid                                  |          | Whether the answers matched their checksum                                                                          |
| `nopspi_status`          | choice: Receiving, Received, Processed, Problem, Failed | yes      | Where the submission is in the intake. A plain choice, not a status reason, so the Function sets it with one update |
| `nopspi_errortext`       | multiple lines 4,000                                    |          | The error or the problem found; never answer text                                                                   |
| `nopspi_confirmedon`     | date and time, user local                               |          | When GC Forms confirmed the submission                                                                              |
| `nopspi_attachmentcount` | whole number 0-500                                      |          | Number of files attached to the submission                                                                          |

Keys: `nopspi_GcFormsSubmission_formSubmission` (GC Forms form id + submission name) makes one staged row
per submission. The Function creates rows create-only, so a second run finds the row instead of making a
copy.

## GC Forms sync log (`nopspi_gcformssynclog`)

One row per sync run that found something or failed, and one per "Sync GC Forms now" request. Organization
owned. Requested by is the standard `createdby` of the row: the person who pressed the button, for a manual
run.

The manual button creates a row with Status Requested and Trigger Manual; the Function sets Running, then
the end state. A run that finds nothing and fails nothing writes no row. The gcforms-alerts flow reads the
rows: Failed and Warning rows send an email to the PI team.

| Column             | Type                                                                                       | Required | Meaning                                                                     |
| ------------------ | ------------------------------------------------------------------------------------------ | -------- | --------------------------------------------------------------------------- |
| `nopspi_name`      | text 20, primary, autonumber `SYNC-{SEQNUM:6}`                                             |          | Given by Dataverse on create                                                |
| `nopspi_trigger`   | choice: Timer, Manual                                                                      | yes      | What started the run                                                        |
| `nopspi_formid`    | lookup to GC Forms form                                                                    |          | The one form a manual run was asked for; empty when the run read every form |
| `nopspi_status`    | choice: Requested, Running, Succeeded, Partial, Failed, Skipped (already running), Warning | yes      | Where the run is; Skipped means another run held the lock                   |
| `nopspi_startedon` | date and time, user local                                                                  |          | When the run started                                                        |
| `nopspi_endedon`   | date and time, user local                                                                  |          | When the run ended                                                          |
| `nopspi_formsread` | whole number 0-100,000                                                                     |          | Number of active forms the run read                                         |
| `nopspi_received`  | whole number 0-100,000                                                                     |          | Number of new valid submissions the run staged                              |
| `nopspi_confirmed` | whole number 0-100,000                                                                     |          | Number of submissions the run confirmed to GC Forms                         |
| `nopspi_problems`  | whole number 0-100,000                                                                     |          | Number of submissions GC Forms reported as invalid                          |
| `nopspi_errors`    | whole number 0-100,000                                                                     |          | Number of errors the run hit                                                |
| `nopspi_summary`   | multiple lines 10,000                                                                      |          | What the run did, in short lines; no answers and no personal data           |
| `nopspi_build`     | text 20                                                                                    |          | The build stamp of the Function that ran (a hash of its code)               |

## Request document (`nopspi_requestdocument`)

A file received with a request: from GC Forms now, from email later. User owned. The documents are a
child table, not File columns on the submission: a submission can have up to 50 files, and the documents
must outlive the staged submission.

The intake email stores the Word request form it receives here too, with source Email (the email's file is no longer a
column of the request). The sync Function creates the rows, and the intake-gcforms flow only sets each row's request. A file that GC Forms flagged as
potentially malicious, or whose checksum failed, is not kept in the File column: the Function places it in
the private quarantine container, and the row keeps its name, checksum and path. The intake issue line tells
the lead, and the requester is asked to send the file again.

| Column                  | Type                                                  | Required | Meaning                                                                        |
| ----------------------- | ----------------------------------------------------- | -------- | ------------------------------------------------------------------------------ |
| `nopspi_name`           | text 260, primary                                     |          | The file name as the requester sent it                                         |
| `nopspi_requestid`      | lookup to request, parental                           |          | The request the document came with; deleting the request deletes its documents |
| `nopspi_submissionid`   | lookup to GC Forms submission                         |          | The submission it came from; kept when the submission is cleaned up            |
| `nopspi_attachmentid`   | text 100                                              |          | The GC Forms attachment id; empty for a file from email                        |
| `nopspi_kind`           | choice: QTG, Modification sheet, SLA agreement, Other, Signed Cost Recovery Form | yes      | The GC Forms element the file came from                                        |
| `nopspi_file`           | file, up to 32 MB, not searchable                     |          | The file itself; empty when the file was quarantined                           |
| `nopspi_md5`            | text 32                                               |          | MD5 of the file as GC Forms sent it; the Function checks the file against it   |
| `nopspi_sizebytes`      | whole number 0-2,147,483,647                          |          | Size of the file in bytes                                                      |
| `nopspi_status`         | choice: Stored, Quarantined, Integrity failed         | yes      | Where the file is                                                              |
| `nopspi_quarantinepath` | text 400                                              |          | Path of the file in the quarantine container; only for quarantined files       |
| `nopspi_source`         | choice: GC Forms, Email                               | yes      | How the file reached NSEP                                                      |

Keys: `nopspi_RequestDocument_submissionAttachment` (submission + attachment id) makes one row per file of a
submission, so a retry of the Function does not add a copy.

## Request message (`nopspi_requestmessage`)

An operator's email about a request, with the AI's reading of it ([AI email assistant](/docs/internal/nsep/intake/request-mail/),
decision 42, a pilot). User owned. The request-mail flow creates the row and writes the reading; the Operator messages
tab on the Request form shows it. Nothing here changes the request.

| Column                    | Type                                   | Required | Meaning                                                                  |
| ------------------------- | -------------------------------------- | -------- | ------------------------------------------------------------------------ |
| `nopspi_name`             | text 400, primary                      |          | The email's subject                                                      |
| `nopspi_requestid`        | lookup to request, parental            |          | The request named by the number in the subject                           |
| `nopspi_sender`           | text 320                               |          | The sender's address                                                     |
| `nopspi_senderknown`      | yes or no                              |          | Yes when the sender is a contact of the request or of its simulator      |
| `nopspi_receivedon`       | date and time, user local              |          | When the mailbox received it                                             |
| `nopspi_body`             | multiline 100,000                      |          | The email's HTML from its body tag on; the tab shows it as text          |
| `nopspi_attachments`      | multiline 2,000                        |          | The attachments' names, one per line; the AI does not read them          |
| `nopspi_messageid`        | text 400                               |          | The mailbox's id of the email                                            |
| `nopspi_assessmentstatus` | choice: Pending, Done, Failed          | yes      | Where the AI reading is                                                  |
| `nopspi_assessedon`       | date and time, user local              |          | When the AI read it                                                      |
| `nopspi_language`         | text 2                                 |          | The operator's language: `en` or `fr`                                    |
| `nopspi_summary`          | multiline 4,000                        |          | What the operator said (AI-generated)                                    |
| `nopspi_provided`         | multiline 4,000                        |          | Items the email supplies, one per line (AI-generated)                    |
| `nopspi_missing`          | multiline 4,000                        |          | Package items still not supplied, one per line (AI-generated)            |
| `nopspi_questions`        | multiline 4,000                        |          | Questions the operator asked, one per line (AI-generated)                |
| `nopspi_suggestedstatus`  | text 100                               |          | A request status label the AI suggests, or empty; a person applies it    |
| `nopspi_nextstep`         | multiline 2,000                        |          | What the NSEP team should do next (AI-generated)                         |
| `nopspi_draftreply`       | multiline 8,000                        |          | A reply in the operator's language, for a person to edit and send        |
| `nopspi_confidence`       | choice: High, Medium, Low              |          | How sure the AI says it is                                               |
| `nopspi_assessmenterror`  | text 1,000                             |          | Why the AI reading failed, when it did                                   |

Retention: when the environment variable `nopspi_NsepMessageRetentionMonths` is above 0, the NSEP Request message retention
flow deletes a message that many months after its request closes (the request is inactive and its last change is older
than the cutoff), oldest first, at most 500 a run. The flow runs daily and is created off with the variable at 0, so no
message is deleted until the records office sets the period (decision 48). See [Handover](/docs/internal/nsep/operations/handover/).

Keys: `nopspi_RequestMessage_messageId` (the mailbox's message id) stores an email once.

## Evaluation (`nopspi_evaluation`)

One evaluation event of a simulator (v1 `cr161_nsepcertification`). Its evaluators are its schedule
entries of type Evaluation, one per person. User owned.

Status Reason, under Active the stages of scheduling taken from the old planning list: **Planned** (forecast date, no
contact yet, 897630000), **Proposed** (a date offered to the sponsor, 897630004), **Tentative** (date being coordinated,
897630005), **Scheduled** (dates confirmed, 897630001), **Booked** (travel booked, 897630006), **In progress**
(897630007); under Inactive **Completed** (897630002) and **Cancelled** (897630003). The meanings of the stages are
defaults until the NSEP manager confirms them.

| Column                  | Type                     | Required | Meaning                                                                     |
| ----------------------- | ------------------------ | -------- | --------------------------------------------------------------------------- |
| `nopspi_name`           | text 200, primary        |          | Set by the flows: TC ID, type and planned start                             |
| `nopspi_simulatorid`    | lookup to simulator      | yes      | The device evaluated                                                        |
| `nopspi_requestid`      | lookup to request        |          | The request it answers; empty for a recurrent evaluation                    |
| `nopspi_type`           | choice                   | yes      | Initial, Recurrent, Special                                                 |
| `nopspi_plannedstart`   | date only                | yes      | First day; the source of its schedule entries' dates                        |
| `nopspi_plannedend`     | date only                |          | Last day                                                                    |
| `nopspi_completedon`    | date only                |          | Setting it runs evaluation-completed                                        |
| `nopspi_certificatedue` | date only                |          | Set when the evaluation is completed, from the Certificate service standard |
| `nopspi_result`         | choice Evaluation result |          | Qualified, Qualified with restrictions, Not qualified                       |
| `nopspi_noirid`         | text 100                 |          | The activity id in NOIR, kept as text (v1 `cr161_noirid`)                   |
| `nopspi_traveldays`     | whole number 0-5         |          | Travel days before and after: the calendar draws a band and counts it busy  |
| `nopspi_originalplannedstart` | date only          |          | First planned start before any change; set when the planned start first changes |
| `nopspi_visitid`        | text 50                  |          | The visit id of the old SharePoint schedule (alternate key; the migration key) |
| `nopspi_source`         | text 200                 |          | Where a migrated row came from: the list, or the planner file and version   |
| `nopspi_flags`          | multi-select Schedule flag |        | Overlap, vacation or holiday clash, weekend, holiday; set by the schedule-check flow |
| `nopspi_hasissuedreport` | yes/no | | True when one of the evaluation's reports has an issued on date. Set by the NSEP Evaluation report issued flow (the data move `issued-reports` sets it for existing rows); the deadlines list keeps the evaluations where it is not true |

Relationships: reports and schedule entries point to it (deleting an evaluation that has any is
refused: cancel it instead).

## Evaluation report (`nopspi_evaluationreport`)

The certificate and report of an evaluation (v1 `nopspi_certificateandreport`). User owned.

| Column                | Type                     | Required | Meaning                                                                         |
| --------------------- | ------------------------ | -------- | ------------------------------------------------------------------------------- |
| `nopspi_name`         | text 200, primary        | yes      | Report or certificate number                                                    |
| `nopspi_evaluationid` | lookup to evaluation     | yes      | The evaluation reported on                                                      |
| `nopspi_result`       | choice Evaluation result |          | Outcome stated in the report                                                    |
| `nopspi_issuedon`     | date only                |          | Day issued                                                                      |
| `nopspi_validto`      | date only                |          | Last day the certificate is valid                                               |
| `nopspi_file`         | file                     |          | The signed report and certificate, with the FSTD Qualification Profile document |
| `nopspi_capabilities` | multi-select Capability  |          | The capabilities this evaluation confirmed (the same options as the simulator's). The 38 yes/no flags are being retired |

## Schedule entry (`nopspi_scheduleentry`)

One entry on the NSEP calendar for one person (v1 `nopspi_calendar`); the calendar of design section
5 is a view of this table. User owned, so evaluators can edit their own entries.

Status Reason: **Planned** under Active, **Cancelled** under Inactive (897630000, 897630001).

| Column                | Type                      | Required | Meaning                                                         |
| --------------------- | ------------------------- | -------- | --------------------------------------------------------------- |
| `nopspi_name`         | text 200, primary         |          | Set by the flows: the evaluation's name, or the type and person |
| `nopspi_type`         | choice                    | yes      | Evaluation, Vacation, Holiday, Meeting, Other                   |
| `nopspi_personid`     | lookup to user            |          | Whose calendar it is on; empty for a holiday                    |
| `nopspi_start`        | date and time, user local | yes      | Start                                                           |
| `nopspi_end`          | date and time, user local | yes      | End                                                             |
| `nopspi_evaluationid` | lookup to evaluation      |          | The evaluation this person works on                             |
| `nopspi_personlabel`  | text 100                  |          | Initials and name of a former member who has no user; empty when the person is a user |
| `nopspi_source`       | text 200                  |          | Where a migrated entry came from                                |
| `nopspi_flags`        | multi-select Schedule flag |         | Overlap, vacation or holiday clash, weekend, holiday; set by the schedule-check flow |

## Plan change (`nopspi_planchange`)

One proposed change to the schedule, kept as a draft until "Save plan changes" applies it. The old planning list worked
this way (planners edited freely, a button applied the differences to Dataverse); the calendar keeps the behaviour with
these rows. A row stores the values the planner saw, so applying can refuse a change that is out of date, and the applied
rows stay as the history of who moved what. User owned.

Status Reason: **Draft** under Active (897630000); **Applied**, **Discarded**, **Stale** (out of date when applying)
under Inactive (897630001 to 897630003).

| Column                      | Type                      | Required | Meaning                                                         |
| --------------------------- | ------------------------- | -------- | --------------------------------------------------------------- |
| `nopspi_name`               | text 200, primary         |          | Set by the calendar: the evaluation and the kind of change; for Create, the name of the new entry |
| `nopspi_evaluationid`       | lookup to evaluation      |          | The evaluation the change is about; empty for a change to a vacation, meeting, holiday or other entry (deleting an evaluation that has changes is refused) |
| `nopspi_scheduleentryid`    | lookup to schedule entry  |          | The entry the change is about, when it is about one entry       |
| `nopspi_kind`               | choice                    | yes      | Move, Resize, Assign, Reassign, Unassign, Cancel, Create (a new entry that is not an evaluation) |
| `nopspi_entrytype`          | choice (entry type)       |          | The type of the entry a Create change makes                     |
| `nopspi_personid`           | lookup to user            |          | Who the entry goes to                                           |
| `nopspi_newstart`, `nopspi_newend` | date only          |          | First and last day after the change                             |
| `nopspi_previouspersonid`   | lookup to user            |          | Who had the entry when the change was made                      |
| `nopspi_previousstart`, `nopspi_previousend` | date only |          | First and last day when the change was made                     |
| `nopspi_newtravel`, `nopspi_previoustravel` | whole number 0 to 5 |  | Travel days each side after the change (empty when the change leaves them) and when it was made |
| `nopspi_batchid`            | text 50                   |          | Identifies the save that applied the change                     |
| `nopspi_appliedon`          | date and time, user local |          | When it was applied                                             |
| `nopspi_appliedbyid`        | lookup to user            |          | Who saved the plan                                              |
| `nopspi_note`               | text 500                  |          | Why the change was made                                         |

## Calendar setting (`nopspi_calendarsetting`)

The rules of the calendar, in data so they change without code. One row for the organization; the page reads it when it
opens. The page can hide an action, but only Dataverse security roles can refuse a write: a **Block** policy applies in the
page, and the schedule-check flow only flags. Organization owned.

| Column                          | Type                  | Required | Meaning                                                            |
| ------------------------------- | --------------------- | -------- | ------------------------------------------------------------------ |
| `nopspi_name`                   | text 100, primary     | yes      | Name of the row                                                    |
| `nopspi_planningmode`           | choice                |          | Draft (changes wait for Save plan changes, default) or Immediate   |
| `nopspi_overlappolicy`, `nopspi_weekendpolicy`, `nopspi_holidaypolicy` | choice Flag policy |  | Allow, Warn (default) or Block when two entries overlap, an evaluation day is a weekend day, or a holiday |
| `nopspi_maxtraveldays`          | whole number 0-10     |          | Most travel days each side of an evaluation                        |
| `nopspi_plannerroles`           | text 500              |          | Names of the security roles that may plan, separated by semicolons |
| `nopspi_editothersroles`        | text 500              |          | Names of the roles that may edit other people's entries           |
| `nopspi_evaluatorseditownonly`  | yes/no                |          | An evaluator edits only the entries on their own row               |
| `nopspi_showplaceholders`       | yes/no                |          | Show unassigned rows in the team view                              |
| `nopspi_defaultview`            | choice                |          | Month, Week, Day or Team: the view the calendar opens on           |
| `nopspi_defaultcolourby`        | choice                |          | Evaluation (default), Person, Status or Type: what it colours by   |

## Service standard (`nopspi_servicestandard`)

A deadline rule, read by the flows instead of numbers written in them (v1 `nopspi_servicestandards`,
SLA 60 and Other 100, plus the 30-day rules the v1 flows hard-coded; values to be confirmed by the
business, open decision 7). Organization owned.

| Column               | Type                | Required | Meaning                                                             |
| -------------------- | ------------------- | -------- | ------------------------------------------------------------------- |
| `nopspi_name`        | text 100, primary   | yes      | Name of the rule                                                    |
| `nopspi_requesttype` | choice Request type |          | Type of request it applies to; empty for every type                 |
| `nopspi_deadline`    | choice              | yes      | Preliminary evaluation, QTG review, On-site evaluation, Certificate |
| `nopspi_sla`         | yes/no              |          | Applies to requests with an SLA                                     |
| `nopspi_workingdays` | whole number 0-1000 | yes      | Working days allowed (weekends and Holiday entries skipped)         |

## Feedback (`nopspi_feedback`)

A problem, question or idea a person sent from the Help pane's **Report a problem**, with where they were (page, record,
status). User owned, with notes; created by the person, answered by the Program Integration team. Status Reason: **New**
and **In progress** (897630000, 897630001) under Active, **Answered** (897630002) under Inactive. The columns and the
flow that emails the team are in [Report a problem](/docs/internal/nsep/foundation/feedback/).

## Intake form (`nopspi_intakeform`, `nopspi_intakepage`, `nopspi_intakequestion`, `nopspi_intakechoice`, `nopspi_intakeroute`)

The Letter of Intent form as data. An admin edits it in the NSEP app; the generator turns the rows into the GC Forms
form file, an admin imports the file in GC Forms, and the Function checks the element ids against GC Forms. Organization
owned, so the team edits the same rows. The intake flow reads a question by its answer number (`nopspi_answernumber`).

| Table | What a row is | The columns that matter |
| --- | --- | --- |
| Intake form | one form (its titles, texts, status, generated file) | `nopspi_status` (Draft, Generation requested, Generated, Verification requested, Verified in GC Forms, Does not match GC Forms, Failed, Changed since last generation); `nopspi_lastelementid` (the highest element id given, so no id is reused); `nopspi_generatedfile`; `nopspi_privacyen` and `nopspi_privacyfr` (the privacy statement, required to generate); `nopspi_saveplan` (written at generation: the element each answer number is read from); `nopspi_designprints` (written at generation: a hash per page, question, option and route, to tell what changed since); `nopspi_generatorbuild` (written at generation: the build stamp of the Function that generated the file) |
| Intake page | a page, in order | `nopspi_groupid`: the page's id in the GC Forms file, set once; `nopspi_nextpageid`: being retired, the default next page is a route with no answer (the page's route with no answer); `nopspi_goestoreview` on the last page; `nopspi_exitpage`: a page that ends the form for a respondent who cannot continue (nothing is submitted); `nopspi_texten` / `nopspi_textfr`: optional text at the top of the page, with its GC Forms element id in `nopspi_textelementid`; `nopspi_draft`: a page being built, checked but not published |
| Intake question | a question on one page | `nopspi_kind` (short, long, radio, drop-down, number, date, file); `nopspi_required`; `nopspi_answernumber` (which answer of the intake the question fills, from `flows/lib/intake/answer_catalog.json`; required except on a file question); `nopspi_elementid`: the GC Forms element id, set once and never reused; `nopspi_maxlength`: the character limit of a short or long answer (digits for a number), which GC Forms enforces and the help states; `nopspi_format`: Email address or Phone number (North America), checked by GC Forms; `nopspi_documentkind`: what a file upload holds (QTG, Modification sheet, SLA agreement, Other, Signed Cost Recovery Form), which generation lists on the register so each received file is filed by kind |
| Intake choice | an option of a radio or drop-down question | `nopspi_position`: its index in the GC Forms element, which routes use, so it never changes |
| Intake route | a route from a page | `nopspi_frompageid`; `nopspi_onchoiceid` (empty for the page's default); `nopspi_topageid` |

The choice columns store 897630000 plus the choice's position (Generated is 897630002, File upload is 897630006). Code and
flows must use those numbers, not the positions. See [Intake form generator](/docs/internal/nsep/intake/intake-form-generator/).

The generator (validated before it writes the file) checks that every page is reachable from the first, that each radio
and drop-down question has a route for every option or a default, that element ids are not reused, that both languages
are filled in, and that choice positions are unique within a question. A check that fails writes its words to
`nopspi_problem` and does not write a file.

## Global choices

| Choice                                          | Options (value)                                                                                                                   |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `nopspi_requesttype` Request type               | New simulator (897630000), Recurrent (897630001), Change (897630002), Voluntary suspension (897630003), Reinstatement (897630004), Upgrade (897630005), Relocation (897630006) |
| `nopspi_qualificationlevel` Qualification level | Level A, B, C, D (897630000-897630003), Level 2 to 7 (897630004-897630009), Level 1, MCC, IPC (897630010-897630012)                                                      |
| `nopspi_evaluationresult` Evaluation result     | Qualified (897630000), Qualified with restrictions (897630001), Not qualified (897630002)                                         |
| `nopspi_scheduleflag` Schedule flag             | Overlap (897630000), Vacation or holiday clash (897630001), Weekend (897630002), Holiday (897630003)                              |
| `nopspi_flagpolicy` Flag policy                 | Allow (897630000), Warn (897630001), Block (897630002)                                                                            |
| `nopspi_qpsappendix` QPS appendix               | A Aeroplane FFS (897630000), B Rotorcraft FFS, C Aeroplane type-specific FTD, D Rotorcraft type-specific FTD, E Aeroplane non-type-specific FTD, F Rotorcraft non-type-specific FTD (897630005) |

| `nopspi_capability` Capability | 38 options, CAT I (897630000) to Smoke (897630037), in the order of the list in the Capabilities column |

The other choices belong to one column each and are numbered from 897630000 in the order listed above.

## Rules the schema cannot enforce

Dataverse "required" is one level per column, and the DSL has no conditional rules, so these are
kept by the flows and by business rules on the forms (to be written with the forms, design step 4):

| Rule                                                                      | Where it is kept                                                                                                                                                                                                                 |
| ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A schedule entry of type **Evaluation** has an evaluation.                | Business rule on the schedule entry form (evaluation required when type is Evaluation); the evaluation-schedule flow creates these entries with the lookup set.                                                                  |
| A **Holiday** schedule entry has no person.                               | Business rule on the form (person hidden and cleared for Holiday); calculate-working-days reads holidays without a person.                                                                                                       |
| **One simulator per TC ID.**                                              | Enforced: the alternate key on `nopspi_tcid`. The intake flows find the simulator by TC ID before creating a Proposed one, and the migration loads one row per TC ID (61 v1 TC IDs are duplicated: settle them before the load). |
| A **New simulator** request may arrive without a TC ID (NSEP assigns it). | Intake: the Proposed simulator gets the temporary TC ID `NEW-` + the request number (`NEW-NSEP-00001`: unique, so it satisfies the alternate key), and an Intake issues line asks the lead to set the real TC ID.                |
| One QTG submission per number for a request.                              | Enforced: the alternate key on request + number; the qtg-review flow numbers them and applies the cap of five.                                                                                                                   |
| **One evaluation per visit id.** | Enforced: the alternate key on `nopspi_visitid`; the migration is idempotent by visit id. |
| A **Block** policy of the calendar settings. | Applies in the page only. Dataverse has no plug-in here, so the schedule-check flow only flags; real refusal comes from the security roles. |
| One service standard per request type, SLA and deadline.                  | The lead keeps it; a yes/no column cannot be part of an alternate key.                                                                                                                                                           |
| The Status Reasons move only as in design section 3.                      | The request-status and qtg-review flows; users do not set the status by hand.                                                                                                                                                    |
