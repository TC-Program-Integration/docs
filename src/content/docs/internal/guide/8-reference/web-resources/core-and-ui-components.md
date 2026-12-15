---
title: "@core API, @ui components and simulated Dataverse"
---

> **For:** a quick overview of the `@core` foundation, the `@ui` components, and the `mock-data.json` format used in the starter.
> **Result:** pointers to the official `@tc-program-integration/power-kit` API documentation plus mock data conventions.

:::note[Official documentation]
The complete API, field builders, components, CSS tokens, and scheduler reference live under [`@tc-program-integration/power-kit`](/docs/tools/libraries/power-kit/).
:::

## 1. `@core` foundation (`core/`)

Full reference: [Core API (`@core`)](/docs/tools/libraries/power-kit/core-api/).

| Export | Description |
|---|---|
| `ENGLISH_LANGUAGE_ID`, `FRENCH_LANGUAGE_ID`, `UserLanguage` | The constants `1033`, `1036`, and the type `"en" \| "fr"` |
| `currentUserLanguageId()`, `currentUserLanguage()` | Read `userSettings.languageId` in `Xrm` and return the LCID or `"en" \| "fr"` |
| `currentUser()`, `currentUserRoles()`, `currentUserHasRole()` | Read `{ id, name }` and user/team security roles from the client context (no request) |
| `getXrm()` | Returns `window.Xrm`, parent frame `Xrm` (modal dialogs), or the standalone Web API client via `GetGlobalContext()` |
| `Metadata.columnOptions(table, column, language?)` | Returns `ColumnOption[]` (`{ value, label }`) for a Choice or Yes/No column in the requested language (`1033` / `1036`), cached per page |
| `Metadata.recordOptions(table, filter?, language?)` | Loads active rows as options (`"(sans nom)"` in French when unnamed) |
| `openDialog`, `openRecordDialog`, `openPage`, `readSourceRecord`, `readDialogData` | Open modal dialogs or full pages and read passed record/extra query data (`title` and `unsavedMessage` accept `DialogText`: `string \| { en, fr }`) |
| `createThen`, `associate`, `updateRecord`, `executeBatch` | Transactional Dataverse writes with automatic rollback (`createThen`) and all-or-nothing `$batch` change sets (`executeBatch`, up to 1,000 operations) |

## 2. Internationalization and `@ui` forms (`ui/`)

Full reference: [UI: forms, layout & feedback](/docs/tools/libraries/power-kit/ui-forms-and-layout/) and [Bilingual i18n, theming & accessibility](/docs/tools/libraries/power-kit/theming-and-accessibility/).

| Export | Description |
|---|---|
| `LanguageProvider`, `useLanguage`, `LanguageSwitch`, `SettingsButton` | The language context (`"en" \| "fr"`), a direct **English / Français** switch, and the user preferences/theme/a11y settings dialog |
| `Localized`, `BilingualText`, `localize(value, language)` | Lets you pass `"text"`, `{ en, fr }`, or `(lang) => string` to `@ui` components |
| `text`, `number`, `date`, `choice`, `yesNo`, `lookup`, `checkboxes` | Declare fields with `label`, `hint`, `placeholder`, `requiredMessage` (`Localized`), `extraOptions`, and `load(language?)` |
| `requiredMessage(spec, strings?)`, `requiredError(spec)`, `checkRequired(...)` | Validate visible required fields; `requiredError` redraws live when the user switches language |
| `FormContext`, `Field`, `SaveBar`, `useSaveBar`, `Button`, `Page`, `Card`, `Row`, `Section`, `VisuallyHidden` | Assemble accessible forms inside `mountPage()` with save-state management, elevated `Card` containers, `Page background="app"`, flexible `Button` variants (`variant`, `icon`, `iconOnly`, `busy`, optional `id`), and `#openRecord` navigation |

## 3. Display components, modals, data and scheduler (`@ui`)

