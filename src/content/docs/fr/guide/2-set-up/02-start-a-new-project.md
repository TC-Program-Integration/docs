---
title: "Démarrer un nouveau projet"
---

> **Pour :** la personne qui initialise un nouveau dépôt projet à partir de `Power-Platform-Starter`.
> **Résultat :** un dépôt propre configuré avec le préfixe, la solution et les noms bilingues de votre équipe.

## Étapes d'initialisation

1. **Créer le dépôt** à partir du gabarit `Power-Platform-Starter` (ou extraire l'archive de version `pnpm release`) et installer les dépendances :

   ```powershell
   pnpm install
   uv sync
   ```

2. **Configurer les ressources web** dans `webresources.config.mjs` :
   - `prefix` : le préfixe d'éditeur Dataverse de votre solution (ex. `"app"` au lieu de `"new"`).
   - `solution` : le nom unique de votre solution non gérée dans l'environnement **dev**.

3. **Configurer la solution et les flux** dans `flows/solution.json` :

   ```json
   {
     "uniqueName": "MonProjet",
     "displayName": "My Project",
     "displayNameFr": "Mon projet",
     "publisherPrefix": "app",
     "publisherUniqueName": "monequipe",
     "publisherDisplayName": "My Team",
     "publisherDisplayNameFr": "Mon équipe",
     "version": "1.0.0.0"
   }
   ```

   Les champs optionnels `displayNameFr` et `publisherDisplayNameFr` génèrent automatiquement les entrées
   `languagecode="1036"` dans `Solution.xml` aux côtés de l'anglais (`1033`).

4. **Générer votre première fonctionnalité métier** (bilingue dès la création) :

   ```powershell
   pnpm new:feature visite-terrain "Site visit"
   ```

5. **Retirer l'exemple `quick-task`** lorsque votre équipe n'en a plus besoin comme référence visuelle, mettre à jour
   `webresources.config.mjs`, puis lancer `pnpm check` pour confirmer que tout est vert.
