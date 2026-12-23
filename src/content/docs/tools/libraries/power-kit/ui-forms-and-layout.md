---
title: "UI: forms, layout & feedback"
sidebar:
  label: "Forms, layout & feedback"
---

> **For:** building accessible, bilingual model-driven forms, page layouts, save workflows, status feedback, and standalone lookup pickers with `@ui`.

All exports listed here come directly from `"@tc-program-integration/power-kit/ui"` (or the optional `"@ui"` alias) unless otherwise noted. See [UI: data, charts, dialogs & icons](/docs/tools/libraries/power-kit/ui-data-and-dialogs/) for tables, charts, modals, and icons, and [Bilingual i18n, theming & accessibility](/docs/tools/libraries/power-kit/theming-and-accessibility/) for `LanguageProvider`, `SettingsButton`, CSS tokens, and responsive hooks.

:::tip[Try these components live]
Open the [Interactive UI showcase & gallery](/docs/tools/libraries/power-kit/showcase/) to test form validation, `SaveBar`, EN/FR switching, Dark mode, and High Contrast live in your browser.
:::

![Form layout, badges, alerts, checkboxes, and SaveBar in Light theme](../../../../../assets/power-kit/form-light.png)

## Quick pattern

Declare fields once as plain specs so labels, required markers, validation errors, `aria-*` wiring, and DOM IDs stay consistent across UI rendering, form checks, and browser tests:

```tsx
import { choice, Field, FormContext, Page, SaveBar, text } from "@tc-program-integration/power-kit/ui";

const fieldSpecs = {
  subject: text({ id: "subject", label: { en: "Subject", fr: "Sujet" }, required: true, maxLength: 200 }),
  priority: choice({
    id: "priority",
    label: { en: "Priority", fr: "Priorité" },
    table: "task",
    column: "prioritycode",
  }),
};

<FormContext.Provider value={{ specs: fieldSpecs, values, errors, options, locked: {}, isVisible: () => true, change }}>
  <Page title={{ en: "Task", fr: "Tâche" }}>
    <Field name="subject" />
    <Field name="priority" />
    <SaveBar bar={bar} />
  </Page>
</FormContext.Provider>;
```

## Field spec builders (`ui/form/specs.ts`, `ui/form/types.ts`)

Every builder returns a typed `FieldSpec` (`TextSpec | NumberSpec | DateSpec | SelectSpec | CheckboxesSpec`):

| Builder | Rendered control | State value (`FieldValue`) | Parse helper |
|---|---|---|---|
| `text({ id, label, maxLength?, rows?, type?, placeholder?, ... })` | `<input type="text \| email">` or `<textarea>` when `rows` is set | `string` | `.trim()` |
| `number({ id, label, min?, step?, ... })` | `<input type="number">` | `string` (as typed) | `parseNumber(raw)` → `number \| null` |
| `date({ id, label, ... })` | `<input type="date">` | `"yyyy-mm-dd"` or `""` | `parseDate(raw)` → `string \| null` |
| `choice({ id, label, table, column, extraOptions?, ... })` | `<select>` populated via `Metadata.columnOptions` | Option numeric value as string | `parseChoice(raw)` → `number \| null` |
| `yesNo({ id, label, table, column, extraOptions?, ... })` | Alias of `choice` allowing blank/"not answered" | `"true"`, `"false"`, or `""` | `parseYesNo(raw)` → `boolean \| null` |
| `lookup({ id, label, table, filter?, ... })` | `<select>` populated via `Metadata.recordOptions` | Selected record GUID string | `parseId(raw)` → `string \| null` |
| `checkboxes({ id, label, table, filter?, ... })` | Checkbox group populated via `Metadata.recordOptions` | `string[]` of record GUIDs | Use array directly with `associate` |

### Common `SpecBase` options

Every builder accepts `SpecBase`:

