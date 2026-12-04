---
title: "Schema as Code"
---

> **Référence.** L'outil XrmToolBox Schema as Code, version 0.1.0 : il crée et met à jour les
> tables, colonnes, choix, raisons de statut, relations et clés de
> [`dist/schema.json`](/docs/fr/guide/8-reference/project/configuration/#distschemajson) dans un environnement de développement, au lieu
> de les créer à la main dans le portail de création (*maker portal*). Comment écrire le schéma :
> [Définir le schéma](/docs/fr/guide/4-build/define-the-schema/) ; chaque constructeur :
> [DSL de schéma](/docs/fr/guide/8-reference/schema/schema-dsl/).

## Ce que vous sélectionnez

| Réglage | Mémorisé |
|---|---|
| le **dossier du projet** (l'outil y lit `dist/schema.json`) | par environnement |
| **Allow deletes here** (Settings) | par environnement ; désactivé par défaut |

La solution et l'éditeur proviennent de `dist/schema.json` (`schema/project.ts`). L'éditeur
doit exister ; la solution est créée si elle est manquante.

Exécutez d'abord `pnpm build` (ou `pnpm schema:build`). Lorsqu'un fichier sous `schema/`, `packages/power-kit/schema-dsl/` ou
`flows/solution.json` est plus récent que `dist/schema.json`, l'outil l'indique au-dessus de la liste.

## États

Chaque différence entre `dist/schema.json` et l'environnement correspond à une ligne, groupée par table.
Sélectionnez une ligne pour voir chaque champ, ancien -> nouveau, ou pourquoi elle est bloquée et quoi faire.

| État | Signification | Quoi faire |
|---|---|---|
| *Ready* (Prêt) | peut être poussé ; coché pour vous | **Push ticked** |
| *Same* (Identique) | correspond déjà ; masqué sauf si **Show unchanged** est coché | rien |
| *Adopt* (Adopter) | existe ici, mais en dehors de la solution (créé à la main ou par un autre projet) | cochez-la pour l'ajouter à la solution, sans ses autres colonnes, formulaires ou vues |
| *Needs confirmation* (Confirmation requise) | irréversible : le comportement d'une colonne date (de local à l'utilisateur à date seule), une clé recréée avec d'autres colonnes | cochez-la ; vous tapez le nom de l'environnement pour continuer |
| *Delete candidate* (Candidat à la suppression) | dans la solution, absent de `schema.json` | voir [Suppressions](#suppressions) |
| *Take out of solution* (Retirer de la solution) | absent de `schema.json`, mais également dans une autre solution | cochez-la pour le retirer uniquement de cette solution ; rien n'est supprimé |
| *Blocked* (Bloqué) | Dataverse ne le permet pas, ou la ligne attend un changement impossible | les détails donnent le remède |
| *Invalid* (Invalide) | `schema.json` lui-même est incorrect ici | corrigez `schema/`, `pnpm build`, rechargez |

Cocher une ligne coche ce dont elle dépend ; s'il s'agit d'une adoption ou d'une modification irréversible,
on vous le demande d'abord. Décocher une ligne décoche ce qui dépend d'elle.

Ce que Dataverse ne permet jamais de modifier, et que l'outil affiche donc comme *Blocked* : le nom d'une table ou
d'une colonne (y compris un changement de casse), le type d'une colonne, la cible d'une colonne de recherche, la propriété d'une table, les notes ou
les activités une fois activées, et le nom ou l'étiquette d'une clé. Pour renommer une colonne, ajoutez la nouvelle avec
`previously: "<old schema name>"` : l'outil associe les deux lignes, crée la nouvelle colonne et ne vous laisse
supprimer l'ancienne que lors d'une poussée ultérieure, une fois les données copiées.

Le côté schéma d'un renommage, dans `schema/callback-request.ts` (noms fictifs) : la colonne garde son nouveau nom, et `previously` contient l'ancien.

```ts
phone: text("pidev_Telephone", {
  display: { en: "Phone", fr: "Téléphone" },
  previously: "pidev_Phone",
  format: "phone",
}),
```

Lancez d'abord `pnpm schema:build`, puis poussez : l'outil montre la paire comme un seul renommage, crée `pidev_Telephone`, et laisse `pidev_Phone` en place jusqu'à une poussée ultérieure.

## Pousser les éléments cochés

1. Affiche exactement ce qui sera créé, modifié et supprimé.
2. Relit l'environnement : un composant modifié depuis l'analyse est ignoré.
3. Applique dans l'ordre : solution, choix, tables, colonnes, raisons de statut, relations, clés,
   mises à jour ; publie ; puis exécute les suppressions confirmées, et publie de nouveau. Les nouveaux composants vont **dans
   la solution**. Une mise à jour ne modifie que les champs qui diffèrent et conserve les autres étiquettes et
   réglages. Un échec ignore ce qui en dépend ; le reste continue.
4. La fenêtre de résultats indique ce qui est arrivé à chaque ligne (Copy fournit tout le texte, avec les codes
   d'erreur). La liste est relue : ce qui reste peut être poussé à nouveau.

Dataverse construit l'index d'une nouvelle clé en arrière-plan : tant qu'il n'est pas actif, la ligne de la clé l'indique dans
ses détails. Lorsque l'index échoue (généralement en raison de valeurs en double), la ligne propose de le réactiver une fois
les données corrigées. **Settings > Publish again** publie les tables et les choix du schéma sans
rien modifier.

## Suppressions

Désactivées tant que **Settings > Allow deletes here** n'est pas coché, pour chaque environnement. Un candidat à la suppression est
toujours dans la solution du schéma, non géré, personnalisé et nommé avec le préfixe du projet : les composants
d'autres projets, de Microsoft, et les colonnes créées par Dataverse lui-même ne sont jamais proposés. Un composant qui
se trouve aussi dans une autre solution non gérée est simplement retiré de celle-ci.

Avant la suppression, l'outil compte les lignes contenant des données (lignes de table, colonnes remplies, lignes utilisant une
option ; « 50,000+ » au-delà) et vous tapez le nom de l'environnement. Dataverse ne sait pas quels
flux ou ressources web utilisent une colonne : faites d'abord une recherche dans le dépôt.

## La solution appartient à un seul schéma

L'outil écrit `Schema as Code: <key> (<id>)` (provenant de `schema/project.ts`) dans la description de la
solution. Une solution marquée pour un autre schéma est refusée. Une solution créée à la main est utilisée pour les
créations et mises à jour uniquement, jusqu'à ce que vous confirmiez une fois qu'elle appartient à ce schéma.

## Sécurité

Développement et test uniquement, demandé une fois par environnement ; la production, les environnements libellés PROD dans
XrmToolBox et les environnements où la solution est **gérée** sont refusés. Chaque langue utilisée par le
schéma (français inclus) doit être activée, sinon rien n'est poussé. Les composants gérés ne sont jamais
modifiés. L'outil utilise votre connexion XrmToolBox et vos droits, et lit uniquement
`dist/schema.json` : il n'exécute rien du dépôt. **Settings > Forget environment answers** pose
de nouveau la question dev/test et désactive les suppressions partout.

## Touches

F5 relit `schema.json` et l'environnement ; F1 ouvre l'aide.

## Installation

`tools\xrmtoolbox\install.cmd` ([Outils XrmToolBox](/docs/fr/guide/8-reference/tools/overview/#les-installer-ou-les-mettre-à-jour)) ; le zip
contient `SchemaAsCode.dll`.
