---
title: "Mettre à jour le kit"
---

> **Pour :** un projet issu du gabarit de départ qui souhaite obtenir les versions plus récentes du socle, du kit d'interface, de `flowkit`,
> des outils, des tests et de la documentation partagée. **Prérequis :** une copie plus récente du gabarit de départ (un clone local, ou sa
> [version livrée](/docs/fr/guide/6-ship/release/) décompressée). **Résultat :** le nouveau kit dans votre projet, tout en préservant vos propres modifications.
> Dans l'autre sens, pour un correctif apporté au kit dans votre projet : [renvoyer les modifications du kit au gabarit de départ](/docs/fr/guide/7-maintain/send-kit-changes-back/).

Le **kit** englobe tout ce que les projets partagent avec le gabarit de départ, en trois parties :

- **Le paquet npm** `@tc-program-integration/power-kit` : le socle (`@core`), le kit d'interface (`@ui`) et
  les constructeurs de schéma (`@schema-dsl`). C'est une dépendance dans votre `package.json`, installée dans
  `node_modules` comme tout paquet, et son code source réside dans `packages/power-kit/` du [dépôt power-kit](https://github.com/TC-Program-Integration/power-kit). Vous ne le
  modifiez pas dans votre projet : un correctif passe par une demande de tirage vers le gabarit de départ.
- **Le paquet Python** `power-flowkit` : flowkit, que vos flux importent comme `flowkit`. Il est fixé
  dans votre `pyproject.toml` (`power-flowkit==<version>`), installé par `uv sync`, et son code source réside dans
  `packages/flowkit/` du [dépôt power-kit](https://github.com/TC-Program-Integration/power-kit). Il suit le même chemin que le power-kit.
- **Les fichiers du kit** : la construction des flux (`flows/build-all.py`), `tools/`, les utilitaires de test, les configurations et les workflows.
  Le fichier `kit.json` du gabarit de départ les énumère (`include`, `exclude`). Ils vivent dans votre projet comme
  n'importe quel autre fichier : vous pouvez les lire et les modifier. Votre `kit.json` mémorise la version de chaque fichier reçu
  (`files`), afin qu'une mise à jour sache ce que vous avez modifié.

`pnpm kit:update` met à jour les trois : elle copie les fichiers du kit, ajuste la version du paquet npm dans
`package.json` et fixe `power-flowkit` dans `pyproject.toml` ; `pnpm install` et `uv sync` téléchargent ensuite ces versions.

## Vérifier ce que vous avez modifié

```powershell
pnpm kit:status
```

```text
Kit 1.4.0 from pp-starter-react. 2 kit file(s) differ from it:
  changed  tools/build.mjs
  deleted  docs/7-maintain/write-the-docs.md
  to merge tools/build.mjs.kit-new
```

`changed` et `deleted` montrent vos modifications depuis la dernière mise à jour ; `to merge` signale un fichier `.kit-new` encore
en attente d'intervention (ci-dessous). Dans le gabarit de départ lui-même, la commande compte uniquement les fichiers du kit.

## Mettre à jour

```powershell
pnpm kit:update ..\pp-starter-react --dry-run   # ce qui se passerait ; n'écrit rien
pnpm kit:update ..\pp-starter-react             # appliquer la mise à jour
pnpm install
pnpm check
```

Lorsque l'outil de mise à jour du gabarit de départ (`tools/kit.mjs`, `tools/kit/`) est plus récent que le vôtre, la mise à jour exécute celui
du gabarit de départ, de sorte que ses améliorations s'appliquent dès cette opération : elle affiche
`kit: the starter's updater is newer`. Un projet dont l'outil de mise à jour est antérieur à cela (kit 1.5.7 et
versions précédentes) exécute une seule fois celui du gabarit de départ à la main :

```powershell
$env:KIT_PROJECT = "."; node ..\pp-starter-react\tools\kit.mjs update ..\pp-starter-react; Remove-Item env:KIT_PROJECT
```

Elle affiche une ligne par fichier modifié, puis un décompte par action. Pour chaque fichier du kit :

| Votre copie | Nouvelle version du kit | Action | Ce qui se passe |
|---|---|---|---|
| identique à la nouvelle version | | (aucune) | rien |
| inchangée | modifiée | `update` | remplacée par la nouvelle version |
| modifiée par vous | inchangée | `keep` | la vôtre est conservée |
| modifiée par vous | modifiée | `conflict` | **la vôtre est conservée** ; celle du kit est écrite à côté sous le nom `<file>.kit-new` |
| absente, jamais installée | nouvelle dans le kit | `add` | ajoutée |
| supprimée par vous | toujours dans le kit | `keep-deleted` | laissée supprimée (ajoutez-la à `exclude` pour faire disparaître la mention) |
| inchangée | retirée du kit | `remove` | supprimée |
| modifiée par vous | retirée du kit | `keep-removed` | conservée |

Les fins de ligne ne comptent pas comme une modification : un clone sous Windows se compare comme un clone sous Linux.

Ensuite, `package.json` reçoit les scripts et les paquets dont les outils du kit ont besoin (le `kit.json` du gabarit de départ
les liste sous `packageJson`) : les nouveaux sont ajoutés et les versions mises à jour, chacune affichée comme
`package.json scripts.release added` ou `devDependencies.vitest ^4 -> ^5`. Vos propres scripts et
paquets ne sont pas touchés, et rien n'est supprimé. Le paquet du kit en fait partie : le gabarit de départ l'utilise en
`workspace:*`, et votre projet reçoit la version publiée par le gabarit de départ (`^2.2.0`).

À partir du kit 2.2.0, `src/core`, `src/ui` et `src/schema-dsl` ne vivent plus dans votre projet : ils forment désormais le
paquet. La mise à jour les supprime (ou conserve un fichier que vous avez modifié sous `keep-removed` : envoyez-le au
gabarit de départ, puis supprimez-le), et réécrit tout import de votre code qui les ciblait par chemin relatif
(`../../src/ui/scheduler/sample`) vers le nom court (`@ui/scheduler/sample`), affiché sous `imports`.
Votre couverture de tests ne mesure ainsi plus que votre propre code, et non celui du kit.

Enfin, `kit.json` consigne la nouvelle version. La documentation ne fait pas partie du kit : elle vit dans le
[dépôt docs](/docs/fr/guide/7-maintain/write-the-docs/).

## Fusionner un fichier .kit-new

Ouvrez les deux fichiers côte à côte (VS Code : sélectionnez les deux, **Compare Selected**), intégrez les changements du kit
dans votre fichier, puis supprimez le fichier `.kit-new`. `pnpm kit:status` énumère ceux qu'il reste à traiter ;
`pnpm check` vous indique ensuite si la fusion a cassé quelque chose.

## Fichiers propres à votre projet

Certains fichiers du kit sont réécrits par chaque projet (une page de documentation propre à votre application, un utilitaire de test doté de vos propres
méthodes). Listez-les sous `exclude` dans votre `kit.json`, et les mises à jour n'y toucheront pas :

```json
"exclude": ["docs/6-ship/deploy.md", "test/e2e/helpers/featurePage.ts"]
```

Un dossier complet se termine par `/`, par exemple `"docs/8-reference/"`. Votre liste `exclude` est préservée à chaque
mise à jour.

## Un projet sans kit.json

La première mise à jour ne dispose d'aucun historique de ce qui avait été installé. Sans aide, tout fichier du kit qui diffère du
nouveau gabarit de départ semble avoir été modifié par vous et reçoit un fichier `.kit-new`. Indiquez-lui le gabarit à partir duquel votre projet a été créé
avec `--base`, afin que les fichiers que vous n'avez jamais modifiés soient simplement mis à jour :

1. Si `pnpm kit:update` n'existe pas encore, copiez `tools/kit.mjs`, `tools/kit/` et `tools/release/`
   depuis le nouveau gabarit de départ.
2. Créez facultativement `kit.json` avec votre propre liste `exclude` et `"files": {}`.
3. Lancez la mise à jour avec les deux versions du gabarit :

```powershell
node tools/kit.mjs update ..\pp-starter-react-new --base ..\pp-starter-react-old --dry-run
node tools/kit.mjs update ..\pp-starter-react-new --base ..\pp-starter-react-old
```

`--base` sert uniquement lorsque `kit.json` ne contient pas encore `files` ; par la suite, `kit.json` sert lui-même de référence.

## Après une mise à jour

- Lisez les notes de version du gabarit de départ pour vérifier toute action manuelle requise.
- Faites un commit dédié pour cette mise à jour afin qu'elle soit facile à réviser et à annuler.

## Dans le gabarit de départ

C'est dans le gabarit de départ que le kit est élaboré. Son `kit.json` contient `include`, `exclude` et `packageJson`,
sans section `files`. Modifiez-y les fichiers du kit, ainsi que le socle, le kit d'interface et les constructeurs de schéma dans
`packages/power-kit/` ; tout nouvel outil, script ou paquet utilisé par le kit s'ajoute également dans `kit.json`. Exécutez
`pnpm check`, puis [produisez une version](/docs/fr/guide/6-ship/release/), ce qui publie également le paquet. Un correctif au kit réalisé dans un
projet arrive sous forme de demande de tirage ([renvoyer les modifications du kit au gabarit de départ](/docs/fr/guide/7-maintain/send-kit-changes-back/)) : révisez-la ici.
