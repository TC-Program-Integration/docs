---
title: "FAQ et dépannage"
sidebar:
  label: "FAQ et dépannage"
---

> **Pour :** résoudre les questions fréquentes d'imports, de dépendances, d'assembleur, de contexte `Xrm` et de styles lors de l'adoption de `@tc-program-integration/power-kit`.

## Faut-il configurer les alias `@core` / `@ui` ? (`v2.5.0` vs `v2.5.1+`)

- **`v2.5.1+` (actuelle)** : **non.** Les imports internes de `ui/` vers `core/` ont été convertis en chemins relatifs ; `@tc-program-integration/power-kit/core`, `/ui` et `/schema-dsl` fonctionnent sans aucun alias personnalisé dans `tsconfig.json`, `esbuild` ou `Vite`.
- **`v2.5.0` (précédente)** : exigeait de mapper `@core` car six fichiers `ui/` importaient `@core`. Mettez à jour vers `^2.5.1`.

## `Cannot find module 'chart.js'` ou `react-big-calendar`

`react`, `react-dom`, `chart.js`, `react-big-calendar` et `@types/xrm` sont marqués **optionnels** (`peerDependenciesMeta`) dès la `v2.5.1` :
- Si vous utilisez uniquement `/core` ou `/schema-dsl`, aucune dépendance UI n'est requise.
- Installez `chart.js` uniquement si une page importe `<Chart />`, et `react-big-calendar` si une page importe `<SchedulerCalendar />`.

## Pourquoi le bouton Enregistrer reste-t-il désactivé dans `<SaveBar />` ?

`useSaveBar()` démarre intentionnellement à l'état `"loading"` pour empêcher tout clic avant la fin du chargement asynchrone (`Metadata.columnOptions`, lookups). Appelez `bar.ready()` dans `useEffect` dès la fin du chargement initial (y compris sur un formulaire statique), ou `bar.loadFailed(err)` en cas d'échec.

## Mes jetons `--pp-*` ou styles CSS n'écrasent pas ceux du kit

`esbuild` et `Vite` assemblent le CSS selon **l'ordre des imports**. Importez toujours votre feuille `page.css` **après** vos imports `@tc-program-integration/power-kit/ui` :

```tsx
import { Page, Field } from "@tc-program-integration/power-kit/ui";
import "./page.css"; // surcharge proprement --pp-accent, --pp-chart-1, etc.
```

## `"The Power Apps client API (Xrm) is not available"`

`getXrm()` détecte trois contextes :
1. **Script de commande / formulaire** (`window.Xrm`).
2. **Dialogue modal iframe** ouvert via `Xrm.Navigation.navigateTo` (`window.parent.Xrm`).
3. **Page de navigation autonome** (`target: 1`) : incluez `<script src="../ClientGlobalContext.js.aspx"></script>` dans `<head>` pour exposer `window.GetGlobalContext()`.

En développement local hors Power Apps ou sous Vitest, injectez un bouchon `window.Xrm` avant `mountPage()`.

## Le kit UI respecte-t-il une politique CSP stricte ?

Oui : uniquement du JSX React et des feuilles `.css` externes—aucun attribut `style={...}`, aucun `<style>` injecté, aucun `dangerouslySetInnerHTML` et aucun `eval`.

## Comment réduire la taille des ressources web produites ?

- Activez `minify: true` et `"process.env.NODE_ENV": '"production"'` dans `esbuild`.
- N'importez `<Chart />` ou `<SchedulerCalendar />` que dans les pages qui en ont réellement besoin.
- N'importez jamais `@tc-program-integration/power-kit/schema-dsl` dans le code navigateur des ressources web.

## Erreur CSS Vite 8 sur `::picker(select)`

Vite 8 utilise par défaut LightningCSS pour minifier le CSS, qui rejette le sélecteur moderne `::picker(select):not(:popover-open)` utilisé dans `@tc-program-integration/power-kit/ui`. Avec Vite 8, installez `esbuild` en dépendance de développement et ajoutez `build: { cssMinify: "esbuild" }` dans `vite.config.ts`.
