---
title: "Maintenir le kit et la documentation"
---

> **Pour :** récupérer les mises à jour du kit partagé dans un projet, renvoyer une amélioration vers le gabarit, et rédiger ou publier la documentation bilingue.
> **Résultat :** le socle commun reste synchronisé entre les projets et la documentation demeure exacte.

## 1. Mettre à jour le kit dans un projet (`pnpm kit:update`)

Lorsqu'une nouvelle version de `Power-Platform-Starter` améliore `@core`, `@ui`, `flowkit` ou `tools/` :

```powershell
pnpm kit:update ..\Power-Platform-Starter
pnpm check
```

`kit:update` copie uniquement les chemins déclarés dans `kit.json` et fait passer le paquet npm `@tc-program-integration/power-kit` (le socle, le kit d'interface, les constructeurs de schéma) à la version du gabarit et y fixe le paquet Python `power-flowkit` (flowkit), sans écraser vos fonctionnalités métier (`src/features/`), votre configuration (`webresources.config.mjs`, `flows/solution.json`) ni votre schéma. La documentation ne fait pas partie du kit : elle vit dans le dépôt docs.

## 2. Renvoyer un correctif au gabarit (`pnpm kit:push`)

Si vous corrigez un bogue dans un outil ou une configuration au sein d'un projet :

```powershell
pnpm kit:push ..\Power-Platform-Starter --pr
```

Cette commande ouvre une branche et une demande de tirage (*pull request*) vers le dépôt gabarit afin que tous les projets en bénéficient. Un correctif ou un ajout au socle, au kit d'interface ou à flowkit se fait dans le dépôt propre au paquet, [power-kit](https://github.com/TC-Program-Integration/power-kit) ou [power-flowkit](https://github.com/TC-Program-Integration/power-flowkit), toujours dans cet ordre, même quand un seul projet en a besoin :

1. modifier le dépôt [power-kit](https://github.com/TC-Program-Integration/power-kit) ou [power-flowkit](https://github.com/TC-Program-Integration/power-flowkit) (avec ses tests), puis demande de tirage ;
2. publier une nouvelle version en y envoyant une étiquette de version (GitHub publie le paquet) ;
3. dans le gabarit de départ : utiliser la nouvelle version (panneau de vitrine, ligne de référence) ;
4. dans le projet : `pnpm kit:update ..\Power-Platform-Starter`, puis `pnpm install` et `uv sync` ;
5. l'utiliser dans la fonctionnalité.

Aucune copie dans `src/core`, `src/ui` ou `src/schema-dsl`, et aucun correctif du paquet installé : le test `test/unit/power-kit-boundary.test.ts` échoue dans ces cas. Détails : [Change the power-kit](/docs/internal/guide/7-maintain/change-the-power-kit/) (en anglais).

## 3. Rédiger la documentation

La documentation de tous les projets vit dans un seul dépôt public,
[TC-Program-Integration/docs](https://github.com/TC-Program-Integration/docs), affiché par
[Astro Starlight](https://starlight.astro.build) et publié sur GitHub Pages à chaque fusion dans `main`.

- Les pages sont dans `src/content/docs/` : `guide/` (le guide commun), `tools/` (les outils libres publics), les dossiers de projets internes non répertoriés sous `internal/` (exclus des menus publics, de la recherche et du plan du site) et `fr/` (les versions françaises aux mêmes chemins).
- Ajoutez toute nouvelle page au menu de son sujet dans `sidebar.mjs` (chemin sans `.md`).
- Les encadrés s'écrivent `:::note[Titre]` ... `:::` (aussi `:::tip`, `:::caution`, `:::danger`).
- `pnpm check` dans le dépôt docs compile le site et échoue sur un lien ou une ancre `#titre` cassés.

:::caution[Le site est public]
N'écrivez jamais l'adresse d'un environnement, un identifiant d'enregistrement ou d'abonnement, le
nom ou le courriel d'une personne, une clé, ni la façon d'accéder à un système.
:::

Détails : [Rédiger la documentation](/docs/fr/internal/guide/7-maintain/write-the-docs/) et
[Publier la documentation](/docs/fr/internal/guide/7-maintain/publish-the-docs/).
