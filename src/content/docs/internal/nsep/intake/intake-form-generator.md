---
title: "Intake form generator (Letter of Intent in GC Forms)"
sidebar:
  label: "Form generator"
---

> **For:** the NSEP admins who change the Letter of Intent, and the Program Integration team who run the Function.
> **Result:** the form is kept as data in the NSEP app, the Function writes the GC Forms form file from it, and an admin
> imports that file in GC Forms. The Function then checks the imported form against the data.

The form is no longer built by hand in GC Forms. Its questions, pages, options and routes are rows in five Dataverse tables.
A change in the NSEP app becomes a new form file, so the element ids stay stable and the GC Forms form matches the data.

## The tables

| Table | What a row is |
|---|---|
| `nopspi_intakeform` | The form: its titles and texts, its status, its version, the generated file, the last element id given, and the save plan and design fingerprint of its last version |
| `nopspi_intakepage` | A page of the form, with its GC Forms group id, its next page and its Draft switch |
| `nopspi_intakequestion` | A question: its kind, its element id, its answer number (which answer of the intake it fills) and its page |
| `nopspi_intakechoice` | An option of a radio or drop-down question, at a fixed position |
| `nopspi_intakeroute` | A route: the option that sends the respondent from one page to another |

The schema is in `schema/intake/`; the table reference is in [Data model](/docs/internal/nsep/foundation/data-model/), section "Intake form".

### Choice values

Dataverse stores each choice as 897630000 plus its position. The Function reads the stored values, so it uses these numbers.
Do not use the positions 0 to 6 in code or in a flow.

| Status (`nopspi_status`) | Value |
|---|---|
| Draft | 897630000 |
| Generation requested | 897630001 |
| Generated | 897630002 |
| Verified in GC Forms | 897630003 |
| Does not match GC Forms | 897630004 |
| Failed | 897630005 |
| Verification requested | 897630006 |
| Changed since last generation | 897630007 |

| Question kind (`nopspi_kind`) | Value |
|---|---|
| Short answer | 897630000 |
| Long answer | 897630001 |
| Radio buttons | 897630002 |
| Drop-down | 897630003 |
| Number | 897630004 |
| Date | 897630005 |
| File upload | 897630006 |

## Pages and routes, in plain words

A GC Forms form is a series of pages. After each page, GC Forms decides which page comes next:

- **Next page.** By default the form goes to the page's route with no answer (its default next page; the **Next page**
  column of the page is being retired). The last page has
  **Last page: goes to the review page** set to Yes instead: the respondent then checks their answers and submits.
- **Routes.** A route sends the respondent to a different page depending on an answer. For example, *If "What is the
  request for?" is Change, go to Change* shows the change questions only to people who picked Change. Only radio-button
  and drop-down questions can have routes, and only one question per page. It can be anywhere on its page: every question
  of a page shows to everyone, and GC Forms picks the next page from that answer when the respondent leaves the page.
- **Exit page.** A page with **Exit page** set to Yes ends the form for a respondent who cannot continue, for example
  *If "Will the applicant be the operator?" is No, go to "Your request cannot continue"*. GC Forms shows its name with a
  way back to the start, and its **page text**, and nothing is submitted, so no request is created. It has no
  questions, next page or routes,
  and only an answer route may lead to it (GC Forms refuses an exit page on the only way to the review page). It can sit
  after the last page in the order; the last page that is not an exit page goes to review.
- **Page text.** Any page can have a **Page text (EN)** and **Page text (FR)**: a paragraph shown at the top of the
  page, written as a GC Forms "page text" element. On an exit page it says why the respondent cannot continue and what
  to do. Its element id (**GC Forms text element ID**) is given once at generation, like a question's.
  Putting it last reads best.
- **Any other answer.** A route with no answer ("any other answer goes to") sends every answer without a route of its
  own. The lead's pattern: route **Other** to a details page whose next page is Page Y, and send any other answer straight
  to Page Y. The generator writes it as GC Forms' catch-all (`<element id>.catch-all`).
