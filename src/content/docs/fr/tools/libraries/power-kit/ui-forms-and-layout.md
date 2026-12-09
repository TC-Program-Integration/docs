---
title: "UI : formulaires, mise en page et rétroaction"
sidebar:
  label: "Formulaires et mise en page"
---

> **Pour :** construire des formulaires bilingues et accessibles pour Power Apps avec `@ui`, gérer la barre d'enregistrement, afficher des messages d'état et prendre en charge la recherche sur les pages autonomes.

Tous les exports décrits ici proviennent de `"@tc-program-integration/power-kit/ui"` (ou de l'alias facultatif `"@ui"`) sauf indication contraire. Consultez également [UI : données, graphiques, dialogues et icônes](/docs/fr/tools/libraries/power-kit/ui-data-and-dialogs/) et [Bilinguisme, thèmes et accessibilité](/docs/fr/tools/libraries/power-kit/theming-and-accessibility/).

:::tip[Essayer ces composants en direct]
Ouvrez la [Vitrine interactive et galerie UI](/docs/fr/tools/libraries/power-kit/showcase/) pour tester la validation, `SaveBar`, le changement EN/FR, le mode sombre et le contraste élevé directement dans le navigateur.
:::

![Formulaire, badges, alertes, cases à cocher et SaveBar en thème clair](../../../../../../assets/power-kit/form-light.png)

## Schéma général

Déclarez vos champs une seule fois sous forme de spécifications afin d'unifier les étiquettes, astérisques obligatoires, messages d'erreur, attributs ARIA et identifiants DOM :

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

## Constructeurs de spécifications de champs (`ui/form/specs.ts`, `ui/form/types.ts`)

Chaque constructeur retourne une spécification `FieldSpec` (`TextSpec | NumberSpec | DateSpec | SelectSpec | CheckboxesSpec`) :

| Constructeur | Contrôle rendu | Valeur en état (`FieldValue`) | Analyse typée |
|---|---|---|---|
| `text({ id, label, maxLength?, rows?, type?, placeholder?, ... })` | `<input type="text \| email">` ou `<textarea>` avec `rows` | `string` | `.trim()` |
| `number({ id, label, min?, step?, ... })` | `<input type="number">` | `string` | `parseNumber(raw)` → `number \| null` |
| `date({ id, label, ... })` | `<input type="date">` | `"yyyy-mm-dd"` ou `""` | `parseDate(raw)` → `string \| null` |
| `choice({ id, label, table, column, extraOptions?, ... })` | `<select>` alimenté par `Metadata.columnOptions` | Valeur numérique en texte | `parseChoice(raw)` → `number \| null` |
| `yesNo({ id, label, table, column, extraOptions?, ... })` | Alias de `choice` permettant l'absence de réponse | `"true"`, `"false"` ou `""` | `parseYesNo(raw)` → `boolean \| null` |
| `lookup({ id, label, table, filter?, ... })` | `<select>` des lignes actives (`Metadata.recordOptions`) | GUID de la ligne choisie | `parseId(raw)` → `string \| null` |
| `checkboxes({ id, label, table, filter?, ... })` | Groupe de cases à cocher des lignes actives | `string[]` d'IDs | Passer directement à `associate` |

### Options communes (`SpecBase`)

- `id: string` : unique sur la page. Évitez les identifiants réservés par le kit : `status`, `save`, `openRecord`, `fillTestData`, `openSettings`. Les éléments générés portent `#<id>` (ou `<fieldset id="<id>">` avec cases `#<id>-0`, `#<id>-1`…), `#<id>-hint` et `#<id>-error`.
- `label: Localized` : chaîne, `{ en, fr }` ou fonction `(language) => string`.
- `required?: boolean`
- `hint?: Localized` : ligne d'aide sous l'étiquette.
- `requiredMessage?: Localized` : remplace le message par défaut du kit.
- `placeholder?: Localized` : texte d'attente (remplace `"Sélectionnez une option"` sur une liste).
- `readOnly?: boolean` : lecture seule (`disabled` sur un `<select>`).

Les listes déroulantes (`choice`, `yesNo`, `lookup`) acceptent en outre `extraOptions?: ExtraOption[]` (`{ value: string; label: Localized }`), ajoutées après les options Dataverse (par exemple `[{ value: "na", label: { en: "Not applicable", fr: "Sans objet" } }]` satisfait le contrôle obligatoire tout en retournant `null` via `parseYesNo("na")`).

## Contexte, rendu et contrôles directs (`ui/form/`, `ui/field/`)

| Export | Rôle |
|---|---|
| `FormContext` | Fournit `FormContextValue` : `{ specs, values, errors, options, locked, isVisible, change }`. `locked[name] = true` verrouille le champ. |
| `useForm()` | Lit `FormContext` (lève une erreur hors fournisseur). |
| `<Field name belowLabel? />` | Dessine le champ `name` ; retourne `null` si `isVisible(name)` est faux ; lève une erreur si absent de `specs`. `belowLabel` insère un contenu entre l'étiquette et l'aide sur `TextField` et `SelectField`. |
| `TextField`, `NumberField`, `DateField`, `SelectField`, `CheckboxListField` | Contrôles autonomes utilisables hors `FormContext`. Lorsque `options` est `undefined`, les sélections affichent un état désactivé en chargement. |
| `<FieldShell id label required? hint? error? belowLabel? children />` | Enveloppe accessible partagée (étiquette, astérisque, `belowLabel`, `#<id>-hint`, contrôle, `#<id>-error`) pour créer de nouveaux champs personnalisés. |
| `controlA11y(id, hint, error)` | Calcule `{ "aria-describedby", "aria-invalid" }` reliés à l'aide et à l'erreur. |

## Validation et conversion (`ui/form/required.ts`, `ui/form/parse.ts`)

| Fonction | Signature / comportement |
|---|---|
| `checkRequired(specs, values, isVisible, strings = uiStrings.en)` | Contrôle chaque champ obligatoire visible dans l'ordre de `specs` ; ignore les champs masqués par `isVisible`. Retourne `{ errors, first }` (`RequiredResult`). |
| `requiredError(spec)` | Retourne une fonction `Localized` réactive afin que les erreurs déjà affichées basculent automatiquement lors d'un changement de langue. |
| `requiredMessage(spec, strings = uiStrings.en)` | Construit le texte d'erreur (`spec.requiredMessage` → `selectAtLeastOne` → `select` → `enter`). |
| `isEmpty(spec, value)` | Vrai pour tableau vide, nombre vide/invalide ou chaîne blanche. |
| `focusField(spec)` | Place le focus clavier sur le contrôle (`#<id>-0` pour les cases à cocher). |
| `emptyValue(spec)` | Retourne `[]` pour `checkboxes` et `""` ailleurs. |
| `parseNumber`, `parseChoice`, `parseYesNo`, `parseId`, `parseDate` | Analyseurs purs retournant la valeur typée ou `null`. |

## Mise en page et point d'entrée

| Export | Comportement |
|---|---|
| `mountPage(page)` | Attend `DOMContentLoaded`, vérifie `#root`, appelle `startPreferences()` avant le premier affichage pour éviter tout scintillement de thème, puis rend `<StrictMode><LanguageProvider>{page}<StandaloneLookupHost /></LanguageProvider></StrictMode>`. |
| `<Page title titleActions? children />` | Conteneur `<main class="pp-page">`, titre `<h1>`, zone d'actions à droite `titleActions` (`<LanguageSwitch />`, `<SettingsButton />`) et marge de sécurité (`safe-area-inset`). |
| `<Section title children />` | Groupe `<fieldset class="pp-section">` avec `<legend>`. |
| `<Row children />` | Disposition horizontale `.pp-row` passant à une colonne sur écran étroit ; n'occupe aucun espace si tous ses `<Field>` sont masqués. |

## Barre d'enregistrement et données d'essai (`ui/save-bar/`, `ui/test-data/`)

| Export | API |
|---|---|
| `useSaveBar(onSave)` | Retourne `SaveBarController` : `{ status, saveDisabled, open, save, ready, loadFailed, info, error }`. Appelez `ready()` une fois les données chargées ou `loadFailed(err)` en cas d'échec. Lors du clic sur Enregistrer, ignore les doubles clics, exécute `await onSave({ info, error })` ; retourner `false` réactive le bouton sans erreur ; retourner `SaveResult` (`{ message?, open? }`) passe l'état à enregistré (désactive `#save` et affiche éventuellement `#openRecord`) ; lever une erreur affiche `"Échec de l’enregistrement : ..."` et autorise une nouvelle tentative. |
| `<SaveBar bar saveLabel? openLabel? />` | Pied de page `<footer class="pp-actions">` affichant `<p id="status" role="status">`, `<Button id="openRecord" secondary>` optionnel et `<Button id="save">`. |
| `<Button id secondary? danger? disabled? onClick ref? children />` | Bouton stylisé Fluent portant obligatoirement un `id`. |
| `<TestDataBox onFill label? />` | Boîte en pointillés affichant `#fillTestData` **uniquement lorsque `isNonProduction()` est vrai** ; ne rend rien en production. |

```mermaid
stateDiagram-v2
  [*] --> Chargement: ouverture
  Chargement --> Prêt: bar.ready()
  Chargement --> Échec: bar.loadFailed(error)
  Prêt --> EnCours: clic sur Save
  EnCours --> Prêt: onSave retourne false ou lève une erreur
  EnCours --> Enregistré: onSave retourne SaveResult
  Enregistré --> [*]: bouton Save désactivé
  Échec --> [*]: bouton Save désactivé
```

## Rétroaction (`ui/alert/`, `ui/badge/`, `ui/spinner/`)

| Composant | Props | Accessibilité |
|---|---|---|
| `<Alert kind? title? children />` | `kind?: "info" \| "success" \| "warning" \| "error"` (défaut `"info"`), `title?: string`. | `role="alert"` pour `"error"`, `role="status"` pour les autres variantes. |
| `<Badge tone? children />` | `tone?: "neutral" \| "accent" \| "success" \| "warning" \| "error"` (défaut `"neutral"`). | La couleur est complémentaire : indiquez toujours l'état dans `children`. |
| `<Spinner label? />` | `label?: Localized` (défaut `"Chargement…"`). | `role="status"`. Continue de tourner même sous `data-motion="off"` car l'attente est informative. |

## Pages autonomes

Les pages de navigation autonomes (chargées avec `ClientGlobalContext.js.aspx` sans cadre `Xrm` parent) disposent automatiquement d'un sélecteur modal :

- **`StandaloneLookupHost`** (`ui/record-picker/StandaloneLookupHost.tsx`) : monté automatiquement par `mountPage()`, écoute l'événement `"standalone-record-lookup"` déclenché par `Utility.lookupObjects` et annule toute recherche remplacée par une nouvelle demande.
- **`RecordPicker`** (`ui/record-picker/RecordPicker.tsx`) : boîte `<dialog>` modale avec recherche (`contains`), pagination par tranches de 25 lignes (`"Plus de résultats"`), annulation et libellés de table bilingues tirés de `DisplayName`.

En cas de montage manuel sans `mountPage()`, importez directement depuis `"@ui/record-picker/StandaloneLookupHost"`.
