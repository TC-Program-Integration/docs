---
title: "Commandes"
---

> **Référence.** Toutes les commandes du projet, leurs options et leurs prérequis. Exécutez-les depuis le
> dossier du projet. Les guides indiquent quelle commande lancer et à quel moment ; cette page présente les formes exactes.

`[x]` est facultatif, `<x>` est une valeur que vous fournissez. La colonne « Prérequis » indique ce qui doit être installé en plus de Node et de pnpm.

## Installation

| Commande | Rôle | Prérequis |
|---|---|---|
| `setup.cmd` | Configuration initiale du poste. Installe uniquement ce qui manque (Scoop, PowerShell 7, Git, gh, Node, pnpm, uv, Python, pac, XrmToolBox), puis les paquets et les outils Python, les greffons XrmToolBox de l'équipe, et exécute enfin les tests hors ligne. Peut être relancée sans danger : ce qui fonctionne déjà reste intact. Lance `setup.ps1` avec la politique d'exécution contournée pour cette fenêtre seulement, explique chaque échec et écrit `setup.log`. | Windows |
| `pnpm xrm` | lance XrmToolBox après avoir vérifié et mis à jour les greffons de l'équipe | Windows |
| `setup.cmd -SkipBrowser` | identique à `setup.cmd`, sans télécharger Chromium ; Edge exécute les tests navigateur | Windows |
| `setup.cmd -Clean` | lorsque Node ou pnpm sont emmêlés (pas Node 24, pnpm ne s'exécute pas, nvm bloque les outils), nettoie nvm ainsi que le Node et le pnpm de scoop sans demander, puis installe Node 24 et pnpm avec scoop. Sans `-Clean`, l'assistant liste les problèmes et demande d'abord. | Windows |
| `setup.cmd -Doctor` | vérifie le poste et le projet sans rien installer ni modifier ; écrit `doctor-report.txt` à transmettre à la personne qui vous aide | Windows |
| `tools\xrmtoolbox\install.cmd [-Force] [-Zip <zip>] [-PluginsFolder <dir>]` | installe ou met à jour les [outils XrmToolBox](/docs/fr/internal/guide/8-reference/tools/overview/#les-installer-ou-les-mettre-à-jour) de l'équipe. Fermez XrmToolBox d'abord. | Windows |
| `pnpm install` | installe les paquets et les crochets Git (`prepare`) | |
| `uv sync` | crée `.venv` avec les outils Python tirés de `pyproject.toml` et `uv.lock` : Black, Ruff et Pyright pour `flows/` | uv |

## Écriture de code

| Commande | Rôle | Prérequis |
|---|---|---|
| `pnpm new:feature <name> ["Title"] ["Titre"]` | crée `src/features/<name>/` à partir de `tools/templates/feature/` (avec des titres, libellés et règles de validation bilingues `{ en, fr }`), ses tests `test/unit/<name>.test.tsx` et `test/e2e/<name>.spec.ts`, et l'ajoute à `features` dans `webresources.config.mjs`. `<name>` est en kebab-case (`site-visit`). N'ajoute pas de bouton. | |
| `pnpm dev` | démarre ensemble, dans un même terminal : l'aperçu (`http://localhost:5600`) et le site de documentation (`http://localhost:5173`). Chaque ligne de sortie porte son nom en préfixe. Ctrl+C arrête les deux. Exécutez les tests unitaires avec `pnpm test` (ou `pnpm test:watch` dans son propre terminal). | uv |
| `pnpm dv:preview [feature] [--port <n>] [--data <file>]` | l'aperçu seul : chaque fonctionnalité sur données simulées, recompilée et rechargée à l'enregistrement ; `/?feature=<name>` change de fonctionnalité. Port 5600 par défaut, données par défaut dans `tools/preview/mock-data.json`. Les écritures sont journalisées, jamais envoyées. | |
| `pnpm watch` | recompile `dist/` à l'enregistrement, sans formatage, lint ni vérification des types | |
| `pnpm first-feature:check [name] [--web \| --flow] [--table <table>]` | vérifie l'[exercice de première fonctionnalité](/docs/fr/internal/guide/3-first-feature/first-feature/) : `--web` vérifie la partie 1 seule (boîte de dialogue, `CharCounter`, vérifications web, tests et compilation), `--flow` vérifie la partie 2 seule (flux d'alerte, vérifications des flux et `flows:build`, sans avoir besoin de la partie 1), et sans option les deux parties sont vérifiées. `--table <table>` remplace le nom logique attendu de la table (par défaut : `config.ts`, sinon `<prefix>_callbackrequest` depuis `flows/solution.json`). Affiche `READY` ou ce qu'il reste à faire. Nom par défaut : `callback-request`. | Edge (sauf `--flow`), uv (sauf `--web`) |

## Schéma

Tables, colonnes, choix, relations et clés écrits en TypeScript : [Définir le schéma](/docs/fr/internal/guide/4-build/define-the-schema/).

| Commande | Rôle | Prérequis |
|---|---|---|
| `pnpm schema:init [--key <key>]` | crée `schema/` à partir de `tools/templates/schema/` : `project.ts` (préfixe tiré de `flows/solution.json`, un nouvel identifiant de projet, sa propre solution), une table d'exemple et `index.ts`. Refuse si `schema/` existe déjà. `<key>` prend par défaut le nom du dossier du projet. | |
| `pnpm schema:build [--no-type-check]` | vérifie les types, valide `schema/` et écrit `dist/schema.json` pour l'outil Schema as Code. Affiche chaque problème sous la forme `error path: message` ou `warning path: message` ; les erreurs l'interrompent. Ne fait rien dans un projet sans `schema/`. Contrairement à `pnpm build`, ne vide pas `dist/`. | |

`pnpm build` écrit aussi `dist/schema.json`, après les ressources web.

## Vérification

| Commande | Rôle | Prérequis |
|---|---|---|
| `pnpm check` | toutes les vérifications exécutées par l'IC sauf les tests navigateur : `check:web` et `check:flows`. L'IC l'exécute sur chaque demande de tirage. | uv |
| `pnpm check:web` | `format:check`, `lint`, `type-check`, `test:coverage` | |
| `pnpm check:flows` | `format:flows:check`, `lint:flows`, `type-check:flows`, `test:flows` | uv |
| `pnpm format` / `pnpm format:check` | Prettier (`.prettierrc.json`, largeur 120) reformate / vérifie uniquement le code web, les outils et les fichiers de configuration | |
| `pnpm lint` / `pnpm lint --fix` | ESLint (`eslint.config.mjs`) sur les fichiers `.ts`/`.tsx` de `src/`, `test/` et `schema/`, et sur les fichiers `.mjs`/`.js` de `tools/` (sans information de type) : règles strictes de typage, règles des hooks React, accessibilité JSX, commentaire de documentation sur chaque fonction, classe, méthode, interface et type dans `src/`. `pnpm lint --fix` corrige ce qu'il peut. | |
| `pnpm type-check` | TypeScript sur `src/` (types navigateur), puis sur `test/` et les configurations (types Node), puis sur `docs/theme/` du site de documentation | |
| `pnpm test` | tests unitaires et de composants (`test/unit/**/*.test.{ts,tsx}`) | |
| `pnpm test:watch` | identique, relancé à l'enregistrement | |
| `pnpm test:coverage` | tests unitaires avec couverture V8 ; échoue sous le seuil défini dans `vitest.config.mts` ; rapport dans `test/.coverage/` | |
| `pnpm test:e2e` | tests navigateur (`test/e2e/`) sur un aperçu avec `test/fixtures/mock-data.json`, port 5655 | Edge |
| `pnpm check:all` | `check` et les tests navigateur (`test:e2e`) : tout ce que l'IC exécute | Edge, uv |

Crochets Git (installés par `pnpm install`) : **pre-commit** exécute lint-staged (`--max-arg-length 4000`, pour qu'un
commit de nombreux fichiers fonctionne sous Windows) : ESLint `--fix` et Prettier sur les fichiers web indexés,
Black et Ruff `--fix` sur les fichiers Python indexés ; **pre-push** exécute `node tools/kit.mjs hook`,
`pnpm format:check` et `pnpm lint`. L'IC exécute toutes les vérifications (les tests navigateur aussi) sur chaque
demande de tirage et sur main, et `pnpm check` les exécute localement. Les vérifications sont expliquées dans [Les vérifications](/docs/fr/internal/guide/4-build/test-and-check/02-the-checks/).

## Compilation

| Commande | Rôle | Prérequis |
|---|---|---|
| `pnpm build` | exécute `format`, `lint`, `type-check` (une erreur l'arrête), puis compile chaque fonctionnalité de `webresources.config.mjs` dans `dist/<prefix>_<feature>_` (`command.js`, `page.js`, `page.html`, `page.css`, et chaque image du dossier `images/` de la fonctionnalité sous son propre nom). Affiche chaque nom de ressource web ainsi que le `Library` et le `Function` de chaque bibliothèque de commande. Se termine en écrivant [`webresources.links.xml` et `dist/deploy.json`](/docs/fr/internal/guide/8-reference/project/configuration/#fichiers-générés-par-la-compilation) et en avertissant pour toute entrée `buttons` erronée. | |
| `pnpm build --minify` | identique avec les scripts minifiés : `page.js` passe d'environ 730 Ko à environ 240 Ko pour la fonctionnalité d'exemple. Les traces de pile sont plus difficiles à lire. | |

## Dataverse (pac, lecture seule)

Ces commandes exécutent du FetchXML via `pac org fetch` avec le profil pac auquel vous êtes connecté. Elles ne font que
lire et ne manipulent jamais de mot de passe. Règles : [accès et sécurité](/docs/fr/internal/guide/9-help/access-and-security/).
`--env <url>` utilise un autre environnement que celui actif dans pac.

| Commande | Rôle | Prérequis |
|---|---|---|
| `pnpm dv:q <file.xml \| "<fetch>…</fetch>"> [--env <url>]` | exécute une requête et affiche les lignes ; les enregistre aussi dans `tools/.out/last-query.txt`. Un attribut `top` est converti en `count`. Requêtes prêtes à l'emploi : `tools/queries/*.xml`. | pac |
| `pnpm dv:pull <table> --columns a,b [--records <n>] [--into <mock.json>] [--name-field <c>] [--id-field <c>] [--env <url>]` | lit le nom de jeu d'entités de la table et les options de ses colonnes de choix, affiche un bloc `config.ts`, enregistre `tools/.out/pull-<table>.json`. `--records` récupère aussi n lignes (vérifiez qu'elles ne contiennent pas de données personnelles). `--into` ajoute la table et les choix à ce fichier de données simulées. `--id-field` prend par défaut `<table>id` (les activités comme `task` utilisent `activityid`). | pac |
| `pnpm dv:access [email] [--roles "A,B"] [--env <url>]` | vérifie un utilisateur (vous par défaut) : existe, est activé, détient les rôles directement ou via une équipe (`System Customizer` par défaut), et vérifie que l'éditeur et la solution du projet existent | pac |
| `pnpm dv:verify [--flows] [--env <url>]` | vérifie que chaque ressource web et bouton de `dist/deploy.json` ainsi que chaque flux de `flows/out/flows.json` existe, et que les flux sont activés. `--flows` vérifie uniquement les flux de `flows/out/flows.json`, sans exiger `dist/deploy.json` ni les ressources web. Retourne le code 1 lorsqu'il manque un élément. Avertit aussi (sans échouer) pour chaque variable d'environnement du projet sans valeur actuelle, qui s'exécute donc avec sa valeur par défaut : définissez-en une dans chaque environnement cible avant une livraison. Ne peut pas voir si une ressource web a été publiée. Voir [Déployer : vérifier](/docs/fr/internal/guide/6-ship/deploy/#5-vérifier). | pac |
| `pnpm test:dataverse` | vérifie le `schema.ts` de chaque fonctionnalité par rapport à l'environnement | pac |

## Flux

| Commande | Rôle | Prérequis |
|---|---|---|
| `pnpm flows:build` | exécute `format:flows`, `lint:flows`, `type-check:flows`, puis `flows/build-all.py` : valide chaque flux ([vérifications](/docs/fr/tools/libraries/power-flowkit/expressions-and-checks/#vérificateur-statique-check-et-flowcheckerror)) et écrit `flows/out/<key>/flow.json` (une fois par flux), `flows/out/flows.json` et un fichier `flows/out/<Solution>_<version>.zip` par solution dans [`flows/solution.json`](/docs/fr/internal/guide/8-reference/project/configuration/#flowssolutionjson), puis ajoute les flux compilés dans [`flows/flows.links.json`](/docs/fr/internal/guide/8-reference/project/configuration/#flowslinksjson) (uniquement avec le dossier de sortie par défaut). Un problème l'arrête. | uv |
| `pnpm test:flows` | tests des flux (`flows/tests/`, et les propres tests du projet à côté de ses flux) | uv |
| `pnpm format:flows` / `pnpm format:flows:check` | Black (largeur 120) formate / vérifie uniquement `flows/` | uv |
| `pnpm lint:flows` / `pnpm lint:flows --fix` | Ruff sur `flows/` : importations, bogues probables, une docstring sur chaque module, classe, fonction et méthode | uv |
| `pnpm type-check:flows` | Pyright strict sur `flows/` | uv |

`uv run python flows/build-all.py` accepte ces options (valeurs par défaut tirées de
[`flows/solution.json`](/docs/fr/internal/guide/8-reference/project/configuration/#flowssolutionjson)) :

| Option | Valeur par défaut |
|---|---|
| `<folder or flow.py> ...` | chaque `flows/<name>/flow.py` sauf `lib`, `examples`, `out`. Les solutions ne contiennent alors que ces flux ; une solution laissée vide est ignorée avec un message |
| `--only-solution <uniquename>` | toutes les solutions. Compile uniquement le fichier zip de cette solution ainsi que les fichiers `flow.json` et les entrées `flows.json` de ses flux |
| `--publisher <uniquename>` / `--publisher-name <text>` / `--publisher-name-fr <text>` | `publisher` / `publisherDisplayName` / `publisherDisplayNameFr` de la solution principale |
| `--prefix <prefix>` / `--option-prefix <n>` | `prefix` / `optionPrefix` de la solution principale |
| `--solution <uniquename>` / `--solution-name <text>` / `--solution-name-fr <text>` | `uniqueName` / `displayName` / `displayNameFr` de la solution principale |
| `--version <a.b.c.d>` | `version` de la solution principale |
| `--out <folder>` | `flows/out` |

Les surcharges modifient uniquement la solution principale ; les solutions supplémentaires conservent leurs valeurs de
`flows/solution.json`. `--only-solution` est le filtre de solution ; `--solution` renomme la solution principale.
Exemple : `uv run python flows/build-all.py --only-solution MyProjectReminders`.

## Livraison

| Commande | Rôle | Prérequis |
|---|---|---|
| `pnpm deploy:dev [--only <étapes>] [--dry-run] [--yes] [--allow-branch]` | déploie le projet dans son environnement dev Dataverse en une seule commande : `schema`, `flows`, `webresources`, `buttons` et `function`, dans cet ordre, en s'arrêtant à la première erreur. Puis `dv:verify`, puis une étiquette locale `deployed/dev/<heure>` (jamais poussée). Les étapes et la connexion viennent de `deploy.config.json` (plus bas). Refuse un arbre modifié, et une branche autre que `main` sauf avec `--allow-branch`. Demande confirmation, en nommant la connexion XrmToolBox et l'organisation pac, sauf avec `--yes`. `--only` prend une liste séparée par des virgules de ces noms d'étapes. `--dry-run` affiche les commandes et la cible, sans rien exécuter. Un nouveau flux se crée une fois dans la fenêtre XrmToolBox (Flows as Code, **Plus**, **Créer de nouveaux flux...**) : la commande ne met à jour que des flux existants. | XrmToolBox CLI, uv, pac (l'organisation affichée), az (fonction seulement) |
| `pnpm version patch\|minor\|major` | définit la version dans `package.json` et crée une étiquette Git `v<version>`. Exécute d'abord la vérification de mise à niveau ci-dessous ; un échec l'arrête. | git |
| `release:upgrade-check` (gabarit uniquement, non envoyé aux projets) | simule la mise à niveau effectuée par un projet : copie la version précédente (étiquette `v*` la plus récente), enregistre son kit comme le fait un projet, le met à jour depuis l'arbre de travail de ce gabarit, puis installe et exécute `pnpm check` sur place. Affiche une ligne par étape ; prend plusieurs minutes. `--keep` conserve son dossier temporaire. | git, uv, Edge |
| `pnpm release` | copie le projet dans un dossier propre, puis y exécute : `pnpm install --frozen-lockfile`, `pnpm check`, les tests navigateur, la compilation. Si tout réussit, écrit `release/<name>-<version>.zip` et `release/<name>-<version>.md` (les notes). Rien n'est compressé si une vérification échoue. | uv, Edge |
| `pnpm release --skip-e2e` | identique sans les tests navigateur | uv |
| `pnpm release --no-check` | zip uniquement ; les notes indiquent qu'il n'a pas été vérifié | |

`pnpm deploy:dev` lit `deploy.config.json` à la racine du projet. Ce fichier est ignoré par Git, parce qu'il nomme votre
environnement : copiez `deploy.config.example.json` et remplissez-le ([Configuration](/docs/fr/internal/guide/8-reference/project/configuration/#deployconfigjson)).

Pousser une étiquette `v*` (`git push --follow-tags`) déclenche `.github/workflows/release.yml` : le flux vérifie que
l'étiquette correspond à `package.json`, exécute `pnpm release` et joint l'archive zip et les notes à une publication GitHub
(GitHub Release). Voir [Produire une version](/docs/fr/internal/guide/6-ship/release/).

## Kit

| Commande | Rôle |
|---|---|
| `pnpm kit:status` | indique quels fichiers du kit vous avez modifiés et les fusions qu'il reste à faire |
| `pnpm kit:push <starter folder> [--dry-run]` | dans un projet : copie les fichiers du kit que vous avez modifiés ou ajoutés dans un clone du gabarit de départ, sans écraser un fichier que le gabarit a aussi modifié (le vôtre va dans `<file>.push-new`). Ne valide rien dans Git. Voir [Renvoyer les modifications du kit](/docs/fr/internal/guide/7-maintain/send-kit-changes-back/). |
| `pnpm kit:push [<starter git url>] --pr [--dry-run]` | comme `kit:push`, mais place les changements sur la branche `kit-push/<project folder>` du dépôt Git du gabarit de départ et ouvre une demande de tirage (nécessite `starterRepo` dans `kit.json`, ou la variable d'environnement `KIT_STARTER_REPO`, lorsqu'aucune URL n'est fournie). Exécutez-la d'abord avec `--dry-run` : seuls les fichiers communs à tous les projets appartiennent au kit (ajoutez le reste à `exclude`). [Renvoyer les modifications du kit](/docs/fr/internal/guide/7-maintain/send-kit-changes-back/). |
| `node tools/kit.mjs hook` | le crochet `pre-push`, à ne pas lancer manuellement : liste les modifications du kit qui manquent au gabarit de départ et, avec `autopush`, les envoie (`"pr"` : une demande de tirage, `true` : un clone local). L'exécuter à la main produit le même effet. |
| `pnpm kit:update <starter folder> [--dry-run] [--base <older starter folder>]` | récupère le kit depuis un gabarit de départ plus récent (un clone ou une archive décompressée) sans perdre vos modifications. `--dry-run` montre ce qui se passerait. `--base`, pour la première mise à niveau seulement : le gabarit à partir duquel le projet a été créé. Voir [Mettre à jour le kit](/docs/fr/internal/guide/7-maintain/update-the-kit/). |

## Variables d'environnement

| Variable | Lue par | Effet |
|---|---|---|
| `DATAVERSE_URL` | `test:dataverse` | environnement à vérifier au lieu de celui actif dans pac |
| `PAC_CONCURRENCY` | tous les outils pac | nombre de processus pac simultanés (6 par défaut) ; réglez à `1` si pac signale des fichiers verrouillés |
| `PW_CHANNEL` | `test:e2e` | canal de navigateur au lieu d'Edge (`msedge`), p. ex. `chrome` |
| `PW_EXECUTABLE_PATH` | `test:e2e` | chemin vers n'importe quel navigateur basé sur Chromium |
| `CI` | `test:e2e` | lorsqu'elle est définie, démarre toujours un nouveau serveur d'aperçu |
| `KIT_STARTER_REPO`, `KIT_STARTER`, `KIT_AUTOPUSH` | `kit:push`, le crochet `pre-push` | URL Git du gabarit de départ, clone local du gabarit de départ, et `pr` / `1` pour envoyer à chaque poussée ; surcharge `kit.json` ([Renvoyer les modifications du kit](/docs/fr/internal/guide/7-maintain/send-kit-changes-back/)) |

Dans PowerShell : `$env:DATAVERSE_URL="https://<org>.crm3.dynamics.com"; pnpm test:dataverse`.

## Commandes pac à utiliser

| Commande | Rôle |
|---|---|
| `pac auth create --environment <url>` | vous connecte à un environnement |
| `pac auth list` / `pac auth select --index <n>` / `pac auth delete --index <n>` | liste, sélectionne ou supprime des profils de connexion |
| `pac org who` | affiche l'utilisateur actif et l'environnement |

## Exemples

Lancez ces commandes depuis le dossier du projet. Les noms et identifiants sont fictifs.

**Lancer une requête enregistrée, et une requête courte en ligne :**

```powershell
pnpm dv:q tools/queries/publishers.xml
pnpm dv:q "<fetch top='5'><entity name='account'><attribute name='name'/></entity></fetch>" --env https://contoso-dev.crm3.dynamics.com
```

**Copier les colonnes et les choix d'une table dans les données simulées, et afficher un bloc `config.ts` :**

```powershell
pnpm dv:pull pidev_callbackrequest --columns pidev_topic,pidev_priority --into tools/preview/mock-data.json
```

`--records 3` copie aussi trois lignes. Vérifiez-les pour des données personnelles avant de valider le fichier.

**Renvoyer des changements du kit au démarreur : d'abord vérifier, ensuite envoyer.** L'exécution avec `--dry-run` liste ce qui serait copié et ne change rien :

```powershell
pnpm kit:push ..\Power-Platform-Starter --dry-run
pnpm kit:push ..\Power-Platform-Starter
```

**Mettre le kit à jour depuis un démarreur plus récent, lors de la première mise à jour :** `--base` nomme le démarreur à partir duquel le projet a été créé.

```powershell
pnpm kit:update ..\Power-Platform-Starter --dry-run --base ..\Power-Platform-Starter-v1.0.0
pnpm kit:update ..\Power-Platform-Starter --base ..\Power-Platform-Starter-v1.0.0
```

**Faire une version.** Lancez d'abord les contrôles, puis la publication, qui copie le projet dans un dossier propre et y construit l'archive :

```powershell
pnpm check
pnpm release
```
