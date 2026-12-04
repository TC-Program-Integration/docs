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

`kit:update` copie uniquement les chemins déclarés dans `kit.json` et fait passer le paquet npm `@tc-program-integration/power-kit` (le socle, le kit d'interface, les constructeurs de schéma) à la version du gabarit, sans écraser vos fonctionnalités métier (`src/features/`), votre configuration (`webresources.config.mjs`, `flows/solution.json`) ni votre schéma. La documentation ne fait pas partie du kit : elle vit dans le dépôt docs.

## 2. Renvoyer un correctif au gabarit (`pnpm kit:push`)

Si vous corrigez un bogue dans `flows/lib/flowkit/`, un outil ou une configuration au sein d'un projet :

```powershell
pnpm kit:push ..\Power-Platform-Starter --pr
```

Cette commande ouvre une branche et une demande de tirage (*pull request*) vers le dépôt gabarit afin que tous les projets en bénéficient. Un correctif du socle ou du kit d'interface se fait dans le gabarit lui-même, dans `packages/power-kit/` : le paquet n'est pas un fichier de votre projet.

## 3. Rédiger la documentation

La documentation de tous les projets vit dans un seul dépôt public,
[TC-Program-Integration/docs](https://github.com/TC-Program-Integration/docs), affiché par
[Astro Starlight](https://starlight.astro.build) et publié sur GitHub Pages à chaque fusion dans `main`.

- Les pages sont dans `src/content/docs/` : `guide/` (le guide commun), un dossier par projet
  (`nsep/`, `tan-bdn/`) et `fr/` (ce guide en français).
- Ajoutez toute nouvelle page au menu de son sujet dans `sidebar.mjs` (chemin sans `.md`).
- Les encadrés s'écrivent `:::note[Titre]` ... `:::` (aussi `:::tip`, `:::caution`, `:::danger`).
- `pnpm check` dans le dépôt docs compile le site et échoue sur un lien ou une ancre `#titre` cassés.

:::caution[Le site est public]
N'écrivez jamais l'adresse d'un environnement, un identifiant d'enregistrement ou d'abonnement, le
nom ou le courriel d'une personne, une clé, ni la façon d'accéder à un système.
:::

Détails : [Rédiger la documentation](/docs/fr/guide/7-maintain/write-the-docs/) et
[Publier la documentation](/docs/fr/guide/7-maintain/publish-the-docs/).