- **Pages a route skips are not shown.** Their questions stay unanswered, so the intake flow treats them as not asked.
- **Position is the list, not the path.** Every page has its own position, skipped pages too: it is the order of the
  pages in the app and in the file, and position 0 is the start page. Next page and the routes decide the path. Number
  the pages so the list reads like the form, with each branch page right after the page that leads to it. A route back to
  the first page is refused.

:::caution
The intake flow reads a radio or drop-down answer by its **label**, English or French, through the label lists in
`flows/lib/intake_gcforms/` and `flows/lib/intake/`. When you rename an option or add one, update that list in the
same change. Otherwise the flow does not recognize the answer, and the request's field stays empty.
:::

In the NSEP app, a page's form shows a grid of its routes (the answer and the page it leads to). The page's default next
page is its route with no answer (the **Next page** column of the page is being retired; see below).
The **Related** menu has **Routes from this page**, **Routes to this page** and **Pages that lead here**. A route's
**Summary** is a sentence for the team; GC Forms does not show it, and the generator does not read it.

## Editing the form safely

- **Check form**, on the intake form (and on the Intake forms list), runs the generator's own rules on the design and
  lists what stops a generation, each problem opening the question or page it names. It writes nothing. It also says
  whether the live version still matches the design, and names what changed: "Version 18 is live. Since then: 2 records
  changed (Eligibility, Comments), 1 added. Generate a new version to publish them." It names up to 10 changed pages and
  questions; options and routes are only counted.
  It warns when that version was generated by another build of the Function than the one the app bundles (their rules
  may differ): deploy both from the same code and generate again.
- **Check form on a page or question.** The intake page and intake question forms have their own **Check form** button,
  which opens the check of the intake form the record belongs to. It changes nothing.
- **Problem messages.** Each problem has a code (for example `PAGE_NO_NEXT`), the records it is about (its page,
  question, option or route, by row id) and the values its message names. One table gives each code its English and
  French text (`shared/intake-model/formfile/messages*.ts`); a code with no text in both languages is refused by the
  compiler. The Function writes the English text to the Problem column. Check form, the banners and the Generate panel
  show the French to a French-speaking user, and the names of pages and questions stay as written. A problem opens its
  record by id: the question it names, else its page. A route problem is listed on Check form only, not on a page's
  banner.
- **Banners.** A question or page shows its own problems in a yellow banner when it opens and after each save. Saving
  is never blocked: a page is built in steps.
- **Draft pages.** Set **Draft (not published)** to Yes on a page you are building: it is checked (its problems are
  listed apart in Check form) but left out of the generated file and of the check after import. A published page may
  not lead to a draft one. Set it to No when it is ready. Give a draft page new questions: a question already on the
  live form (it has a GC Forms element id) must not be moved onto a draft page, or the next publish would drop it from
  GC Forms. Check form reports such a question, and generation stops until it is moved back.
- **Deactivate** a page, question, option or route to take it out of the form entirely: the generator, the check after
  import and Check form read active rows only.
- **Reorder.** **Reorder pages** on the intake form and **Reorder questions** on a page open a list of the active rows
  in form order, each with **Move up** and **Move down**; each move is saved at once. A move swaps the positions of two
  neighbours; when two rows share a position, or one has none, it numbers them all again 10, 20, 30... The buttons are
  on the form, not the grid (the Command Buttons tool has no subgrid location); the grids refresh when the dialog
  closes.
- **The status tells the truth.** When a page, question, option or route of a Generated or Verified form is added or
  edited, four flows (NSEP Intake page / question / option / route changed) set the form to **Changed since last
  generation**. The generator's own writes (element and group ids) are not watched. A deletion is caught by the design
  fingerprint saved with each version, which Check form compares.

## The Form map

**Form map**, in the app's navigation under Intake forms, draws an intake form (open to whoever can read intake forms;
it writes nothing):

