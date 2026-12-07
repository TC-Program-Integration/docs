---
title: "Produire une version"
---

> **Pour :** transmettre le projet à quelqu'un (un nouvel étudiant, une autre équipe, un réviseur) sous forme d'archive zip
> dont le fonctionnement est vérifié. **Prérequis :** le projet installé (`setup.cmd`), `uv`, et un navigateur pour les tests
> navigateur. **Résultat :** `release/<name>-<version>.zip` et ses notes de version.

Une livraison de version concerne le code, pas un déploiement : Dataverse reçoit le travail par [importation de solution](/docs/fr/guide/6-ship/deploy/#7-prod).
Ne compressez jamais le dossier à la main : `pnpm release` vérifie le projet de la façon exacte dont un nouveau coéquipier le recevrait,
et ne génère le fichier zip que lorsque tout réussit.

```mermaid
flowchart LR
  v["pnpm version minor<br/>1.0.0 à 1.1.0"] --> r["pnpm release"]
  r --> copy["copie propre<br/>dans un dossier temporaire"]
  copy --> c["installation, pnpm check,<br/>tests navigateur, compilation"]
  c -->|"tout réussit"| z["release/NAME-1.1.0.zip<br/>et notes de version"]
  c -->|"un échoue"| stop["rien n'est archivé"]
```

*Ce qu'accomplit une livraison de version.*

## 1. Choisir le numéro de version

La version est celle inscrite dans `package.json`. Modifiez-la avec `pnpm`, qui crée aussi le commit et l'étiquette dans Git
(la copie de travail doit être propre) :

```powershell
pnpm version patch     # 1.0.0 -> 1.0.1 : correctifs seulement
pnpm version minor     # 1.0.0 -> 1.1.0 : ajout d'une nouveauté
pnpm version major     # 1.0.0 -> 2.0.0 : changement nécessitant une adaptation
```

`pnpm version` lance d'abord la vérification de mise à niveau du gabarit de départ (plusieurs minutes) : elle simule la mise à jour
d'un projet créé à partir de la version précédente et bloque le changement de version si elle échoue. En cas
d'urgence, `pnpm version patch --ignore-scripts` la saute (l'étiquette est créée, mais rien n'est vérifié).

## 2. Livrer la version

```powershell
pnpm release              # toutes les vérifications, les tests navigateur et la compilation
pnpm release --skip-e2e   # lorsqu'aucun navigateur ne peut exécuter les tests navigateur
pnpm release --no-check   # zip seulement ; les notes indiquent qu'aucune vérification n'a eu lieu
```

La commande copie les fichiers du projet dans un dossier temporaire et y exécute, l'une après l'autre :

| Étape | Commande |
|---|---|
| Installation | `pnpm install --frozen-lockfile` |
| Toutes les vérifications | `pnpm check` (formatage, lint, types, tests avec couverture, vérifications des flux, compilation de la doc) |
| Tests navigateur | `pnpm test:e2e` (ignorés avec `--skip-e2e`) |
| Compilation | `node tools/build.mjs` |

Vous obtenez deux fichiers dans `release/` (Git ignore ce dossier) :

| Fichier | Contenu |
|---|---|
| `<name>-<version>.zip` | le projet dans un dossier `<name>/`, plus `RELEASE.md` (les notes) |
| `<name>-<version>.md` | les notes : date, commit (avec « + uncommitted changes » si des fichiers en diffèrent), nombre de fichiers et durée de chaque étape |

Les fichiers du projet correspondent à ceux suivis par Git, plus les nouveaux fichiers non ignorés par Git. Jamais `node_modules`,
`dist`, `.venv`, `site`, `release`, les dossiers `out` ou les résultats de tests. Sans Git (une copie décompressée), elle
inclut tous les fichiers sauf ces dossiers et les fichiers `*.log`.

## 3. Ou laisser GitHub s'en charger

Lorsque le projet est hébergé sur un dépôt GitHub, poussez l'étiquette créée par `pnpm version` :

```powershell
git push --follow-tags
```

Le workflow **Release** (`.github/workflows/release.yml`) s'exécute à chaque étiquette `v*` poussée, sur une machine Linux
vierge :

1. vérifie que l'étiquette correspond à `package.json` (`v1.1.0` pour `1.1.0`), et s'arrête sinon ;
2. exécute `pnpm install --frozen-lockfile`, puis installe Chromium pour les tests navigateur ;
3. exécute `pnpm release` ;
4. publie une *GitHub Release* portant le nom de l'étiquette, avec le zip en pièce jointe et les notes en description.

Il dispose de 30 minutes. S'il échoue, le journal d'exécution montre l'étape en cause ; corrigez-la, puis créez une nouvelle version (`pnpm version patch`)
et poussez-la.

## 4. Dans le gabarit de départ : publier les paquets du kit

Le gabarit de départ publie deux paquets : le socle (`@core`), le kit d'interface (`@ui`) et les constructeurs de schéma
(`@schema-dsl`) forment le paquet npm `@tc-program-integration/power-kit` (`packages/power-kit/`), et flowkit est le paquet
Python `power-flowkit` (`packages/flowkit/`). `pnpm version` leur attribue la version du gabarit de départ, de sorte que le kit
et les paquets partagent le même numéro.

GitHub les publie : lorsque le workflow Release réussit sur l'étiquette, le workflow **Publish packages**
(`.github/workflows/publish-packages.yml`) publie les deux, par publication de confiance (*trusted publishing*) : npm et
PyPI font confiance à ce workflow du dépôt du gabarit de départ, si bien qu'aucun jeton n'est conservé. Vérifiez-les
quelques minutes après l'envoi :

```powershell
npm view @tc-program-integration/power-kit version
(irm https://pypi.org/pypi/power-flowkit/json).info.version
```

Une version déjà publiée est ignorée, de sorte que le workflow peut être relancé (Actions > Publish packages > Run
workflow, sur l'étiquette). Si GitHub ne peut pas publier, une personne responsable peut publier depuis son poste
(`npm login` avec validation en deux étapes ; un jeton d'API PyPI) :

```powershell
pnpm --filter @tc-program-integration/power-kit publish
uv build --package power-flowkit --clear -o packages/flowkit/dist
uv publish packages/flowkit/dist/*
```

Les paquets sont publics : comme cette documentation, ils ne renferment aucune adresse d'environnement, aucun identifiant, aucun nom ni aucune clé.
Publiez-les avant que les projets exécutent `pnpm kit:update`, puisque leurs `pnpm install` et `uv sync` téléchargent cette version.
Une version publiée ne peut pas être modifiée : tout correctif exige une nouvelle version.

## En cas d'échec

L'étape défaillante affiche sa sortie, puis `... failed. Nothing was zipped.` Exécutez la même commande dans
votre projet (`pnpm check`, `pnpm test:e2e`), corrigez le problème, puis relancez `pnpm release`. Une erreur qui survient
uniquement dans la copie propre signifie habituellement qu'un fichier n'est pas suivi dans Git, ou que `pnpm-lock.yaml` ne correspond
pas à `package.json` : `git status` révèle le premier cas, `pnpm install` corrige le second.

**Suivant :** les projets créés à partir de ce gabarit adoptent sa nouvelle version avec
[mettre à jour le kit](/docs/fr/guide/7-maintain/update-the-kit/).
