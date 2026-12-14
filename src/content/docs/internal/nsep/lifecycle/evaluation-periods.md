---
title: "Evaluation periods, exemptions and extensions"
sidebar:
  label: "Evaluation periods"
---

How often a simulator is re-evaluated, and how long its certificate stays in force, is set by rules the NSEP team
keeps in the app: the regulation (CARs 606.03), the national exemptions, the BASA SIP agreements, and exemptions for
one device. An extension or exemption letter on one certificate moves that certificate's date. The decision is
decision 26 in `notes/design/decisions.md`, agreed with the NSEP lead on 2026-11-30.

## The rules

CARs 606.03(5) and (6): a flight simulator is re-evaluated at least every 6 months and its certificate stays in force
until the first day of the seventh month following the month it was evaluated; a flight training device every 12
months, to the first day of the thirteenth month. 606.03(7) lets the Minister extend a certificate by up to 60 days.

The exemptions in force are on the NSEP site, `Reference/Active Exemptions` (the replaced ones are in `Past Exemptions`):

| Exemption | Devices | Period | In force |
|---|---|---|---|
| NCR-024-2026 | domestic flight simulators (TP 9685), recurrent evaluations | 24 months; 36 with an approved EEP/EEI program (EASA, FAA, UK CAA) | 2026-10-08 to 2029-10-07 |
| NCR-025-2026 | domestic flight training devices, levels 1 to 7, recurrent evaluations | 60 months | 2026-10-08 to 2029-10-07 |
| NCR-043-2025 | devices in an EASA member state, Switzerland or Norway, under EASA oversight | the EASA qualification | to 2028-10-29 |

BASA SIP devices (FAA, UK CAA) are evaluated by the foreign authority: TC issues a certificate with no expiry and the
recurrent due date is the foreign authority's expiry (`FAATC BASA SIP/.../NSEP BASA SIP Process`).

## Evaluation period (`nopspi_evaluationperiod`)

Reference data, one row per rule: name, reference (CARs 606.03, NCR-024-2026, FAA BASA SIP), scope (all devices of its
kind, or one device), device kind (flight simulator, flight training device, any), rule (months after the evaluation,
or the foreign authority's expiry), months, effective from and to, standard for its kind (yes/no), and reason. The
signed exemption or agreement is attached as a note.

A **global exemption** is one shared row. An **exemption for one device** is its own row, scope One device, that only
that simulator points to. When an exemption ends or is replaced, change or add a row and move its simulators to it.

The rows loaded in dev on 2026-11-30:

| Name | Rule | Standard |
|---|---|---|
| CARs 606.03 - Flight simulator | 6 months | no |
| CARs 606.03 - Flight training device | 12 months | no |
| NCR-024-2026 - Flight simulator | 24 months | yes |
| NCR-024-2026 - Flight simulator, EEP/EEI | 36 months | no |
| NCR-025-2026 - Flight training device | 60 months | yes |
| NCR-043-2025 - EASA qualified | foreign expiry | no |
| FAA BASA SIP | foreign expiry | no |
| UK CAA BASA SIP | foreign expiry | no |

On the simulator, **Evaluation period** points to one row and **Foreign valid to** holds the FAA, UK CAA or EASA
expiry. The old **Evaluation frequency** (6, 12, 24 months) is kept until every simulator has a period, then removed.

## Certificate extension (`nopspi_certificateextension`)

An extension or exemption letter on a certificate: kind (Extension, Exemption), letter number, simulator, the
certificate (evaluation report) it extends, granted on, valid to before, valid to, and reason; the signed letter is
attached as a note. Any inspector (NSEP Evaluator, NSEP Lead) records them: the applicant holds the actual letter.

## The flows

**NSEP Simulator period** (`flows/simulator-period/flow.py`, `flow.json` (in the project repo)):

1. **Trigger**: a simulator is added, or its level, evaluation period or foreign valid to changes.
2. **If no period**, and the level is set: **Find standard period** lists the active, global, standard row of the
   simulator's device kind (levels A to D: flight simulator; numbered levels: flight training device), the latest
   effective first, and **Set period** points the simulator to it.
3. **Otherwise**: **Get period** reads the rule; under the foreign-expiry rule, when the foreign valid to is filled in
   and differs from the next evaluation due, **Set next due** copies it.

Setting the period starts the flow again; that run only checks the foreign expiry and writes nothing when the dates
match, so the flow does not loop.

**NSEP Certificate extended** (`flows/certificate-extended/flow.py`, `flow.json` (in the project repo)):

1. **Trigger**: a letter is added, or its valid to changes (only that column, so the flow's own write does not start
   it again).
2. **Get simulator** reads the next evaluation due. **Keep valid to before** writes it on the letter when the letter
   has none. **Move next due** sets the next evaluation due to the letter's valid to when that is later.
3. **If certificate named**: **Get report** reads the report's valid to and **Move report valid to** sets it to the
   letter's valid to when that is later.

An empty date counts as 1900-01-01 in the comparisons, so any letter is later. A letter never moves a date back.

The next evaluation due after an evaluation is set by [evaluation completed](/docs/internal/nsep/lifecycle/evaluation-completed/) from the
period: the day before the first day of the month (evaluation month + months + 1), or the foreign valid to.

The steps are in `flows/lib/evaluation_periods/`; the choice keys in `flows/lib/nsep/values/periods.py`.

## Tests

`flows/lib/evaluation_periods/tests/`: `test_simulator_period.py` checks the trigger columns, the standard period's
filter (standard, active, global, the device kind from the level, the latest first), the level and found checks, the
foreign-expiry update and the documented flow.json. `test_certificate_extended.py` checks the trigger (valid to only),
the later-date comparisons, the valid to before, the certificate update and the documented flow.json.

## Open points

- The exemptions only cover recurrent evaluations: confirm with the lead whether the first period after an initial
  evaluation is the CARs one (6 or 12 months).
- The periods are loaded in dev by hand; acc and prod need them from the migration (a data step).
- When the backfill has given every simulator a period, remove the old evaluation frequency column and its fallback.
