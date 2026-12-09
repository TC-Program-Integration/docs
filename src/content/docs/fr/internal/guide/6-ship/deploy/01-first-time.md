---
title: "Déployer : la première fois"
sidebar:
  label: "La première fois"
---

> **Pour :** un étudiant qui a terminé [Votre première fonctionnalité](/docs/fr/internal/guide/3-first-feature/first-feature/)
> et n'a jamais rien mis dans un environnement Power Platform. **Prérequis :** un environnement dev où
> vous avez le rôle System Customizer, et un mentor à vos côtés. **Résultat :** l'exercice *Callback request*
> fonctionne dans dev, et vous savez comment il atteint test et prod.

Le code sur votre portable ne fait rien pour personne tant qu'il n'est pas **dans Dataverse**. La première fois, les
éléments n'existent pas encore : vous créez une seule fois la solution de l'éditeur, la table, les ressources web, le
bouton et le flux. Par la suite, chaque changement suit la courte [boucle de déploiement](/docs/fr/internal/guide/6-ship/deploy/).

```mermaid
flowchart TB
  s1["1. Solution<br/>l'éditeur du projet"] --> s2["2. Table<br/>colonnes, choix, recherche"]
  s2 --> s3["3. Ressources web et bouton<br/>Web Resources Manager, Command Buttons"]
  s3 --> s4["4. Flux<br/>créer une fois, puis Flows as Code"]
  s4 --> s5{"5. Essayer dans dev<br/>dv:verify, trois demandes"}
  s5 -->|"fonctionne"| s6["6. Exportation et importation<br/>test, puis prod"]
  s5 -->|"ne fonctionne pas"| fix["Corriger et pousser de nouveau"] --> s5
```

*Le premier déploiement. Les étapes 1 à 5 ont lieu dans dev.*

## Les termes à connaître

| Terme | Signification |
|---|---|
| Environnement | une copie de Dataverse avec ses propres données et son propre URL : dev, test, prod |
| Solution | une boîte qui regroupe les éléments d'un travail (tables, ressources web, flux). C'est ce qui circule entre les environnements |
| Éditeur | qui possède les éléments ; son **préfixe** (`pidev`) commence chaque nom que vous créez |
| Non gérée / gérée | une solution non gérée peut être modifiée (dev). Une solution gérée est verrouillée et peut être supprimée d'un bloc (test, prod) |
| Référence de connexion | l'« emplacement » d'authentification du flux, permettant au même flux d'utiliser une connexion différente dans chaque environnement |

Pour en savoir plus, consultez [Power Platform pour développeurs web](/docs/fr/internal/guide/1-learn/01-power-platform/) et le
[glossaire](/docs/fr/internal/guide/8-reference/project/glossary/).

## Les étapes

| # | Étape | Où | Page |
|---|---|---|---|
| 1 | Créer la solution avec l'éditeur du projet | make.powerapps.com | [Solution et table](/docs/fr/internal/guide/6-ship/deploy/02-solution-and-table/) |
| 2 | Créer la table, les colonnes, le choix et la recherche | make.powerapps.com | [Solution et table](/docs/fr/internal/guide/6-ship/deploy/02-solution-and-table/#2-la-table) |
| 3 | Créer les ressources web, ajouter le bouton | XrmToolBox | [Ressources web et bouton](/docs/fr/internal/guide/6-ship/deploy/03-web-resources-and-button/) |
| 4 | Importer le flux une fois, puis le pousser | make.powerapps.com, XrmToolBox | [Flux, puis essai](/docs/fr/internal/guide/6-ship/deploy/04-flow-and-try/) |
| 5 | Vérifier et essayer dans dev | votre portable, l'application | [Flux, puis essai](/docs/fr/internal/guide/6-ship/deploy/04-flow-and-try/#5-essayer-dans-dev) |
| 6 | Exporter, importer dans test, revenir en arrière si brisé | make.powerapps.com | [Exporter, importer, revenir en arrière](/docs/fr/internal/guide/6-ship/deploy/05-export-import/) |

Quelque chose a échoué ? Trouvez le symptôme dans [dépannage](/docs/fr/internal/guide/9-help/troubleshooting/).

## Avant de commencer

1. `pnpm first-feature:check` affiche READY (votre code et vos tests sont terminés).
2. `pac org who` indique votre environnement **dev** ([installer et se connecter](/docs/fr/internal/guide/2-set-up/01-install/)).
3. `pnpm dv:access` affiche ok pour vous, votre rôle et l'éditeur (trouvé par son préfixe). Elle affiche NO
   pour la solution de `flows/solution.json` jusqu'à ce que vous importiez le flux à l'étape 4 : c'est normal aujourd'hui.
4. Les outils XrmToolBox sont installés : `tools\xrmtoolbox\install.cmd`
   ([outils XrmToolBox](/docs/fr/internal/guide/8-reference/tools/overview/)). Dans XrmToolBox, créez une connexion vers dev.
5. Demandez à votre mentor **quelle organisation de solutions votre projet utilise** : une seule solution pour les tables,
   les ressources web et les flux, ou une pour les données et une pour les flux (`flows/solution.json`). Ces
   pages montrent la seconde approche, car c'est ce que produit `pnpm flows:build` ; avec une seule solution, vous
   y ajoutez le flux à l'étape 4.
6. Ouvrez [https://make.powerapps.com](https://make.powerapps.com), sélectionnez **dev** en haut à droite, et vérifiez son nom chaque fois
   que vous cliquez sur quelque chose : la plupart des erreurs proviennent d'un mauvais environnement sélectionné.

**Les écrans changent.** Microsoft renomme souvent les boutons. Chaque étape précise ce qu'elle doit accomplir ; si un
bouton a changé de place, cherchez le mot en gras ou demandez à votre mentor.

**Suivant :** [Solution et table](/docs/fr/internal/guide/6-ship/deploy/02-solution-and-table/).
