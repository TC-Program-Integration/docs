---
title: "Construire une fonctionnalité"
---

> **Pour :** ajouter une commande et sa boîte de dialogue à une application pilotée par modèle. **Résultat :** une fonctionnalité testée et compilée avec son bouton de commande décrit, prête à être [déployée](/docs/fr/internal/guide/6-ship/deploy/).

Une fonctionnalité est un dossier dans `src/features/<name>/` : un bouton de la barre de commandes qui ouvre une page de dialogue React. Les étapes ci-dessous forment le parcours complet. L'[exemple complet](#lexemple-complet--visite-de-chantier) exécute chaque étape pour une vraie boîte de dialogue, avec tout son code. Les détails des fichiers se trouvent dans [fichiers de fonctionnalité](/docs/fr/internal/guide/8-reference/web-resources/feature-files/), et les composants de formulaire dans [composants UI](/docs/fr/tools/libraries/power-kit/ui-forms-and-layout/).

```mermaid
flowchart LR
  a["1. Générer le squelette<br/>pnpm new:feature"] --> b["2. Examiner la table<br/>dv:q, dv:pull"]
  b --> c["3. config.ts<br/>schema.ts, données simulées"]
  c --> d["4. Formulaire, règles<br/>page"]
  d --> e["5. Tests"]
  e --> f["6. Bouton<br/>webresources.config.mjs"]
  f --> g["7. pnpm check"]
  g --> h["8. pnpm build"]
  h --> i["9. Déployer"]
  g -.->|"en cas d'échec"| d
```

*Les neuf étapes. Jusqu'à l'étape 9, rien ne change dans Dataverse ; l'étape 2 ne fait que le lire.*

## 1. Créer la fonctionnalité

```powershell
pnpm new:feature site-visit "Site visit"
pnpm test
```

