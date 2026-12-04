---
title: "Command Buttons"
---

> **Référence.** L'outil XrmToolBox Command Buttons, version 1.0.1 : il crée ou met à jour le
> bouton de barre de commandes de chaque fonctionnalité à partir de [`dist/deploy.json`](/docs/fr/guide/8-reference/project/configuration/#distdeployjson),
> au lieu de l'ajouter à la main dans le concepteur de commandes. Étapes dans l'ordre :
> [Ressources web et bouton](/docs/fr/guide/6-ship/deploy/03-web-resources-and-button/).

## Ce que vous sélectionnez

| Réglage | Mémorisé |
|---|---|
| le **dossier du projet** (l'outil y lit `dist/deploy.json` ; choisir `dist` directement fonctionne aussi) | oui |
| l'**application pilotée par modèle** à laquelle les boutons s'ajoutent | par environnement |
| la **solution non gérée** à laquelle les nouveaux boutons sont ajoutés | par environnement |

Sélectionnez-les à l'aide des boutons de la barre d'outils **Repo folder...**, **App...** et **Solution...**. Sélectionnez une
commande pour voir ses champs et ce qui diffère dans le volet inférieur. Cochez celles à publier : les commandes manquantes
et différentes sont cochées pour vous.

Exécutez d'abord `pnpm build` : les boutons proviennent de `buttons` dans
[`webresources.config.mjs`](/docs/fr/guide/8-reference/project/configuration/#webresourcesconfigmjs). Poussez aussi les ressources web
d'abord (Web Resources Manager) : cet outil ne téléverse jamais de ressources web.

## États

Chaque commande de `deploy.json` affiche un état :

| État | Signification | Quoi faire |
|---|---|---|
| *Missing* (Manquant) | aucun bouton portant ce nom unique dans l'application | **Publish selected** le crée |
| *Up to date* (À jour) | le bouton correspond à `deploy.json` | rien |
| *Different* (Différent) | un champ diffère ; chacun est listé, ancien -> nouveau | **Publish selected** le met à jour |
| *Web resource missing* (Ressource web manquante) | la ressource web `library` est absente de l'environnement | poussez les ressources web, puis rechargez (F5) |
| *Table missing* (Table manquante) | aucune table ne porte ce nom logique | corrigez `table` dans `webresources.config.mjs` |
| *Problem in deploy.json* (Problème dans deploy.json) | l'entrée est inutilisable : un champ manque ou est mal formé, deux commandes partagent un nom unique, ou un paramètre n'a aucun format connu | corrigez la config, `pnpm build`, rechargez |
| *Blocked* (Bloqué) | le bouton est géré ici, ou le nom unique est déjà utilisé par une commande d'une autre application ou par une commande de table ou globale | pour un bouton géré, modifiez-le là où il est développé ; pour un nom, modifiez `function` ou `table` (le nom en est dérivé) |

Une entrée comportant un problème est affichée en rouge avec la raison et n'est jamais publiée ; les autres entrées
fonctionnent tout de même. Ce qui est comparé : nom, étiquette, table, emplacement, type de bouton, action (JavaScript),
bibliothèque, fonction, paramètres, masqué, ainsi que `icon`, `tooltip` et `sequence` lorsque `deploy.json`
les fournit.

## Publier la sélection

1. Affiche exactement ce qui sera créé ou modifié, champ par champ.
2. Relit l'environnement : un bouton modifié depuis l'aperçu est ignoré.
3. Crée les nouveaux boutons **dans votre solution** ; met à jour uniquement les champs qui diffèrent ; ajoute à la solution un
   bouton mis à jour qui n'y est pas encore. Un échec sur un bouton n'arrête pas les autres.
4. Publie l'application une fois. Rechargez l'application dans le navigateur (Ctrl+F5) pour voir les boutons.

La fenêtre de résultats indique ce qui est arrivé à chaque bouton. Il **ne supprime jamais** un bouton ; pour en retirer un,
utilisez le concepteur de commandes. Environnements de développement et de test uniquement : la question est posée une fois par
environnement ; la production et les environnements libellés PROD dans XrmToolBox sont refusés. Pour qu'on vous repose la
question, utilisez **Settings > Forget environment answers**. La lecture de `deploy.json` et des états fonctionne
partout ; rien n'est écrit avant la publication.

## Comment un bouton est écrit

Chaque commande devient un enregistrement `appaction` de l'application :

| `deploy.json` | Bouton |
|---|---|
| `uniqueName` | son nom unique (défini à la création) et son nom |
| `label` | l'étiquette du bouton |
| `table` | la table sur laquelle il s'affiche |
| `location` | `form` : la barre de commandes du formulaire ; `grid` : celle de la grille principale |
| `library`, `function` | la ressource web JavaScript et la fonction exécutée par le bouton |
| `parameters` | les paramètres passés à la fonction : `PrimaryControl` (le formulaire) ou `SelectedControl` (la grille) |
| `sequence` (facultatif) | sa position dans la barre de commandes. Sans cela, un nouveau bouton reçoit 100 et la position définie dans le concepteur de commandes est conservée. |
| `icon`, `tooltip` (facultatif) | icône de police ; titre et description de l'info-bulle |

Définissez `sequence`, `icon` et `tooltip` sur le bouton dans `webresources.config.mjs` pour les inclure dans
`deploy.json`. Sans `sequence`, déplacez le bouton dans le concepteur de commandes et l'outil conserve cet emplacement.

Un bouton dans `webresources.config.mjs`, et l'entrée qu'il devient dans `dist/deploy.json` (noms fictifs) :

```js
// webresources.config.mjs
buttons: {
  "callback-request": { label: "Callback request", labelFr: "Demande de rappel", table: "contact", location: "form", function: "open" },
},
```

```json
{
  "prefix": "pidev",
  "commands": [{
    "feature": "callback-request",
    "uniqueName": "pidev_callbackrequest_open_contact",
    "label": "Callback request",
    "labelFr": "Demande de rappel",
    "table": "contact",
    "location": "form",
    "library": "pidev_callback_request_command.js",
    "function": "CallbackRequest.open",
    "parameters": ["PrimaryControl"]
  }]
}
```

Publiez ensuite avec **Publier la sélection**. Le `uniqueName` doit être unique dans les applications de l'environnement (voir [Noms uniques](#noms-uniques)).

## Le format des paramètres (non vérifié)

Microsoft ne documente pas comment le concepteur de commandes stocke les paramètres d'un bouton : une liste JSON avec
un élément par paramètre. L'outil écrit `PrimaryControl` comme `{"type":5}` et `SelectedControl` comme
`{"type":12}`, à la manière dont les outils communautaires rapportent les valeurs du concepteur ; cela n'est pas encore confirmé sur un
environnement réel. Un élément brut comme `{"type":5}` dans `deploy.json` est stocké tel quel. Si le bouton
s'exécute mais que votre fonction ne reçoit aucun formulaire :

1. Créez un bouton à la main dans le concepteur de commandes qui transmet **PrimaryControl**.
2. Dans l'outil, **Settings > Copy parameter format from a command...**, sélectionnez ce bouton et indiquez
   qu'il correspond à `PrimaryControl`.
3. **Publish selected** à nouveau : ce format exact est utilisé dès lors, pour cette liste exacte de paramètres.

Tout autre nom de paramètre est refusé jusqu'à ce qu'un format soit copié pour lui. Les formats copiés sont conservés sur
votre ordinateur et peuvent être oubliés depuis le même menu Settings.

## Noms uniques

Le `uniqueName` est utilisé tel quel. Si une commande d'une **autre** application l'utilise déjà, le bouton est
*Blocked* : les noms uniques Dataverse ne peuvent pas être partagés, modifiez donc `function` ou `table`.

## Sécurité

L'outil utilise votre connexion XrmToolBox et vos droits, ne communique qu'avec l'environnement connecté
et lit uniquement `dist/deploy.json` : il n'exécute rien du dépôt. Ses réglages restent sur votre
ordinateur (dossier du dépôt, réponses d'environnement, application et solution, formats de paramètres copiés).

## Touches

F5 relit `deploy.json` et l'environnement ; F1 ouvre l'aide.

## Installation

`tools\xrmtoolbox\install.cmd` ([Outils XrmToolBox](/docs/fr/guide/8-reference/tools/overview/#les-installer-ou-les-mettre-à-jour)) ; le zip
contient `CommandButtons.dll`.
