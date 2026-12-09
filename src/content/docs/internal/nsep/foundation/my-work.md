---
title: "My work"
sidebar:
  label: "My work (home page)"
---

> **For:** the NSEP team and whoever maintains the app. **Result:** the app opens on **My work**, a page of cards that
> say what waits for the signed-in person, by role, each with its first rows and a link to the full list.

## What the user sees

- **What's new**: the newest release's points, at the top, until the person closes it. Closing keeps the release's id
  in the browser, so the next release shows again. All releases are in the Help pane's **What's new** guide.
- **The cards** of the person's roles. Each shows a count (up to 50, then "50+"), the first five rows (a click opens the
  record), and **See all**, which opens the full list. A card with nothing says so in a sentence.
- **Refresh** reads every card again; **Help** (the question mark) opens the Help pane on My work.

| Card | Who | Reads | See all opens |
|---|---|---|---|
| Needs a decision | Lead | Requests in Received | view Needs a decision |
| Overdue | Lead | Open requests whose next due date is before today | view Overdue requests |
| No inspector | Lead | Open requests with no inspector | view Open requests |
| Needs a person | Lead | The Calendar's backlog: evaluations from today with nobody | the Calendar |
| Pending plan changes | Lead | Plan changes in Draft | view Pending changes |
| My requests | Lead, Evaluator | Open requests where the person is lead or inspector | view My open requests |
| QTG to review | Evaluator | QTG submissions with no outcome whose reviewer is the person | view QTG submissions to review |
| My next 14 days | Evaluator | The person's schedule entries in the next two weeks | the Calendar |
| GC Forms problems | Integration | GC Forms submissions in Problem or Failed | view Problems first |
| Sync runs to check | Integration | Sync runs Failed or Warning in the last 7 days | view Recent runs |
| Open feedback | Integration | Feedback in New or In progress ([Report a problem](/docs/internal/nsep/foundation/feedback/)) | the default view |
| Due for evaluation | Lead, Reader | Active simulators whose next evaluation is due within 90 days | view Due for evaluation |

The roles are the person's security roles, with those of their teams (`currentUserRoles`): NSEP Lead, NSEP Evaluator,
NSEP Reader, NSEP Integration ([Roles and access](/docs/internal/nsep/foundation/roles/)). A person with none of them (an administrator) sees every
card. A card whose table the person cannot read is hidden; another failure shows "This card could not load" and **Try
again**. The page only reads.

## Where things are

`src/features/my-work/`: the names, roles, statuses and view ids in `config.ts`; the cards in `logic/requestCards.ts`
and `logic/teamCards.ts` (each a Web API query built from today and the user), their shape in `logic/cardTypes.ts`;
the loading in `logic/load.ts`; See all in `logic/navigate.ts`; What's new in `content/releases.ts` and
`logic/whatsNew.ts`. Tests: `test/unit/my-work-cards.test.ts`, `test/unit/my-work.test.tsx`, `test/e2e/my-work.spec.ts`.

**Add a release** at the top of `content/releases.ts`, with a new id, in both languages: My work shows it to everyone
again, and the Help pane lists it.

## Deploy

1. Upload `nopspi_my_work_page.html`, `nopspi_my_work_page.js` and `nopspi_my_work_page.css` with the Web Resources
   Manager.
2. In the site map, the first area **Home** (Accueil), group **Home**, subarea **My work** (Mon travail): a web
   resource subarea on `nopspi_my_work_page.html`. Being first, it is the page the app opens on. Publish the app.

In dev the site map is changed through the Web API. Like the rest of the app (forms, views, site map), it lives in dev
and reaches test and production with the NSEP solution exported from dev; it is not kept in the repo.
