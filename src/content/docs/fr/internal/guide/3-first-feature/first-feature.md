---
title: "Votre première fonctionnalité"
---

> **Pour :** un nouvel étudiant qui a terminé l'[installation](/docs/fr/internal/guide/2-set-up/01-install/).
> **Résultat :** une boîte de dialogue bilingue **Demande de rappel** (*Callback request*) testée et le **flux** qui y réagit, construits par vous, et une
> vérification qui affiche **READY**. **Durée :** deux à trois jours, avec un mentor à proximité (partie 1 : boîte de dialogue, composant et tests ; partie 2 : flux d'alerte et déploiement en dev).

L'exemple guidé dans [Construire une fonctionnalité](/docs/fr/internal/guide/4-build/build-a-feature/) montre comment une fonctionnalité est
construite. Cet exercice prouve que **vous** savez en construire une : une tâche différente, avec une description
au lieu du code, et une commande qui vérifie le résultat. Lorsqu'elle affiche READY et que votre mentor a
révisé le code, vous êtes prêt pour une vraie tâche.

## La tâche en un paragraphe

Sur le formulaire d'un **contact**, une commande ouvre une boîte de dialogue bilingue (anglais et français) qui crée une **Demande de rappel** (*Callback request*) liée à ce
contact : un sujet, une priorité, une date préférée, un numéro de téléphone (demandé uniquement pour une demande urgente) et des
notes. Ses règles sont simples mais réalistes : des longueurs maximales, une date qui ne peut pas être dans le passé, un numéro de téléphone qui
ressemble à un vrai numéro. Vous construisez aussi un petit composant à vous : un compteur de caractères sous les
notes. Ensuite, un **flux** envoie un courriel au propriétaire du contact lorsqu'une demande Urgente est créée. Tout fonctionne sur
des données simulées et des tests, donc vous n'avez besoin d'aucune table dans Dataverse avant la dernière étape.

```mermaid
flowchart LR
  a["1. L'installation<br/>est verte"] --> b["2. Squelette<br/>pnpm new:feature"]
  b --> c["3. Noms, données simulées<br/>et le bouton"]
  c --> d["4. Formulaire, règles<br/>et page"]
  d --> e["5. Tests"]
  e --> f["6. CharCounter<br/>un composant"]
  f --> fl["7. Le flux<br/>d'alerte"]
  fl --> g["8. pnpm<br/>first-feature:check"]
  g --> h["9. Revue et<br/>déploiement en dev"]
  g -.->|"lignes TODO"| c
```

*Les neuf étapes. La vérification vous renvoie à l'étape nommée par ses lignes TODO.*

| # | Vous faites | Preuve que c'est terminé |
|---|---|---|
| 1 | Terminer l'installation | `setup.cmd -Doctor` n'affiche aucune ligne **FAIL** |
| 2 | Créer la fonctionnalité | `pnpm test` passe sur le squelette généré |
| 3 | La pointer vers votre table, ajouter les données simulées et le bouton | l'aperçu ouvre votre page depuis un contact |
| 4 | Construire le formulaire, les règles et la page | l'aperçu se comporte comme l'indique le cahier des charges |
| 5 | Écrire les tests | `pnpm test` et `pnpm test:e2e` passent, avec vos tests inclus |
| 6 | Construire `CharCounter` | il se trouve dans `page/char-counter/` de la fonctionnalité, est testé et apparaît sous les notes |
| 7 | Écrire le flux d'alerte et ses tests | `pnpm flows:build` et `pnpm test:flows` passent |
| 8 | Exécuter la vérification | `pnpm first-feature:check` affiche **READY** (ou `--web` / `--flow` pour une seule partie) |
| 9 | Montrer à votre mentor, puis déployer | une revue, puis la fonctionnalité et le flux fonctionnent dans l'environnement dev |

:::note[Faire la partie 1 et la partie 2 séparément]
Vous pouvez réaliser les deux parties ensemble ou l'une sans l'autre :
- **Partie 1 seule** (étapes 1 à 6 : boîte de dialogue, `CharCounter`, tests web) : vérifiez avec `pnpm first-feature:check --web`.
- **Partie 2 seule** (étapes 1 et 7 : flux d'alerte, sans boîte de dialogue) : lisez les noms de table dans [1. Le cahier des charges](/docs/fr/internal/guide/3-first-feature/first-feature/01-brief/#où-vont-les-données), écrivez `flows/callback-alert/` et ses tests, puis vérifiez avec `pnpm first-feature:check --flow`.
- **Les deux parties ensemble :** `pnpm first-feature:check`.
:::

## Comment travailler

- Utilisez la documentation : [Construire une fonctionnalité](/docs/fr/internal/guide/4-build/build-a-feature/) et
  [Construire un flux](/docs/fr/internal/guide/5-flows/build-a-flow/) sont vos listes d'étapes, leurs exemples guidés montrent chaque
  modèle, et la [référence](/docs/fr/internal/guide/8-reference/web-resources/feature-files/) répond aux questions de détail. Copier un modèle
  est l'objectif ; coller le code de *Site visit* ne correspond pas à cette tâche.
- Travaillez par petites étapes et lancez `pnpm test` après chacune. Un test rouge que vous venez de provoquer est le plus facile à corriger.
- Gardez `pnpm dev` en cours d'exécution et `http://localhost:5600/?feature=callback-request` ouvert : la page se
  recharge à chaque enregistrement. Exécutez `pnpm test:watch` dans un deuxième terminal si vous souhaitez que les tests unitaires se relancent aussi à l'enregistrement.
- Bloqué pendant plus d'une demi-heure sur un point ? Demandez de l'aide. Indiquez ce que vous attendiez, ce qui s'est produit et collez
  le message d'erreur.

## Dans ce guide

- [1. Le cahier des charges](/docs/fr/internal/guide/3-first-feature/first-feature/01-brief/) : la table, les règles et ce que signifie « terminé »
- [2. Construire](/docs/fr/internal/guide/3-first-feature/first-feature/02-build/) : étapes 1 à 4, avec des indices
- [3. Tester et construire le composant](/docs/fr/internal/guide/3-first-feature/first-feature/03-tests-and-component/) : étapes 5 et 6
- [4. Le flux d'alerte](/docs/fr/internal/guide/3-first-feature/first-feature/04-alert-flow/) : étape 7
- [5. Vérifier et montrer](/docs/fr/internal/guide/3-first-feature/first-feature/05-check-and-show/) : étapes 8 et 9
- [Pour le mentor](/docs/fr/internal/guide/3-first-feature/first-feature/06-for-the-mentor/) : la revue et l'approbation
