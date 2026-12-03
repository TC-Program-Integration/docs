---
title: "Construire une fonctionnalité"
---

> **Pour :** ajouter un bouton de barre de commandes et une boîte de dialogue React complète à une application pilotée par modèle.
> **Résultat :** une fonctionnalité bilingue testée en local, prête à être compilée avec `pnpm build` et poussée en dev.

## 1. Générer la structure

```powershell
pnpm new:feature inspection "Inspection"
```

Cette commande crée un dossier autonome `src/features/inspection/` :

| Fichier | Responsabilité |
|---|---|
| `config.ts` | Constantes de la fonctionnalité : table logique, ressource web, titre bilingue (`\{ en, fr \}`) et dimensions du dialogue |
| `command/index.ts` | Fonction appelée par le bouton Power Apps ; ouvre le dialogue avec `openDialog` / `openRecordDialog` |
| `logic/rules.ts` | Règles métier pures et validation (sans React) |
| `page/fields.ts` | Déclaration typée des champs avec `field.text`, `field.choice`, `field.date`, `field.number`, `field.checkboxList` |
| `page/InspectionPage.tsx` | Composant React assemblant `<Page>`, `<LanguageSwitch />`, `<FormProvider>`, `<Section>`, `<Field>` et `<SaveBar>` |
| `page/index.tsx` | Point d'entrée navigateur avec `<ThemeProvider>` et `<LanguageProvider>` |

## 2. Déclarer les champs et la validation

Utilisez les constructeurs `field.*` de `@ui` avec des textes bilingues :

```ts
import { Metadata } from "@core";
import { field } from "@ui";

export const fields = {
  subject: field.text({
    label: { en: "Subject", fr: "Sujet" },
    required: true,
    maxLength: 200,
    placeholder: { en: "Short summary", fr: "Résumé court" },
  }),
  priority: field.choice({
    label: { en: "Priority", fr: "Priorité" },
    load: (language) => Metadata.columnOptions("task", "prioritycode", language),
    extraOptions: [{ value: "", label: { en: "Select a priority", fr: "Sélectionnez une priorité" } }],
  }),
};
```

Dans `logic/rules.ts`, utilisez `requiredError(fields.subject)` pour que le message de champ requis change
instantanément lorsque l'utilisateur bascule entre le français et l'anglais.

## 3. Prévisualiser, tester et configurer le bouton

- **Aperçu interactif** : `pnpm dv:preview inspection` (testez aussi `http://localhost:5600/?feature=inspection&lang=fr`).
- **Bouton bilingue** dans `webresources.config.mjs` :

  ```js
  buttons: [
    {
      id: "new.task.inspection",
      table: "task",
      location: "mainForm",
      label: "Inspection",
      labelFr: "Inspection terrain",
      tooltip: "Open the inspection dialog",
      tooltipFr: "Ouvrir la boîte de dialogue d’inspection",
      command: "commands/inspection.js",
      functionName: "InspectionCommand.open",
    },
  ]
  ```

- **Compiler** : `pnpm build` génère `dist/` ainsi que `dist/deploy.json` et `webresources.links.xml`.
