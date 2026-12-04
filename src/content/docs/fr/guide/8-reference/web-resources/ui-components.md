---
title: "Composants UI (packages/power-kit/ui)"
sidebar:
  label: "Composants UI"
---

> **Référence.** Le kit React : champs, mise en page, barre d'enregistrement, rétroaction. Listes, tableaux, graphiques, dialogues et onglets : [page suivante](/docs/fr/guide/8-reference/web-resources/ui-components-data/).
> Importez depuis `"@ui"` (un [alias](/docs/fr/guide/8-reference/project/configuration/#alias-dimportation)). Tests dans `test/unit/ui/`.

Des composants fonctionnels, des hooks et quelques utilitaires simples. Une page déclare ses champs sous forme de données, les
affiche par nom et obtient les mêmes libellés, marqueurs de champ obligatoire, messages d'erreur, câblage d'accessibilité,
états de chargement et comportement d'enregistrement sur chaque page.

```tsx
import { choice, Field, FormContext, Page, SaveBar, text } from "@ui";

// 1. Déclarer les champs une seule fois, sous forme de données
const fieldSpecs = {
  subject: text({ id: "subject", label: "Subject", required: true, maxLength: 200 }),
  priority: choice({ id: "priority", label: "Priority", table: "task", column: "prioritycode" }),
};

// 2. Conserver les valeurs, les erreurs et les options dans l'état ; les transmettre aux champs via FormContext
<FormContext.Provider value={{ specs: fieldSpecs, values, errors, options, locked: {}, isVisible: () => true, change }}>
  <Page title="Task">
    <Field name="subject" />
    <Field name="priority" />
    <SaveBar bar={bar} />
  </Page>
</FormContext.Provider>
```

[Construire une fonctionnalité : un exemple complet](/docs/fr/guide/4-build/build-a-feature/01-scaffold-and-config/) montre une page entière, et
`src/features/quick-task/page/QuickTaskPage.tsx` en est une petite complète.

## Spécifications des champs

Une spécification indique ce qu'est un champ. Les constructeurs dans `packages/power-kit/ui/form/specs.ts` ajoutent le `kind` et, pour ceux
qui s'appuient sur Dataverse, la fonction qui charge les options.

| Constructeur | Affiche | Valeur conservée dans le formulaire | Typée avec |
|---|---|---|---|
| `text({ id, label, maxLength, rows, type, placeholder })` | un champ texte, ou une zone de texte avec `rows` | `string` | supprimez les espaces autour |
| `number({ id, label, min, step })` | un champ numérique | `string` (telle que saisie) | `parseNumber(raw)` → `number \| null` |
| `date({ id, label })` | un champ date | `"yyyy-mm-dd"` ou `""` | `parseDate(raw)` → `string \| null` |
| `choice({ id, label, table, column, placeholder, extraOptions })` | une liste déroulante, options issues des métadonnées de la colonne | la valeur d'option sous forme de texte | `parseChoice(raw)` → `number \| null` |
| `yesNo({ ...same })` | une liste déroulante avec Oui et Non (et « sans réponse ») | `"true"`, `"false"` ou `""` | `parseYesNo(raw)` → `boolean \| null` |
| `lookup({ id, label, table, filter })` | une liste déroulante des enregistrements actifs de la table, triés par nom | l'identifiant de l'enregistrement | `parseId(raw)` → `string \| null` |
| `checkboxes({ id, label, table, filter })` | une case à cocher par enregistrement actif, p. ex. les enregistrements à lier via une N:N avec `associate` | `string[]` d'identifiants | utilisez le tableau |

**Options communes :** `required`, `hint` (ligne d'aide sous le libellé), `requiredMessage` (remplace
`"Enter \<label>."` / `"Select \<label>."`), `placeholder`, `readOnly`. `label`, `hint`,
`requiredMessage` et `placeholder` acceptent tous `Localized` (une chaîne simple, `{ en, fr }` ou
`(language) => string`), et `load(language?)` sur `choice`, `yesNo`, `lookup` et `checkboxes`
accepte `"en"` ou `"fr"`. Les listes déroulantes (`choice`, `yesNo`, `lookup`) acceptent aussi `extraOptions`, des options
ajoutées après celles chargées, p. ex.
`[{ value: "na", label: { en: "Not applicable", fr: "Sans objet" } }]` (`ExtraOption`) : elles comptent comme répondues, et `parseYesNo("na")` se lit
comme `null`.

**Identifiants.** L'`id` d'un champ doit être unique sur la page. Quatre identifiants sont utilisés par le kit lui-même : `status`,
`save`, `openRecord` et `fillTestData`. Le contrôle reçoit l'`id`, son message d'erreur `<id>-error`,
son indice `<id>-hint` ; une liste de cases à cocher est un `<fieldset id="<id>">` et ses cases sont
`<id>-0`, `<id>-1`... Les tests navigateur les utilisent.

## Affichage des champs

| Composant | Fournit |
|---|---|
| `FormContext` | Fournisseur du formulaire : `{ specs, values, errors, options, locked, isVisible, change }` (type `FormContextValue`). |
| `useForm()` | Le formulaire dans lequel se trouve un composant ; lève une erreur en dehors d'un `FormContext.Provider`. Pour un composant qui s'affiche à partir du formulaire comme `Field`. |
| `<Field name="x" belowLabel={...} />` | Affiche le champ `x` depuis le contexte : le bon contrôle selon son `kind`, sa valeur, son erreur, ses options. N'affiche rien tant que `isVisible("x")` est faux. Lève une erreur, en nommant le champ, pour un nom absent de `specs`. `belowLabel` place du contenu supplémentaire sous le libellé (l'indice de l'approbateur). |
| `TextField`, `NumberField`, `DateField`, `SelectField`, `CheckboxListField` | Les contrôles entre lesquels `Field` choisit. Prennent un `spec`, la `value`, un `error` et `onChange` ; utilisez-les directement pour un champ hors d'un contexte de formulaire. |
| `FieldShell` | L'enveloppe commune à chaque champ : libellé avec marqueur obligatoire, indice, contrôle, erreur. Construisez-y tout nouveau type de champ. |
| `controlA11y(id, hint, error)` | Les attributs `aria-describedby` / `aria-invalid` pour un contrôle. |

Une liste déroulante dont les options ne sont pas encore chargées (`options[name]` est `undefined`) est désactivée et affiche
« Chargement... » (`Loading...`). Une fois qu'une erreur est définie, le contrôle porte `aria-invalid` et l'erreur est lue dans
sa description ; la page l'efface lorsque l'utilisateur modifie le champ.

Un champ complémentaire qui n'est demandé que parfois porte `required: true` et est masqué par `isVisible` :
`checkRequired` ignore les champs masqués, de sorte qu'il est obligatoire exactement lorsqu'il est affiché.

## Vérification des champs obligatoires

| Fonction | Fournit |
|---|---|
| `checkRequired(specs, values, isVisible, strings?)` | `{ errors, first }` : un message pour chaque champ obligatoire visible qui est vide, et le nom du premier. Ne touche pas à l'écran ; la page place `errors` dans son état. `strings` (par défaut `uiStrings.en`) indique la langue des messages. |
| `requiredError(spec)` | Retourne une fonction `Localized` `(language) => requiredMessage(spec, uiStrings[language])` afin qu'une erreur de champ manquant stockée dans `FormContext` se redessine lorsque l'utilisateur change de langue. |
| `focusField(spec)` | Déplace le focus clavier vers le champ (la première case à cocher d'une liste). |
| `isEmpty(spec, value)`, `requiredMessage(spec, strings?)` | Les éléments utilisés par `checkRequired`. `strings` (par défaut `uiStrings.en`) indique la langue du message. |
| `parseNumber`, `parseChoice`, `parseYesNo`, `parseId`, `parseDate` | Texte issu d'un contrôle → la valeur typée, `null` lorsque vide. |
| `emptyValue(spec)` | `[]` pour une liste de cases à cocher, `""` pour tout autre champ : la valeur de départ. |

Types : `FieldSpec` (toute spécification, distinguée par `kind` : `text`, `number`, `date`, `select`,
`checkboxes`), `FieldValue` (`string` ou `string[]`), `Option` (`{ value, label }`).

## Mise en page

| Composant | Fournit |
|---|---|
| `<Page title>` | Le conteneur de la page : `<main class="pp-page">` et le `<h1>`. |
| `<Section title>` | Un groupe titré (`<fieldset>` et `<legend>`). |
| `<Row>` | Champs côte à côte, passant à une seule colonne dans un dialogue étroit. Une rangée dont tous les champs sont masqués ne prend aucun espace. |
| `mountPage(<Page />)` | Le point d'entrée de la page (`page/index.tsx`) : affiche la page dans `#root` à l'intérieur de `<StrictMode>` une fois le document chargé. Elle enveloppe la page dans `LanguageProvider` et monte toujours `StandaloneLookupHost` à côté de la page. |

## Pages autonomes

Une page de navigation sans formulaire parent utilise le client autonome de l'[API Core](/docs/fr/guide/8-reference/web-resources/core-api/) et les composants ci-dessous. Ni l'un ni l'autre n'est exporté depuis `@ui` : une page les importe par chemin ou les utilise
via `mountPage`.

| Composant | Fournit |
|---|---|
| `RecordPicker` (`packages/power-kit/ui/record-picker/RecordPicker.tsx`) | Un sélecteur modal interrogeable pour un enregistrement d'une table : résultats par pages de 25 avec « Plus de résultats » (`More results`), Annuler et le nom complet de la table dans son libellé. Props : `lookup` (un `StandaloneLookup`) et `onClose(records)`. Les réponses périmées après une nouvelle recherche sont écartées. |
| `StandaloneLookupHost` (`packages/power-kit/ui/record-picker/StandaloneLookupHost.tsx`) | Écoute les requêtes de recherche provenant de `openStandaloneLookup` et affiche un `RecordPicker` à la fois. Une nouvelle requête annule celle ouverte. `mountPage` le monte, donc chaque page l'a. |

## Langues

Le kit est rédigé en anglais et en français. `mountPage` enveloppe chaque page dans `LanguageProvider`,
qui choisit la langue de la page dans cet ordre : le choix fait par l'utilisateur avec le sélecteur (enregistré dans
`localStorage` sous `pp-language`, et uniquement lorsqu'il bascule), sinon la langue de l'utilisateur Dynamics
(français lorsque `userSettings.languageId` vaut 1036), sinon celle du navigateur. Il règle `<html lang>` à
`fr-CA` ou `en-CA`.

| Composant ou fonction | Fournit |
|---|---|
| `LanguageProvider` (`initial?`) | Fournit la langue à la page. `initial` remplace le choix initial (les tests l'utilisent) ; `mountPage` n'en passe aucun. |
| `useLanguage()` | `{ language, setLanguage }` depuis le fournisseur le plus proche. |
| `useUiStrings()` | Les textes du kit dans la langue courante. |
| `LanguageSwitch` | Un bouton qui bascule entre l'anglais et le français. Il nomme l'autre langue (« Français » ou « English »). |
| `uiStrings` / `UiStrings` | Tous les textes du kit, par langue : `uiStrings.en` et `uiStrings.fr` (incluant `close`, `save`, `cancel`, la pagination, la validation et les chaînes du sélecteur). |
| `localize(text, language)` / `Localized` / `BilingualText` | Le texte pour une valeur `Localized` : une chaîne simple, une paire `{ en, fr }` (`BilingualText`) ou une fonction `(language) => string`. |

Les composants du kit affichent leurs propres mots (Chargement, Sélectionner une option, Enregistrer, Annuler, Précédent et
Suivant, le sélecteur d'enregistrement) dans la langue courante. Le texte qu'une page transmet en props (titres, libellés,
`saveLabel`) revient à la page de le traduire. Un message d'état peut être une fonction de la langue, afin qu'il se
redessine lorsque l'utilisateur bascule : `info`, `error` de `useSaveBar` et `SaveResult.message` en acceptent une.

## Rétroaction et état

| Composant | Fournit |
|---|---|
| `<Alert kind title>` | Une boîte de message. `kind` vaut `"info"` (par défaut), `"success"`, `"warning"` ou `"error"` ; `title` est une amorce en gras facultative ; le message est dans les enfants (`children`). Une erreur porte `role="alert"`, les autres `role="status"`. |
| `<Spinner label>` | Un anneau tournant accompagné d'un texte (« Chargement... » / `"Loading..."` par défaut). Respecte la préférence de mouvement réduit. |
| `<Badge tone>` | Une pastille d'état : `"neutral"` (par défaut), `"accent"`, `"success"`, `"warning"` ou `"error"`. Indiquez aussi l'état dans le texte. |

## Enregistrement

| Fonction | Fournit |
|---|---|
| `useSaveBar(onSave)` | Retourne un `SaveBarController`, l'état de la barre inférieure : `status`, `saveDisabled`, `open`, et les méthodes `ready()`, `loadFailed(error)`, `save()`, `info(message)`, `error(message)`. `onSave(bar)` reçoit `info` et `error` de la barre, et retourne `false` pour s'arrêter (la validation a affiché ses messages), un `SaveResult` `{ message?, open? }`, ou lève une erreur (affichée sous la forme `"Saving failed: ..."`). `info`, `error` et `SaveResult.message` acceptent du texte ou une fonction de la langue (`Localized`) ; le message par défaut est celui du kit (« Enregistré. » / `"Saved."`) dans la langue courante. Un clic pendant un enregistrement est ignoré. Après un enregistrement réussi, Enregistrer reste désactivé. |
| `<SaveBar bar saveLabel openLabel />` | État (`#status`), Ouvrir l'enregistrement (`#openRecord`, uniquement après l'enregistrement) et Enregistrer (`#save`, désactivé jusqu'à `ready()`). |
| `<TestDataBox onFill label />` | « Remplir avec des données de test » (`#fillTestData`) dans un encadré pointillé ; ne rend rien en production. |
| `<Button id secondary danger disabled onClick ref>` | Le bouton utilisé par la barre. `danger` applique l'aspect rouge ; `ref` donne le bouton DOM, p. ex. pour y déplacer le focus. |

```mermaid
stateDiagram-v2
  state "Chargement" as Loading
  state "Prêt" as Ready
  state "Enregistrement" as Saving
  state "Enregistré" as Saved
  state "Échec" as Failed
  [*] --> Loading: ouverture de la page
  Loading --> Ready: ready()
  Loading --> Failed: loadFailed(error)
  Ready --> Saving: clic sur Enregistrer
  Saving --> Ready: onSave a retourné false, ou levé une erreur
  Saving --> Saved: onSave a retourné un résultat
  Saved --> [*]: Enregistrer reste désactivé
  Failed --> [*]: Enregistrer reste désactivé
```

*Les états de la barre d'enregistrement. La ligne d'état affiche « Enregistrement... » / « Saving... », le message du résultat, ou « Échec de l'enregistrement : ... » / « Saving failed: ... ».*

## Comment un composant est structuré

Chaque composant est une fonction munie d'un commentaire de documentation, dans son propre dossier avec sa propre feuille de style :

```
packages/power-kit/ui/
  tokens.css                   couleurs et espacements sous forme de variables CSS
  index.ts                     ce qu'une page importe
  field/                       FieldShell, InputField (partagé par NumberField et DateField), TextField,
                               SelectField, CheckboxListField, field.css, checkbox-list.css
  form/                        types.ts (spécifications), specs.ts (constructeurs), parse.ts, required.ts,
                               FormContext.tsx, Field.tsx
  layout/                      Page, Section, Row (layout.tsx), mountPage et leurs .css
  save-bar/  test-data/        Button, SaveBar, useSaveBar, TestDataBox et leurs .css
  record-picker/               RecordPicker, StandaloneLookupHost et record-picker.css
  alert/ badge/ chart/ dialog/ description-list/ item-list/ pagination/ spinner/ table/ tabs/
                               un composant chacun avec son .css, plus des utilitaires simples (voir la page suivante)
```

- **Le balisage** est du JSX dans le fichier `.tsx`. Il n'y a aucune chaîne de HTML et aucun `innerHTML` nulle part.
- **Les styles** sont dans le fichier `.css` à côté du composant, avec des noms de classes `pp-` et les variables
  `--pp-*`. Le composant l'importe (`import "./field.css"`), ce qui indique à la compilation de
  l'embarquer. Aucune prop `style={...}`.
- **Le comportement** passe par les props, l'état et les hooks. Un composant ne lit pas `Xrm` ; la page s'en charge.

`test/unit/conventions.test.ts` échoue lorsque `src/` crée des éléments à la main, écrit du HTML dans une
chaîne, définit `dangerouslySetInnerHTML` ou un `style` en ligne, ou lorsque le socle `@core` importe React.

## Styles

Le fichier `.css` de chaque composant est empaqueté dans le `page.css` publié devant le propre
`page/page.css` de la fonctionnalité (l'aperçu fait de même), de sorte que les règles de la page arrivent ensuite et surchargent
tout. Les couleurs sont des variables CSS (`--pp-accent`, `--pp-error`, `--pp-chart-1`...) dans `tokens.css`, alignées sur
l'aspect Fluent de l'application pilotée par modèle ; définissez-les dans `page.css` pour restyler une page.

## Ajouter un composant

Un guide étape par étape avec deux exemples complets (un composant d'affichage et un champ) se trouve dans
[Ajouter un composant UI](/docs/fr/guide/4-build/add-a-ui-component/). En bref :

1. Un dossier `packages/power-kit/ui/<name>/` contenant `<Name>.tsx` et, s'il a besoin de styles, `<name>.css`.
2. Construire un champ étiqueté à l'intérieur de `FieldShell` et `controlA11y`.
3. Aucun nom de table du projet (prenez-les en props) ; un test dans `test/unit/ui/`, avec Testing Library.
4. L'exporter depuis `packages/power-kit/ui/index.ts`, ajouter un panneau de vitrine dans `quick-task` et une ligne dans une page de référence.
