---
title: "Votre première fonctionnalité"
---

> **Pour :** chaque nouveau membre de l'équipe avant de prendre une tâche réelle.
> **Résultat :** une fonctionnalité complète, un composant UI, des tests et un flux construits sur votre poste et validés par `pnpm first-feature:check`.

## Objectif de l'exercice

Sans toucher à Dataverse, vous allez construire de bout en bout une fonctionnalité **Callback request** (`callback-request`) :

1. **Générer le squelette** :

   ```powershell
   pnpm new:feature callback-request "Callback request"
   ```

   Le générateur crée `src/features/callback-request/` (déjà câblé avec `<LanguageProvider>` et `<LanguageSwitch />`),
   ajoute le bouton dans `webresources.config.mjs` et crée le test unitaire `test/unit/callback-request.test.tsx`.

2. **Ajouter les champs et les règles métier** :
   - Dans `config.ts`, définissez la table cible et les colonnes requises.
   - Dans `page/fields.ts`, déclarez les champs avec des libellés bilingues `\{ en: "...", fr: "..." \}` (sujet, numéro de rappel, échéance, notes).
   - Dans `logic/rules.ts`, validez les champs obligatoires avec `requiredError` et vérifiez le format du numéro de téléphone sans importer React.

3. **Créer un petit composant UI réutilisable** :
   - Ajoutez un compteur de caractères (ex. `CharCounter`) dans `packages/power-kit/ui/`, présentez-le dans `quick-task/page/showcase/` et couvrez-le par un test unitaire.

4. **Construire un flux d'alerte associé** :
   - Dans `flows/`, écrivez un flux Python avec `flowkit` qui réagit aux demandes urgentes, accompagné de son test `pytest`.

5. **Valider votre travail** :

   ```powershell
   pnpm first-feature:check
   pnpm check
   pnpm dv:preview callback-request
   ```

:::note[Pour le mentor]

Lorsque `pnpm first-feature:check` et `pnpm check` passent sans erreur et que le candidat peut démontrer le
dialogue en anglais et en français (`?lang=fr`) dans `pnpm dv:preview callback-request`, il maîtrise toute la boucle locale du projet.

:::
