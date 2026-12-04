---
title: "Bilingual English and French"
---

> **For:** shipping web resources, Dataverse choices, command buttons, schemas and flows that are 100% bilingual (`en-CA` / `1033` and `fr-CA` / `1036`).
> **Result:** every screen opens in the user's Dataverse language and can switch language live without reloading the page.

## 1. Detecting the user's language (`@core` and `@ui`)

In `@core`, two functions read the current Dataverse user's language without depending on React:

- `currentUserLanguageId()` returns the LCID (`1036` for French, `1033` by default).
- `currentUserLanguage()` returns `"fr"` when `languageId === 1036`, otherwise `"en"`.

In `@ui`, `<LanguageProvider>` exposes `useLanguage()` (`language`, `setLanguage`, `strings`, `t`) and picks the starting language in this order:

1. URL parameter `?lang=fr` or `?lang=en`
2. Saved preference in `localStorage` (`pp-lang`)
3. `currentUserLanguageId()` from `Xrm.Utility.getGlobalContext().userSettings.languageId`
4. The browser's `navigator.language` (falling back to `"en"`)

Add `<LanguageSwitch />` (or `<SettingsButton />`, which groups theme and language) to the `actions` of `<Page>` so the user can switch at once.

## 2. Bilingual text (`Localized` and `BilingualText`)

Every `@ui` component and field definition accepts the `Localized` type:

- a plain string `"..."` (when the text is the same in both languages or already resolved),
- an object `{ en: "Save", fr: "Enregistrer" }` (`BilingualText`),
- or a function `(language) => string`.

```tsx
import { Field, Page, LanguageSwitch, Section, SaveBar, requiredError } from "@ui";
```

For validation errors:

- `errors` in the form's `FormContext.Provider` accepts `Localized` values (`Partial<Record<string, Localized>>`).
- `requiredError(spec)` returns a `Localized` function tied to the field's bilingual `label` or `requiredMessage`. If the user triggers an error in English and then clicks **Français**, the message switches at once to *« Veuillez remplir le champ « Sujet ». »*.

A field with its labels in both languages, a field whose label is a plain string, and a function that picks the text itself:

```tsx
import { text } from "@ui";

const subject = text({
  id: "subject",
  label: { en: "Subject", fr: "Sujet" },
  hint: { en: "Two or three words", fr: "Deux ou trois mots" },
  requiredMessage: { en: "Enter the subject.", fr: "Saisissez le sujet." },
});

const code = text({
  id: "code",
  label: "Reference", // the same in both languages, so a plain string
});

const notes = text({
  id: "notes",
  label: (language) => (language === "fr" ? "Notes (facultatif)" : "Notes (optional)"),
});
```

A command button needs its label in both languages in `webresources.config.mjs` (`label` for English, `labelFr` for French):

```js
buttons: {
  "callback-request": { label: "Callback request", labelFr: "Demande de rappel", table: "contact" },
},
```

## 3. Dataverse choices and metadata (`1033` / `1036`)

`Metadata.columnOptions(table, column, language?)` queries `LocalizedLabels` in Dataverse:

- it caches the raw metadata once per column;
- it returns the `1036` labels when `language === "fr"` (or when `userSettings.languageId === 1036`), falling back cleanly to `UserLocalizedLabel` and then `1033`;
- it also translates boolean columns (`"Non"` / `"Oui"` in French, `"No"` / `"Yes"` in English) and unnamed records in `Metadata.recordOptions` (`"(sans nom)"`).

When you pass `load: (language) => Metadata.columnOptions("task", "prioritycode", language)` to `field.choice` or `field.checkboxList`, reload the list in a `useEffect` that depends on `language`, so the displayed options update live.

### Simulated data and `pnpm dv:pull`

In `tools/preview/mock-data.json` and `test/fixtures/mock-data.json`, every choice accepts an optional third French element:

```json
{
  "choices": {
    "task.prioritycode": [
      [0, "Low", "Basse"],
      [1, "Normal", "Normale"],
      [2, "High", "Haute"]
    ]
  }
}
```

The command `pnpm dv:pull task --columns prioritycode` (a choice column among `--columns`) queries `stringmap` and pairs `langid = 1033` with `langid = 1036` automatically, in this form `[value, English, French]`.

## 4. `@core` dialogs, buttons, schemas and flows

| Layer | How to provide French |
|---|---|
| `@core` dialogs (`openDialog`, `openRecordDialog`, `openPage`) | `title: { en: "Quick task", fr: "Tâche rapide" }`, `unsavedMessage: { en, fr }`; system alert messages are already translated |
| Buttons (`webresources.config.mjs`) | Add `labelFr` and `tooltipFr` to each entry in `buttons` (emitted in `dist/deploy.json`) |
| Schema (`@schema-dsl`) | `label("Priority", "Priorité")`; tables, columns and `choiceSet` options require or accept both languages |
| Solution (`flows/solution.json`) | Add `displayNameFr` and `publisherDisplayNameFr` (`languagecode="1036"` in `Solution.xml`) |
| Flows and variables (`flowkit`) | `Flow(..., name_fr="...")` and `EnvironmentVariable(..., display_name_fr="...", description_fr="...")` |
