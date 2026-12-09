---
title: "Démarrer un nouveau projet"
---

> **Pour :** la personne qui crée un nouveau projet à partir du gabarit de départ. **Prérequis :** un ordinateur portable configuré selon
> [l'installation](/docs/fr/internal/guide/2-set-up/01-install/) et un accès à l'environnement dev. **Résultat :** un projet qui vous est
> propre, lié au kit du gabarit de départ, vert sur toutes les vérifications et avec votre accès en dev confirmé.
> Une fois par projet.

```mermaid
flowchart LR
  a["1. Éditeur, préfixe,<br/>solution dans dev"] --> b["2. Récupérer le gabarit<br/>zip de version ou clone"]
  b --> c["3. setup.cmd,<br/>enregistrer le kit"]
  c --> d["4. Vos paramètres<br/>nom, préfixe, solution"]
  d --> e["5. Premier passage vert<br/>+ pnpm dv:access"]
  e --> f["6. Fonctionnalité d'exemple,<br/>git"]
```

*Les six étapes ci-dessous.*

## 1. Choisir l'éditeur et créer la solution dans dev

Chaque composant que vous ajoutez à Dataverse appartient à un **éditeur** (*publisher*), dont le **préfixe** commence chaque
nom personnalisé (`pidev_...`). Utilisez l'éditeur existant de votre équipe lorsqu'il y en a un :

```powershell
pnpm dv:q tools/queries/publishers.xml
```

(Exécutez-la depuis n'importe quel projet créé à partir du gabarit de départ, ou après l'étape 3.) Notez le
`uniquename` de l'éditeur (sans espaces), son `customizationprefix` et son `customizationoptionvalueprefix`. S'il n'y en a
aucun, créez-en un avec la solution ci-dessous (**Nouvel éditeur** / *New publisher* : nom complet, nom, un préfixe de 2 à
8 caractères minuscules, un préfixe de valeur de choix).

Créez ensuite la solution du projet dans **dev** :

1. [https://make.powerapps.com](https://make.powerapps.com) → choisissez l'environnement dev (en haut à droite) → **Solutions** →
   **Nouvelle solution** (*New solution*).
2. Un nom complet et un nom (par exemple `SiteVisits`), l'éditeur ci-dessus, version `1.0.0.0`.
3. Créez-la. Chaque table, colonne, ressource web et flux du projet va dans cette solution.

## 2. Récupérer le gabarit de départ

Vous avez besoin de deux dossiers côte à côte : **le gabarit de départ**, conservé intact (les mises à jour ultérieures du kit en
proviendront), et **votre projet**, qui en est une copie.

| Depuis | Action |
|---|---|
| l'archive zip de version du gabarit de départ (sur sa page GitHub Releases ; demandez le lien à votre mentor) | décompressez-la dans `..\pp-starter-react`, puis copiez ce dossier vers `..\my-project` |
| un clone du dépôt du gabarit de départ | `git clone <starter repository> pp-starter-react`, puis copiez-le sans son historique git : `robocopy pp-starter-react my-project /E /XD .git` |

L'archive zip de version a passé toutes les vérifications (`pnpm release`), donc privilégiez-la. Gardez le projet hors
de OneDrive et hors des chemins contenant `(` `)`.

## 3. Installer et enregistrer le kit

Dans le dossier du projet, avant de modifier tout fichier :

```powershell
.\setup.cmd                              # paquets et tests hors ligne, comme dans l'installation
pnpm kit:update ..\pp-starter-react      # enregistre la version du kit dont part votre projet
pnpm kit:status                          # "Kit <version> from pp-starter-react. 0 kit file(s) differ from it"
```

Le **kit** est la partie que chaque projet partage avec le gabarit de départ : les paquets `@tc-program-integration/power-kit` (npm) et
`power-flowkit` (PyPI), dont les sources sont les dépôts [power-kit](https://github.com/TC-Program-Integration/power-kit) et [power-flowkit](https://github.com/TC-Program-Integration/power-flowkit), puis `tools/`, la construction des flux, les utilitaires de test et les configurations. `kit.json` en dresse la liste. Votre projet
conserve sa propre copie de ces fichiers, et `kit.json` enregistre la version de chacun d'entre eux, de sorte qu'un
`pnpm kit:update` ultérieur importe les correctifs du gabarit de départ sans perdre vos modifications. C'est pourquoi cette
première mise à jour s'exécute avant toute modification : elle ne fait qu'enregistrer et ne change rien. Mises à jour ultérieures :
[mettre à jour le kit](/docs/fr/internal/guide/7-maintain/update-the-kit/). À quoi sert le kit :
[comment fonctionne le projet](/docs/fr/internal/guide/1-learn/02-how-the-project-works/#le-kit-partagé).

Dans l'autre sens, un fichier du kit que vous corrigez dans votre projet peut retourner vers le gabarit de départ sous forme de demande de tirage (*pull request*)
(`pnpm kit:push --pr`, éventuellement depuis un crochet `pre-push`). Configurez-le et listez les fichiers qui n'appartiennent qu'à
vous sous `exclude`, avec [renvoyer les modifications du kit](/docs/fr/internal/guide/7-maintain/send-kit-changes-back/).

## 4. Vos paramètres

Un `flows/solution.json` avec les réglages remplis (noms fictifs) :

```json
{
  "uniqueName": "pidev_callbacks",
  "displayName": "Callbacks",
  "publisher": "pidev_publisher",
  "publisherDisplayName": "Example publisher",
  "prefix": "pidev",
  "optionPrefix": 10000,
  "version": "1.0.0.0"
}
```


| Fichier | Définir |
|---|---|
| `package.json` | `name` et `description` |
| `webresources.config.mjs` | `prefix` : le préfixe de l'éditeur |
| `flows/solution.json` | `uniqueName` et `displayName` (la solution de l'étape 1), `publisher` (le **nom unique** de l'éditeur), `publisherDisplayName`, `prefix`, `optionPrefix` |

Chaque paramètre est décrit dans [configuration](/docs/fr/internal/guide/8-reference/project/configuration/).

## 5. Première exécution verte et votre accès

Connectez-vous à dev si ce n'est pas encore fait ([installation, étape 3](/docs/fr/internal/guide/2-set-up/01-install/#3-se-connecter-à-dataverse-avec-pac)), puis :

```powershell
pnpm check              # formatage, lint, types, tests, vérifications de flux, compilation de la documentation
pnpm test:dataverse     # les tables de la fonctionnalité d'exemple existent dans dev
pnpm build              # dist/, webresources.links.xml, dist/deploy.json
pnpm dv:access          # votre utilisateur, vos rôles, l'éditeur et la solution
```

`pnpm dv:access` lit dev par l'entremise de pac et affiche une ligne par vérification : `ok`, `NO`, ou `?` lorsqu'il n'a pas pu lire (la ligne précise pourquoi). Il liste également vos équipes.

| Vérification | Correctif lorsqu'il indique NO |
|---|---|
| votre utilisateur existe et est activé | demandez à l'administrateur de l'environnement de vous ajouter |
| vous avez **System Customizer** (directement ou par une équipe) | demandez le rôle à l'administrateur ; autres rôles : `--roles "System Customizer,Basic User"` |
| l'éditeur portant votre `prefix` existe | vérifiez `prefix` dans `webresources.config.mjs` (étape 4) |
| la solution nommée dans `flows/solution.json` existe | vérifiez `uniqueName` (étape 4), ou créez la solution (étape 1) |

Tout cela passe avant que vous n'écriviez la moindre ligne de code ; sinon, consultez le
[dépannage](/docs/fr/internal/guide/9-help/troubleshooting/). Vérifier l'accès de quelqu'un d'autre :
[déployer, avant de commencer](/docs/fr/internal/guide/6-ship/deploy/#avant-de-commencer).

## 6. La fonctionnalité d'exemple et git

`quick-task` est une fonctionnalité fonctionnelle : une commande qui ouvre une boîte de dialogue React créant une tâche concernant
l'enregistrement courant. Sa page comporte aussi une « Vitrine des composants » (*Component showcase*) sous le formulaire, qui présente chaque
composant du kit UI avec des données d'exemple. Lisez-la une fois (son fichier `config.ts`, puis `QuickTaskPage.tsx`), puis
gardez-la comme référence ou supprimez-la :

- supprimez `src/features/quick-task/`, `test/unit/quick-task.test.tsx`, `test/e2e/quick-task.spec.ts` ;
- retirez `"quick-task"` de `features` et de `buttons` dans `webresources.config.mjs`.

Le dossier `flows/examples/` n'est jamais compilé par défaut et peut rester.

Placez le projet sous contrôle de version :

```powershell
git init
pnpm install            # maintenant qu'il y a un dossier .git, ceci installe les crochets git
git add .
git commit -m "Start from the Power Platform starter"
```

Les crochets s'exécutent sur votre ordinateur : avant un commit, les fichiers indexés sont formatés et lintés ; avant un
push, `pnpm check` s'exécute. La CI exécute les mêmes vérifications à chaque push
([tester et vérifier](/docs/fr/internal/guide/4-build/test-and-check/)). `.gitignore` exclut déjà `node_modules/`,
les sorties de compilation (`dist/`, `flows/out/`), les résultats de tests et les fichiers écrits par setup.

**Suivant :** [votre première fonctionnalité](/docs/fr/internal/guide/3-first-feature/first-feature/) · [construire une fonctionnalité](/docs/fr/internal/guide/4-build/build-a-feature/) ·
[déployer votre première solution](/docs/fr/internal/guide/6-ship/deploy/01-first-time/)