Cela crée `src/features/site-visit/` (une boîte de dialogue fonctionnelle qui crée une tâche liée à l'enregistrement depuis lequel elle est ouverte), `test/unit/site-visit.test.tsx`, `test/e2e/site-visit.spec.ts`, et ajoute `"site-visit"` à `features` dans `webresources.config.mjs`. Tout passe immédiatement.

Démarrez l'aperçu et gardez-le ouvert pendant que vous travaillez :

```powershell
pnpm dev                      # aperçu et documentation, dans un seul terminal
pnpm dv:preview site-visit    # ou l'aperçu seul
```

Ouvrez `http://localhost:5600/?feature=site-visit`. Choisissez un enregistrement source en haut ; la page s'ouvre comme elle le ferait dans la boîte de dialogue. Elle se recharge à chaque enregistrement de fichier. Les écritures apparaissent dans le panneau de journalisation et dans le terminal ; rien n'est envoyé ailleurs.

## 2. Examiner la table réelle

Avant de modifier le code, examinez la table en dev ([lire des données réelles](/docs/fr/internal/guide/4-build/read-real-data/)) :

- son nom logique, son nom d'ensemble d'entités et les colonnes que vous allez écrire :
  `pnpm dv:pull <table> --columns a,b,c` les affiche sous forme de bloc `config.ts` ;
- les options de ses colonnes de choix (`dv:pull` les liste aussi) ;
- dans Power Apps, sur la table : sa colonne de nom principal, et sous **Relations** (**Relationships**), la propriété de navigation de la colonne de recherche vers l'enregistrement source (sensible à la casse).

## 3. Pointer la fonctionnalité vers cette table

1. **`config.ts`** : définissez `target.table`, `target.columns` et `sourceBinding`. Chaque nom Dataverse utilisé par la fonctionnalité est écrit ici et nulle part ailleurs.
2. **`schema.ts`** : il est construit à partir de `config.ts` ; ajoutez les valeurs de choix auxquelles le code se compare, les enregistrements qu'il trouve par nom et les relations N:N par lesquelles il établit des liens.
3. **Données simulées** : ajoutez la table et ses choix à `tools/preview/mock-data.json` (l'aperçu) et `test/fixtures/mock-data.json` (les tests). `pnpm dv:pull ... --into <file>` les écrit pour vous ([format](/docs/fr/internal/guide/8-reference/web-resources/mock-dataverse/#format-du-fichier-de-données)). Ajoutez la table source à `sources` si la boîte de dialogue s'ouvre depuis une table que l'aperçu ne propose pas encore.
4. `pnpm test:dataverse` : vérifie que l'environnement dev possède chaque table et chaque colonne que vous avez nommée.

## 4. Construire le formulaire

1. **`page/fields.ts`** : décrivez les champs avec les constructeurs (`text`, `choice`, `lookup`, `date`, `checkboxes`, ...) : identifiant, libellé, caractère obligatoire, provenance des options.
2. **`logic/rules.ts`** : la validation sous forme de fonction pure qui retourne `{ field, message }`, afin que le message s'affiche sous le bon champ. Passez la date du jour en argument pour qu'un test puisse la fixer.
3. **`page/<Name>Page.tsx`** : disposez les champs avec `Page`, `Section`, `Row` et `<Field name="..." />` ; la page conserve les valeurs, les erreurs et les options chargées dans son état et charge les listes dans un seul effet.
4. Indiquez quels champs ne sont demandés qu'à l'occasion dans **une seule** fonction `isVisible`. Passez-la à `FormContext` (alors `<Field>` n'affiche rien pour un champ masqué) et à `checkRequired` : un champ qui n'est pas affiché n'est jamais obligatoire.
5. Associez les valeurs aux colonnes dans `toPayload()`, le seul endroit où les valeurs rencontrent les noms de colonnes.
6. Placez les écritures subséquentes (liens N:N, enregistrements enfants) dans la fonction de rappel `createThen`, afin qu'un échec supprime l'enregistrement à moitié enregistré.

Essayez chaque règle dans l'aperçu et lisez la charge utile dans le panneau de journalisation.

## 5. Tester la fonctionnalité

Réécrivez les tests générés à mesure que la fonctionnalité évolue : d'abord les règles, puis les chemins de chargement, d'enregistrement et d'échec de la page, puis le parcours principal dans le navigateur. La section [Tester et vérifier](/docs/fr/internal/guide/4-build/test-and-check/) indique ce que chaque test prouve et comment écrire chacun d'eux.

## 6. Décrire le bouton de commande

Ajoutez le bouton à `buttons` dans `webresources.config.mjs` :

```js
  buttons: {
    "site-visit": { label: "Site visit", table: "account" },
  },
```

`label` et `table` sont obligatoires. `location` vaut `"form"` (par défaut) ou `"grid"` ; `function` est la fonction exportée à exécuter (par défaut `open`). Une liste de boutons place la même commande sur plusieurs tables. La compilation vérifie chaque bouton par rapport aux fonctions que `command.js` exporte réellement ([configuration](/docs/fr/internal/guide/8-reference/project/configuration/)).

## 7. Vérifier

```powershell
pnpm check          # formatage, lint, types, tests unitaires avec couverture, flux, documentation
pnpm test:e2e       # les tests navigateur, lorsqu'une page a changé
```

Les mêmes vérifications s'exécutent dans les crochets Git et en intégration continue ([les vérifications](/docs/fr/internal/guide/4-build/test-and-check/02-the-checks/)).

## 8. Compiler

```powershell
pnpm build
```

La commande formate, exécute le linter et vérifie les types, puis génère :

| Sortie | Utilité |
|---|---|
| `dist/<prefix>_<feature>_` | les ressources web : `command.js`, `page.js`, `page.html`, `page.css` |
| `webresources.links.xml` | le Web Resources Manager dans XrmToolBox : quel fichier correspond à quelle ressource web |
| `dist/deploy.json` | l'outil Command Buttons (les boutons de l'étape 6) et `pnpm dv:verify` |

Elle affiche également la **Library** et la **Function** de chaque commande (ici `SiteVisit.open`), ainsi que tout problème lié à `buttons`.

## 9. Déployer

[Déployer](/docs/fr/internal/guide/6-ship/deploy/) envoie les ressources web, crée le bouton et vérifie dev. La première fois, suivez [Déployer votre première solution](/docs/fr/internal/guide/6-ship/deploy/01-first-time/).

## Autres formes

| Besoin | Modification |
|---|---|
| Une commande sans boîte de dialogue | supprimez le dossier `page/` ; la compilation ignore les fichiers manquants |
| Un script de formulaire (OnLoad, OnChange) | exportez les fonctions depuis `command/index.ts` ; enregistrez `<Name>.<function>` sur l'événement du formulaire avec « Passer le contexte d'exécution en tant que premier paramètre » |
| Une boîte de dialogue qui modifie l'enregistrement courant | lisez-le avec `getXrm().WebApi.retrieveRecord`, enregistrez avec `updateRecord` |
| Un composant dont le formulaire a besoin | [Ajouter un composant UI](/docs/fr/internal/guide/4-build/add-a-ui-component/) |

## Erreurs courantes

| Symptôme | Cause |
|---|---|
| La ligne d'état affiche les options d'une liste déroulante, ou « Saved » n'apparaît jamais | un champ utilise un identifiant que le kit utilise déjà (`status`, `save`, `openRecord`, `fillTestData`) |
| L'enregistrement échoue avec une erreur Dataverse nommant une propriété ou une propriété de navigation | la casse de la propriété de navigation de la colonne de recherche est erronée, ou la table source diffère de celle visée par la liaison |
| Un choix affiche « Loading... » indéfiniment, ou aucune option | le nom de colonne est erroné, ou les données simulées n'ont pas d'entrée `"<table>.<column>"` pour ce choix ; la ligne d'état nomme la liste qui a échoué |
| L'enregistrement est bloqué sur un champ que l'utilisateur ne voit pas | le champ est masqué autrement que par `isVisible` ; laissez `isVisible` décider à la fois de ce qui est affiché et de ce qui est obligatoire |
| Le linter signale « React Hook ... has a missing dependency » | ajoutez-la au tableau de dépendances (ou sortez le code de l'effet) ; ne désactivez pas la règle |
| Un test avertit « not wrapped in act(...) » | quelque chose a modifié l'état sans être attendu ; attendez avec `waitFor` ou `findBy...` |
| Un filtre retourne toutes les lignes dans l'aperçu | le simulateur ne prend en charge que `eq` / `ne` joints par `and` ([Dataverse simulé](/docs/fr/internal/guide/8-reference/web-resources/mock-dataverse/)) |
| La compilation avertit à propos de `buttons.<feature>` | la fonctionnalité n'est pas dans `features`, `command.js` n'exporte pas cette fonction, ou `label` ou `table` est manquant |

## L'exemple complet : visite de chantier

Sur le formulaire d'un compte, une commande ouvre une boîte de dialogue qui crée une **Visite de chantier** (*Site visit*) avec ses inspecteurs. Le code est réel : il passe la vérification des types, réussit le linter, et ses tests unitaires et navigateur passent.

1. [Squelette, configuration et schéma](/docs/fr/internal/guide/4-build/build-a-feature/01-scaffold-and-config/)
2. [Règles, champs et assistants de la page](/docs/fr/internal/guide/4-build/build-a-feature/02-rules-fields-page/)
3. [Le composant de page et les données simulées](/docs/fr/internal/guide/4-build/build-a-feature/03-page-and-mock-data/)
4. [Tests](/docs/fr/internal/guide/4-build/build-a-feature/04-tests/)
5. [Bouton et compilation](/docs/fr/internal/guide/4-build/build-a-feature/05-button-and-build/)

Construisez-en ensuite une vous-même : [Votre première fonctionnalité](/docs/fr/internal/guide/3-first-feature/first-feature/).
