---
title: "Ajouter un composant UI et tester"
---

> **Pour :** enrichir le kit partagé `src/ui/` avec un composant réutilisable, l'exposer dans la vitrine `quick-task` et vérifier toute la suite de tests.
> **Résultat :** un composant accessible, bilingue, documenté et couvert à plus de 90 % par les tests.

## 1. Règles d'un composant dans `src/ui/`

Chaque composant ajouté ou modifié dans `src/ui/` respecte ces conventions :

- **Bilingue** : toute propriété de texte visible accepte `Localized` (`string | BilingualText | ((lang) => string)`) et utilise `localize(prop, language)` ou `useLanguage()`.
- **Styles en `.css`** : utilisez des classes préfixées `pp-` et les variables CSS du thème (`src/ui/styles/`). Aucun `style=\{\}`.
- **Commentaires JSDoc** : chaque fonction, interface et type exporté possède un commentaire `/** ... */`.
- **Limite de taille** : aucun fichier `.ts`, `.tsx` ou `.css` ne dépasse **175 lignes** ; découpez en sous-modules clairs.
- **Export public** : réexportez le composant et ses types depuis `src/ui/index.ts`.
- **Vitrine et référence** : dans le dépôt gabarit, ajoutez une démonstration dans `src/features/quick-task/page/showcase/` (bilingue anglais/français) ainsi qu'une ligne dans la page de référence des composants UI.

## 2. Écrire les tests

Le projet combine trois niveaux de tests :

1. **Tests unitaires et composants (`test/unit/`, Vitest + Testing Library)** :
   - Utilisez `installMockDataverse()` pour simuler `window.Xrm`, les enregistrements et les métadonnées bilingues.
   - Ciblez un fichier précis pendant que vous codez pour une boucle rapide :

     ```powershell
     pnpm vitest run test/unit/ui/language.test.tsx
     ```

   - Note pour `test/unit/core/` et `test/unit/ui/` : ces fichiers font partie de `kit.json` et doivent passer même lors de la mise à jour d'un projet existant ; définissez vos choix bilingues de test directement dans `installMockDataverse((data) => \{ ... \})`.

2. **Tests de flux Python (`flows/tests/`, pytest)** :

   ```powershell
   uv run pytest flows/tests/build/test_solution.py
   ```

3. **Tests navigateur de bout en bout (`test/e2e/`, Playwright)** :
   - `FeaturePage` (`test/e2e/helpers/featurePage.ts`) ouvre une fonctionnalité sur le serveur d'aperçu en anglais ou en français (`await feature.open("quick-task", \{ lang: "fr" \})`).

## 3. Les vérifications exécutées par `pnpm check`

Avant chaque validation Git et en intégration continue :

| Commande | Ce qu'elle vérifie |
|---|---|
| `pnpm check:web` | Formatage Prettier, ESLint, `tsc --noEmit` (app + schéma + doc) et tests Vitest avec seuils de couverture (`90 %` lignes/fonctions/instructions, `85 %` branches) |
| `pnpm check:flows` | Formatage et lint Ruff, typage `mypy` et suite `pytest` |
| `pnpm check` | Enchaîne `check:web`, `check:flows` et `docs:build` |
| `pnpm test:e2e` | Exécute les tests Playwright dans Chromium contre le serveur d'aperçu |
