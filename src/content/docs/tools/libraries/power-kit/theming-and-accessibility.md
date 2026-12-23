---
title: "Bilingual i18n, theming & accessibility"
sidebar:
  label: "i18n, theming & a11y"
---

> **For:** configuring English/French runtime language switching, user theme/motion/contrast preferences, CSS design tokens (`--pp-*`), exit animations, and responsive form-factor hooks.

## Bilingual i18n (`ui/i18n/`)

`mountPage()` wraps every app in `<LanguageProvider>`, which selects the initial language automatically in strict precedence order:

1. Explicit `initial` prop (primarily used in tests).
2. Saved user toggle in `localStorage.getItem("pp-language")` (`"en"` or `"fr"`, written only when the user clicks `<LanguageSwitch />` or changes language in `<SettingsDialog />`).
3. Signed-in Dynamics user's language (`currentUserLanguage()`, i.e. `"fr"` when `userSettings.languageId === 1036`).
4. Browser `navigator.language` (`"fr"` if starting with `"fr"`, else `"en"`).

Updates also synchronize `<html lang>` (`"en-CA"` or `"fr-CA"`).

| Export | Role |
|---|---|
| `Language` | `"en" \| "fr"`. |
| `BilingualText` | `{ readonly en: string; readonly fr: string }`. |
| `Localized` | `string \| BilingualText \| ((language: Language) => string)`. Passing a function lets status lines and errors re-evaluate live when toggling languages. |
| `localize(text, language)` | Resolves any `Localized` value to a `string`. |
| `initialLanguage()` | Computes startup language without side effects. |
| `LanguageProvider` | Props: `{ children: ReactNode; initial?: Language }`. |
| `useLanguage()` | Returns `{ language, setLanguage }`. |
| `useUiStrings()` | Returns `uiStrings[language]`. |
| `<LanguageSwitch />` | Single accessible button inside `<nav class="pp-language">` displaying the **opposite** language (`"Français"` while English is active, `"English"` while French is active). |
| `uiStrings` / `UiStrings` | Built-in EN and FR strings (`loading`, `selectOption`, `noOptions`, `nothingToShow`, `cancel`, `close`, `save`, `saving`, `saved`, `saveFailed`, `loadFailed`, `openRecord`, `fillTestData`, `enter`, `select`, `selectAtLeastOne`, `pagination`, `previous`, `next`, `range`, `pageOf`, `selectAll`, `selectRow`, `pickerTitle`, `pickerSelect`, `pickerSearchLabel`, `pickerPlaceholder`, `search`, `noMatches`, `unnamedRecord`, `record`, `moreResults`, `languageLabel`, `otherLanguage`). |

## Display preferences, dark mode & high contrast (`ui/preferences/`, `ui/theme/`)

| Export | Behavior |
|---|---|
| `<SettingsButton />` | Gear icon button (`#openSettings`) that goes inside `<Page titleActions={<SettingsButton />} />` and opens `<SettingsDialog />`. Automatically hidden in print stylesheets. |
| `<SettingsDialog open onClose />` | Accessible modal letting the user choose Language (`en` \| `fr`), Theme (`"system"` \| `"light"` \| `"dark"`), Animations (`"system"` \| `"reduced"` \| `"off"`), Contrast (`"system"` \| `"standard"` \| `"high"`), Strong keyboard focus (`boolean`), and Reset to defaults. |
| `Preferences`, `defaultPreferences` | `{ theme: "light", motion: "reduced", contrast: "system", strongFocus: false }` (stored in `localStorage["pp-preferences"]`). Since 2.8.1 the theme is light by default, to match Power Apps; `"system"` follows the device only when the user chooses it. |
| `startPreferences()` | Loads saved preferences, sets `data-theme`, `data-motion`, `data-contrast`, and `data-focus` on `<html>`, and subscribes to OS `(prefers-color-scheme: dark)`, `(prefers-reduced-motion: reduce)`, and `(prefers-contrast: more)` changes. Called automatically by `mountPage()`. |
| `applyPreferences(prefs)` | Resolves `"system"` values against `matchMedia` and updates root attributes immediately. |
| `setPreferences(partial)`, `resetPreferences()`, `usePreferences()` | Read and update the shared reactive preferences store (`useSyncExternalStore`). |

When printing (`@media print`), dark mode and high-contrast overrides are automatically disabled so printed pages remain black text on white paper.

![Dark theme with SettingsDialog open](../../../../../assets/power-kit/form-dark-settings.png)

![High contrast theme with strong focus ring](../../../../../assets/power-kit/form-high-contrast.png)

## CSS design tokens (`ui/tokens.css`, `ui/motion/motion.css`)

All kit components use `--pp-*` custom properties. Because your project bundles feature CSS after component CSS, overriding any token in your page's `page.css` restyles that page cleanly:

```css
/* Custom accent and chart height for a single page */
:root {
  --pp-accent: #107c10;
  --pp-chart-height: 360px;
}
```