- **The map.** A box per page in form order, then **Review and submit**. Arrows show each route, labelled with its answer (the route with no
  answer is the page's default next page; a long answer is cut, the whole of it on hover), and each any-other-answer route (dashed).
  A draft page is grey with a dashed border; an exit page has a dotted border; a page with problems has a red border and
  says how many. Select a page to open it.
- **Path preview.** Go through the pages a respondent gets one at a time with **Previous page** and **Next page**
  ("Page 2 of 8"): each page shows its questions, the required ones marked. On a page with a branching question, pick
  an answer (the first option until you pick one) to change the path. Below the page, the preview says whether the
  path reaches the review page, ends on an exit page, stops on a page that leads nowhere, or comes back to a page
  already seen. Select a
  question to open it. The path is highlighted on the map, and the page shown has a stronger outline.

Arrows that skip pages run down the side of the map, each in its own lane: the shorter ones nearer the pages, and each
leaving from the side of its page, so they do not cross each other. Their answer labels run along their own lanes.

The map reads the same active rows and uses the generator's own branching rules as Check form, so what it shows is what
the generated file does.

## Where each answer goes

Every question except a file upload has an **answer number**: which answer of the intake it fills. The answers the
intake handles are listed in `flows/lib/intake/answer_catalog.json` (answer number, the key of the intake's answers,
the table and column the answer is stored in (the request, or the request eligibility for answers 41 to 72, which the catalog
gives as `table`), or the intake's own logic, and the question kinds it takes). The flows' tests check it against the
flow, and the generator and Check form read it: a question with no answer number, an unknown one or one of the wrong
kind stops a generation, so no answer is published that the intake would lose. A file upload has no answer number;
its **Document kind** says what it holds, and each generation lists it on the GC Forms register, so the sync files the
uploads by kind (no kind: Other). Only a file upload takes a document kind.

The map keeps the element ids of the current and the previous version only. If it would pass 2,000 characters, the
generation stops with an error. The file is already written at that point, so the status becomes **Failed** and the
version is not recorded, as in the steps below.

At generation, the Function writes a **save plan** on the intake form: the GC Forms element each answer number is read
from. The GC Forms intake flow reads it, so an answer is always read from the element the published form gives it
(`ELEMENT_IDS` in `flows/lib/intake_gcforms/settings.py` is only the fallback).

To add a question whose answer the intake does not handle yet: add a request column (schema), an entry in the catalog
and its mapping in the intake flow, in one pull request; then give the question that answer number.

## How an admin uses it

1. Change the pages, questions, options or routes in the **NSEP** app, under **Intake forms**. Build a new page as
   Draft, and press **Check form** until it says the form is ready.
2. Set the form's status to **Generation requested**.
3. The generation timer runs every minute. It checks the form, assigns any new element ids (no id is reused), and writes
   the file to **Form file**, named `nsep-intake-v<version>.json`. The status, the version (up by one) and **Generated on**
   are written in one final update, so a failure never claims a version that was not recorded. The **Last element ID** is
   saved to the form. If a step fails after the file is written, the status becomes **Failed** and **Problem** says that
   the version was not recorded: generate again, and the same version name is written again.
4. If the check fails (for example a page id is reused, or a route points nowhere), the status becomes **Failed** and
   **Problem** says what to fix. No file is written.
5. Download the file from **Form file** and load it in GC Forms. Imports are manual: the GC Forms API is read-only for
   forms. For the published form, open it, choose **Published**, **Edit form**, **Upload file** and the JSON file: this
   makes a draft of the same form (same form id, so the API key and the register row still apply). **Open a form file**
   on the start page would make a new form instead. Then publish (category **Ready for public use**, type `AGREE`).

   The privacy statement comes from the form's **Privacy statement (EN)** and **(FR)** columns; the check refuses a form
   without both, since GC Forms does not publish without it. The first page's title is that page's name; the review and
   confirmation pages are titled Review / Examen et confirmation and Confirmation.

   :::caution
   If you edit the draft by hand in GC Forms, the builder saves it only when you move to another builder page (for
   example **Test**), not as you type: move to another page before publishing, or the published version keeps the old
   text. A hand edit is also lost at the next import: make the change in the data instead.
   :::

6. Set the status to **Verification requested**. The check timer (`gcformsVerifyTimer`, every minute) reads the template GC
   Forms holds for the form, compares it with the data, and sets **Verified in GC Forms** or **Does not match GC Forms**,
   with the verified date. If the check cannot run, the status becomes **Failed** and **Problem** says so.

The **Form file** column and the other columns are on the form's main page of the NSEP app. The navigation entry
**Intake forms** is in the NSEP app.

## The Intake designer

**Intake designer**, a button on the intake form, opens the publish checklist: the five steps of
[How an admin uses it](#how-an-admin-uses-it), in order. Each step says whether it is done, to do or blocked, gives the
reason, and has its action. The designer changes nothing itself; each action opens the tool that does the work.

| Step | Done when, or to do when | Action |
|---|---|---|
| 1. Check form | Done when no problem stops a generation; to do while problems remain, with their count | Open Check form |
| 2. Generate file | Blocked while Check form finds problems; to do when no version exists or records changed since the live one; done when the live version matches the design | Generate |
| 3. Download the file | Blocked until a version exists; to do after that | Download the file |
| 4. Upload and publish in GC Forms | Blocked until a version exists; done when the status is Verified in GC Forms; otherwise to do, with its instructions | Open the GC Forms builder |
| 5. Check against GC Forms | Blocked until a version exists; done when the status is Verified in GC Forms; otherwise to do after publishing | Check against GC Forms |

The page shows each state as text (Done, To do, Blocked) with the reason beside it. A form that is not saved yet, or has
no pages, shows a message instead of the list. Under **Other tools**, the page also opens the
[Form map](#the-form-map) and **Reorder pages** for the form (see [Editing the form safely](#editing-the-form-safely)).

## The Function

- The timer `gcformsGenerateTimer` runs the generation every minute (`GCFORMS_REQUESTS_SCHEDULE`). It handles each form with status Generation requested. One failing form does not stop the others.
- The code is in `functions/gcforms-sync/src/formfile/`. The rules are in `validate.ts` and `validate-routes.ts`.
- The Function signs in as the managed identity `id-nsep-gcforms-dev`. In dev it needs an application user in Dataverse
  (by the identity's client ID) with the role **NSEP Intake Generator (dev)**. That role has Read and
  Write on the five intake tables and nothing else. It must also be a member of the field security profile **NSEP GC Forms
  Answers**, which covers the secured answers column of the submissions table.

### Rules the check enforces

- Each page has a GC Forms group id, used once. The first page is the GC Forms start page, so it uses `start`.
  `review` and `end` are reserved for GC Forms.
- Each question has an element id, given once, and the ids of a form are never reused.
- Radio and drop-down questions have at least two options, at positions 0 to n-1.
- Every page that is not an exit page has a route with no answer (its default next page) that leads to a page that exists,
  the last page goes to review, and every page can be reached.
- An exit page has no questions, next page, routes or review, and only an answer route leads to it.
- A page text is in both languages. Check against GC Forms also checks each page text element and its English text.
- Routes come from options of radio and drop-down questions only; every option has a route, or the page has an
  any-other-answer route (one at most, on a page with a radio or drop-down question).
- Every short and long answer has a character limit (`limits.ts`).
- Every question but a file has an answer number the intake handles, of a kind it takes (`validate-answers.ts`).
- No two pages, and no two questions on a page, share a position; no two questions share an answer number; no page
  leads back to the first page (`validate-positions.ts`).
- A published page does not lead to a draft page, and no question with a GC Forms element id is on a draft page
  (`design-scope.ts`).

### Limits and formats

A question's **Character limit** (`nopspi_maxlength`) is the most an applicant can type: GC Forms refuses to send the
form while an answer is longer, and the generator ends the help text with it ("Maximum 200 characters." /
"200 caractères au maximum."). Set it to the length of the column the answer lands in (for example 200 for the
contact name, 50 for the phone, 4,000 for the long answers). On a number it is the most digits (6 for the TC ID).

A short answer's **Answer format** (`nopspi_format`) makes GC Forms check it before the form is sent: Email address,
or Phone number. GC Forms' phone check takes North American numbers only, so NSEP leaves the phone without a format
(foreign operators answer too).

The keys in the file are those GC Forms validates (`validation.maxLength`, `validation.type`, and `maxDigits` for a
number). The check after import reports an element whose limit or format GC Forms did not keep.

What the form blocks and what the intake reports:

| Blocked by GC Forms, before sending | Reported after sending (intake issues, acknowledgement) |
| --- | --- |
| A required answer left empty | Operator, sponsor or aircraft type not found, or found more than once |
| An answer longer than its limit | A requested date that is not after today |
| A contact email that is not an email address | A device that differs from the simulator on record |
| A number with more digits than allowed | A document quarantined or failed its integrity check |

The intake flow still cuts a text answer longer than its column and lists it ("Comments cut to 10,000 characters"),
for an email request or an older form without limits; Dataverse would refuse the request otherwise.

## Dev status

- The approved form (**NSEP Letter of Intent / Lettre d'intention du NSEP**) is loaded in dev. After version 18 (7 pages,
  34 questions, 38 options, 7 routes on 2026-12-09) and version 19 (40 elements, signed Cost Recovery Form upload,
  published in GC Forms version 22 and verified on 2026-12-11), version 20 (12 pages, 81 elements, 104 options — adding
  the five initial eligibility pages on the **New simulator** branch under decision 39, build stamp `443d6820`) was
  generated on 2026-12-14, imported and published in GC Forms (GC Forms version 23), **Verified in GC Forms**, and
  tested end to end on the **New simulator** branch.
- The generation ran on 2026-11-18: version 1 is generated, with 34 elements and the start, review and end groups.
- The NSEP app shows **Intake forms** in its navigation, and the main form shows the file and the status columns. Both
  were published on 2026-11-18.
- The check ran on 2026-11-19: the form is **Verified in GC Forms**, matching the template GC Forms holds for it.

## Open points

- **Forms laid out in dev.** Until 2026-11-26 the intake question's main form showed only the English text,
  so an admin could not edit a question in the app. It was laid out in dev that day:
  - a Question section: the text and help, in English and French;
  - a Placement section: form, page, position, kind, required, element ID and answer number (both read-only), plus
    Document kind (`nopspi_documentkind`), Character limit (`nopspi_maxlength`) and Answer format (`nopspi_format`).

  Like the intake form's own layout, it lives in dev, not in the repo: it reaches test and production with the NSEP
  solution exported from dev.

  The same day, the page's **Related** menu got distinct labels, also in dev. It used to show "Intake routes" twice,
  since a route points to a page twice (From page and To page). The labels are now:
  - **Routes from this page**;
  - **Routes to this page**;
  - **Pages that lead here**, for the Next page link.

  The schema language cannot set these labels yet.

  Also in dev, from the same day (all carried by the solution export):
  - the page and route forms, laid out as described in "Pages and routes, in plain words";
  - the route lists, which now show the page, the answer and where it leads;
  - the route names, rewritten as sentences.
- **Each import is a new GC Forms version.** The dev form reached GC Forms version 7 on 2026-11-26 (NSEP version 6): a
  rehearsal upload of the unchanged file, the demo change, and its revert.

- **Function tables.** The intake role has Full Access (Organization depth) on the four tables the Function uses: the GC Forms
  register (`nopspi_gcformsform`), the GC Forms submissions, the sync log and the request documents. Without the register read
  the check fails with a 403. The table `cr161_gcformsubmission` is not granted.
- **New status in the app.** A new choice shows in the app only after the customizations are published. Publish all
  customizations after a schema change to a choice.
- **Import check.** The Key Vault Secrets User role for the identity was granted through a cloud team request. The dev form's
  key is stored as `gcforms-key-<form id>`, and its register row links it to the intake form. The check
  itself is not yet verified against a real GC Forms template: confirm it on the first run.
- **Sync and request timers.** They got 403 on the sync log table until 2026-11-19; the role now has Full Access on it, and the
  request timer no longer logs errors.
- **Default privileges on the role.** A new role in this environment came with nine default privileges (SharePoint and
  plugin reads, and SharePoint write and create). They are not needed and should be removed.
- **Answers column security.** `nopspi_answers` on the submissions table is a secured column. The application user must be a
  member of the field security profile **NSEP GC Forms Answers** (create, read and update on that column). Without it the
  staging create returns 403 (`POST nopspi_gcformssubmissions`) even though the role has Full Access on the table. The
  membership was added in dev on 2026-11-19, and a manual sync then received and confirmed the test submission with no
  errors. Anyone else who reads the answers (for example a flow or a person) also needs the profile.
- **Test and production.** The same steps (application user, role, field security profile membership, navigation, columns,
  Key Vault role, key and register row) must be done there. The role is not yet in the NSEP solution, so it will not deploy
  with the app.

## Gotchas found on 2026-11-19

The first real submissions failed in the intake flow three times, each at a different step. Each is fixed in the code.

- **Deployed before the ids.** The flow in dev had been built before the element ids were filled in, so it read every
  answer by an empty key (`Parse_answers?['']`). After the ids were committed the flow had to be pushed again; the
  symptom is "property '' cannot be selected".
- **Questions that are not always asked.** The change questions (elements 65 and 95 to 98) are shown only when the
  request type is Change, so every other submission has no answer for them. A yes/no lookup with a missing answer failed;
  `yes_no` in `questions.py` now gives null when the answer is blank, so the request does not claim "No" for a question
  that was not asked.
- **A lookup in an alternate key.** In a key URL a lookup column is named by its value property: the request document
  key is `_nopspi_submissionid_value=…,nopspi_attachmentid='…'`. The plain name `nopspi_submissionid=…` is refused with a
  400. This showed only on the first submission with files (2026-11-19).
- **A number is not empty.** The priority check used `empty()` on the choice number, which only accepts text, arrays
  and objects. It uses `is_blank` now (shared with the Intake email flow).
- **A variable cannot read itself.** Dataverse refused to save the Intake email flow because `Set_word_field` set
  `Word_fields` from an expression that read `Word_fields`. The new object is composed first (`New_word_fields`) and the
  variable is set from that output.

- **An upsert without a row id.** The create-only write of a document row is an upsert PATCH, and Dataverse can answer
  without the `OData-EntityId` header although the row was created. That used to fail the run ("the new row has no id"),
  and only the next run recovered. A headerless answer is now "already exists", and the file step reads the row back by
  its key (`createOnly` in `client.ts`, `storeOne` in `attachments-sync.ts`).
- **Very small files are quarantined by GC Forms.** In the dev tests (2026-11-20) the files of 25, 46 and 70 bytes came
  back with `isPotentiallyMalicious` true, so they were quarantined and the request's intake issues said so. A 193-byte
  PDF, an 887-byte Word file and a 2.8 KB text file were stored. The cause is on the GC Forms side and the threshold is
  not known; real documents are far larger.

The test submissions became requests NSEP-01002 to NSEP-01007 in dev with their staging rows Processed. The files that
were stored read back from Dataverse with the same MD5 as the originals (PDF, Word and text).

## Gotchas found on 2026-11-18

- A numeric object key of 897630000 was written by the bundler as `89763e4`, a different string key, so a lookup never
  matched. Use a `Map` for numeric keys (`read-design.ts`).
- The timer's catch block set **Failed** with a generic message. It now logs the error text to the Function log
  (`runGenerationRequests`).
- A new Dataverse security role is copied to every business unit as a child role. The copies cannot be deleted one by one;
  they go when the parent role is deleted.
- The Power Platform admin center and the NSEP app's security role page did not allow the privilege change for this
  account. The change was made in the role editor of the admin center.
- After a deployment, the previous worker can run once more. Check the deployment time before reading a failure.
