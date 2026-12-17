---
title: "Tester et vérifier : les vérifications"
sidebar:
  label: "Les vérifications"
---

> Partie 2 de 2 de [Tester et vérifier](/docs/fr/internal/guide/4-build/test-and-check/). **Pour :** savoir ce qui est vérifié avant qu'une modification n'atteigne Power Platform, comment exécuter les vérifications vous-même et quoi faire lorsque l'une d'elles échoue.

## Les vérifications

| Vérification | Outil | Commande | Ce qu'elle repère |
|---|---|---|---|
| Formatage, web | Prettier (`.prettierrc.json`) | `pnpm format:check` (`pnpm format` corrige) | différences de style ; un format unique pour TypeScript, CSS, HTML, JSON, YAML |
| Lint, web | ESLint, `typescript-eslint` strict + stylistic, avec prise en compte des types | `pnpm lint` (`pnpm lint --fix`) | `any` non sécuritaire, promesses non gérées, conditions inutiles, `==`, code mort |
| Crochets React et accessibilité, web | ESLint avec `eslint-plugin-react-hooks` (incluant les vérifications du compilateur React) et `eslint-plugin-jsx-a11y` | `pnpm lint` | un crochet appelé conditionnellement, un effet avec une dépendance manquante, un état modifié pendant le rendu, un champ sans libellé, un gestionnaire de clic sur un élément non interactif |
| Documentation, web | ESLint avec `eslint-plugin-jsdoc` | `pnpm lint` | une fonction, classe, méthode, interface ou type dans `src/` sans commentaire doc |
| Types, web | `tsc` (strict) | `pnpm type-check` | erreurs de typage dans `src/`, `test/` et les configurations |
| Tests unitaires et de composants | Vitest et Testing Library, couverture par V8 | `pnpm test:coverage` | comportement brisé ; couverture sous le seuil défini dans `vitest.config.mts` |
| Tests navigateur | Playwright | `pnpm test:e2e` | une page qui ne fonctionne plus dans un vrai navigateur |
| Formatage, Python | Black | `pnpm format:flows:check` (`pnpm format:flows` corrige) | différences de style dans `flows/` |
| Lint, Python | Ruff | `pnpm lint:flows` (`pnpm lint:flows --fix`) | importations inutilisées, ordre des importations, bogues probables, simplifications |
| Documentation, Python | Ruff, règles `D` | `pnpm lint:flows` | un module, une classe, une fonction ou une méthode dans `flows/` sans docstring |
| Types, Python | Pyright, strict | `pnpm type-check:flows` | erreurs de typage ; `Any` et les commentaires d'exclusion ne sont pas acceptés |
| Règles des flux | `flowkit.check()` et tests | `pnpm flows:build`, `pnpm test:flows` | un `runAfter` erroné, un nom d'action inconnu, une variable non initialisée ou initialisée à l'intérieur d'une portée, `null()`, une fonction d'expression inconnue, des crochets non appariés, `items()` hors de sa boucle |
| Commandes | `commands.test.ts` | `pnpm test` | un `pnpm <name>` figurant dans la documentation qui n'est pas un script ; un test de flux que `pnpm test:flows` ignorerait (hors du dossier qu'il parcourt, ou dans un dossier sans `__init__.py` ou contenant un tiret dans son nom) |

Prettier et Black ne font que formater. Ils ne peuvent pas savoir qu'une fonction n'a pas de commentaire ; ESLint (web) et Ruff (Python) le vérifient, et ils font échouer la compilation au même titre qu'une erreur de typage.

## Où s'exécutent les vérifications

```mermaid
flowchart TB
  edit["Modifier"] -->|"git commit"| pc["pre-commit<br/>formate et corrige les fichiers indexés"]
  pc --> push["git push"]
  push -->|"crochet pre-push"| chk["pnpm format:check<br/>et pnpm lint"]
  chk --> pr["Demande de tirage"]
  pr --> web["CI : web"]
  pr --> e2e["CI : e2e"]
  pr --> fl["CI : flows"]
  pr --> dc["CI : docs"]
  web --> ok{"CI réussie"}
  e2e --> ok
  fl --> ok
  dc --> ok
  ok -->|"tout est vert"| merge["Fusionner, puis compiler et déployer"]
  ok -->|"un seul est rouge"| edit
```

*Une modification subit des vérifications à la validation, avant l'envoi (formatage et lint), et en CI (toutes). Seule une CI verte peut être fusionnée.*

```powershell
pnpm check
```

Elle est facultative en local. Elle exécute `check:web` (formatage, lint, types, tests avec couverture) et `check:flows` (Black, Ruff, Pyright, tests de flux), soit les mêmes vérifications que l'IC, sauf les tests navigateur. Ajoutez `pnpm test:e2e` lorsqu'une page a changé. Pour corriger ce qui peut l'être automatiquement : `pnpm format`, `pnpm lint --fix`, `pnpm format:flows`, `pnpm lint:flows --fix`.

## Crochets Git

`pnpm install` installe deux crochets Git (simple-git-hooks) :

- **pre-commit** formate et corrige uniquement les fichiers que vous avez indexés (lint-staged), afin qu'une validation ne soit jamais mal formatée.
- **pre-push** exécute `node tools/kit.mjs hook`, puis `pnpm format:check` et `pnpm lint`. Un envoi comportant une
  vérification du formatage ou du lint en échec est arrêté avant de quitter votre poste. Les types, les tests, les
  vérifications de flux et les tests navigateur s'exécutent en CI.

