---
title: "Construire une fonctionnalité : 5. Bouton et compilation"
sidebar:
  label: "Bouton et compilation"
---

> Partie 5 de 5 de l'exemple complet dans [Construire une fonctionnalité](/docs/fr/internal/guide/4-build/build-a-feature/).

## 9. Le bouton : `webresources.config.mjs`

La boîte de dialogue s'ouvre depuis un bouton sur le formulaire du compte. Décrivez-le à côté de la fonctionnalité :

```js
export default {
  prefix: "pidev",
  features: ["quick-task", "site-visit"],
  buttons: {
    "quick-task": { label: "Quick task", table: "account" },
    "site-visit": { label: "Site visit", table: "account" },
  },
};
```

`pnpm new:feature` a déjà ajouté `"site-visit"` à `features` ; il ne vous reste qu'à ajouter le bouton. Aucun paramètre `function` n'est précisé, donc le bouton exécute `open`, la fonction exportée par `command/index.ts` du squelette.

## 10. Vérifier et compiler

```powershell
pnpm check
pnpm test:e2e
pnpm test:dataverse        # nécessite pac connecté : la table, les colonnes et la relation existent en dev
pnpm build
```

La compilation affiche la liste des ressources web et le point d'entrée de la commande :

```text
  pidev_site_visit_command.js
  pidev_site_visit_page.js
  pidev_site_visit_page.html
  pidev_site_visit_page.css

Command entry points (command designer: Library and Function):
  Library  pidev_site_visit_command.js
  Function SiteVisit.open
```

`webresources.links.xml` lie désormais les quatre fichiers à leurs ressources web, et `dist/deploy.json` contient le bouton :

```json
{
  "feature": "site-visit",
  "uniqueName": "pidev_sitevisit_open_account",
  "label": "Site visit",
  "table": "account",
  "location": "form",
  "library": "pidev_site_visit_command.js",
  "function": "SiteVisit.open",
  "parameters": ["PrimaryControl"]
}
```

À partir d'ici, rien n'est saisi à la main : [Déployer](/docs/fr/internal/guide/6-ship/deploy/) envoie les fichiers à l'aide du fichier de liens et crée le bouton à partir de `deploy.json`. Un problème en cours de route ? Consultez les [erreurs courantes](/docs/fr/internal/guide/4-build/build-a-feature/#erreurs-courantes).

**Suivant :** construisez-en une vous-même : [Votre première fonctionnalité](/docs/fr/internal/guide/3-first-feature/first-feature/).

---

**Précédent :** [4. Tests](/docs/fr/internal/guide/4-build/build-a-feature/04-tests/)
