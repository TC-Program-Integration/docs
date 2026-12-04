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
| `currentUser()` | Returns `{ id, name, languageId, roles }` for the current user |
| `WebApi.createRecord`, `retrieveRecord`, `retrieveMultipleRecords`, `updateRecord`, `deleteRecord` | Typed CRUD calls to `Xrm.WebApi`, with structured logging |
| `Metadata.columnOptions(table, column, language?)` | Returns `Option[]` for a choice or boolean in the requested language (`1033` / `1036`), cached per column |
| `Metadata.recordOptions(table, idCol, nameCol, query?, language?)` | Loads rows as `Option[]` (`"(sans nom)"` in French when the name is empty) |
| `openDialog`, `openRecordDialog`, `openPage`, `closeDialog` | Open or close a Power Apps dialog; `title` and `unsavedMessage` accept `string \| { en, fr }` |
| `runTransaction(steps)` | Runs writes in sequence and automatically undoes the earlier steps if one fails |

## 2. Internationalization and `@ui` forms (`packages/power-kit/ui/`)

| Export | Description |
|---|---|
| `LanguageProvider`, `useLanguage`, `LanguageSwitch`, `SettingsButton` | The language context (`"en" \| "fr"`), a direct **English / Français** switch, and a combined theme + language menu |
| `Localized`, `BilingualText`, `localize(value, language)` | Lets you pass `"text"`, `{ en, fr }` or `(lang) => string` to any `@ui` component |
| `field.text`, `field.number`, `field.date`, `field.choice`, `field.checkboxList` | Declare fields with `label`, `hint`, `placeholder`, `requiredMessage` (`Localized`), `extraOptions` and `load(language?)` |
| `requiredMessage(spec, language?)`, `requiredError(spec)` | Generate the required-field message in the current language (`requiredError` switches live with the language) |
| `FormProvider`, `Field`, `SaveBar`, `Page`, `Section` | Assemble a complete accessible form with a save bar and a `Ctrl+S` shortcut |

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