Full reference: [UI: data, charts, dialogs & icons](/docs/tools/libraries/power-kit/ui-data-and-dialogs/) and [UI: scheduler & team grid](/docs/tools/libraries/power-kit/ui-scheduler/).

| Category | Components | Bilingual details |
|---|---|---|
| Visual feedback & async | `Alert`, `Badge`, `Spinner`, `LoadingState`, `EmptyState`, `useAsync`, `TestDataBox` | `Localized` labels, `Alert` actions/dismiss/technical details, `Badge tone="info"`, delayed `LoadingState`, stale-safe `useAsync`, and default kit strings in `uiStrings` |
| Overlays, tabs & controls | `Modal`, `ConfirmDialog`, `MenuButton`, `SegmentedControl`, `Tabs` | `Modal` defaults close button to `"Fermer"` in French (`closeLabel` optional); `ConfirmDialog` translates Cancel/OK |
| Lists, tables & charts | `DescriptionList`, `ItemList`, `DataTable`, `Pagination`, `Chart`, `countBy`, `sumBy` | `DataTable` sorts with `"fr-CA"` or `"en-CA"`; `countBy` / `sumBy` accept `emptyLabel` |
| Selection & scheduling | `RecordPicker` (internal host), `SchedulerCalendar`, `BacklogList`, `Legend`, `Toolbar`, `TeamGrid` | Complete French strings (`"En attente"`, `"Déplacement"`, `fr-CA` formatting) and timezone-safe `"YYYY-MM-DD"` dates |

## 4. `mock-data.json` format and test helpers

In `tools/preview/mock-data.json` and `test/fixtures/mock-data.json`:

- **`tables`**: table metadata, where `displayName` accepts a string or `{ "en": "Task", "fr": "Tâche" }`.
- **`choices`**: `"table.column": [[0, "Low", "Basse"], [1, "Normal", "Normale"]]`. The third element provides the `1036` `LocalizedLabels`.
- **`records`**: initial rows, keyed by logical table name.
- **`installMockDataverse(customize?)`** (`@test`): configures `window.Xrm` in Vitest. Set `data.user.languageId = 1036` to simulate a French-speaking user.

## Examples

**A form page.** The fields are declared once in `fields.ts`, and the page draws them by name inside `mountPage()`:

```tsx
import { Field, FormContext, LanguageSwitch, Page, Row, SaveBar, TestDataBox } from "@ui";

export function CallbackRequestPage() {
  // values, errors, and bar come from useState and useSaveBar
  return (
    <FormContext.Provider value={formContext}>
      <Page title={Config.dialogTitle} titleActions={<LanguageSwitch />}>
        <TestDataBox onFill={fillTestData} />
        <Field name="topic" />
        <Row>
          <Field name="priority" />
          <Field name="preferredDate" />
        </Row>
        <Field name="notes" />
        <SaveBar bar={bar} />
      </Page>
    </FormContext.Provider>
  );
}
```

**Field declarations** that `<Field name="topic" />` looks up:

```ts
import { choice, date, text } from "@ui";

export const fieldSpecs = {
  topic: text({ id: "topic", label: { en: "Topic", fr: "Sujet" }, required: true, maxLength: 200 }),
  priority: choice({
    id: "priority",
    label: { en: "Priority", fr: "Priorité" },
    table: "pidev_callbackrequest",
    column: "pidev_priority", // loaded with Metadata.columnOptions
  }),
  preferredDate: date({ id: "preferredDate", label: { en: "Preferred date", fr: "Date souhaitée" } }),
  notes: text({ id: "notes", label: { en: "Notes", fr: "Notes" }, rows: 4 }),
};
```

**A mock data entry for a choice column** (see [Mock Dataverse](/docs/internal/guide/8-reference/web-resources/mock-dataverse/)):

```json
"choices": {
  "pidev_callbackrequest.pidev_priority": [[0, "Low", "Basse"], [1, "Normal", "Normale"], [2, "Urgent", "Urgente"]]
}
```
