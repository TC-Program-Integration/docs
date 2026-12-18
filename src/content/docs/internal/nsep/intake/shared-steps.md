---
title: "Intake: the shared steps"
sidebar:
  label: "Shared steps"
---

Every intake channel ends in the same steps. A channel (the Word email, `intake-email`; the GC Forms channel,
`intake-gcforms`, see [Intake GC Forms](/docs/internal/nsep/intake/intake-gcforms/)) builds one **answers** object, then runs these steps: the
checks, the lookups of the operator, sponsor, aircraft type and simulator, the channel's own checks when it has any, the
request, the Proposed simulator when TC does not know the device, the intake issues, the acknowledgement to the contact
and the notice to the lead team. This page is the rule list; the code is
`flows/lib/intake/` (no flow of its own, so no `flow.json` here: each channel's flow builds it).

## The answers object

A Compose named `Answers` (`ANSWERS` in `flows/lib/intake/settings.py`) holds these keys, the constants of
`flows/lib/intake/answers.py`. Choice answers are already in their v2 value; yes/no answers are booleans; a text
answer that was not given is empty.

| Key | Meaning |
|---|---|
| `received_on` | the received date, `yyyy-MM-dd` (Eastern): the submission date of the channel, or empty (then today) |
| `operator`, `contact_name`, `contact_email`, `contact_phone` | the contact (the operator is matched to an enterprise by name) |
| `request_type` | v2 request type (`nopspi_requesttype`); empty when the label is not known |
| `priority` | v2 priority; empty when the label is not known (the request is then Regular, and listed) |
| `requested_evaluation_date` | `yyyy-MM-dd`, or empty |
| `sponsor` | the sponsor's name, or empty |
| `type_rating`, `authority_id`, `approval_authority` | the request's text answers |
| `tc_id` | the TC ID as answered (trimmed by the steps) |
| `aircraft_type`, `manufacturer`, `qualification_level`, `location` | the device (the Proposed simulator takes them) |
| `qualification_standard`, `qualification_issue` | the qualification basis the requester names (text, or empty) |
| `affects_training`, `impacts_mqtg`, `dynamics_changes` | booleans |
| `training_changes`, `modification_description`, `details` | the change answers and the comments |
| `sla` | boolean; the request's SLA is true when this is true or the operator's SLA flag is true (see step 5) |
| initial eligibility keys (answers 41–72) | applicant legal name/type/role flags, eligibility certificate, training program and 7 regulatory credit flags, QPS/QTG readiness flags and notes, pilot qualification, recurrent support/resources, declaration confirmed (`flows/lib/intake/answers.py`); written to the request eligibility row (step 5a) |

## The steps, in order

The steps are the names of the actions in the flow. Each check is an If: when it fails, one English line is
added to **Intake issues** (the array variable `Intake_issues`) and the run goes on. Nothing here stops a request.
Each line is in English then French, "`<English> / <French>`", then " : `<value>`" when it names a value (for example
"Operator not found / Exploitant introuvable : Acme"), so a lead reads it in either language. The quotes below give
the English half.

1. **Initialize_intake_issues** and **Initialize_email_errors**: two empty arrays.
2. **Checks** (`If_contact_email_not_well_formed`, `If_contact_name_missing`, `If_request_type_missing`,
   `If_tc_id_not_valid`, and `If_requested_date_given` containing `If_requested_date_not_after_today`):
   - the contact email has one `@` and a dot after it;
   - the contact name and the request type are present (an unknown request type label is empty, so it is listed);
   - the TC ID, when given, is 1 to 6 digits after trimming;
   - the requested evaluation date, when given, is after today (Eastern).
   - **If_priority_not_recognised**: the priority is empty (the label is not known): "Priority not recognised". The
     request is then Regular.
   - **If_qualification_basis_to_set**: the standard or the issue is given: "Qualification basis to set : `<standard>`
     `<issue>`" (the lead picks the basis).
3. **Find_operator**: lists the enterprises whose name equals the operator answer (trimmed), top 2. Not found:
   "Operator not found : `<answer>`". Two or more: "Several operators match : `<answer>`", and the request is not bound to
   either. **Find_sponsor** does the same for the sponsor ("Several sponsors match"); a blank sponsor is not reported.
4. **Find_simulator**: lists `nopspi_simulators` whose TC ID equals the trimmed TC ID, top 1, with the name of its
   aircraft type expanded (for the comparison). A TC ID that is not valid looks up nothing.
   **Find_aircraft_type**: the aircraft type by name, top 2, on every run. Two or more: "Several aircraft types match :
   `<answer>`", and no aircraft type is bound.
   **The channel's own checks** (the `channel_checks` option, see Channel options) come here, after the lookups and
   before the request.
5. **Create_request**: adds the `nopspi_requests` row, with no statecode (the Received status makes it active): the
   answers in their columns; received on the `received_on` answer, else today (Eastern); priority Regular when blank
   or not known; requested evaluation date (empty when blank); statuscode Received; the operator, sponsor and
   simulator binds when found (a name held by two enterprises is not bound). **SLA**: yes when the `sla` answer is
   true or, with the operator found once, the enterprise's `nopspi_sla` is yes (the column of the NOIR enterprise
   table); a null in either reads as no. The request's SLA is yes or no, never empty.
