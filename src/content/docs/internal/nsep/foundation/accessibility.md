---
title: "Accessibility"
sidebar:
  label: "Accessibility"
---

> **For:** the NSEP team and whoever maintains the app. **Result:** every page of the app is checked against the WCAG 2.1
> AA rules in the browser tests, so a new accessibility problem fails the build.

## What is checked

The browser tests (`pnpm test:e2e`) open each page of the app in Chromium and run axe, an accessibility checker, on it
(`test/e2e/a11y.spec.ts`, with `@axe-core/playwright`). The check runs the rules tagged `wcag2a`, `wcag2aa`, `wcag21a` and
`wcag21aa`, which are the WCAG 2.1 A and AA rules. A page with a violation fails its test. The failure names each rule,
its impact, and the elements it fails on.

The pages checked are the GC Forms sync, Help, Intake check, Form map, Intake order, My work, Next step, Operator messages
and Schedule. A new page is added to the list in `a11y.spec.ts` when it is built.

## Exceptions

A violation in a power-kit component is not fixed in NSEP code. It is excluded in `test/e2e/helpers/axe.ts` by its rule
and by the element it fails on, with its owner named, so the rest of the page is still checked. The exception is removed
when the kit is fixed.

At the time of writing there is one: the scheduler calendar gives each event row `role="row"` with no cell children
(`aria-required-children`, on `.rbc-row-content`). The power-kit SchedulerCalendar has to fix it.

## What the check does not cover

The check finds the problems a machine can test. It does not replace a manual check with a keyboard and a screen reader
for a new screen.

## Where to fix

- A problem in NSEP code (a page or a feature): fix the markup or the component. The test passes again.
- A problem in a kit component: fix it in the power-kit package, release it, update the starter, and then remove its
  exception from `test/e2e/helpers/axe.ts`.