| Token | Default (light) | Purpose |
|---|---|---|
| `--pp-text`, `--pp-muted` | `#323130`, `#605e5c` | Primary body copy and helper/secondary labels |
| `--pp-surface`, `--pp-surface-alt`, `--pp-page-bg` | `#ffffff`, `#f3f2f1`, `4% text on surface` | Card/dialog background, subtle fills, and tinted app page backdrop (`<Page background="app">`) |
| `--pp-border` | `#8a8886` | Control borders |
| `--pp-border-subtle`, `--pp-border-neutral` | `#d1d1d1` | Dividers, such as the top edge of a dialog footer (`--pp-border-subtle`), and the outline of neutral secondary buttons (`--pp-border-neutral`) |
| `--pp-accent`, `--pp-on-accent` | `#0f6cbd`, `#ffffff` | Primary buttons, focus accents, and text on accent fill |
| `--pp-error`, `--pp-success`, `--pp-warning`, `--pp-info` | `#a4262c`, `#107c10`, `#8a5a00`, `#005a9e` | Semantic alert, badge, toast, and status colours (dark: `#f1707b`/`#92c353`/`#f7c46c`/`#62abf5`; high contrast verified to WCAG 2.2 AA) |
| `--pp-accent-tint`, `--pp-error-tint`, `--pp-success-tint`, `--pp-warning-tint`, `--pp-info-tint` | `12% colour on surface` | Soft tinted fills for alerts, badges, and button hover/active states (`>= 4.5:1` contrast with status foreground) |
| `--pp-text-xs`…`--pp-text-2xl` | `12/14rem`…`24/14rem` | Fluid type scale (`14px`–`16px` root; min `12px` floor; scheduler `--sc-text-*` aliases map here) |
| `--pp-leading-tight`, `--pp-leading`, `--pp-weight-strong` | `1.25`, `1.5`, `600` | Heading/body line heights and strong font weight |
| `--pp-radius-sm`, `md`, `lg`, `pill` | `4px`, `6px`, `8px`, `999px` | Standard corner radii for inputs, menus/dialogs, cards, and chips |
| `--pp-shadow-card`, `raised`, `overlay` | Fluent ramp (`1px border` in High Contrast) | Surface elevation for `<Card>`, menus/popovers/toasts, and modal dialogs |
| `--pp-focus-ring-width`, `-offset`, `-colour` | `2px`, `2px`, `var(--pp-accent)` | Zero-specificity `:where(...):focus-visible` ring tokens (`stroke` SVG child shapes manually where CSS `outline` is unsupported) |
| `--pp-stagger-step` | `40ms` | Delay step for `.pp-stagger > *` (children 1–6) alongside `.pp-skeleton` (`pp-shimmer` disabled in reduced/off motion) |
| Utility classes | CSS classes | `.pp-sr-only`, `.pp-truncate`, `.pp-wrap-anywhere`, plus `@media (forced-colors: active)` system borders |
| `--pp-chart-1`…`--pp-chart-6` | Fluent 6-colour palette | Bar/line/pie series palette |
| `--pp-chart-height` | `280px` | `<Chart />` container height |
| `--pp-gap`, `--pp-pad-x`, `--pp-pad-y` | Fluid `clamp(...)` values | Viewport-scaled layout spacing (phones `360px` to desktops `>=1100px`) |
| `--pp-font` | Segoe UI system stack | Matches enclosing model-driven app typography |
| `--pp-target` | `32px` (`44px` on `pointer: coarse`) | Minimum interactive target size (WCAG 2.5.5) |
| `--pp-ease`, `--pp-fast`, `--pp-base`, `--pp-slow` | `cubic-bezier(0.2, 0, 0, 1)`, `0.12s`, `0.2s`, `0.3s` | Shared timing (`reduced` shortens to `0.08s` / `0.12s` / `0.15s`; `off` disables transitions) |

## Accessible motion hooks (`ui/motion/`)

`Modal`, `ConfirmDialog`, `DataTable`, and custom overlays can animate out smoothly before unmounting without stalling tests or reduced-motion users:

| Export | Purpose |
|---|---|
| `usePresence(open)` | Returns `{ mounted, closing }`. Keeps an element mounted after `open` flips `false` for `exitMs()` milliseconds while setting `closing = true` (apply `.is-closing`). |
| `useHold(value, live)` | Returns `value` while `live` is true and freezes the last live value while exiting so closing panels do not flash empty content. |
| `useLeave(done)` | Returns `{ leaving, leave }` for self-dismissing notifications (runs `done()` after `exitMs()`). |
| `useLeavingList(items, keyOf, scope?)` | Returns `ListEntry<Item>[]` (`{ item, leaving }`) keeping deleted rows in their previous indices during `exitMs()` (skipped when `scope` changes or `exitMs() === 0`). |
| `exitMs()`, `slideMs()` | Return current exit/slide durations in ms (`200`/`300` full, `120`/`150` reduced, `0` when motion is off, OS prefers reduced motion, or `matchMedia` is unavailable in jsdom tests). |

## Responsive breakpoints & `useFormFactor()` (`ui/responsive/`)

Because web resources frequently render inside model-driven iframes or side panes, responsive rules target container/viewport widths directly:

| Export / breakpoint | Threshold | Behavior |
|---|---|---|
| `SHEET_BELOW` | `800` px | Below 800 px, `useFormFactor().narrow` is `true` and scheduler side panels become slide-over sheets. |
| `COMPACT_BELOW` | `480` px | Below 480 px, `useFormFactor().compact` is `true` and `<SegmentedControl>` buttons with icons hide visible text while retaining accessible names. |
| `useFormFactor()` | Hook | Reactive `{ narrow: boolean; compact: boolean; coarse: boolean }` via `matchMedia`. |
| `TABLE_BELOW` (`< 720px`) | `720` px | `.pp-table` (`DataTable`) transforms rows into stacked labeled cards (`data-label`). |
| `DIALOG_BELOW` (`< 600px`) | `600` px | `.pp-dialog` / `.pp-modal` docks to the bottom edge (`max-height: 92dvh`) as a mobile bottom sheet with safe-area padding. |
| `pointer: coarse` (CSS) | Touch / pen | Sets `--pp-target: 44px` and enforces `font-size: max(16px, 1em)` on `input`, `select`, and `textarea` to prevent mobile browser auto-zoom. |