5a. **If_request_eligibility** and **Create_request_eligibility**: after Create_request, the intake adds one
   `nopspi_requesteligibility` row bound to the new request, with the 32 initial eligibility answers (41 to 72) in their
   columns, each text cut to its column's limit. The row is added only when the request is for a New simulator or when one
   of those answers is given. The request keeps none of them (decision 47): the row is the request's only home for them,
   and there is at most one row per request.
6. **If_no_simulator** (when no simulator was found):
   - **Create_simulator**: a `nopspi_simulators` row with statuscode Proposed and no statecode, the TC ID (the answer
     when valid, else `NEW-` and the request number, for example `NEW-NSEP-00001`), manufacturer, location, qualification
     level, and the aircraft type and operator binds when found;
   - **Update_request_simulator**: the request's simulator bind to the new row;
   - the lines "New simulator created as Proposed", and, with a temporary TC ID, "Set the real TC ID on simulator
     NEW-…".

   **If_existing_simulator**: when a simulator was found and the request type is not New simulator, the manufacturer,
   the location, the qualification level and the aircraft type are compared with the simulator's. A given answer that
   differs (ignoring case and spaces) adds a line such as `Manufacturer / Constructeur : form / formulaire "A", record / fiche "B"`. The qualification level
   is compared by its choice number and shown by its English level name (the text of the answer's number) and the
   simulator's display text (the formatted value of the level), the aircraft type by its name. The simulator is not changed. A blank
   answer is not a difference.
7. **Write_intake_issues**: when there are issue lines, the request's `nopspi_intakeissues` gets them, one per line.
8. **If_contact_email_valid** → **Send_acknowledgement**: when the contact email is well formed, the bilingual
   acknowledgement (English, a rule, French) goes to the contact from the shared mailbox. Subject
   `NSEP request received / Demande reçue par le NSEP – <number>`. The paragraph for requests with intake issues
   is in both languages. The SLA sentence (SLA holders email the signed agreement to the shared mailbox, quoting the
   request number) is in both languages too. After the issues paragraph comes the request's "complete package" list,
   picked from the answers' request type and evaluation route (see
   [The package lists](/docs/internal/nsep/lifecycle/request-status/#the-package-lists)); the S-Filer paragraph asks for the QTG
   and other large files there; each language ends with the lead's signature. The text is the "Acknowledgement email"
   of `notes/intake/form-spec.md`, in `flows/lib/intake/acknowledgement.py`.

   The operator's name, the TC ID and each intake issue line are HTML-escaped in the acknowledgement and in the lead
   notice (`html_text` in `flows/lib/nsep/email_layout.py`, the one helper the flows share), so a value with `<`, `&`
   or a quote shows as text.
9. **Send_lead_notice**: to the NSEP lead team variable (`nopspi_NsepLeadTeamEmail`), subject `New request <number> - <type> / Nouvelle demande <number> -
   <type>` (English, then French), the request's link, the operator, the TC ID and the issue lines as a list (or "No
   intake issues").
10. **If_email_errors**: when a send failed (its handler recorded it in Email errors), the run ends as Failed
    listing the failures, after both sends and their handlers. It is the last action of the run. A channel can put its
    own actions before it (the intake email writes its request form file and deletes its temporary folder there).

Every send goes through `lib/nsep` `send_from_shared_mailbox` (retried twice) and is wrapped in `catch`.

## Channel options

A channel calls `intake_steps()` (`flows/lib/intake/steps/__init__.py`) with its own options. Each option defaults to
what the intake email does today, so a channel that passes none gets the same actions.

| Option | Default | What it does |
|---|---|---|
| `before_errors` | none | The channel's own actions that run before the email-errors check, which stays the last action. The check waits for each of them in any status. The intake email writes its request form file and deletes its temporary folder here. |
| `channel_checks` | none | The channel's own check actions. Each one appends lines to the Intake issues array with `add_issue`. They run after the lookups and before Create_request, so their lines reach the request, the issues paragraph of the acknowledgement and the lead notice. A channel check reads the answers and the lookups, not the request. |
| `documents_paragraph` | `DOCUMENTS_BY_EMAIL` | Which paragraph about documents the acknowledgement uses. `DOCUMENTS_BY_EMAIL` asks the contact to email comments and documents to the shared mailbox (the current text). `DOCUMENTS_ATTACHED` says that the documents attached to the form were received, and asks for later ones by email (GC Forms). Both are followed by the S-Filer paragraph, and are in `flows/lib/intake/acknowledgement.py`. |

## Settings and placeholders

- `flows/lib/intake/settings.py`: the variable names, the action names the rules read, `MAX_TC_ID_DIGITS = 6` and
  the `NEW-` prefix.
- `flows/lib/intake/choices.py`: the English and French labels of the request types, the priorities, the yes/no
  answers, the qualification levels, the evaluation routes, the device uses and the QTG commitments, each mapped to its
  English label, and the English text of each level and request type. Shared by every form channel.
- `flows/lib/intake/lookup.py`: the choice lookup every run starts with (see Dynamic values below).
- The email wording is in `flows/lib/intake/acknowledgement.py` (the acknowledgement) and `texts.py` (its subject, the
  issues paragraph and the lead notice). The "reference to confirm" markers of `notes/intake/form-spec.md` are kept in
  the text until the team confirms them.
- The request gets the application answers of decisions 27 and 30 (evaluation route, device use, QTG
  commitment, QTG presentation, cost recovery contact, alternate means of compliance, and the BASA SIP airport scenes
  and Canadian companies). The 32 initial eligibility answers of decision 39 (`flows/lib/intake/answers.py` and
  `eligibility_choices.py`) go to the request eligibility row, not to the request (step 5a). A channel or request type that
  does not ask them leaves them empty; the email channel's Word file asks none.

## Dynamic values

No environment value or choice number is written in these steps. The flow declares the variables it reads
(`INTAKE_ENVIRONMENT_VARIABLES` in `flows/lib/intake/settings.py`, plus the channel's own):

- `nopspi_NsepSharedMailbox`: the sender of the acknowledgement and the lead notice, and the address written in the
  acknowledgement text.
- `nopspi_NsepLeadTeamEmail`: the lead notice's To (the shared mailbox until the group address exists).
- `nopspi_NsepEnvironmentUrl` and `nopspi_NsepAppId`: the record link in the lead notice
  (`environment_record_link`).

Each run starts with `intake_lookup(keys)` (`lookup.py`): the choice lookup of the keys the shared steps use (the
Received status, Regular priority, the Proposed simulator, the request types and the levels the texts show) and the
channel's own keys, checked once. The steps then read the numbers with `value()` and `value_expr()`, a label map
with `label_choice()` (the English label, then the number), and a number back to its text with `choice_text()`. A
missing key ends the run as Failed (`ChoiceValueMissing`).

## Open points

- **Null binds.** A lookup that found nothing is written as a null bind. Check on the first dev run that Dataverse
  accepts it on create; if not, the binds need a separate update.
- **Lead notice subject** is now bilingual (English, then French). The notes say staff emails have a French subject;
  the team confirms the order.
- **Priority** and **request type** that are not known are listed, not guessed. The team confirms that the requester
  is asked again rather than the lead picking a value.
- **Dates from the form** are read as they come. A date that is not `yyyy-MM-dd` makes the "after today" check fail
  the run; check the format on the test submission.
