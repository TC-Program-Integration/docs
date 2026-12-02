---
title: "React dans une ressource web"
---

> **Pour :** écrire des pages et composants React destinés à s'exécuter dans une boîte de dialogue Power Apps.
> **Résultat :** vous connaissez le cycle de vie d'une ressource web HTML/JS et les règles qui gardent le code fiable.

## Comment Power Apps affiche votre dialogue

Lorsqu'un utilisateur clique sur un bouton de barre de commandes :

1. Le script de commande (`dist/<prefix>_/commands/<feature>.js`) s'exécute dans le formulaire ou la vue Power Apps et appelle `openDialog` (`@core`).
2. Power Apps ouvre `Xrm.Navigation.navigateTo` pointant vers la ressource web HTML (`dist/<prefix>_/<feature>.html`).
3. Cette page HTML charge la feuille de style et le paquet JavaScript autonome compilé par `esbuild` à partir de `src/features/<feature>/page/index.tsx`.
4. La page accède à `window.Xrm` (ou `parent.Xrm` fourni par l'hôte) pour lire la langue de l'utilisateur (`1033` ou `1036`), charger les options de métadonnées et enregistrer des lignes via `Xrm.WebApi`.

## Règles React du projet

Pour garantir la sécurité, l'accessibilité et la maintenabilité dans tous les projets :

- **Composants fonctions et crochets (*hooks*) uniquement** : aucune classe React.
- **Zéro style en ligne ni HTML brut** : écrivez le balisage en JSX et placez les styles dans des fichiers `.css` utilisant les jetons CSS du thème (`--bg`, `--fg`, `--border`, `--accent`). N'utilisez jamais `style=\{\}` ni `dangerouslySetInnerHTML` ni `innerHTML`.
- **Séparation stricte du rendu et de la logique** :
  - `logic/` (règles de validation, calculs, appels `@core`) reste pur TypeScript sans React, donc testable directement.
  - `page/` contient les définitions de champs (`fields.ts`) et les composants React (`<Nom>Page.tsx`).
- **Respect intégral des règles ESLint / TypeScript** : ne désactivez jamais une règle avec un commentaire ; utilisez `unknown` et le raffinement de type plutôt que `any`.

## Habillage bilingue et accessible par défaut

Enveloppez chaque entrée de dialogue (`page/index.tsx`) avec `<ThemeProvider>` et `<LanguageProvider>` :

```tsx
import { LanguageProvider, ThemeProvider } from "@ui";
import { createRoot } from "react-dom/client";
import { QuickTaskPage } from "./QuickTaskPage";

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    <ThemeProvider>
      <LanguageProvider>
        <QuickTaskPage />
      </LanguageProvider>
    </ThemeProvider>,
  );
}
```

`<LanguageProvider>` détecte automatiquement la langue de l'utilisateur dans l'ordre suivant :

1. Paramètre d'URL `?lang=fr` ou `?lang=en` (pratique en aperçu et en test E2E) ;
2. Choix mémorisé dans `localStorage` (`pp-lang`) lorsque l'utilisateur clique sur `<LanguageSwitch />` ;
3. Langue Dataverse `Xrm.Utility.getGlobalContext().userSettings.languageId` (`1036` -> `"fr"`, `1033` -> `"en"`) ;
4. Langue du navigateur (`navigator.language` commençant par `"fr"`), sinon `"en"`.
