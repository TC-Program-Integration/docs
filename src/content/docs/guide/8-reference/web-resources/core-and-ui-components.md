---
title: "@core API, @ui components and simulated Dataverse"
---

> **For:** the exact signatures of the `@core` foundation, the `@ui` form and display components, and the `mock-data.json` format.
> **Result:** direct use of the shared building blocks in English and French, without reinventing what exists.

## 1. `@core` foundation (`packages/power-kit/core/`)

| Export | Description |
|---|---|
| `ENGLISH_LANGUAGE_ID`, `FRENCH_LANGUAGE_ID`, `UserLanguage` | The constants `1033`, `1036` and the type `"en" \| "fr"` |
| `currentUserLanguageId()`, `currentUserLanguage()` | Read `userSettings.languageId` in `Xrm` and return the LCID or `"en" \| "fr"` |
| `currentUser()` | Returns `{ id, name }` for the current user, from the client context (no request). Roles: `currentUserRoles()` |
| `WebApi.createRecord`, `retrieveRecord`, `retrieveMultipleRecords`, `updateRecord`, `deleteRecord` | Typed CRUD calls to `Xrm.WebApi`, with structured logging |
| `Metadata.columnOptions(table, column, language?)` | Returns `Option[]` for a choice or boolean in the requested language (`1033` / `1036`), cached per column |
| `Metadata.recordOptions(table, filter?, language?)` | Loads active rows as `Option[]` (`"(sans nom)"` in French when the name is empty). Full details in [core API](/docs/guide/8-reference/web-resources/core-api/) |
| `openDialog`, `openRecordDialog`, `openPage`, `closeDialog` | Open or close a Power Apps dialog; `title` and `unsavedMessage` accept `string \| { en, fr }` |
| `executeBatch(operations)` | Applies many writes in one all-or-nothing transaction. See [core API](/docs/guide/8-reference/web-resources/core-api/) |

## 2. Internationalization and `@ui` forms (`packages/power-kit/ui/`)

| Export | Description |
|---|---|
| `LanguageProvider`, `useLanguage`, `LanguageSwitch`, `SettingsButton` | The language context (`"en" \| "fr"`), a direct **English / Français** switch, and a combined theme + language menu |
| `Localized`, `BilingualText`, `localize(value, language)` | Lets you pass `"text"`, `{ en, fr }` or `(lang) => string` to any `@ui` component |
| `text`, `number`, `date`, `choice`, `checkboxes` | Declare fields with `label`, `hint`, `placeholder`, `requiredMessage` (`Localized`), `extraOptions` and `load(language?)` |
| `requiredMessage(spec, language?)`, `requiredError(spec)` | Generate the required-field message in the current language (`requiredError` switches live with the language) |
| `FormContext`, `Field`, `SaveBar`, `Page`, `Row`, `Section` | Assemble a complete accessible form: `FormContext.Provider` holds the values, `Field` draws a field by its name, `SaveBar` with `useSaveBar` gives the save bar and the `Ctrl+S` shortcut |

## 3. Display components, modals, data and scheduler (`@ui`)

| Category | Components | Bilingual details |
|---|---|---|
| Visual feedback | `Notice`, `Pill`, `Spinner`, `EmptyState`, `TestDataBox` | `Localized` messages and labels; default strings translated in `strings` |
| Overlays and modals | `Modal`, `ConfirmDialog`, `Popover`, `Tooltip`, `Tabs` | `Modal` uses `"Fermer"` by default in French (optional `closeLabel`); `ConfirmDialog` translates Cancel/Confirm |
| Lists, tables and charts | `ItemList`, `DataTable`, `BarChart`, `DonutChart`, `countBy`, `sumBy` | `DataTable` sorts with `fr-CA` or `en-CA`; `countBy` / `sumBy` accept `emptyLabel` (for example `"(vide)"`) |
| Selection and scheduling | `RecordPicker`, `SchedulerCalendar`, `BacklogList`, `TeamGrid` | Complete French strings (singular/plural of tasks and booked hours, duration `3 j` vs `3 d`, `fr-CA` formatting) |

## 4. `mock-data.json` format and test helpers

In `tools/preview/mock-data.json` and `test/fixtures/mock-data.json`:

- **`tables`**: table metadata, where `displayName` accepts a string or `{ "en": "Task", "fr": "Tâche" }`.
- **`choices`**: `"table.column": [[0, "Low", "Basse"], [1, "Normal", "Normale"]]`. The third element provides the `1036` `LocalizedLabels`.
- **`records`**: initial rows, keyed by logical table name.
- **`installMockDataverse(customize?)`** (`@test`): configures `window.Xrm` in Vitest. Set `data.user.languageId = 1036` to simulate a French-speaking user.

## Examples

**A form page.** This is the body of the page the first-feature template writes. The fields are declared once in `fields.ts`, and the page only draws them by name. Full file: the scaffold's `page/` folder.

```tsx
import { Field, FormContext, LanguageSwitch, Page, Row, SaveBar, TestDataBox } from "@ui";

export function CallbackRequestPage() {
  // values, errors and the save controller come from the page's state (see the scaffold)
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

**The field declarations** that `Field name="topic"` looks up, in `page/fields.ts`:

```ts
import { choice, date, text } from "@ui";

export const fieldSpecs = {
  topic: text({ id: "topic", label: { en: "Topic", fr: "Sujet" }, required: true, maxLength: 200 }),
  priority: choice({
    id: "priority",
    label: { en: "Priority", fr: "Priorité" },
    table: "pidev_callbackrequest",
    column: "pidev_priority", // its options are loaded with Metadata.columnOptions
  }),
  preferredDate: date({ id: "preferredDate", label: { en: "Preferred date", fr: "Date souhaitée" } }),
  notes: text({ id: "notes", label: { en: "Notes", fr: "Notes" }, rows: 4 }),
};
```

**A mock data entry for a choice column** (the table and its records are in [Mock Dataverse](/docs/guide/8-reference/web-resources/mock-dataverse/)):

```json
"choices": {
  "pidev_callbackrequest.pidev_priority": [[0, "Low", "Basse"], [1, "Normal", "Normale"], [2, "Urgent", "Urgente"]]
}
```
