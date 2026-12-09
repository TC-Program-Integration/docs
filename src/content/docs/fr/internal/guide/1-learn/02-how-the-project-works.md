---
title: "Comment fonctionne le projet"
---

> **Pour :** toute personne qui travaille dans ce dépôt. **Lecture :** une fois, après la page sur la plateforme.
> **Résultat :** vous savez quelles sont les différentes parties, pourquoi elles sont découpées ainsi et à quoi sert chaque outil.

Les tâches étape par étape se trouvent dans les guides ([construire une fonctionnalité](/docs/fr/internal/guide/4-build/build-a-feature/)) ; les
formats et options exacts se trouvent dans la [référence](/docs/fr/internal/guide/8-reference/project/commands/).

## Ce que produit un projet

```mermaid
flowchart LR
  ts["Fonctionnalités (TypeScript, React)<br/>src/features/NAME"] -->|"pnpm build"| dist["dist/PREFIX_NAME_*<br/>webresources.links.xml<br/>dist/deploy.json"]
  dist -->|"Web Resources Manager,<br/>Command Buttons"| dv[("Dev")]
  py["Flux (Python)<br/>flows/NAME/flow.py"] -->|"pnpm flows:build"| out["flows/out/KEY/flow.json"]
  out -->|"Flows as Code"| dv
  dv -->|"exportation, importation de solution"| prod[("Prod")]
```

*Deux livrables, chacun poussé vers dev par un outil XrmToolBox, puis déplacé vers prod dans une solution.*

Les **fonctionnalités** (*features*) sont un bouton de barre de commandes et, habituellement, une page de dialogue ; les **flux** sont des flux infonuagiques Power Automate. Tout le reste existe pour écrire ces deux extrants rapidement et en toute sécurité : un
socle partagé, un générateur de squelette, un aperçu local, des tests et des vérifications en lecture seule sur un environnement réel.

## Trois couches de code

```mermaid
flowchart TB
  feat["src/features/NAME<br/>une fonctionnalité : vos tables et colonnes"]
  ui["ui<br/>Composants de formulaire React"]
  core["core<br/>Xrm, API Web, métadonnées, dialogues, sauvegarde<br/>(ne sait rien de vos tables)"]
  xrm(["Xrm et l'API Web Dataverse"])
  feat --> ui
  feat --> core
  ui --> core
  core --> xrm
```

*Les appels de code ne descendent que vers les couches inférieures. Une fonctionnalité ne touche jamais directement à Xrm ni à fetch.*

La règle : **une fonctionnalité n'appelle jamais `Xrm` ni `fetch` directement, et le socle `@core` ne nomme jamais une table
du projet.** Le socle `@core` n'importe pas React non plus : il est identique dans chaque projet et se teste
sans écran. Chaque fonctionnalité réutilise le même code déjà testé pour les colonnes de recherche, les options de choix, les dialogues,
l'annulation en cas d'erreur (*rollback*) et la détection de l'environnement. Lorsque deux fonctionnalités ont besoin du même utilitaire ou élément d'interface, il
descend dans `@core` ou dans le kit UI.

## Une fonctionnalité

`pnpm new:feature` crée un dossier par fonctionnalité, avec un sous-dossier par responsabilité :

| Chemin | Rôle |
|---|---|
| `config.ts` | chaque nom Dataverse utilisé par la fonctionnalité ; le seul endroit où ils sont écrits |
| `schema.ts` | ce que la fonctionnalité s'attend à trouver dans Dataverse, construit à partir de `config.ts` |
| `command/index.ts` | le point d'entrée du bouton de commande |
| `page/` | la boîte de dialogue : `index.tsx` (monte React), `<Name>Page.tsx` (mise en page et état), `fields.ts` (les champs sous forme de données), `page.html`, `page.css` |
| `logic/` | validation et règles métier sous forme de fonctions pures (sans React, sans DOM, sans Xrm) |

