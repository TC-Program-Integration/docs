---
title: "Bilinguisme anglais et français"
---

> **Pour :** livrer des ressources web, des choix Dataverse, des boutons de commande, des schémas et des flux 100 % bilingues (`en-CA` / `1033` et `fr-CA` / `1036`).
> **Résultat :** chaque écran s'ouvre dans la langue Dataverse de l'utilisateur et permet de changer de langue à chaud sans recharger la page.

## 1. Détection de la langue utilisateur (`@core` et `@ui`)

Dans `@core`, deux fonctions lisent la langue courante de l'utilisateur Dataverse sans dépendre de React :

- `currentUserLanguageId()` retourne le code LCID (`1036` pour le français, `1033` par défaut).
- `currentUserLanguage()` retourne `"fr"` lorsque `languageId === 1036`, sinon `"en"`.

Dans `@ui`, `<LanguageProvider>` expose `useLanguage()` (`language`, `setLanguage`, `strings`, `t`) et résout la langue initiale selon cet ordre de priorité :

1. Paramètre d'URL `?lang=fr` ou `?lang=en`
2. Préférence enregistrée dans `localStorage` (`pp-lang`)
3. `currentUserLanguageId()` depuis `Xrm.Utility.getGlobalContext().userSettings.languageId`
4. `navigator.language` du navigateur (repli sur `"en"`)

Ajoutez `<LanguageSwitch />` (ou `<SettingsButton />` qui regroupe thème et langue) dans `actions` de `<Page>` pour permettre le basculement immédiat.

## 2. Textes bilingues (`Localized` et `BilingualText`)

Tous les composants et définitions de champs `@ui` acceptent le type `Localized` :

- une chaîne simple `"..."` (si le texte est identique ou déjà résolu),
- un objet `\{ en: "Save", fr: "Enregistrer" \}` (`BilingualText`),
- ou une fonction `(language) => string`.

```tsx
import { Field, Page, LanguageSwitch, Section, SaveBar, requiredError } from "@ui";
```

Pour les erreurs de validation :

- `errors` dans le `FormContext.Provider` du formulaire accepte des valeurs `Localized` (`Partial\<Record\<string, Localized\>\>`).
- `requiredError(spec)` retourne une fonction `Localized` liée au `label` ou au `requiredMessage` bilingue du champ : si l'utilisateur déclenche une erreur en anglais puis clique sur **Français**, le message passe aussitôt à *« Veuillez remplir le champ « Sujet ». »*.

Un champ dont les libellés sont donnés dans les deux langues, un champ dont le libellé est une chaîne simple, et une fonction qui choisit le texte elle-même :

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
  label: "Reference", // identique dans les deux langues, donc une chaîne simple
});

const notes = text({
  id: "notes",
  label: (language) => (language === "fr" ? "Notes (facultatif)" : "Notes (optional)"),
});
```

Un bouton de commande a besoin de son libellé dans les deux langues dans `webresources.config.mjs` (`label` pour l'anglais, `labelFr` pour le français) :

```js
buttons: {
  "callback-request": { label: "Callback request", labelFr: "Demande de rappel", table: "contact" },
},
```

## 3. Choix et métadonnées Dataverse (`1033` / `1036`)

`Metadata.columnOptions(table, column, language?)` interroge `LocalizedLabels` dans Dataverse :

- met en cache les métadonnées brutes une seule fois par colonne ;
- retourne les libellés `1036` lorsque `language === "fr"` (ou lorsque `userSettings.languageId === 1036`), avec repli propre sur `UserLocalizedLabel` puis `1033` ;
- traduit aussi les colonnes booléennes (`"Non"` / `"Oui"` en français, `"No"` / `"Yes"` en anglais) et les enregistrements sans nom dans `Metadata.recordOptions` (`"(sans nom)"`).

Lorsque vous passez `load: (language) => Metadata.columnOptions("task", "prioritycode", language)` à `field.choice` ou `field.checkboxList`, rechargez la liste dans un `useEffect` dépendant de `language` pour rafraîchir les options affichées à chaud.

### Données simulées et extraction `pnpm dv:pull`

Dans `tools/preview/mock-data.json` et `test/fixtures/mock-data.json`, chaque choix accepte un troisième élément français optionnel :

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

La commande `pnpm dv:pull task --columns prioritycode` (une colonne de choix parmi `--columns`) interroge `stringmap` et apparie automatiquement `langid = 1033` et `langid = 1036` sous cette forme `[valeur, anglais, français]`.

## 4. Dialogues `@core`, boutons, schémas et flux

| Couche | Comment fournir le français |
|---|---|
| Dialogues `@core` (`openDialog`, `openRecordDialog`, `openPage`) | `title: \{ en: "Quick task", fr: "Tâche rapide" \}`, `unsavedMessage: \{ en, fr \}` ; messages système d'alerte déjà traduits |
| Boutons (`webresources.config.mjs`) | Ajoutez `labelFr` et `tooltipFr` sur chaque entrée de `buttons` (émis dans `dist/deploy.json`) |
| Schéma (`@schema-dsl`) | `label("Priority", "Priorité")`, tables, colonnes et options de `choiceSet` exigent ou acceptent les deux langues |
| Solution (`flows/solution.json`) | Ajoutez `displayNameFr` et `publisherDisplayNameFr` (`languagecode="1036"` dans `Solution.xml`) |
| Flux et variables (`flowkit`) | `Flow(..., name_fr="...")` et `EnvironmentVariable(..., display_name_fr="...", description_fr="...")` |
