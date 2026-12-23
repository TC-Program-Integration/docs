---
title: "Bilinguisme, thèmes et accessibilité"
sidebar:
  label: "Bilinguisme, thèmes et a11y"
---

> **Pour :** configurer le changement de langue anglais/français, les préférences d'affichage (thème clair/sombre, animations, contraste élevé, anneau de focus), les jetons CSS `--pp-*`, les transitions accessibles et les points de rupture adaptatifs.

## Internationalisation (`ui/i18n/`)

`mountPage()` encapsule chaque page dans `<LanguageProvider>`, qui détermine la langue initiale selon cet ordre de priorité :

1. La prop explicite `initial` (surtout pour les tests).
2. Le choix mémorisé dans `localStorage["pp-language"]` (`"en"` ou `"fr"`, enregistré uniquement lors d'un clic utilisateur sur `<LanguageSwitch />` ou dans `<SettingsDialog />`).
3. La langue Dynamics de l'utilisateur connecté (`currentUserLanguage()`, français si `1036`).
4. La langue du navigateur (`navigator.language`).

Chaque changement met également à jour `<html lang>` (`"en-CA"` ou `"fr-CA"`).

| Export | Rôle |
|---|---|
| `Language` | `"en" \| "fr"`. |
| `BilingualText` | `{ readonly en: string; readonly fr: string }`. |
| `Localized` | `string \| BilingualText \| ((language: Language) => string)`. Passer une fonction permet de retraduire les messages d'état ou d'erreur en direct. |
| `localize(text, language)` | Résout une valeur `Localized` en `string`. |
| `initialLanguage()` | Calcule la langue de départ sans effet de bord. |
| `LanguageProvider` | Props : `{ children: ReactNode; initial?: Language }`. |
| `useLanguage()` | Retourne `{ language, setLanguage }`. |
| `useUiStrings()` | Retourne `uiStrings[language]`. |
| `<LanguageSwitch />` | Bouton accessible dans `<nav class="pp-language">` affichant le nom de l'**autre** langue (`"Français"` en anglais, `"English"` en français). |
| `uiStrings` / `UiStrings` | Dictionnaires EN et FR complets du kit (chargement, sélections, boutons Enregistrer/Annuler/Fermer, pagination, validation obligatoire, sélecteur de recherche). |

## Préférences d'affichage, mode sombre et contraste élevé (`ui/preferences/`, `ui/theme/`)

| Export | Comportement |
|---|---|
| `<SettingsButton />` | Bouton engrenage (`#openSettings`) à placer dans `<Page titleActions={<SettingsButton />} />`. Masqué automatiquement à l'impression. |
| `<SettingsDialog open onClose />` | Boîte modale permettant de choisir : Langue (`en` \| `fr`), Thème (`"system"` \| `"light"` \| `"dark"`), Animations (`"system"` \| `"reduced"` \| `"off"`), Contraste (`"system"` \| `"standard"` \| `"high"`), Focus du clavier renforcé (`boolean`) et Rétablir les valeurs par défaut. |
| `Preferences`, `defaultPreferences` | `{ theme: "light", motion: "reduced", contrast: "system", strongFocus: false }` (enregistré dans `localStorage["pp-preferences"]`). Depuis la 2.8.1, le thème est clair par défaut, comme Power Apps; `"system"` suit l’appareil seulement si l’utilisateur le choisit. |
| `startPreferences()` | Lit `localStorage`, applique `data-theme`, `data-motion`, `data-contrast` et `data-focus` sur `<html>`, et écoute les changements du système (`prefers-color-scheme`, `prefers-reduced-motion`, `prefers-contrast`). Appelé automatiquement par `mountPage()`. |
| `applyPreferences(prefs)` | Résout `"system"` via `matchMedia` et met à jour les attributs de `:root`. |
| `setPreferences(partial)`, `resetPreferences()`, `usePreferences()` | Lecture et mise à jour réactive partagée via `useSyncExternalStore`. |

À l'impression (`@media print`), les thèmes sombre et à contraste élevé sont désactivés pour préserver la lisibilité sur papier.

![Thème sombre avec SettingsDialog ouvert](../../../../../../assets/power-kit/form-dark-settings.png)

![Mode contraste élevé avec anneau de focus renforcé](../../../../../../assets/power-kit/form-high-contrast.png)

## Jetons de design CSS (`ui/tokens.css`, `ui/motion/motion.css`)

Surchargez les variables `--pp-*` dans le fichier `page.css` de votre fonctionnalité (chargé après le CSS des composants) :

```css
:root {
  --pp-accent: #107c10;
  --pp-chart-height: 360px;
}
```

| Jeton | Valeur claire par défaut | Rôle |
|---|---|---|
| `--pp-text`, `--pp-muted` | `#323130`, `#605e5c` | Texte principal et libellés secondaires |
| `--pp-surface`, `--pp-surface-alt`, `--pp-page-bg` | `#ffffff`, `#f3f2f1`, `4% text sur surface` | Fonds de carte/dialogue, surfaces secondaires et arrière-plan de page (`<Page background="app">`) |
| `--pp-border` | `#8a8886` | Bordures de champs |
| `--pp-border-subtle`, `--pp-border-neutral` | `#d1d1d1` | Séparateurs, comme le bord supérieur d'un pied de dialogue (`--pp-border-subtle`), et le contour des boutons secondaires neutres (`--pp-border-neutral`) |
| `--pp-accent`, `--pp-on-accent` | `#0f6cbd`, `#ffffff` | Accent principal et texte contrasté dessus |
| `--pp-error`, `--pp-success`, `--pp-warning`, `--pp-info` | `#a4262c`, `#107c10`, `#8a5a00`, `#005a9e` | Alertes, badges, notifications toast et statuts sémantiques (sombre : `#f1707b`/`#92c353`/`#f7c46c`/`#62abf5`, conformes WCAG 2.2 AA) |
| `--pp-accent-tint`, `--pp-error-tint`, `--pp-success-tint`, `--pp-warning-tint`, `--pp-info-tint` | `12% couleur sur surface` | Fonds doux pour alertes, badges et survol de boutons (`>= 4,5:1` avec la couleur de texte associée) |
| `--pp-text-xs`…`--pp-text-2xl` | `12/14rem`…`24/14rem` | Échelle typographique fluide (base `14px`–`16px`, plancher `12px` ; les alias `--sc-text-*` du planificateur y pointent) |
| `--pp-leading-tight`, `--pp-leading`, `--pp-weight-strong` | `1.25`, `1.5`, `600` | Interlignes des titres/corps et graisse forte |
| `--pp-radius-sm`, `md`, `lg`, `pill` | `4px`, `6px`, `8px`, `999px` | Rayons d'angle normalisés pour champs, menus/dialogues, cartes et pastilles |
| `--pp-shadow-card`, `raised`, `overlay` | Ombres Fluent (`bordure 1px` en contraste élevé) | Élévation des surfaces `<Card>`, menus/toasts et fenêtres modales |
| `--pp-focus-ring-width`, `-offset`, `-colour` | `2px`, `2px`, `var(--pp-accent)` | Anneau par défaut `:where(...):focus-visible` à spécificité nulle (tracez `stroke` sur les formes SVG interactives) |
| `--pp-stagger-step` | `40ms` | Délai progressif pour `.pp-stagger > *` (6 premiers enfants) et `.pp-skeleton` (`pp-shimmer` figé si réduit/coupé) |
| Classes utilitaires | Classes CSS | `.pp-sr-only`, `.pp-truncate`, `.pp-wrap-anywhere` et bordures système `@media (forced-colors: active)` |
| `--pp-chart-1`…`--pp-chart-6` | Palette Fluent à 6 couleurs | Séries de graphiques et barres |
| `--pp-chart-height` | `280px` | Hauteur de `<Chart />` |
| `--pp-gap`, `--pp-pad-x`, `--pp-pad-y` | `clamp(...)` fluides | Espacements fluides des mobiles (`360px`) aux grands écrans (`>=1100px`) |
| `--pp-font` | Pile système Segoe UI | Cohérence typographique avec Power Apps |
| `--pp-target` | `32px` (`44px` sur `pointer: coarse`) | Taille minimale des cibles tactiles (WCAG 2.5.5) |
| `--pp-ease`, `--pp-fast`, `--pp-base`, `--pp-slow` | `cubic-bezier(0.2, 0, 0, 1)`, `0.12s`, `0.2s`, `0.3s` | Durées d'animation (`reduced` raccourcit à `0.08s`/`0.12s`/`0.15s`, `off` supprime les transitions) |

## Crochets d'animation accessibles (`ui/motion/`)

| Export | Rôle |
|---|---|
| `usePresence(open)` | Retourne `{ mounted, closing }` pour animer la sortie (`.is-closing`) pendant `exitMs()` ms avant de démonter. |
| `useHold(value, live)` | Fige la dernière valeur non nulle pendant la fermeture d'un panneau. |
| `useLeave(done)` | Retourne `{ leaving, leave }` pour un élément qui déclenche lui-même sa fermeture. |
| `useLeavingList(items, keyOf, scope?)` | Retourne `ListEntry<Item>[]` (`{ item, leaving }`) maintenant les lignes supprimées à leur position le temps de l'animation de sortie (`exitMs()`). |
| `exitMs()`, `slideMs()` | Durées effectives en ms (`200`/`300` en complet, `120`/`150` en réduit, `0` lorsque coupé ou sous jsdom). |

## Points de rupture adaptatifs et `useFormFactor()` (`ui/responsive/`)

| Export / règle | Seuil | Comportement |
|---|---|---|
| `SHEET_BELOW` | `800` px | `useFormFactor().narrow` vaut `true` ; les panneaux latéraux passent en volets coulissants. |
| `COMPACT_BELOW` | `480` px | `useFormFactor().compact` vaut `true` ; les boutons à icône de `<SegmentedControl>` masquent leur texte visible tout en gardant `aria-label`. |
| `useFormFactor()` | Crochet React | `{ narrow, compact, coarse }` suivi par `matchMedia`. |
| `TABLE_BELOW` (`< 720px`) | `720` px | `.pp-table` (`DataTable`) s'affiche en cartes empilées lisant `td[data-label]`. |
| `DIALOG_BELOW` (`< 600px`) | `600` px | `.pp-dialog` / `.pp-modal` s'ancre en bas d'écran (`max-height: 92dvh`) avec marges `safe-area-inset`. |
| `pointer: coarse` (CSS) | Tactile / stylet | `--pp-target: 44px` et `font-size: max(16px, 1em)` sur les champs pour éviter le zoom automatique sur iOS/Android. |