En cas d'urgence, `git push --no-verify` contourne le crochet. La CI s'exécute quand même, et une CI en échec ne peut pas être fusionnée.

## Intégration continue sur GitHub

`.github/workflows/ci.yml` s'exécute à chaque demande de tirage et à chaque envoi sur la branche par défaut :

| Tâche | Exécute |
|---|---|
| `web` | installation avec le fichier de verrouillage, Prettier, ESLint, `tsc`, tests unitaires avec couverture, la compilation ; téléverse `dist/` |
| `e2e` | les tests Playwright dans Chromium ; téléverse le rapport lorsqu'un test échoue |
| `flows` | Black, Ruff, Pyright, les tests de flux, la compilation des flux du projet ; téléverse `flows/out/` |
| `CI passed` | échoue lorsque l'une des tâches ci-dessus a échoué, a été annulée ou a été ignorée |

Autre flux de travail : `release.yml` compile une version lorsqu'une étiquette `v*` est poussée ([Produire une livraison](/docs/fr/internal/guide/6-ship/release/)).
Dependabot et CodeQL sont désactivés : le gabarit de départ n'a pas de `.github/dependabot.yml`, donc aucune demande de tirage de dépendance n'est ouverte, et pas de `codeql.yml`, parce que l'analyse de code dans un dépôt privé nécessite GitHub Code Security. Réajoutez l'un ou l'autre fichier (et listez-le dans `kit.json`) si un projet le souhaite.

### Faire de la CI une barrière (une seule fois, par un administrateur du dépôt)

Dans GitHub : **Settings > Branches > Add branch protection rule** pour `main` :

- Exiger une demande de tirage avant la fusion (*Require a pull request before merging*).
- Exiger la réussite des vérifications d'état (*Require status checks to pass*) et sélectionner **CI passed**.
- Exiger que les branches soient à jour avant la fusion (*Require branches to be up to date before merging*).

Désormais, rien n'atteint la branche à partir de laquelle vos solutions Power Platform sont compilées sans avoir réussi toutes les vérifications.

## Commentaires de documentation

Chaque fonction, classe, méthode, interface et alias de type dans `src/` possède un commentaire doc qui explique à quoi il sert et **quand** l'utiliser. Chaque module, classe, fonction et méthode dans `flows/` possède une docstring.
Les tests n'en ont pas besoin : le nom du test indique déjà ce qu'il vérifie.

```ts
/** The value of a lookup as `{ id, name }`, or null when it is empty. Use it to read, not to write. */
export function readLookup(record: DataRecord, column: string): LookupValue | null {
```

```python
def compose(value: Json, after: RunAfter | None = None) -> Action:
    """Compose: evaluates `value` once and keeps it.

    Later actions read it with @outputs('<name>').
    """
```

Avec des paramètres, nommez chacun dans le commentaire doc (`@param name - ce qu'il représente`) ; ESLint vérifie la correspondance des noms.
Aucun type dans les commentaires TypeScript : la signature les contient déjà.

## Lorsqu'une vérification échoue

| Échec | Action |
|---|---|
| Prettier ou Black | exécutez `pnpm format` ou `pnpm format:flows`, puis validez le résultat |
| `react-hooks/exhaustive-deps` | ajoutez la valeur manquante au tableau de dépendances, ou déplacez le code afin qu'il n'en ait pas besoin |
| `jsx-a11y/*` | donnez au contrôle un libellé ou un rôle, ou utilisez le bon élément (`<button>` pour un clic) |
| `jsdoc/require-jsdoc` ou Ruff `D1xx` | écrivez le commentaire ; ne désactivez pas la règle |
| `no-unsafe-*` ou `no-explicit-any` | donnez un vrai type à la valeur, ou lisez-la comme `unknown` puis affinez son type |
| `no-floating-promises` | utilisez `await`, retournez la promesse ou terminez-la par `.catch(...)` |
| Couverture sous le seuil | ajoutez des tests pour le nouveau code ; relevez le seuil dans `vitest.config.mts` lorsque la couverture augmente |
| Pyright | corrigez le type ; les commentaires d'exclusion ne sont pas acceptés |
| `flowkit.check()` | le message nomme l'action et le problème ; consultez [Écrire les étapes d'un flux](/docs/fr/internal/guide/5-flows/build-a-flow/01-write-the-steps/) |

Ne faites pas taire une règle avec un commentaire (`eslint-disable`, `@ts-ignore`, `# noqa`, `# type: ignore`).
Si une règle est inadaptée pour l'ensemble du projet, modifiez-la dans `eslint.config.mjs` ou `pyproject.toml` dans une demande de tirage dédiée, avec la justification écrite juste à côté.

## Versions

- `typescript` est épinglé à `~6.0` parce que `typescript-eslint` prend en charge une plage donnée de versions de TypeScript. Lorsqu'une nouvelle version de `typescript-eslint` prend en charge la suivante, mettez à jour les deux ensemble.
- Les outils Python figurent dans `pyproject.toml` et sont verrouillés dans `uv.lock` ; les outils web figurent dans `package.json` et `pnpm-lock.yaml`. La CI installe depuis les fichiers de verrouillage (`--frozen-lockfile`, `--frozen`), afin de compiler exactement ce que vous avez testé.

---

**Précédent :** [1. Écrire des tests](/docs/fr/internal/guide/4-build/test-and-check/01-write-tests/)
