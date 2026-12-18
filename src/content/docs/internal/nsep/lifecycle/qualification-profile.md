---
title: "Qualification profile"
---

Keeps each evaluation report's **FSTD Qualification Profile** Word document in step with its data. The document belongs
to the **evaluation report** (the report of an evaluation of a simulator), so it is per evaluation. When a report's
result, issued on, valid to or Capabilities change, the flow fills the Word template: the capabilities come
from the report's Capabilities column (what the evaluation found), the descriptive fields and contacts come from the report's evaluation's
simulator. It writes the document to the report's file column, named `<TC ID> FSTD Qualification Profile <issued on>.docx`.
Nothing is emailed and nothing is copied to SharePoint. This replaces the v1 flow `ExportSimulatorDevicesTemplateFlow`
(an on-demand button on the BPF step that saved the document to SharePoint and emailed the link), and retargets the v2
spec's section 10 from the simulator to the evaluation report (spec section 11).

## The flow

`flows/qualification-profile/flow.py` (key `QualificationProfile`, display name "NSEP Qualification profile") is
one flow in the NSEP solution. Its definition is `flow.json` (in the project repo), generated from the
code by `pnpm flows:build`. The steps are in `flows/lib/qualification_profile/`.

0. **Choice lookup** (`lookup_for`, the first actions): reads the numbers of the six contact roles from the environment's
   stringmap, and stops the run when one is missing (see [Dynamic values](#dynamic-values)).
1. **Trigger** (When a row is changed): `nopspi_evaluationreport` added or modified, filtered on the report's result,
   issued on, valid to and the Capabilities column (see [Trigger](#trigger)). The file column is not
   one of them, so writing the document does not start the flow again.
2. **Get report** (Dataverse Get a row by ID): the trigger row's result, issued on, valid to, Capabilities and
   evaluation id.
3. **Get evaluation** (Dataverse Get a row by ID): the report's evaluation, for its simulator id.
4. **Get simulator** (Dataverse Get a row by ID): the evaluation's simulator's own columns, with `$expand` of the
   operator, sponsor, qualification basis and aircraft type, each with its primary name.
5. **List contacts** (Dataverse List rows): the active `nopspi_simulatorcontact` rows of the evaluation's simulator,
   with their name, title, phone, e-mail and role.
6. **Six role filters** (Filter array, one per contact role: `Contacts_operator_management`,
   `Contacts_operator_technical`, `Contacts_operator_TC_representative`, `Contacts_sponsor_management`,
   `Contacts_sponsor_technical`, `Contacts_sponsor_TC_representative`): the rows of the list whose role is that role.
7. **Populate qualification profile** (Word Online (Business) Create file, the template): one field per template
   field id in the field map. The result is the filled `.docx`.
8. **Write qualification profile** (Dataverse Update a file or image field, `UpdateEntityFileImageFieldContent`):
   writes the `.docx` to `nopspi_file` on the evaluation report, as `<TC ID> FSTD Qualification Profile <issued on>.docx`.

## Trigger

| Setting | Value |
| --- | --- |
| Table | `nopspi_evaluationreport` |
| Message | Added or modified (`AddedOrModified`) |
| Filter columns | `nopspi_result`, `nopspi_issuedon`, `nopspi_validto` and `nopspi_capabilities` (`trigger_columns()` in `fields.py`) |

The filter columns are the report's result, issued on and valid to, and the Capabilities column the template
shows (the same capabilities as the field map reads from the report). The file column `nopspi_file` is never a filter column.

**Contacts do not start the flow.** The contacts are not a filter column (the trigger watches the report only), so a
change to a contact row alone does not update the document. The contacts are shown the next time the report changes:
to refresh the document after a contact change, change one of the report's watched columns (for example its valid to
date).

## Field map

The field map is `FIELD_MAP` in `flows/lib/qualification_profile/fields.py`, keyed by the template field id (the
`dynamicFileSchema` key of the v1 Word action, tied to the template file). It is built from four tables:
`fields_technical.py` (identity, choice, lookups, technical text, a date and a number), `fields_capabilities.py`
(the capabilities, read from the report), `fields_lists.py` (the rows of the child tables: airports, additional qualifications
and restrictions) and `fields_contacts.py` (contacts). The column
each field reads is a name in `lib.nsep.tables` (`EvaluationReport`, `Simulator` or `SimulatorContact`), and the field's
`source` says which row it is read from: the report (the capabilities) or the simulator (everything else). The
kinds are in `field_types.py` and the expressions that give each text in `expressions.py`.

| Kind | Shown as |
| --- | --- |
| Text | the column as stored |
| Choice | the formatted value (label) Dataverse returns with the simulator's column (the qualification level: "Level A" to "Level 7") |
| Lookup | the primary name of the row it points to (operator, sponsor, qualification basis, aircraft type) |
| Yes/no | `Yes` when the column is true, else `No` (also when it is empty) |
| Date | `yyyy-MM-dd`, or empty when the date is not set |
| Number | the whole number as text (the year of manufacture) |
| Capability | `Yes` when the report's Capabilities hold the option, else `No` |
| Child row | row N of a simulator's child table (airports, additional qualifications, restrictions), in creation order; empty when there is no such row |
| Convertible to | the names of the aircraft types the simulator converts to (the many-to-many link), joined with commas |
| Contact | the first active contact of the role: its name, title, phone or e-mail, or empty when there is none |

The table lists every template field (108) with its v1 column, the v2 column it reads, and its status. The
status is "Mapped" (with how it is shown) or "Not mapped" (with the reason, see the next section).

| Template field id | v1 column | v2 column | Status |
| --- | --- | --- | --- |
| 1693263148 | cr161_serialnumber (TCID) | nopspi_tcid | Mapped: text |
| 532466672 | cr161_qualificationlevel | nopspi_qualificationlevel | Mapped: label of the choice |
| 1592963645 | cr161_fstdlocation | nopspi_location | Mapped: text |
| -1122225870 | cr161_fstdmanufacturer | nopspi_manufacturer | Mapped: text |
| 799113588 | cr161_operator | nopspi_OperatorId | Mapped: name of the row it points to |
| 872964397 | nopspi_sponsororgname | nopspi_SponsorId | Mapped: name of the row it points to |
| 1428846406 | cr161_qualificationbasis | nopspi_QualificationBasisId | Mapped: name of the row it points to |
| -1149056018 | cr161_aircraftmake | nopspi_AircraftTypeId | Mapped: name of the row it points to |
| 35400694 | cr161_fadecversion | nopspi_fadecversion | Mapped: text |
| 107783260 | cr161_hostcomputer | nopspi_hostcomputer | Mapped: text |
| 172240950 | cr161_requestcategory | none | Not mapped: Request field (cr161_requestcategory): on the request, not the simulator. |
| 173076010 | cr161_rnpapchtxt | nopspi_evaluationreport: nopspi_rnpapch | Mapped: Yes or No |
| 268441583 | cr161_catiiitxt | nopspi_evaluationreport: nopspi_catiii | Mapped: Yes or No |
| 268893360 | cr161_catitxt | nopspi_evaluationreport: nopspi_cati | Mapped: Yes or No |
| 297429403 | cr161_fmsmodel | nopspi_fmsmodel | Mapped: text |
| 305825402 | cr161_avionicssuite | nopspi_avionicssuite | Mapped: text |
| 371505695 | cr161_primarythrust | nopspi_primarythrust | Mapped: text |
| 373050302 | cr161_proposedevaluationdate | none | Not mapped: Request field (cr161_proposedevaluationdate): on the request, not the simulator. |
| 412441285 | cr161_tawstxt | nopspi_evaluationreport: nopspi_taws | Mapped: Yes or No |
| 476578452 | cr161_systemdisplay | nopspi_systemdisplay | Mapped: text |
| 496544983 | cr161_smoketxt | nopspi_evaluationreport: nopspi_smoke | Mapped: Yes or No |
| 503475601 | cr161_aerodynamicmodel | nopspi_aerodynamicmodel | Mapped: text |
| 552432919 | cr161_naaqualificationbasis | nopspi_naaqualificationbasis | Mapped: text |
| 553278634 | cr161_approach2 | nopspi_approach2 | Mapped: text |
| 612714001 | cr161_visualgroundsegment | nopspi_visualgroundsegment | Mapped: text |
| 827176631 | cr161_tcrepresentativephone | nopspi_simulatorcontact: nopspi_phone | Mapped: operator TC representative, phone |
| 867262612 | cr161_efbclass | nopspi_efbclass | Mapped: text |
| 873115513 | cr161_vnavtxt | nopspi_evaluationreport: nopspi_barovnav | Mapped: Yes or No |
| 880052234 | cr161_airport1 | nopspi_simulatorairport | Mapped: row 1 of the child table |
| 896172744 | cr161_fstdrestrictions2 | nopspi_simulatorrestriction | Mapped: row 2 of the child table |
| 904187692 | cr161_sponsortcrepresentativename | nopspi_simulatorcontact: nopspi_name | Mapped: sponsor TC representative, name |
| 967938154 | cr161_smgcstxt | nopspi_evaluationreport: nopspi_smgcs | Mapped: Yes or No |
| 1023754183 | cr161_fstdrestrictions1 | nopspi_simulatorrestriction | Mapped: row 1 of the child table |
| 1057284677 | cr161_sponsortcrepresentativetelephone | nopspi_simulatorcontact: nopspi_phone | Mapped: sponsor TC representative, phone |
| 1072011072 | cr161_sponsortcrepresentativerole | nopspi_simulatorcontact: nopspi_title | Mapped: sponsor TC representative, title |
| 1156417911 | cr161_hudhgstxt | nopspi_evaluationreport: nopspi_hudhgs | Mapped: Yes or No |
| 1158505907 | cr161_operatorsfstdid | nopspi_operatorfstdid | Mapped: text |
| 1224565293 | cr161_gpsmodel | nopspi_gpsmodel | Mapped: text |
| 1276910003 | cr161_wxradartxt | nopspi_evaluationreport: nopspi_wxradar | Mapped: Yes or No |
| 1306119567 | cr161_rnparapchtxt | nopspi_evaluationreport: nopspi_rnpar | Mapped: Yes or No |
| 1342668906 | cr161_mgmtrepresentativephone | nopspi_simulatorcontact: nopspi_phone | Mapped: operator management, phone |
| 1382439804 | cr161_efbclass | nopspi_efbclass | Mapped: text |
| 1479725863 | cr161_slachoice | none | Not mapped: Request field (cr161_slachoice): on the request, not the simulator. |
| 1480808705 | cr161_sponsororganizationaddress | none | Not mapped: Sponsor organization address: from the enterprise table, to add when its address columns are known. |
| 1515416641 | cr161_efistxt | nopspi_evaluationreport: nopspi_efis | Mapped: Yes or No |
| 1528449974 | cr161_naafstdid | nopspi_naafstdid | Mapped: text |
| 1619637692 | cr161_technicalrepresentativeemail | nopspi_simulatorcontact: nopspi_email | Mapped: operator technical, e-mail |
| 1646237608 | cr161_sbastxt | nopspi_evaluationreport: nopspi_sbaswaas | Mapped: Yes or No |
| 1799019872 | cr161_additionalqualification4 | nopspi_simulatorqualification | Mapped: row 4 of the child table |
| 1804655949 | cr161_primaryengine | nopspi_primaryengine | Mapped: text |
| 1826546144 | cr161_alternateenginethrust | nopspi_alternateenginethrust | Mapped: text |
| 1886518307 | cr161_sponsortechnicalrepresentativename | nopspi_simulatorcontact: nopspi_name | Mapped: sponsor technical, name |
| 1970929279 | cr161_mgmtrepresentativeemail | nopspi_simulatorcontact: nopspi_email | Mapped: operator management, e-mail |
| 2000994893 | cr161_additionalqualification2 | nopspi_simulatorqualification | Mapped: row 2 of the child table |
| 2001529844 | cr161_projector | nopspi_projector | Mapped: text |
| 2080941917 | cr161_circlingapproach | nopspi_evaluationreport: nopspi_circlingapproach | Mapped: Yes or No |
| -709491773 | cr161_slanumber | none | Not mapped: Request field (cr161_slanumber): on the request, not the simulator. |
| -986161305 | cr161_tcpilottyperating | nopspi_tcpilottyperating | Mapped: text |
| -146291187 | cr161_qualificationstandard | none | Not mapped: Qualification standard: the profile describes the simulator; the standard is part of the basis name. |
| -1723586704 | cr161_alternatemeansofcompliancerequested | nopspi_alternatemeansofcompliance | Mapped: text |
| -1350787515 | cr161_dateofmanufacture | nopspi_yearofmanufacture | Mapped: number as text |
| -187527723 | cr161_mfgrsidorserno | nopspi_manufacturerserial | Mapped: text |
| -1553533922 | cr161_alternateengine | nopspi_alternateengine | Mapped: text |
| -576513465 | cr161_imagegenerator | nopspi_imagegenerator | Mapped: text |
| -261219630 | cr161_controlloadingsystem | nopspi_controlloadingsystem | Mapped: text |
| -872065791 | cr161_motionsystem | nopspi_motionsystem | Mapped: text |
| -312563256 | cr161_convertible | Convertible to (link) | Mapped: the names of the convertible aircraft types |
| -1758434582 | cr161_approach1 | nopspi_approach1 | Mapped: text |
| -519081742 | cr161_airport2 | nopspi_simulatorairport | Mapped: row 2 of the child table |
| -1756810807 | cr161_airport3 | nopspi_simulatorairport | Mapped: row 3 of the child table |
| -1293750686 | cr161_organizationaddress | none | Not mapped: Operator organization address: from the enterprise table, to add when its address columns are known. |
| -351344877 | cr161_mgmtrepresentativename | nopspi_simulatorcontact: nopspi_name | Mapped: operator management, name |
| -1051073580 | cr161_technicalrepresentativename | nopspi_simulatorcontact: nopspi_name | Mapped: operator technical, name |
| -237168208 | cr161_technicalrepresentativephone | nopspi_simulatorcontact: nopspi_phone | Mapped: operator technical, phone |
| -493425409 | cr161_tcrepresentativename | nopspi_simulatorcontact: nopspi_name | Mapped: operator TC representative, name |
| -862593743 | cr161_tcrepresentativerole | nopspi_simulatorcontact: nopspi_title | Mapped: operator TC representative, title |
| -378244620 | cr161_tcrepresentativeemail | nopspi_simulatorcontact: nopspi_email | Mapped: operator TC representative, e-mail |
| -560243874 | cr161_sponsormgmtrepresentativename | nopspi_simulatorcontact: nopspi_name | Mapped: sponsor management, name |
| -1945840812 | cr161_sponsormgmtrepresentativetelephone | nopspi_simulatorcontact: nopspi_phone | Mapped: sponsor management, phone |
| -1640482557 | cr161_sponsormgmtrepresentativeemail | nopspi_simulatorcontact: nopspi_email | Mapped: sponsor management, e-mail |
| -488945586 | cr161_sponsortechnicalrepresentativeemail | nopspi_simulatorcontact: nopspi_email | Mapped: sponsor technical, e-mail |
| -553859214 | cr161_sponsortcrepresentativetelephone | nopspi_simulatorcontact: nopspi_phone | Mapped: sponsor TC representative, phone |
| -698468636 | cr161_sponsortcrepresentativeemail | nopspi_simulatorcontact: nopspi_email | Mapped: sponsor TC representative, e-mail |
| -930198690 | cr161_naaname | nopspi_naaname | Mapped: text |
| -1805928661 | nopspi_naarecurrentdue | nopspi_naarecurrentdue | Mapped: yyyy-MM-dd |
| -2034942400 | cr161_naaqualificationlevel | nopspi_naaqualificationlevel | Mapped: text |
| -1106416557 | cr161_flightcontroldatarev | nopspi_flightcontroldatarevision | Mapped: text |
| -1876305794 | cr161_enginedatarevision | nopspi_enginedatarevision | Mapped: text |
| -459812750 | cr161_avionicsstdrev | nopspi_avionicsstandardrevision | Mapped: text |
| -415784381 | cr161_evstxt | nopspi_evaluationreport: nopspi_evs | Mapped: Yes or No |
| -1202552415 | cr161_gpsmodel | nopspi_gpsmodel | Mapped: text |
| -349652709 | cr161_fmsmodel | nopspi_fmsmodel | Mapped: text |
| -1891643740 | cr161_nvgtxt | nopspi_evaluationreport: nopspi_nvg | Mapped: Yes or No |
| -1444606564 | cr161_acasiiiver | nopspi_evaluationreport: nopspi_tcas | Mapped: Yes or No |
| -1041976710 | cr161_catiitxt | nopspi_evaluationreport: nopspi_catii | Mapped: Yes or No |
| -1290210768 | cr161_lpvtxt | nopspi_evaluationreport: nopspi_lpv | Mapped: Yes or No |
| -184907413 | cr161_glstxt | nopspi_evaluationreport: nopspi_gls | Mapped: Yes or No |
| -1276238876 | cr161_ndbtxt | nopspi_evaluationreport: nopspi_ndb | Mapped: Yes or No |
| -1287422459 | cr161_vordmetxt | nopspi_evaluationreport: nopspi_vordme | Mapped: Yes or No |
| -352340078 | cr161_autolandtxt | nopspi_evaluationreport: nopspi_autoland | Mapped: Yes or No |
| -651136693 | cr161_autocoupledapproachtxt | nopspi_evaluationreport: nopspi_autocoupledapproach | Mapped: Yes or No |
| -2021082872 | cr161_autogoaroundtxt | nopspi_evaluationreport: nopspi_autogoaround | Mapped: Yes or No |
| -1938741891 | cr161_rolloutguidancetxt | nopspi_evaluationreport: nopspi_rolloutguidance | Mapped: Yes or No |
| -755901635 | cr161_additionalqualification1 | nopspi_simulatorqualification | Mapped: row 1 of the child table |
| -1372614308 | cr161_additionalqualification3 | nopspi_simulatorqualification | Mapped: row 3 of the child table |
| -528185053 | cr161_additionalqualification5 | nopspi_simulatorqualification | Mapped: row 5 of the child table |
| -2029096889 | cr161_additionalqualification6 | nopspi_simulatorqualification | Mapped: row 6 of the child table |
| -724367429 | cr161_fstdrestrictions3 | nopspi_simulatorrestriction | Mapped: row 3 of the child table |

## Contacts

Each contact field reads the first active contact of one role, from the List contacts action and its role filter.
The template's "role" field shows the contact's title (the schema has no separate role text).

| Role | Name | Phone | E-mail | Title (the template's role) |
| --- | --- | --- | --- | --- |
| Operator management | -351344877 | 1342668906 | 1970929279 | none |
| Operator technical | -1051073580 | -237168208 | 1619637692 | none |
| Operator TC representative | -493425409 | 827176631 | -378244620 | -862593743 |
| Sponsor management | -560243874 | -1945840812 | -1640482557 | none |
| Sponsor technical | 1886518307 | none (the template has no phone for it) | -488945586 | none |
| Sponsor TC representative | 904187692 | 1057284677 and -553859214 | -698468636 | 1072011072 |

The ids in the table are template field ids. A role with no contact leaves its fields empty. When a simulator has
more than one active contact of a role, the first row of the list is shown.

## Left blank by design

Seven template fields are not filled. They are not simulator data, so the flow leaves them blank on purpose:

- **Request fields** (4): the category, the proposed evaluation date, the SLA choice and the SLA number belong to a
  request, not the simulator. The profile describes the simulator, and the trigger is the simulator. They would need a
  request-based flow.
- **Qualification standard** (1): the standard is part of the qualification basis name, which the flow shows (the
  qualification basis lookup).
- **Organization addresses** (2): the operator's and the sponsor's organization addresses are on the enterprise
  table. They are to add when that table's address columns are known.

## Template and file

- Template: the "FSTD Qualification Profile" Word document, the v1 template `/Powerapps Logic Files/FSTD Template.docx`.
  The Word action reads its source, drive and file from three environment variables (see
  [Dynamic values](#dynamic-values)).
- **Values to confirm**: the three variables' development defaults are copied from v1. They must be confirmed in
  each environment after the import, before the first run.
- The Word action is written in `flows/lib/qualification_profile/word.py` with flowkit's `connector()`: no flowkit
  helper covers Word Online (Business) CreateFileItem.
- File: `nopspi_file` on `nopspi_evaluationreport` (a Dataverse file column), written with
  `UpdateEntityFileImageFieldContent` (entity set `nopspi_evaluationreports`, record id from the trigger row). The
  shape is that of the v1 `GenericEmailtodataversetableV2` flow's file write.
- File name: `<TC ID> FSTD Qualification Profile <issued on>.docx`. The TC ID is the simulator's, the issued on date is
  the report's (`yyyy-MM-dd`), or today's Eastern date when the report has no issued on date.

## Rules

- A template field that the field map does not list is left blank in the document.
- The file column and the contacts are not trigger filters: writing the document does not start the flow again, and
  a contact change does not start it.
- The capabilities come from the report's Capabilities column, so the document shows what the evaluation found. The descriptive fields
  come from the report's evaluation's simulator.
- No email, no SharePoint copy, no sharing link. v1 set the SharePoint properties, an organisation-wide edit link
  and an email to the inspector; none of these is in v2.
- Errors: the flow has no error handling of its own (no email is sent, so there is no error list to report).

## Tests

The tests are in `flows/lib/qualification_profile/tests/`, and run by `pnpm test:flows` (so by `pnpm check`).

- `test_qualification_profile.py`: the flow passes flowkit's checks; the trigger (table, message, filter columns = the
  report's result, issued on, valid to and Capabilities, never the file or a contact column); the reads in order
  (report, evaluation, simulator, contacts); the `$select` and `$expand`; the document has one field per mapped template
  field (101), the capabilities from the report; the qualification level's formatted value; the template variables; the file
  write to the report's file column; the file name (TC ID, issued on or today); no email or SharePoint action; and that
  this page's `flow.json` equals the build. It also checks the declared variables, that no choice number (89763xxxx)
  is written, and that the choice lookup is the first actions of the flow.
- `test_field_map.py`: every report column (`EvaluationReport`, the schema's 42 columns), simulator and contact column
  the fields read exists in `lib.nsep.tables`, and every lookup's name column is its table's primary column; the trigger
  reads only the report's columns, and the simulator `$select` reads only simulator columns (never the file); the
  mapping table on this page lists the 108 template fields, the 101 mapped ones are `FIELD_MAP`, and the 7 others are
  the ones left blank by design, each with its reason.
- `test_rendering.py`: the capability options (`Yes` or `No`, read from the report), the child rows (row N in creation
  order), the dates (`yyyy-MM-dd`), the number text and the text fields.
- `test_contacts.py`: the List contacts filter (the evaluation's simulator, active) and select; one role filter per role
  over the list, comparing with the looked-up role number; each contact field reads the first row of its role.

## Dynamic values

Nothing that differs between environments, and no choice number, is written in the flow.

- **Variables read**: the template's source, drive and file, `nopspi_NsepProfileTemplateSource`,
  `nopspi_NsepProfileTemplateDrive` and `nopspi_NsepProfileTemplateFile` (declared in `flows/lib/nsep/environment.py`,
  listed in the flow's `environment_variables`). The Word action reads them with `.expression`. The flow sends no email,
  so it does not read the shared mailbox, the record links or the environment URL.
- **Choice keys used**: the six contact roles, `nopspi_simulatorcontact|nopspi_role|<label>` (Operator management,
  Operator technical, Operator TC representative, Sponsor management, Sponsor technical, Sponsor TC representative).
  `lookup_for` runs first (`List_Choice_values`, `Select_Choice_values`, `Choice_values` and the check), and each role
  filter compares the contact's role with `Choice_values` at run time.
- **Qualification level**: not a key. The document shows the formatted value (label) of the simulator's
  `nopspi_qualificationlevel` column, `Get_simulator`'s `nopspi_qualificationlevel@OData.Community.Display.V1.FormattedValue`.
  To confirm on the first dev run that the Dataverse Get a row output carries this annotation.
- **Statecode**: the active contacts are read with `statecode eq 0` (a Dataverse system value, numeric by design).

The names of the shared tables (every `Simulator` and `SimulatorContact` column, under its schema name) are tested in
`flows/lib/nsep/tests/test_simulator_columns.py`.

## Open points

1. **Aircraft make.** The v1 field "Aircraft make" is free text. The v2 simulator has an aircraft type lookup, and
   this flow shows its name. Confirm that the aircraft make is the aircraft type, or add a text column instead. A
   simulator without an aircraft type shows the field blank.
2. **Qualification basis and standard.** The v1 "Qualification Basis" maps to the qualification basis lookup. The
   v1 "Qualification Standard" is left blank by design (see above). The "NAA Qualification Basis" is a text column.
3. **Duplicated v1 template fields.** The v1 template prints some columns twice: the EFB class, the GPS model, the FMS
   model and the sponsor TC representative's telephone. Each copy is a row of the table and reads the same column.
4. **Year of manufacture and manufacturer serial.** v1 printed the date of manufacture as text. The field now shows
   the v2 year of manufacture (a whole number). The manufacturer serial now reads the simulator's manufacturer serial
   column (v1 read the request's column). Confirm both.
5. **Capability columns to confirm.** The template's "VNAV" field reads the report's Baro-VNAV capability, and its "ACAS
   II/III" field reads the report's TCAS flag. Confirm both mappings. The report's Capabilities are the ones the
   evaluation sets: confirm that the evaluation report, not the simulator, is where the template's capabilities come from.
6. **Template placeholders.** Source, drive and file are v1 values, to confirm in the v2 environment (see
   "Template and file").
7. **Dataverse calls to confirm on the first dev run.** That `GetItem` accepts `$expand` for the lookup names; that
   the trigger body contains `nopspi_evaluationreportid`; that `GetItem` returns `_nopspi_evaluationid_value` on the
   report and `_nopspi_simulatorid_value` on the evaluation (both selected); that `List rows` accepts a filter on the
   contact's simulator lookup (`_nopspi_simulatorid_value`) and on `statecode`; and that
   `UpdateEntityFileImageFieldContent` takes the item and the file name as written here (copied from v1).
8. **Template field ids.** They are tied to the template file. Re-uploading the template, or a new copy, changes the
   ids and the field map must be rebuilt against the new file.
9. **Choice labels.** Only the qualification level is a choice in the map. Its label is the formatted value Dataverse
   returns with the simulator's column, so a new level needs no change in the flow (the environment's label is shown).
10. **Trigger.** A change to the report's result, issued on, valid to or Capabilities starts the flow. A
    change to a contact does not (see [Trigger](#trigger)). A change to a simulator column alone does not start the
    flow: the simulator's descriptive fields are read when the report changes.
11. **Child rows.** The rows of a list are read in creation order (`createdon asc`), so row 1 is the first row added to the
    simulator. A list shows up to the number of rows the template has lines for (three airports, six additional
    qualifications, three restrictions).

## Changes from v1

- The v1 flow was an on-demand export on the BPF step; this flow runs on each change to an evaluation report's result,
  dates or Capabilities, and writes the document to the report instead of SharePoint.
- No email to the inspector, no sharing link, no SharePoint file properties.
- v1's `Update a row` with no fields (used as a read) is a `GetItem` with `$expand`.
- The v1 request-level fields (category, proposed evaluation date, SLA) are not in this flow (see above).
