---
title: "@tc-program-integration/power-kit"
sidebar:
  label: "power-kit (npm)"
---

> **Pour :** utiliser `@tc-program-integration/power-kit` (`v2.5.0`, licence MIT) dans des ressources web Power Apps et des schémas Dataverse en TypeScript. **Résultat :** paquet installé fournissant l'API Core, le kit UI React bilingue et le DSL de schéma.

[`@tc-program-integration/power-kit`](https://github.com/TC-Program-Integration/power-kit) distribue ses sources TypeScript et feuilles CSS (compilées par votre étape `esbuild`) selon trois points d'entrée :

| Dossier | Import | Contenu | Référence complète |
|---|---|---|---|
| `core/` | `@core` | Contexte `Xrm`, client Web API Dataverse, métadonnées, dialogues et sauvegarde transactionnelle | [Core API](/docs/fr/guide/8-reference/web-resources/core-api/) |
| `ui/` | `@ui` | Composants React bilingues (français / anglais) : champs, mise en page, barre de sauvegarde, tableaux, modales, calendrier | [Composants UI](/docs/fr/guide/8-reference/web-resources/ui-components/), [Listes, tableaux, graphiques, dialogues](/docs/fr/guide/8-reference/web-resources/ui-components-data/) |
| `schema-dsl/` | `@schema-dsl` | Constructeurs TypeScript générant `dist/schema.json` (tables, colonnes, choix, relations, clés) | [DSL de schéma](/docs/fr/guide/8-reference/schema/schema-dsl/) |

## Installation

Nécessite **Node 24** et **pnpm** (ou npm) :

```powershell
pnpm add @tc-program-integration/power-kit
```

Configurez les alias TypeScript et esbuild (`@core`, `@ui`, `@schema-dsl`) vers `node_modules/@tc-program-integration/power-kit/...`.

## Références et contribution

- **Dépôt et licence :** [TC-Program-Integration/power-kit](https://github.com/TC-Program-Integration/power-kit) · Licence MIT
- **Tests et simulation :** voir [Mock Dataverse](/docs/fr/guide/8-reference/web-resources/mock-dataverse/) et [Définir le schéma](/docs/fr/guide/4-build/define-the-schema/) dans le guide.
- **Développement local :** clonez le dépôt puis exécutez `pnpm install` et `pnpm check`.
