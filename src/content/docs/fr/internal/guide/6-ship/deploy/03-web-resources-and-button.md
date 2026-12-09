---
title: "Déployer, la première fois : ressources web et bouton"
sidebar:
  label: "Ressources web et bouton"
---

> **Pour :** l'étape 3 de [la première fois](/docs/fr/internal/guide/6-ship/deploy/01-first-time/). **Résultat :** les quatre ressources web de
> la fonctionnalité existent dans votre solution, sont publiées, et le formulaire de contact dispose d'un bouton *New callback
> request*.

## Compiler

```powershell
pnpm build
```

La compilation affiche chaque fichier à créer, puis le point d'entrée du bouton :

```text
  pidev_callback_request_command.js
  pidev_callback_request_page.js
  pidev_callback_request_page.html
  pidev_callback_request_page.css

Command entry points (command designer: Library and Function):
  Library  pidev_callback_request_command.js
  Function CallbackRequest.open
```

Elle écrit aussi `webresources.links.xml` et `dist/deploy.json`, que les deux outils ci-dessous lisent.

## Créer les ressources web

Elles n'existent pas encore ; Web Resources Manager les crée donc une seule fois à partir du dossier `dist`.

1. Dans XrmToolBox, connectez-vous à **dev** et ouvrez **Web Resources Manager**. La première fois, l'outil
   demande si cet environnement est dev ou test ; il refuse la production.
2. **Open > Local folder...** et sélectionnez le dossier `dist` du projet.
3. Cochez les quatre fichiers `callback-request` et créez-les **dans votre solution**
   (*Callback request*). Leurs noms doivent correspondre exactement aux chemins affichés, préfixe inclus.
4. **Link files** > **Use a links file...** > `webresources.links.xml`. Chaque ressource web qu'il
   énumère est maintenant liée à son fichier (une fois par ordinateur).
5. **Push changes** : l'outil exécute `pnpm build`, affiche ce qui a changé, pousse les fichiers et publie.

Par la suite, l'étape 5 est la seule que vous exécutez ([la boucle de déploiement](/docs/fr/internal/guide/6-ship/deploy/#2-pousser-les-ressources-web)).

:::caution[Le nom doit correspondre exactement]

La commande ouvre `pidev_callback_request_page.html`, et cette page référence
`pidev_callback_request_page.js` et `pidev_callback_request_page.css` par leurs noms complets
(la compilation écrit ces noms dans le HTML). Une seule lettre incorrecte et la boîte de dialogue s'ouvre vide.

:::

:::note[À la main, dans Power Apps]

Dans votre solution, pour **chaque** fichier affiché : **New > More > Web resource**. **Name** : le
nom affiché exactement (si la zone affiche déjà `pidev_`, tapez uniquement `callback_request_page.js`).
**Type** : `.js` Script (JScript), `.html` Webpage (HTML), `.css` Style Sheet (CSS). **File** :
depuis `dist/`. Sauvegardez. Puis cliquez sur **Publish all customizations**. Le faire une fois à la main montre ce qu'est une
ressource web ; l'outil est plus rapide et évite les fautes de frappe.

:::

## Ajouter le bouton de commande

`pnpm new:feature` ajoute la fonctionnalité à `webresources.config.mjs`, mais pas son bouton. Ajoutez-le sous
`buttons`, avec le nom de la fonctionnalité comme clé :

```js
buttons: {
  "callback-request": { label: "Callback request", table: "contact" },
},
```

`location` vaut `"form"` (par défaut) ou `"grid"` ; `function` désigne la fonction exportée à exécuter
(`open` par défaut). Relancez `pnpm build` : la commande vérifie que la fonction existe dans `command.js` et écrit
le bouton dans `dist/deploy.json`.

1. Dans XrmToolBox, ouvrez **Command Buttons**.
2. Choisissez le dossier du projet, l'application pilotée par modèle qui affiche les contacts et votre solution
   **non gérée**. Les trois choix sont mémorisés.
3. Le bouton indique *Missing*. Autres états : *Web resource missing* (créez d'abord les ressources web),
   *Table missing*, *Problem in deploy.json*, *Blocked* (la commande d'une autre application utilise ce
   nom) ([tous les états](/docs/fr/internal/guide/8-reference/tools/overview/#boutons-de-commande--deployjson)).
4. **Publish selected**. L'outil affiche ce qu'il va écrire, crée le bouton dans votre solution et
   publie l'application.

**Vérification :** ouvrez un contact sauvegardé dans l'application, appuyez sur **Ctrl+F5** (pour que le navigateur oublie l'ancienne
version), et le bouton apparaît dans la barre de commandes. Cliquez dessus : la boîte de dialogue s'ouvre.

:::note[Pas encore testé dans un environnement réel]

La façon dont Dataverse stocke le paramètre PrimaryControl du bouton n'est pas documentée. Si le bouton
s'exécute mais que le dialogue indique qu'il doit être ouvert depuis un enregistrement, créez un bouton à la main dans le
concepteur de commandes (ci-dessous), puis dans Command Buttons utilisez **Settings > Copy parameter format from
a command...** et publiez de nouveau.

:::

:::note[À la main, dans le concepteur de commandes]

Dans le concepteur d'application, ouvrez la barre de commandes de la table **Contact** (*Edit command bar*, **Main
form**). **New > Command**, libellé `New callback request`. **Action** : Run JavaScript.
**Library** : `pidev_callback_request_command.js`. **Function** : `CallbackRequest.open`.
**Parameter 1** : PrimaryControl. **Visibility** : sur un enregistrement sauvegardé. **Save and publish** sur la
barre de commandes, puis sur l'application.

:::

**Suivant :** [Flux, puis essai](/docs/fr/internal/guide/6-ship/deploy/04-flow-and-try/).