Détails : [fichiers d'une fonctionnalité](/docs/fr/internal/guide/8-reference/web-resources/feature-files/). Ce que React peut et ne peut pas faire ici :
[React dans une ressource web](/docs/fr/internal/guide/1-learn/03-react-in-web-resources/).

## Ce qui se passe à l'exécution

```mermaid
sequenceDiagram
  actor U as Utilisateur
  participant F as Formulaire piloté par modèle
  participant C as command.js
  participant P as Page de dialogue (iframe)
  participant D as API Web Dataverse
  U->>F: clique sur la commande
  F->>C: open(formContext)
  C->>P: openRecordDialog(page.html) avec la table et l'id de l'enregistrement
  P->>P: React dessine le formulaire, les listes chargent leurs options depuis les métadonnées
  U->>P: clique sur Enregistrer
  P->>P: checkRequired, puis rules.validate
  alt quelque chose est invalide
    P-->>U: erreurs sous les champs, rien n'est écrit
  else valide
    P->>D: createThen : l'enregistrement, puis les écritures suivantes
    alt une écriture suivante échoue
      P->>D: supprime de nouveau l'enregistrement
      P-->>U: Rien n'a été enregistré, et pourquoi
    else tout réussit
      P-->>U: Enregistré, avec un bouton pour ouvrir l'enregistrement
    end
  end
```

*Un clic, de bout en bout. La page s'exécute sous l'identité de l'utilisateur connecté, avec ses rôles de sécurité.*

La page s'exécute dans un iframe, donc `getXrm()` trouve Xrm sur la page ou sur son parent. L'enregistrement peut comporter
plusieurs écritures, alors `createThen` supprime l'enregistrement créé lorsqu'une écriture suivante échoue : un
enregistrement à moitié sauvegardé n'est jamais laissé derrière.

## Travailler sans Dataverse : le Dataverse simulé

Les ressources web ne s'exécutent qu'à l'intérieur de l'application, donc le projet simule l'application. `tools/preview/mock-xrm.js`
implémente les parties de Xrm utilisées par `@core` sur un fichier JSON et consigne chaque écriture au lieu de
l'enregistrer. Une seule simulation alimente l'aperçu (`pnpm dv:preview`, sur `tools/preview/mock-data.json`,
modifiable librement), les tests unitaires et les tests navigateur (tous deux sur `test/fixtures/mock-data.json`,
fixe). Une page qui fonctionne dans l'aperçu se comporte de la même manière dans les tests. La simulation ne reproduit pas
les rôles de sécurité, les plugiciels, les règles métier ni toute la sémantique des requêtes :
[Dataverse simulé](/docs/fr/internal/guide/8-reference/web-resources/mock-dataverse/).

## Les noms, et les flux en tant que code

La compilation produit `dist/<prefix>_<feature>_<file>`, et chaque fichier est téléversé exactement sous ce
nom, par exemple `pidev_quick_task_page.html`. Une ressource web est un fichier plat (aucun dossier dans
Dataverse) : le fichier source `page.html` utilise de simples références `page.js`/`page.css` et la compilation
les réécrit vers les noms complets des fichiers, tandis que l'aperçu les sert sous leurs noms simples, de sorte qu'une
même source fonctionne aux deux endroits. Le préfixe provient de `webresources.config.mjs` et est injecté à la
compilation ; aucun fichier ne le code en dur.

Les flux sont des fichiers Python (`flows/<name>/flow.py`) écrits avec une petite bibliothèque, `flowkit`. La compilation
vérifie les erreurs que le concepteur n'afficherait qu'à l'exécution (mauvais noms de fonctions d'expression,
crochets ou parenthèses non équilibrés, `items()` hors de sa boucle...) et génère du JSON de flux standard. Voir
[construire un flux](/docs/fr/internal/guide/5-flows/build-a-flow/).

## Le kit partagé