- `id: string` — must be unique on the page. Avoid reserved kit IDs: `status`, `save`, `openRecord`, `fillTestData`, `openSettings`. Generated DOM IDs are `#<id>` (or `<fieldset id="<id>">` with checkboxes `<id>-0`, `<id>-1`…), `#<id>-hint`, and `#<id>-error`.
- `label: Localized` — plain string, `{ en, fr }`, or `(language) => string`.
- `required?: boolean`
- `hint?: Localized` — helper text below the label (above the control).
- `requiredMessage?: Localized` — overrides the default `"Enter <label>."` / `"Select <label>."` / `"Select at least one <label>."` message.
- `placeholder?: Localized` — input placeholder (for `<select>`, replaces the default `"Select an option"` / `"Sélectionnez une option"` blank option).
- `readOnly?: boolean` — makes inputs read-only (`<select>` renders disabled instead).

Dataverse-backed builders (`choice`, `yesNo`, `lookup`, `checkboxes`) add `load(language?: Language): Promise<Option[]>`. Select builders (`choice`, `yesNo`, `lookup`) also accept `extraOptions?: ExtraOption[]` (`{ value: string; label: Localized }`) appended after loaded Dataverse options — for example `[{ value: "na", label: { en: "Not applicable", fr: "Sans objet" } }]` counts as answered in required checks, while `parseYesNo("na")` yields `null`.

## Context, field rendering & direct controls (`ui/form/`, `ui/field/`)

| Export | Purpose |
|---|---|
| `FormContext` | Context carrying `FormContextValue`: `{ specs, values, errors, options, locked, isVisible, change }`. Setting `locked[name] = true` renders that field read-only. |
| `useForm()` | Reads `FormContext`; throws if called outside `<FormContext.Provider>`. |
| `<Field name belowLabel? />` | Looks up `specs[name]`, returns `null` when `isVisible(name)` is `false`, throws if `name` is not in `specs`, and delegates to the matching concrete field component. `belowLabel` injects extra React nodes between label and hint on `TextField` and `SelectField`. |
| `TextField`, `NumberField`, `DateField`, `SelectField`, `CheckboxListField` | Standalone controlled field components for controls outside `FormContext`. When `SelectField` or `CheckboxListField` receives `options={undefined}`, it renders in a disabled loading state (`"Loading..."`). |
| `<FieldShell id label required? hint? error? belowLabel? children />` | Shared accessible wrapper rendering `<label>`, `*` required marker, `belowLabel`, `#<id>-hint`, control, and `#<id>-error`. Use it when building custom field types. |
| `controlA11y(id, hint, error)` | Returns `{ "aria-describedby", "aria-invalid" }` wired to `#<id>-hint` and `#<id>-error`. |

## Validation & parsing helpers (`ui/form/required.ts`, `ui/form/parse.ts`)

| Function | Signature / behavior |
|---|---|
| `checkRequired(specs, values, isVisible, strings = uiStrings.en)` | Validates all visible required fields in `specs` order; skips hidden fields (`!isVisible(name)`). Returns `{ errors, first }` (`RequiredResult`). |
| `requiredError(spec)` | Returns a reactive `Localized` function `(language) => requiredMessage(spec, uiStrings[language])` so error text updates immediately on language toggle. |
| `requiredMessage(spec, strings = uiStrings.en)` | Computes the empty-field error string (`spec.requiredMessage` → `strings.selectAtLeastOne` → `strings.select` → `strings.enter`). |
| `isEmpty(spec, value)` | True for empty arrays, blank/non-numeric `number` inputs, or whitespace-only text/date/select values. |
| `focusField(spec)` | Moves keyboard focus to `#<spec.id>` (or `#<spec.id>-0` for checkboxes). |
| `emptyValue(spec)` | Returns `[]` for `checkboxes` and `""` for all other specs. |
| `parseNumber`, `parseChoice`, `parseYesNo`, `parseId`, `parseDate` | Pure parsers returning typed primitives or `null`. |

