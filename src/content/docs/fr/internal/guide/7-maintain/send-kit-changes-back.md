---
title: "Renvoyer les modifications du kit au gabarit de départ"
---

> **Pour :** un projet issu du gabarit de départ où vous avez modifié un fichier du kit (`flowkit`, un outil, une configuration)
> dont tous les projets devraient profiter. **Prérequis :** `git`, et la
> [CLI GitHub](https://cli.github.com) (`gh`, connectée avec `gh auth login`) pour ouvrir la demande de tirage
> pour vous. **Résultat :** une demande de tirage sur le gabarit de départ ; une fois fusionnée, chaque projet reçoit la
> modification avec [`pnpm kit:update`](/docs/fr/internal/guide/7-maintain/update-the-kit/).

Les fichiers du kit sont entretenus dans le gabarit de départ ; un correctif apporté dans un projet doit donc y revenir. `pnpm kit:push` s'occupe
de la copie ; vous révisez et fusionnez. Rien n'atteint la branche `main` du gabarit de départ sans une demande de tirage.

:::note
Le socle, le kit d'interface et les constructeurs de schéma ne sont pas des fichiers du kit : ils font partie du paquet npm
`@tc-program-integration/power-kit`, dans `node_modules`, et `kit:push` ne les envoie pas. Effectuez la
modification dans le [dépôt power-kit](https://github.com/TC-Program-Integration/power-kit) et ouvrez-y la demande de tirage ; les projets la recevront à
la version suivante.
:::

## 1. Exclure d'abord les fichiers propres au projet

`kit.json` délimite le kit à l'aide de `include`. Un fichier qui vous est propre à l'intérieur d'un dossier inclus (un outil pour votre
application, une requête, des données simulées dans `tools/`) ressemble à une modification du kit et serait envoyé au gabarit de départ. Ajoutez-le
sous `exclude` avant le premier envoi :

```json
"exclude": ["tools/my-app-report.mjs", "tools/queries/my-app/", "tools/preview/mock-data.json"]
```

Un dossier complet se termine par `/`. Vérifiez avec la simulation ci-dessous : chaque ligne affichée doit correspondre à quelque chose
que tous les projets devraient avoir.

## 2. Envoyer les changements par demande de tirage

Indiquez une seule fois où se trouve le gabarit de départ dans votre `kit.json` (ou via la variable d'environnement `KIT_STARTER_REPO`) :

```json
"starterRepo": "https://github.com/<owner>/Power-Platform-Starter.git"
```

```powershell
pnpm kit:push --pr --dry-run   # ce qui irait dans la demande de tirage ; n'écrit et ne pousse rien
pnpm kit:push --pr             # branche kit-push/<nom du dossier projet> + demande de tirage
```

La commande clone le gabarit de départ dans un dossier temporaire, dépose vos fichiers du kit modifiés sur la branche
`kit-push/<dossier du projet>`, pousse cette branche et ouvre la demande de tirage avec `gh`. Sans `gh`, elle
vous invite à ouvrir la demande de tirage à la main. La relancer met à jour de force cette même branche, afin que chaque
projet garde une seule demande de tirage ouverte et toujours à jour. Vos propres branches et toute copie locale du
gabarit de départ restent intacts. Pour chaque fichier :

| Votre fichier | Le fichier du gabarit de départ | Action | Ce qui se passe |
|---|---|---|---|
| modifié ou nouveau | tel qu'installé (ou absent) | `push` / `push-new` | inclus dans la demande de tirage |
| modifié ou nouveau | aussi modifié depuis votre installation | `push-conflict` | **laissé de côté** : faites d'abord `pnpm kit:update`, fusionnez, puis renvoyez |
| supprimé | | `push-deleted` | signalé seulement ; rien n'est supprimé dans le gabarit de départ |
| identique ou inchangé | | (aucune) | rien |

Ensuite, dans le gabarit de départ : révisez la demande de tirage, exécutez `pnpm check`, fusionnez et
[livrez une version](/docs/fr/internal/guide/6-ship/release/). Dans chaque projet, exécutez `pnpm kit:update` (le projet qui a envoyé une modification
voit ainsi son `kit.json` resynchronisé).

## 3. Le faire à chaque push (optionnel)

Le crochet git `pre-push` peut accomplir la même chose. Ajoutez ceci dans le `package.json` du projet :

```json
"simple-git-hooks": { "pre-commit": "pnpm exec lint-staged", "pre-push": "node tools/kit.mjs hook && pnpm format:check && pnpm lint" }
```

et dans `kit.json` `"starterRepo": "..."` ainsi que `"autopush": "pr"` (ou les variables d'environnement
`KIT_STARTER_REPO` et `KIT_AUTOPUSH=pr`). Installez le crochet une seule fois avec `pnpm exec simple-git-hooks`.

:::caution
  Avec `"autopush": "pr"`, chaque `git push` contenant des modifications du kit crée ou met à jour une branche sur le
  dépôt du gabarit de départ, et exécuter `node tools/kit.mjs hook` à la main produit le même effet. Faites l'étape 1 d'abord.
  Pour arrêter ce comportement, retirez `autopush` de `kit.json`.
:::

Sans `autopush`, le crochet se contente d'**énumérer** ce qui manque au gabarit de départ. Il ne bloque jamais votre push et n'affiche
rien en l'absence de `starterRepo` (poste d'un coéquipier, intégration continue).

## Sans GitHub : copier dans un clone local

Si vous avez un clone du gabarit de départ à côté de votre projet, copiez-y les changements plutôt que d'ouvrir une demande de tirage :

```powershell
pnpm kit:push ..\pp-starter-react --dry-run   # ce qui serait copié
pnpm kit:push ..\pp-starter-react             # copie les fichiers dans ce dossier
```

Un fichier que le gabarit de départ a également modifié n'est pas écrasé : le vôtre est écrit à côté sous le nom `<file>.push-new`,
à fusionner à la main puis à supprimer. Rien n'est commité : examinez `git diff` dans le gabarit de départ, exécutez
`pnpm check`, commitez et livrez une version. Le crochet exécute cette opération à chaque push avec `"starter": "../pp-starter-react"`
(ou `KIT_STARTER`) et `"autopush": true` (ou `KIT_AUTOPUSH=1`).

## Si cela ne fonctionne pas

| Symptôme | Correctif |
|---|---|
| « open the pull request ... (the gh CLI did not do it) » | la branche est poussée ; ouvrez la demande de tirage sur la page GitHub du gabarit de départ, ou installez `gh` et lancez `gh auth login` |
| L'envoi énumère des fichiers qui n'appartiennent qu'à vous | ajoutez-les à `exclude` dans `kit.json` (étape 1) |
| `push-conflict` sur un fichier | le gabarit de départ l'a aussi modifié : faites `pnpm kit:update`, fusionnez le fichier `.kit-new`, puis renvoyez |
| Une branche `kit-push/...` dont vous ne voulez pas | supprimez-la sur GitHub, ou exécutez `git push <starter url> --delete kit-push/<project folder>` |
| `kit:push` indique que le projet n'a pas de section `files` dans `kit.json` | il s'agit du gabarit de départ lui-même, ou d'un projet n'ayant jamais exécuté `kit:update` une fois |

Les paramètres figurent dans [configuration](/docs/fr/internal/guide/8-reference/project/configuration/#kitjson), et les commandes dans
[commandes](/docs/fr/internal/guide/8-reference/project/commands/).