Chaque projet créé à partir du gabarit de départ partage un **kit** avec celui-ci, en trois parties. Le socle (`@core`), le
kit UI (`@ui`) et les constructeurs de schéma (`@schema-dsl`) forment le paquet npm
`@tc-program-integration/power-kit` : une dépendance, installée dans `node_modules`, dont le code source est
le [dépôt power-kit](https://github.com/TC-Program-Integration/power-kit). flowkit, la bibliothèque avec laquelle les flux sont écrits, est le paquet
Python `power-flowkit` (importé comme `flowkit`) : une dépendance dans `pyproject.toml`, installée par `uv sync`, dont le
code source est le [dépôt power-flowkit](https://github.com/TC-Program-Integration/power-flowkit). Le reste est copié dans votre projet : la construction des
flux (`flows/build-all.py`), `tools/`, les utilitaires de test et les configurations (`setup.cmd`, paramètres de lint, de test et de TypeScript, workflows
CI) ; `kit.json` énumère ces fichiers. Vos fonctionnalités, flux, données simulées et paramètres vous appartiennent, pas
au kit.

Les fichiers du kit vivent dans votre projet comme n'importe quel autre fichier, donc vous pouvez les lire et les modifier.
`kit.json` enregistre la version de chacun d'entre eux. `pnpm kit:status` liste les fichiers du kit que vous avez modifiés ;
`pnpm kit:update <starter folder>` importe une version plus récente du gabarit de départ (vos modifications sont conservées, la nouvelle version
est placée à côté sous le nom `<file>.kit-new` pour fusionner, et le paquet passe à la nouvelle version), et
`pnpm kit:push --pr` envoie l'un de vos correctifs du kit vers le gabarit de départ sous forme de demande de tirage (*pull request*). Les correctifs parviennent à chaque projet sans copier de fichiers à la main :
[mettre à jour le kit](/docs/fr/internal/guide/7-maintain/update-the-kit/), [renvoyer les modifications du kit](/docs/fr/internal/guide/7-maintain/send-kit-changes-back/).

## Les outils, et pourquoi chacun existe

**Extrants de compilation.** La compilation remet aux outils XrmToolBox tout ce dont ils ont besoin, afin que rien ne soit saisi
deux fois :

| Fichier | Écrit par | Lu par |
|---|---|---|
| `dist/<prefix>_<feature>_*` | `pnpm build` | Web Resources Manager (les fichiers qu'il téléverse) |
| `webresources.links.xml` | `pnpm build` | Web Resources Manager : quel fichier correspond à quelle ressource web |
| `dist/deploy.json` | `pnpm build` | Command Buttons (les boutons à créer), `pnpm dv:verify` |
| `flows/out/<key>/flow.json`, `flows/out/flows.json` | `pnpm flows:build` | Flows as Code (les flux à pousser), `pnpm dv:verify` |

**Les outils XrmToolBox** poussent uniquement vers dev et test, et refusent la production
([outils XrmToolBox](/docs/fr/internal/guide/8-reference/tools/overview/)) :

| Outil | Existe parce que |
|---|---|
| Web Resources Manager | téléverser et publier des ressources web à la main est lent et source d'erreurs ; il ne pousse que ce qui a changé |
| Command Buttons | un bouton de barre de commandes exige une bibliothèque, une fonction et des paramètres réglés exactement ; il les crée à partir de `dist/deploy.json` |
| Flows as Code | le code du flux reste la source : il pousse `flow.json` dans le flux existant (désactivation, mise à jour, activation), ou crée un nouveau flux depuis son fichier (désactivé) ; son onglet **Runs** affiche chaque exécution et son erreur |

**Les commandes `pnpm dv:*`** lisent Dataverse via pac, connecté sous votre identité. Elles n'écrivent jamais :

| Commande | Répond à |
|---|---|
| `pnpm dv:q` | n'importe quelle requête FetchXML : qu'y a-t-il vraiment dans la table ? |
| `pnpm dv:pull` | les vrais noms et choix d'une table, sous forme d'extrait `config.ts` et de données simulées |
| `pnpm dv:access` | cet utilisateur peut-il travailler ici : rôles, éditeur, solution ? |
| `pnpm dv:verify` | tout ce que la dernière compilation a produit est-il dans l'environnement, et les flux sont-ils activés ? |
| `pnpm test:dataverse` | Dataverse possède-t-il toujours chaque table et colonne que chaque `schema.ts` liste ? |

Les tests hors ligne prouvent que le code concorde avec les données simulées ; ces commandes prouvent que les données simulées concordent avec Dataverse.
Toutes les commandes et options : [commandes](/docs/fr/internal/guide/8-reference/project/commands/).

## Accès

Chaque outil qui atteint Dataverse passe par la Power Platform CLI (pac), connecté avec votre
propre compte. Le dépôt ne voit jamais un mot de passe ni un jeton. Voir
[accès et sécurité](/docs/fr/internal/guide/9-help/access-and-security/).

**Suivant :** [React dans une ressource web](/docs/fr/internal/guide/1-learn/03-react-in-web-resources/) · [Installer et se connecter](/docs/fr/internal/guide/2-set-up/01-install/)
