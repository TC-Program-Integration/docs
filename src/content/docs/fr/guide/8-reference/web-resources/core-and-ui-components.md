---
title: "API @core, composants @ui et Dataverse simulé"
---

> **Pour :** connaître les signatures exactes du socle `@core`, des composants de formulaire et de visualisation `@ui`, ainsi que du format `mock-data.json`.
> **Résultat :** utilisation directe des briques partagées en anglais et en français sans réinventer l'existant.

## 1. Socle `@core` (`packages/power-kit/core/`)

| Export | Description |
|---|---|
| `ENGLISH_LANGUAGE_ID`, `FRENCH_LANGUAGE_ID`, `UserLanguage` | Constantes `1033`, `1036` et type `"en" \| "fr"` |
| `currentUserLanguageId()`, `currentUserLanguage()` | Lisent `userSettings.languageId` dans `Xrm` et retournent le LCID ou `"en" \| "fr"` |
| `currentUser()` | Retourne `{ id, name, languageId, roles }` de l'utilisateur courant |
| `WebApi.createRecord`, `retrieveRecord`, `retrieveMultipleRecords`, `updateRecord`, `deleteRecord` | Appels CRUD typés vers `Xrm.WebApi` avec journalisation structurée |
| `Metadata.columnOptions(table, column, language?)` | Retourne `Option[]` pour un choix ou un booléen dans la langue demandée (`1033` / `1036`), avec cache par colonne |
| `Metadata.recordOptions(table, idCol, nameCol, query?, language?)` | Charge des lignes en `Option[]` (`"(sans nom)"` en français si le nom est vide) |
| `openDialog`, `openRecordDialog`, `openPage`, `closeDialog` | Ouvrent ou ferment un dialogue Power Apps ; `title` et `unsavedMessage` acceptent `string \| \{ en, fr \}` |
| `runTransaction(steps)` | Exécute des écritures en séquence et annule automatiquement les étapes précédentes en cas d'erreur |

## 2. Internationalisation et formulaires `@ui` (`packages/power-kit/ui/`)

| Export | Description |
|---|---|
| `LanguageProvider`, `useLanguage`, `LanguageSwitch`, `SettingsButton` | Contexte linguistique (`"en" \| "fr"`), sélecteur direct **English / Français** et menu combiné thème + langue |
| `Localized`, `BilingualText`, `localize(value, language)` | Permet de passer `"texte"`, `\{ en, fr \}` ou `(lang) => string` à n'importe quel composant `@ui` |
| `field.text`, `field.number`, `field.date`, `field.choice`, `field.checkboxList` | Déclarent les champs avec `label`, `hint`, `placeholder`, `requiredMessage` (`Localized`), `extraOptions` et `load(language?)` |
| `requiredMessage(spec, language?)`, `requiredError(spec)` | Génèrent le message de champ obligatoire dans la langue courante (`requiredError` bascule en direct avec la langue) |
| `FormProvider`, `Field`, `SaveBar`, `Page`, `Section` | Assemblent un formulaire complet accessible avec barre d'enregistrement et raccourci `Ctrl+S` |

## 3. Composants d'affichage, modales, données et planificateur (`@ui`)

| Catégorie | Composants | Particularités bilingues |
|---|---|---|
| Retour visuel | `Notice`, `Pill`, `Spinner`, `EmptyState`, `TestDataBox` | Messages et étiquettes `Localized` ; chaînes par défaut traduites dans `strings` |
| Superpositions et modales | `Modal`, `ConfirmDialog`, `Popover`, `Tooltip`, `Tabs` | `Modal` utilise `"Fermer"` par défaut en français (`closeLabel` optionnel) ; `ConfirmDialog` traduit Annuler/Confirmer |
| Listes, tableaux et graphiques | `ItemList`, `DataTable`, `BarChart`, `DonutChart`, `countBy`, `sumBy` | `DataTable` trie selon `fr-CA` ou `en-CA` ; `countBy` / `sumBy` acceptent `emptyLabel` (ex. `"(vide)"`) |
| Sélection et planification | `RecordPicker`, `SchedulerCalendar`, `BacklogList`, `TeamGrid` | Chaînes françaises complètes (singulier/pluriel des tâches et heures réservées, durée `3 j` vs `3 d`, formatage `fr-CA`) |

## 4. Format `mock-data.json` et aides de test

Dans `tools/preview/mock-data.json` et `test/fixtures/mock-data.json` :

- **`tables`** : métadonnées de tables avec `displayName` acceptant une chaîne ou `\{ "en": "Task", "fr": "Tâche" \}`.
- **`choices`** : `"table.colonne": [[0, "Low", "Basse"], [1, "Normal", "Normale"]]` — le 3e élément fournit `LocalizedLabels` `1036`.
- **`records`** : lignes initiales par nom logique de table.
- **`installMockDataverse(customize?)`** (`@test`) : configure `window.Xrm` dans Vitest ; modifiez `data.user.languageId = 1036` pour simuler un utilisateur francophone.
