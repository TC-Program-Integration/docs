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
| `currentUser()` | Retourne `{ id, name }` de l'utilisateur courant, depuis le contexte client (sans requête). Rôles : `currentUserRoles()` |
| `WebApi.createRecord`, `retrieveRecord`, `retrieveMultipleRecords`, `updateRecord`, `deleteRecord` | Appels CRUD typés vers `Xrm.WebApi` avec journalisation structurée |
| `Metadata.columnOptions(table, column, language?)` | Retourne `Option[]` pour un choix ou un booléen dans la langue demandée (`1033` / `1036`), avec cache par colonne |
| `Metadata.recordOptions(table, filter?, language?)` | Charge les lignes actives en `Option[]` (`"(sans nom)"` en français si le nom est vide). Détails dans [API core](/docs/fr/guide/8-reference/web-resources/core-api/) |
| `openDialog`, `openRecordDialog`, `openPage`, `closeDialog` | Ouvrent ou ferment un dialogue Power Apps ; `title` et `unsavedMessage` acceptent `string \| \{ en, fr \}` |
| `executeBatch(operations)` | Applique plusieurs écritures dans une seule transaction, tout ou rien. Voir [API core](/docs/fr/guide/8-reference/web-resources/core-api/) |

## 2. Internationalisation et formulaires `@ui` (`packages/power-kit/ui/`)

| Export | Description |
|---|---|
| `LanguageProvider`, `useLanguage`, `LanguageSwitch`, `SettingsButton` | Contexte linguistique (`"en" \| "fr"`), sélecteur direct **English / Français** et menu combiné thème + langue |
| `Localized`, `BilingualText`, `localize(value, language)` | Permet de passer `"texte"`, `\{ en, fr \}` ou `(lang) => string` à n'importe quel composant `@ui` |
| `text`, `number`, `date`, `choice`, `checkboxes` | Déclarent les champs avec `label`, `hint`, `placeholder`, `requiredMessage` (`Localized`), `extraOptions` et `load(language?)` |
| `requiredMessage(spec, language?)`, `requiredError(spec)` | Génèrent le message de champ obligatoire dans la langue courante (`requiredError` bascule en direct avec la langue) |
| `FormContext`, `Field`, `SaveBar`, `Page`, `Row`, `Section` | Assemblent un formulaire complet accessible : `FormContext.Provider` porte les valeurs, `Field` dessine un champ par son nom, `SaveBar` avec `useSaveBar` fournit la barre d'enregistrement et le raccourci `Ctrl+S` |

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

## Exemples

**Une page de formulaire.** Voici le corps de la page que le gabarit de la première fonctionnalité écrit. Les champs sont déclarés une seule fois dans `fields.ts`, et la page les dessine seulement par leur nom. Fichier complet : le dossier `page/` du squelette.

```tsx
import { Field, FormContext, LanguageSwitch, Page, Row, SaveBar, TestDataBox } from "@ui";

export function CallbackRequestPage() {
  // les valeurs, les erreurs et le contrôleur d'enregistrement viennent de l'état de la page (voir le squelette)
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

**Les déclarations de champs** que `Field name="topic"` recherche, dans `page/fields.ts` :

```ts
import { choice, date, text } from "@ui";

export const fieldSpecs = {
  topic: text({ id: "topic", label: { en: "Topic", fr: "Sujet" }, required: true, maxLength: 200 }),
  priority: choice({
    id: "priority",
    label: { en: "Priority", fr: "Priorité" },
    table: "pidev_callbackrequest",
    column: "pidev_priority", // ses options sont chargées avec Metadata.columnOptions
  }),
  preferredDate: date({ id: "preferredDate", label: { en: "Preferred date", fr: "Date souhaitée" } }),
  notes: text({ id: "notes", label: { en: "Notes", fr: "Notes" }, rows: 4 }),
};
```

**Une entrée de données simulées pour une colonne de choix** (la table et ses enregistrements sont dans [Dataverse simulé](/docs/fr/guide/8-reference/web-resources/mock-dataverse/)) :

```json
"choices": {
  "pidev_callbackrequest.pidev_priority": [[0, "Low", "Basse"], [1, "Normal", "Normale"], [2, "Urgent", "Urgente"]]
}
```
