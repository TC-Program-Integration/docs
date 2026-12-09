---
title: "Commencer ici"
---

> **Pour :** toute l'équipe du projet, dès le premier jour et chaque jour suivant. **Résultat :** vous savez
> ce que vous allez construire, la boucle que vous allez répéter et quelle page répond à quelle question.

:::note[Un seul site pour le guide et les outils]
Ce guide est partagé par tous les projets bâtis avec le Power Platform Starter, aux côtés de la documentation des [Outils libres](/docs/fr/tools/) (`power-kit`, `power-flowkit` et CLI/greffons XrmToolBox). Choisissez un sujet en haut de la barre latérale. Pour modifier une page, consultez [Rédiger la documentation](/docs/fr/internal/guide/7-maintain/write-the-docs/).
:::

## Ce que vous construisez

Vous ajoutez des fonctionnalités à une **application pilotée par modèle** dans Power Apps :

- **Fonctionnalités** : un bouton de barre de commandes qui ouvre une boîte de dialogue, écrite en TypeScript et React, compilée
  en ressources web ordinaires.
- **Flux** : des flux infonuagiques Power Automate, écrits en Python avec `flowkit` et compilés en JSON de flux.

Les deux sont écrits, prévisualisés et testés sur votre ordinateur portable avec des données simulées, puis poussés vers
l'environnement **dev** à l'aide de trois outils XrmToolBox, et déplacés vers **prod** dans une solution.

## La boucle quotidienne

```mermaid
flowchart TB
  code["1. Coder<br/>pnpm new:feature, pnpm dev<br/>(aperçu sur données simulées)"]
  check["2. Vérifier<br/>pnpm check, crochets git, CI"]
  build["3. Compiler<br/>pnpm build : dist/, webresources.links.xml, dist/deploy.json<br/>pnpm flows:build : flows/out/*/flow.json"]
  push["4. Pousser vers dev (XrmToolBox)<br/>Web Resources Manager : ressources web<br/>Command Buttons : boutons<br/>Flows as Code : flux"]
  verify["5. Valider<br/>pnpm dv:verify<br/>Onglet Runs de Flows as Code"]
  prod["6. Prod<br/>exporter la solution, l'importer"]
  deliver["7. Livrer<br/>pnpm release (zip + notes)"]
  code --> check --> build --> push --> verify
  verify -->|"quelque chose à corriger"| code
  verify -->|"prêt"| prod --> deliver
```

*Les étapes 1 à 5 se répètent plusieurs fois par jour. Les étapes 6 et 7 ont lieu lorsqu'un lot de travail est terminé.*

Chaque outil qui lit Dataverse passe par pac, connecté sous votre identité, et ne fait que lire. Les
outils XrmToolBox ne poussent que vers dev et test et refusent la production. Ne contournez jamais une connexion
ou un blocage d'accès conditionnel : consultez [accès et sécurité](/docs/fr/internal/guide/9-help/access-and-security/).

## Par où commencer

Lisez les parties dans cet ordre la première fois :

| Étape | Partie | Ce que vous obtenez |
|---|---|---|
| 1 | [Apprendre](/docs/fr/internal/guide/1-learn/01-power-platform/) | Power Platform pour développeurs web, comment fonctionne le projet, React dans une ressource web |
| 2 | [Installation](/docs/fr/internal/guide/2-set-up/01-install/) | les outils sur votre ordinateur portable, pac connecté ; puis [un nouveau projet](/docs/fr/internal/guide/2-set-up/02-start-a-new-project/) si c'est vous qui le créez |
| 3 | [Votre première fonctionnalité](/docs/fr/internal/guide/3-first-feature/first-feature/) | une petite fonctionnalité et un flux construits seuls, vérifiés par `pnpm first-feature:check` |
| 4 | [Construire](/docs/fr/internal/guide/4-build/build-a-feature/) | fonctionnalités, vraies données, composants UI, tests |
| 5 | [Flux](/docs/fr/internal/guide/5-flows/build-a-flow/) | flux en tant que code et les modèles qu'ils utilisent |
| 6 | [Livrer](/docs/fr/internal/guide/6-ship/deploy/) | dev, validation, prod, exécutions de flux échouées, livraisons |
| 7 | [Maintenir](/docs/fr/internal/guide/7-maintain/update-the-kit/) | récupérer le kit plus récent du gabarit de départ, publier la documentation |

La [référence](/docs/fr/internal/guide/8-reference/) contient les formats et options exacts ; l'[aide](/docs/fr/internal/guide/9-help/troubleshooting/)
sert lorsque vous êtes bloqué.

## Je veux...

