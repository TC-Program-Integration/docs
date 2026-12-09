---
title: "Déployer, la première fois : solution et table"
sidebar:
  label: "Solution et table"
---

> **Pour :** les étapes 1 et 2 de [la première fois](/docs/fr/internal/guide/6-ship/deploy/01-first-time/). **Résultat :** une solution associée à
> l'éditeur du projet, et la table *Callback request* à l'intérieur, vérifiée depuis votre portable.

## 1. La solution

Chaque élément que vous créez reçoit le préfixe de l'éditeur. Utilisez l'éditeur du projet, jamais celui par
défaut (« Default Publisher », préfixe `new`), sinon vos noms ne correspondront pas au code.

1. Trouvez-le : `pnpm dv:q tools/queries/publishers.xml`. Son *nom unique* et son *préfixe* vont dans
   `flows/solution.json` (`publisher`, `prefix`). S'il s'agit encore des valeurs indicatives
   (`MyPublisher`, `pidev`), demandez les vraies valeurs à votre mentor et inscrivez-les à cet endroit.
2. Dans Power Apps : **Solutions > New solution**. Nom complet *Callback request*, nom
   `CallbackRequest`, l'éditeur **du projet**, version `1.0.0.0`. Cliquez sur **Create**.

À partir de maintenant, travaillez **à l'intérieur de cette solution** (cliquez dessus dans la liste). Ce que vous créez depuis l'intérieur y est
ajouté automatiquement ; une table créée à l'extérieur doit y être ajoutée plus tard à la main.

## Ou : la solution et la table en code

Au lieu de l'étape 2 de la solution et de toute la section 2, l'outil [Schema as Code](/docs/fr/tools/plugins/schema-as-code/)
peut les créer à partir du code. L'éditeur (étape 1) doit exister dans les deux cas.

1. `pnpm schema:init` : écrit `schema/` avec cette table exacte, les valeurs numériques de choix 0, 1, 2 et les
   libellés français ([Définir le schéma](/docs/fr/internal/guide/4-build/define-the-schema/)).
2. `pnpm build` : génère `dist/schema.json`.
3. Dans XrmToolBox, ouvrez **Schema as Code** sur l'environnement de développement, **Repo folder...**, puis
   **Push ticked**. L'outil crée la solution, la table, ses colonnes et le choix, puis publie.

La propriété de navigation de la colonne de recherche devient alors `CallbackRequest.columns.contact.navigationProperty` dans le code : plus besoin de
copier depuis le portail. Passez directement à [Vérifier la table](#vérifier-la-table-depuis-votre-poste).

## 2. La table

[Le cahier des charges](/docs/fr/internal/guide/3-first-feature/first-feature/01-brief/#où-vont-les-données) donne les noms
exacts. Dans la solution : **New > Table > Table** (et non « Table from external data »).

| Paramètre | Valeur |
|---|---|
| Nom complet (*Display name*) | `Callback request` |
| Nom complet au pluriel (*Plural display name*) | `Callback requests` |
| Nom de schéma (logique) | `pidev_callbackrequest` (le préfixe est ajouté ; vérifiez le nom complet sous **Advanced options**) |
| Colonne principale | nom complet `Topic`, nom de schéma `pidev_topic` |

Puis cliquez sur **New > Column** pour chacune des autres colonnes, *à l'intérieur de cette table* :

| Nom complet | Nom de schéma | Type | Remarques |
|---|---|---|---|
| Preferred date | `pidev_preferreddate` | Date only | Comportement **Date only**, pas « Date and time » |
| Priority | `pidev_priority` | Choice | un **nouveau choix local** : Low, Normal, Urgent. Définissez les valeurs numériques (ci-dessous) |
| Phone | `pidev_phone` | Text | format Phone |
| Notes | `pidev_notes` | Text, multiple lines | longueur maximale de 500 ou plus |
| Contact | `pidev_contact` | Lookup | vers la table **Contact** ; conservez les valeurs par défaut de la relation |

**Valeurs numériques des choix.** Dataverse attribue à une nouvelle option un grand nombre comme `100000002`, et non `2`. Le code
et le flux utilisent `0`, `1`, `2`. Modifiez chaque option et réglez sa **valeur** : Low 0, Normal 1, Urgent 2. Faites
cela avant qu'aucun enregistrement n'existe ; la modifier plus tard ne change pas les enregistrements déjà sauvegardés.

**Nom de la colonne de recherche.** La page établit le lien à l'aide de la *propriété de navigation* de la relation
(`pidev_Contact`), et **la casse compte**. Après avoir sauvegardé, ouvrez la table > **Relationships** >
celle vers Contact, et copiez son *Lookup column* et son *Relationship name* dans `config.ts` s'ils
diffèrent de ce que vous aviez prévu. Le flux lit ce même lien sous la forme `_pidev_contact_value`.

**Sauvegardez la table**, puis cliquez sur **Publish** (le bouton sur la page de la table).

## Vérifier la table depuis votre poste

```powershell
pnpm test:dataverse
```

Cette commande compare ce que le code utilise (le fichier `schema.ts` de la fonctionnalité) avec l'environnement
réel et indique toute table ou colonne introuvable : corrigez le nom dans Dataverse ou dans le
code et relancez-la. Elle ne fait que lire ; elle ne peut rien endommager.

**Suivant :** [Ressources web et bouton](/docs/fr/internal/guide/6-ship/deploy/03-web-resources-and-button/).