## Layout and page entry

| Export | Behavior |
|---|---|
| `mountPage(page)` | Waits for `DOMContentLoaded`, ensures `#root` exists (throws `"page.html has no #root element."` otherwise), calls `startPreferences()` before first paint to prevent theme/motion flashes, and renders `<StrictMode><LanguageProvider>{page}<StandaloneLookupHost /></LanguageProvider></StrictMode>`. |
| `<Page title titleActions? background? children />` | Renders `<main class="pp-page">`, localized `<h1>`, optional right-aligned `titleActions` slot (for `<LanguageSwitch />` and `<SettingsButton />`), and children. Set `background="app"` (`.pp-page-bg`) for the subtle page backdrop behind cards. Respects notch/home-bar safe areas. `chrome?: "page" \| "dialog"` (`"dialog"` for a page shown in a Dataverse dialog: the `<h1>` is kept for screen readers only, the body fills the dialog at a fixed 14px scale, and `titleActions` move to the footer's left end). `footer?: ReactNode` draws a `<footer class="pp-page-footer">` action bar: the buttons sit at its right end, and in a dialog it stays visible while the content scrolls. |
| `<Card as? title? actions? className? children />` | Elevated surface card (`.pp-card`) using `--pp-shadow-card`, `--pp-radius-lg`, a transparent forced-colors border, and an optional header row (`title` + `actions`). `as` defaults to `"section"` (`"section" \| "article" \| "div"`). |
| `<VisuallyHidden as? children />` | Hides `children` visually via `.pp-sr-only` while keeping it available to screen readers (`as?: "span" \| "div" \| "p"`, default `"span"`). |
| `<Section title children />` | Titled `<fieldset class="pp-section">` with `<legend>`. |
| `<Row children />` | Multi-column flex/grid container (`.pp-row`) collapsing to one column on narrow panes and taking zero space when all child `<Field>` elements are hidden. |

## Saving workflow (`ui/save-bar/`, `ui/test-data/`)

| Export | Props / API |
|---|---|
| `useSaveBar(onSave)` | State machine controller (`SaveBarController`): `{ status, saveDisabled, open, save, ready, loadFailed, info, error }`. Call `ready()` once data finishes loading or `loadFailed(err)` on load error (leaves Save disabled). When clicked, `save()` ignores re-entrant clicks, shows `"Saving..."` / `"Enregistrement…"`, and runs `await onSave({ info, error })`. Returning `false` cancels saving without disabling Save; returning `SaveResult` (`{ message?, open? }`) marks the form saved (locking `#save` and optionally displaying `#openRecord`); throwing displays `"Saving failed: ..."` and returns to ready for retry. |
| `<SaveBar bar saveLabel? openLabel? />` | Footer (`<footer class="pp-actions">`) containing live status `<p id="status" role="status">`, optional `<Button id="openRecord" secondary>`, and `<Button id="save">`. |
| `<Button id? variant? secondary? danger? icon? iconOnly? busy? type? disabled? onClick? ref? children />` | Accessible button styled from Fluent tokens (`min-height: var(--pp-target)`). Supports `variant?: "primary" \| "secondary" \| "danger" \| "link" \| "subtle"` (`secondary`/`danger` booleans kept as aliases; `secondary` is a neutral outlined button, `.pp-secondary`, and `className="pp-outline-accent"` gives the accent-outlined variant), optional `id`, leading `icon`, `iconOnly` (keeps label as `aria-label`, `title`, and `.pp-sr-only`, and adds `.pp-icon-only`, a square button), `busy` (inline spinner, `aria-busy`, fixed width), and `type?: "button" \| "submit"`. Disabled buttons avoid fading text opacity so labels keep >= 3:1 contrast in all themes. |
| `<TestDataBox onFill label? />` | Dashed developer box rendering `#fillTestData` **only when `isNonProduction()` is `true`**; returns `null` in production. |

```mermaid
stateDiagram-v2
  [*] --> Loading: page opens
  Loading --> Ready: bar.ready()
  Loading --> Failed: bar.loadFailed(error)
  Ready --> Saving: Save clicked / bar.save()
  Saving --> Ready: onSave returned false or threw
  Saving --> Saved: onSave returned SaveResult
  Saved --> [*]: Save remains disabled
  Failed --> [*]: Save remains disabled
```

## Feedback & async states (`ui/alert/`, `ui/badge/`, `ui/spinner/`, `ui/empty-state/`, `ui/loading/`, `ui/async/`)

| Component / hook | Props / API | Accessibility & behavior |
|---|---|---|
| `<Alert kind? title? action? onDismiss? details? children />` | `kind?: "info" \| "success" \| "warning" \| "error"` (default `"info"`), `title?: Localized`, `action?: { label: Localized; onClick }`, `onDismiss?: () => void`, `details?: string` (collapsible `"Technical details"` / `"Détails techniques"`). Each kind shows its own icon beside the message. | Uses `role="alert"` for `"error"` and `role="status"` for all others. Uses `--pp-info` for `"info"`, wraps long text (`overflow-wrap: anywhere`), and adds a 1px border in High Contrast. |
| `<Badge tone? children />` | `tone?: "neutral" \| "accent" \| "info" \| "success" \| "warning" \| "error"` (default `"neutral"`). | Colour is decorative; always state status text inside `children`. Uses `--pp-*-tint` fills and pill radius. |
| `<EmptyState icon? title text? action? />` | `icon?: ReactNode`, `title: Localized`, `text?: Localized`, `action?: { label: Localized; onClick }`. | Centered panel with muted copy and an optional secondary `Button`; use instead of an info `Alert` when a list or table has no items yet. |
| `<Spinner label? size? delay? srOnlyLabel? block? />` | `label?: Localized` (default `"Loading..."` / `"Chargement…"`), `size?: "sm" \| "md" \| "lg"`, `delay?: number` (default `0`), `srOnlyLabel?: boolean`, `block?: boolean` (fills a column at least 160px tall, centred, with a 24px ring: use it when only the page is loading). | `role="status"`. Continues turning when `data-motion="off"` because busy state is essential information. |
| `<LoadingState label? delay? size? showLabel? />` | Centered loading placeholder backed by `Spinner`; `delay` defaults to `300` ms so fast loads do not flash, and `showLabel` defaults to `false`. | Announced politely via `role="status"` with `.pp-sr-only` text by default. |
| `useAsync(load, deps)` | Returns `{ state: "loading" \| "done" \| "failed", data, error, retry }`. | Resets immediately to `"loading"` when `deps` change and drops responses from superseded runs. |

## Standalone pages

Standalone navigation web resources (opened via `openPage()` with `ClientGlobalContext.js.aspx`) do not have a parent `Xrm.Utility.lookupObjects` dialog. Two kit internals bridge this automatically:

- **`StandaloneLookupHost`** (`ui/record-picker/StandaloneLookupHost.tsx`): automatically mounted by `mountPage()`, listens for `"standalone-record-lookup"` events emitted by `standaloneClient().Utility.lookupObjects` / `openStandaloneLookup()`, cancels any superseded lookup, and mounts `RecordPicker`.
- **`RecordPicker`** (`ui/record-picker/RecordPicker.tsx`): native modal `<dialog>` allowing search (`contains(<PrimaryNameAttribute>, ...)`), 25-row paged loading (`"More results"`), Cancel, bilingual table display names from Dataverse `DisplayName` metadata, and stale-response cancellation.

Neither component is re-exported from `@ui`; `mountPage()` wires them up automatically for every standalone page. If you mount manually without `mountPage()`, import `StandaloneLookupHost` directly from `"@ui/record-picker/StandaloneLookupHost"`.