| ... | Lire |
|---|---|
| comprendre Power Platform en tant que développeur web | [Power Platform pour développeurs web](/docs/fr/internal/guide/1-learn/01-power-platform/) |
| comprendre comment ce dépôt est bâti et à quoi sert chaque outil | [Comment fonctionne le projet](/docs/fr/internal/guide/1-learn/02-how-the-project-works/) |
| savoir ce que React peut et ne peut pas faire dans une ressource web | [React dans une ressource web](/docs/fr/internal/guide/1-learn/03-react-in-web-resources/) |
| configurer mon ordinateur portable et me connecter | [Installer et se connecter](/docs/fr/internal/guide/2-set-up/01-install/) |
| découvrir ce qui ne fonctionne pas dans mon installation | [Installer et se connecter : le diagnostic](/docs/fr/internal/guide/2-set-up/01-install/#quelque-chose-ne-va-pas--exécutez-le-diagnostic) |
| installer les outils XrmToolBox | [Installer et se connecter : XrmToolBox](/docs/fr/internal/guide/2-set-up/01-install/#2-installer-xrmtoolbox-et-les-outils-de-léquipe) |
| démarrer un nouveau projet à partir du gabarit de départ | [Démarrer un nouveau projet](/docs/fr/internal/guide/2-set-up/02-start-a-new-project/) |
| prouver que je suis prêt pour une vraie tâche | [Votre première fonctionnalité](/docs/fr/internal/guide/3-first-feature/first-feature/) |
| ajouter un bouton de commande et une boîte de dialogue | [Construire une fonctionnalité](/docs/fr/internal/guide/4-build/build-a-feature/) |
| consulter les vraies tables et données | [Lire les vraies données](/docs/fr/internal/guide/4-build/read-real-data/) |
| ajouter un composant de formulaire | [Ajouter un composant UI](/docs/fr/internal/guide/4-build/add-a-ui-component/) |
| tester ce que j'ai écrit et exécuter les vérifications de la CI | [Tester et vérifier](/docs/fr/internal/guide/4-build/test-and-check/) |
| ajouter un flux Power Automate | [Construire un flux](/docs/fr/internal/guide/5-flows/build-a-flow/) |
| trouver le bon bloc de flux | [Modèles de flux](/docs/fr/internal/guide/5-flows/flow-patterns/) |
| écrire une expression de flux | [Expressions de flux](/docs/fr/tools/libraries/power-flowkit/expressions-and-checks/) |
| déployer pour la première fois | [Déployer votre première solution](/docs/fr/internal/guide/6-ship/deploy/01-first-time/) |
| mettre mon travail en dev et en prod | [Déployer](/docs/fr/internal/guide/6-ship/deploy/) |
| vérifier que dev contient ce que j'ai compilé | [Déployer : valider](/docs/fr/internal/guide/6-ship/deploy/#5-vérifier) |
| savoir pourquoi quelqu'un ne peut pas travailler en dev | [Déployer : avant de commencer](/docs/fr/internal/guide/6-ship/deploy/#avant-de-commencer) (`pnpm dv:access`) |
| voir pourquoi une exécution de flux a échoué | [Lorsqu'un flux échoue](/docs/fr/internal/guide/6-ship/when-a-flow-fails/) |
| remettre le projet sous forme d'archive zip vérifiée | [Produire une livraison](/docs/fr/internal/guide/6-ship/release/) |
| intégrer les nouveaux outils du gabarit de départ dans mon projet | [Mettre à jour le kit](/docs/fr/internal/guide/7-maintain/update-the-kit/) |
| lire la documentation sous forme de site web ou la modifier | [Rédiger la documentation](/docs/fr/internal/guide/7-maintain/write-the-docs/) |
| trouver une commande, une option ou une variable d'environnement | [Commandes](/docs/fr/internal/guide/8-reference/project/commands/) |
| savoir ce que contient un fichier de configuration | [Configuration](/docs/fr/internal/guide/8-reference/project/configuration/) |
| savoir ce que chaque outil XrmToolBox lit dans le projet | [Outils XrmToolBox](/docs/fr/internal/guide/8-reference/tools/overview/) |
| utiliser une fonction de base ou un composant de formulaire | [API Core](/docs/fr/tools/libraries/power-kit/core-api/), [Composants UI](/docs/fr/tools/libraries/power-kit/ui-forms-and-layout/), [listes, tableaux, graphiques, dialogues et onglets](/docs/fr/tools/libraries/power-kit/ui-data-and-dialogs/) |
| savoir ce qui va dans config.ts, schema.ts, ... | [Fichiers d'une fonctionnalité](/docs/fr/internal/guide/8-reference/web-resources/feature-files/) |
| modifier les données simulées ou utiliser les utilitaires de test | [Dataverse simulé](/docs/fr/internal/guide/8-reference/web-resources/mock-dataverse/) |
| utiliser un utilitaire flowkit | [flowkit](/docs/fr/tools/libraries/power-flowkit/) |
| vérifier les règles avant une revue de code | [Conventions](/docs/fr/internal/guide/8-reference/project/conventions/) |
| comprendre un terme | [Glossaire](/docs/fr/internal/guide/8-reference/project/glossary/) |
| corriger une erreur | [Dépannage](/docs/fr/internal/guide/9-help/troubleshooting/) |
| connaître les accès nécessaires et ce qu'il ne faut pas faire | [Accès et sécurité](/docs/fr/internal/guide/9-help/access-and-security/) |

## Garder la documentation exacte

- Toute modification qui ajoute une commande, une option, un paramètre ou une fonction met à jour sa page de référence dans le
  même commit.
- Un fait figure sur une seule page. Ailleurs, faites un lien vers celle-ci.
- Lorsque vous avez dû poser une question à quelqu'un, la réponse a sa place ici.
- Les diagrammes sont en [Mermaid](https://mermaid.js.org) dans un bloc délimité (` ```mermaid `), afin d'être
  sous forme de texte, révisés dans git et dessinés par le site. Gardez-les petits, étiquetez les flèches et indiquez dans une
  légende ce qu'il faut en retenir. Le site charge Mermaid depuis un CDN, donc l'affichage nécessite un accès
  Internet ; la source reste lisible sans celui-ci.
- Le code dans la documentation est réel : l'exemple guidé est une fonctionnalité qui a été compilée, lintée et
  testée avant d'être collée ici, et les modèles de flux sont exécutés par `pnpm test:flows`. Lorsque vous
  modifiez le code, modifiez la page.
- Une page couvre un seul sujet : divisez un long guide en sous-pages.
