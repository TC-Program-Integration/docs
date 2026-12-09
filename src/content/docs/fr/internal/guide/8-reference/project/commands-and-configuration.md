---
title: "Commandes, configuration et conventions"
---

> **Pour :** consulter la liste exhaustive des commandes CLI, les options des fichiers de configuration, les règles de codage vérifiées par CI et le glossaire.
> **Résultat :** aucune hésitation sur un drapeau, une clé JSON ou une convention du dépôt.

## 1. Commandes `pnpm`

| Commande | Rôle |
|---|---|
| `pnpm dev` | Lance en parallèle l'aperçu local (`localhost:5600`) et la documentation (`localhost:5173`). Les tests unitaires se lancent avec `pnpm test` ou `pnpm test:watch` |
| `pnpm build` | Compile toutes les fonctionnalités dans `dist/`, écrit `dist/deploy.json` et `webresources.links.xml` |
| `pnpm new:feature <kebab> "<Titre>"` | Génère une nouvelle fonctionnalité bilingue dans `src/features/<kebab>/` avec son bouton et son test unitaire |
| `pnpm dv:preview [feature]` | Ouvre le serveur d'aperçu local sur données simulées (`?lang=fr` ou sélecteur **Français (1036)** pris en charge) |
| `pnpm schema:build` | Valide `schema/` et écrit `dist/schema.json` pour Schema as Code ([commandes](/docs/fr/internal/guide/8-reference/project/commands/)) |
| `pnpm flows:build` | Compile tous les flux Python vers `flows/out/` (`--solution-name-fr`, `--publisher-name-fr` pris en charge par `flows/build-all.py`) |
| `pnpm check` | Exécute `check:web` (Prettier, ESLint, TypeScript, couverture Vitest) et `check:flows` (Black, Ruff, Pyright, tests des flux). La liste complète est dans [commandes](/docs/fr/internal/guide/8-reference/project/commands/) |
| `pnpm check:all` | Exécute `pnpm check` suivi des tests navigateur Playwright (`pnpm test:e2e`) |
| `pnpm dv:q` / `dv:access` / `dv:pull` / `dv:verify` | Commandes Dataverse en lecture seule via `pac` (voir aussi `pac org who`) |
| `pnpm dv:pull` | Extrait des lignes et options (`1033` + `1036`) depuis Dataverse vers un format prêt pour `mock-data.json` |
| `pnpm dv:verify` | Vérifie en lecture seule que l'environnement dev contient les artefacts compilés dans `dist/` |
| `pnpm kit:update` / `kit:push` | Met à jour le kit partagé depuis le gabarit ou propose un correctif en amont |
| `pnpm release` | Produit l'archive `.zip` officielle et les notes de version après exécution de tous les contrôles |

## 2. Fichiers de configuration

| Fichier | Clés principales |
|---|---|
| `webresources.config.mjs` | `prefix`, `features` et `buttons` (`feature`, `label`, `labelFr`, `table`, `location`, `function`) ; détails dans [configuration](/docs/fr/internal/guide/8-reference/project/configuration/#webresourcesconfigmjs) |
| `flows/solution.json` | `uniqueName`, `displayName`, `displayNameFr`, `publisher`, `publisherDisplayName`, `publisherDisplayNameFr`, `prefix`, `optionPrefix`, `version` ; détails dans [configuration](/docs/fr/internal/guide/8-reference/project/configuration/#flowssolutionjson) |
| `kit.json` | Liste des fichiers et dossiers synchronisés par `pnpm kit:update` et `pnpm kit:push` |
| `dist/deploy.json` | Manifeste généré par `pnpm build` consommé par **Command Buttons** (incluant `labelFr` et `tooltipFr`) |

## 3. Conventions vérifiées automatiquement

- **175 lignes maximum** par fichier de code, de test, d'outil ou de flux (`.md` et `.json` exclus).
- **Documentation du code obligatoire** : JSDoc `/** ... */` sur chaque fonction, classe, méthode, interface et type dans `src/` ; docstring Python sur chaque module, classe, fonction et méthode dans `flows/`.
- **Typage strict** : aucun `any` en TypeScript ni `Any` en Python ; aucun commentaire désactivant un vérificateur (`eslint-disable`, `ts-ignore`, `noqa`, `type: ignore`).
- **Frontières d'architecture** : aucun import de React ou `@ui` dans `core/` ; aucun `style=\{\}`, `innerHTML` ou `document.createElement` dans `src/`.

## 4. Glossaire bilingue

| Anglais | Français | Code / constante associée |
|---|---|---|
| Model-driven app | Application pilotée par modèle | Power Apps / `Xrm` |
| Web resource | Ressource web | `dist/<prefix>_/...` |
| Command bar button | Bouton de barre de commandes | `buttons` (`label` / `labelFr`) |
| Choice / Picklist | Choix / Liste déroulante | `Metadata.columnOptions`, `globalChoice` |
| Lookup | Recherche (clé étrangère) | `Metadata.recordOptions`, `@odata.bind` |
| Environment variable | Variable d'environnement | `EnvironmentVariable` (`display_name_fr`) |
| Language ID (LCID) | Identifiant de langue | `1033` (`ENGLISH_LANGUAGE_ID`), `1036` (`FRENCH_LANGUAGE_ID`) |
