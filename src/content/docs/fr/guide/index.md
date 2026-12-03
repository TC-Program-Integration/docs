---
title: "Commencer ici"
---

> **Pour :** toute l'équipe du projet, dès le premier jour et au quotidien. **Résultat :** vous savez
> ce que vous construisez, la boucle quotidienne à suivre et quelle page répond à quelle question.

:::note[Un seul site pour tous les projets]
Ce guide est commun à tous les projets bâtis avec le Power Platform Starter. Les pages propres à
chaque projet (NSEP, TAN-BDN) sont des sujets du même site, en haut du menu latéral. La recherche
les couvre tous. La version anglaise complète est dans le [Guide](/docs/guide/).
:::

## Ce que vous construisez

Vous ajoutez des fonctionnalités à une **application pilotée par modèle** (*model-driven app*) dans Power Apps :

- **Fonctionnalités** (*features*) : un bouton de barre de commandes qui ouvre une boîte de dialogue bilingue
  (anglais `1033` / français `1036`), écrite en TypeScript et React, compilée en ressources web standard.
- **Flux** (*flows*) : des flux infonuagiques Power Automate écrits en Python avec `flowkit` et générés en JSON
  et solutions Dataverse.

L'ensemble est codé, prévisualisé et testé sur votre poste avec des données simulées, poussé vers
l'environnement **dev** avec les outils XrmToolBox, puis promu en **prod** dans une solution gérée.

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
  verify -->|"correctif requis"| code
  verify -->|"prêt"| prod --> deliver
```

*Les étapes 1 à 5 se répètent plusieurs fois par jour. Les étapes 6 et 7 ont lieu lorsqu'un lot est terminé.*

Chaque outil en ligne de commande qui interroge Dataverse passe par `pac`, connecté sous votre identité,
et **lit uniquement**. Les outils XrmToolBox ne poussent que vers **dev** et **test** et refusent la production.
Ne contournez jamais une connexion ou une politique d'accès conditionnel : consultez
[Accès, sécurité et dépannage](/docs/fr/guide/9-help/access-and-security/).

## Par où commencer

Lisez les sections dans cet ordre la première fois :

| Étape | Section | Ce que vous obtenez |
|---|---|---|
| 1 | [Apprendre](/docs/fr/guide/1-learn/01-power-platform/) | Power Platform pour développeurs web, architecture du dépôt, React dans une ressource web |
| 2 | [Installation](/docs/fr/guide/2-set-up/01-install/) | Les outils sur votre poste, `pac` connecté, [démarrer un nouveau projet](/docs/fr/guide/2-set-up/02-start-a-new-project/) |
| 3 | [Première fonctionnalité](/docs/fr/guide/3-first-feature/first-feature/) | Une fonctionnalité et un flux construits en autonomie, validés par `pnpm first-feature:check` |
| 4 | [Construire](/docs/fr/guide/4-build/build-a-feature/) | Fonctionnalités, [bilinguisme anglais/français](/docs/fr/guide/4-build/bilingual-english-french/), [schéma et vraies données](/docs/fr/guide/4-build/define-the-schema/), [composants UI et tests](/docs/fr/guide/4-build/add-a-ui-component/) |
| 5 | [Flux](/docs/fr/guide/5-flows/build-a-flow/) | Flux Power Automate en Python, expressions, variables d'environnement et choix |
| 6 | [Livrer](/docs/fr/guide/6-ship/deploy/) | Déploiement dev/prod, diagnostic d'échec d'un flux et livraison `pnpm release` |
| 7 | [Maintenir](/docs/fr/guide/7-maintain/maintain-the-kit-and-docs/) | Mise à jour du kit partagé (`kit:update` / `kit:push`), rédaction et publication de la doc |

La [référence](/docs/fr/guide/8-reference/) regroupe toutes les commandes, options et API ; la section
[Aide](/docs/fr/guide/9-help/access-and-security/) couvre les accès et le dépannage.

## Je veux...

| Objectif | Lire |
|---|---|
| Comprendre Power Platform en tant que développeur web | [Power Platform pour développeurs web](/docs/fr/guide/1-learn/01-power-platform/) |
| Comprendre l'organisation du dépôt et des trois couches | [Comment fonctionne le projet](/docs/fr/guide/1-learn/02-how-the-project-works/) |
| Savoir ce que React peut et ne peut pas faire dans Dataverse | [React dans une ressource web](/docs/fr/guide/1-learn/03-react-in-web-resources/) |
| Installer mon poste Windows et me connecter à `pac` | [Installer et se connecter](/docs/fr/guide/2-set-up/01-install/) |
| Créer un nouveau dépôt projet à partir du gabarit | [Démarrer un nouveau projet](/docs/fr/guide/2-set-up/02-start-a-new-project/) |
| Réaliser l'exercice d'intégration complet | [Votre première fonctionnalité](/docs/fr/guide/3-first-feature/first-feature/) |
| Ajouter un bouton de commande et une boîte de dialogue | [Construire une fonctionnalité](/docs/fr/guide/4-build/build-a-feature/) |
| Traduire formulaires, choix Dataverse, boutons et flux en français | [Bilinguisme anglais et français](/docs/fr/guide/4-build/bilingual-english-french/) |
| Définir des tables en TypeScript ou inspecter les vraies données | [Définir le schéma et lire les données](/docs/fr/guide/4-build/define-the-schema/) |
| Créer un composant `@ui`, écrire des tests et passer `pnpm check` | [Ajouter un composant UI et tester](/docs/fr/guide/4-build/add-a-ui-component/) |
| Écrire et tester un flux Power Automate en Python | [Construire un flux](/docs/fr/guide/5-flows/build-a-flow/) |
| Déployer en dev/prod, diagnostiquer un flux ou publier une version | [Déployer et livrer](/docs/fr/guide/6-ship/deploy/) |
| Mettre à jour le kit partagé ou publier la documentation | [Maintenir le kit et la documentation](/docs/fr/guide/7-maintain/maintain-the-kit-and-docs/) |
| Chercher une commande, un fichier de config ou une API | [Index de la référence](/docs/fr/guide/8-reference/) |
| Résoudre une erreur ou vérifier les règles de sécurité | [Accès, sécurité et dépannage](/docs/fr/guide/9-help/access-and-security/) |
