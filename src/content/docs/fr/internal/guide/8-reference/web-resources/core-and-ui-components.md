---
title: "API @core, composants @ui et Dataverse simulé"
---

> **Pour :** obtenir une vue synthétique du socle `@core`, des composants `@ui` et du format `mock-data.json` utilisés dans le modèle de départ.
> **Résultat :** accès direct à la documentation officielle de `@tc-program-integration/power-kit` et aux conventions des données simulées.

:::note[Documentation officielle]
La référence complète de l'API, des spécifications de champs, des composants, des jetons CSS et du planificateur se trouve dans [`@tc-program-integration/power-kit`](/docs/fr/tools/libraries/power-kit/).
:::

## 1. Socle `@core` (`core/`)

Référence complète : [API de base (`@core`)](/docs/fr/tools/libraries/power-kit/core-api/).

| Export | Description |
|---|---|
| `ENGLISH_LANGUAGE_ID`, `FRENCH_LANGUAGE_ID`, `UserLanguage` | Constantes `1033`, `1036` et type `"en" \| "fr"` |
| `currentUserLanguageId()`, `currentUserLanguage()` | Lisent `userSettings.languageId` dans `Xrm` et retournent le LCID ou `"en" \| "fr"` |
| `currentUser()`, `currentUserRoles()`, `currentUserHasRole()` | Retournent `{ id, name }` et les rôles de sécurité depuis le contexte client (sans requête) |
| `getXrm()` | Retourne `window.Xrm`, le `Xrm` du cadre parent (dialogues) ou le client Web API autonome via `GetGlobalContext()` |
| `Metadata.columnOptions(table, column, language?)` | Retourne `ColumnOption[]` pour un choix ou oui/non dans la langue demandée (`1033` / `1036`), mis en cache |
| `Metadata.recordOptions(table, filter?, language?)` | Charge les lignes actives en options (`"(sans nom)"` en français si le nom est vide) |
| `openDialog`, `openRecordDialog`, `openPage`, `readSourceRecord`, `readDialogData` | Ouvrent un dialogue modal ou une pleine page et lisent les paramètres transmis (`title` et `unsavedMessage` acceptent `DialogText`) |
| `createThen`, `associate`, `updateRecord`, `executeBatch` | Écritures Dataverse avec annulation automatique (`createThen`) et jeux de modifications atomiques (`executeBatch`, max 1 000 opérations) |

## 2. Internationalisation et formulaires `@ui` (`ui/`)

Référence complète : [UI : formulaires, mise en page et rétroaction](/docs/fr/tools/libraries/power-kit/ui-forms-and-layout/) et [Bilinguisme, thèmes et accessibilité](/docs/fr/tools/libraries/power-kit/theming-and-accessibility/).

| Export | Description |
|---|---|
| `LanguageProvider`, `useLanguage`, `LanguageSwitch`, `SettingsButton` | Contexte linguistique (`"en" \| "fr"`), sélecteur **English / Français** et menu de paramètres thème/accessibilité |
| `Localized`, `BilingualText`, `localize(value, language)` | Permet de passer `"texte"`, `{ en, fr }` ou `(lang) => string` à chaque composant `@ui` |
| `text`, `number`, `date`, `choice`, `yesNo`, `lookup`, `checkboxes` | Spécifications avec `label`, `hint`, `placeholder`, `requiredMessage` (`Localized`), `extraOptions` et `load(language?)` |
| `requiredMessage(spec, strings?)`, `requiredError(spec)`, `checkRequired(...)` | Valident les champs obligatoires visibles (`requiredError` suit les changements de langue en direct) |
| `FormContext`, `Field`, `SaveBar`, `useSaveBar`, `Button`, `Page`, `Card`, `Row`, `Section`, `VisuallyHidden` | Assemblent un formulaire accessible avec `mountPage()`, des conteneurs `Card`, `Page background="app"`, des variantes `Button` (`variant`, `icon`, `iconOnly`, `busy`, `id` optionnel) et le bouton `#openRecord` |

## 3. Composants d'affichage, modales, données et planificateur (`@ui`)

Référence complète : [UI : données, graphiques, dialogues et icônes](/docs/fr/tools/libraries/power-kit/ui-data-and-dialogs/) et [UI : planificateur et grille d'équipe](/docs/fr/tools/libraries/power-kit/ui-scheduler/).

| Catégorie | Composants | Particularités bilingues |
|---|---|---|
| Retour visuel et chargement | `Alert`, `Badge`, `Spinner`, `LoadingState`, `EmptyState`, `useAsync`, `TestDataBox` | Étiquettes `Localized`, `Alert` avec action/fermeture/détails techniques, `Badge tone="info"`, `LoadingState` temporisé, `useAsync` anti-réponses périmées et chaînes par défaut dans `uiStrings` |
| Superpositions et onglets | `Modal`, `ConfirmDialog`, `MenuButton`, `SegmentedControl`, `Tabs` | `Modal` utilise `"Fermer"` par défaut en français (`closeLabel` optionnel) ; `ConfirmDialog` traduit Annuler/OK |
| Listes, tableaux et graphiques | `DescriptionList`, `ItemList`, `DataTable`, `Pagination`, `Chart`, `countBy`, `sumBy` | `DataTable` trie selon `"fr-CA"` ou `"en-CA"` ; `countBy` / `sumBy` acceptent `emptyLabel` |
| Sélection et planification | `RecordPicker` (interne), `SchedulerCalendar`, `BacklogList`, `Legend`, `Toolbar`, `TeamGrid` | Chaînes françaises complètes, formatage `fr-CA` et dates `"AAAA-MM-JJ"` sans décalage horaire |

## 4. Format `mock-data.json` et aides de test

Dans `tools/preview/mock-data.json` et `test/fixtures/mock-data.json` :

- **`tables`** : métadonnées de tables avec `displayName` acceptant une chaîne ou `{ "en": "Task", "fr": "Tâche" }`.
- **`choices`** : `"table.colonne": [[0, "Low", "Basse"], [1, "Normal", "Normale"]]` — le 3e élément fournit `LocalizedLabels` `1036`.
- **`records`** : lignes initiales par nom logique de table.
- **`installMockDataverse(customize?)`** (`@test`) : configure `window.Xrm` dans Vitest ; modifiez `data.user.languageId = 1036` pour simuler un utilisateur francophone.

## Exemples

**Une page de formulaire :**

```tsx
import { Field, FormContext, LanguageSwitch, Page, Row, SaveBar, TestDataBox } from "@ui";

export function CallbackRequestPage() {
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

**Déclarations des champs :**

```ts
import { choice, date, text } from "@ui";

export const fieldSpecs = {
  topic: text({ id: "topic", label: { en: "Topic", fr: "Sujet" }, required: true, maxLength: 200 }),
  priority: choice({
    id: "priority",
    label: { en: "Priority", fr: "Priorité" },
    table: "pidev_callbackrequest",
    column: "pidev_priority",
  }),
  preferredDate: date({ id: "preferredDate", label: { en: "Preferred date", fr: "Date souhaitée" } }),
  notes: text({ id: "notes", label: { en: "Notes", fr: "Notes" }, rows: 4 }),
};
```

**Une entrée simulée pour une colonne de choix** (voir [Dataverse simulé](/docs/fr/internal/guide/8-reference/web-resources/mock-dataverse/)) :

```json
"choices": {
  "pidev_callbackrequest.pidev_priority": [[0, "Low", "Basse"], [1, "Normal", "Normale"], [2, "Urgent", "Urgente"]]
}
```
