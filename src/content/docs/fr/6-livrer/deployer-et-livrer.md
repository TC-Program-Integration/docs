---
title: "Déployer et livrer"
---

> **Pour :** pousser vos changements vers **dev**, vérifier le déploiement, promouvoir la solution en **test/prod**, analyser un flux en échec et produire l'archive officielle avec `pnpm release`.
> **Résultat :** un déploiement reproductible sans intervention manuelle fragile en production.

## 1. Déployer dans l'environnement de développement (dev)

1. **Vérifier et compiler en local** :

   ```powershell
   pnpm check
   pnpm schema:build
   pnpm build
   pnpm flows:build
   ```

2. **Pousser vers dev avec XrmToolBox** (jamais vers prod) :
   - **Schema as Code** : appliquez `schema/out/schema.json` dans votre solution non gérée.
   - **Web Resources Manager** : téléversez et publiez `dist/` à partir de `webresources.links.xml`.
   - **Command Buttons** : synchronisez `dist/deploy.json` (incluant `labelFr` et `tooltipFr` pour les utilisateurs francophones).
   - **Flows as Code** : poussez `flows/out/*/flow.json` et liez les références de connexion une première fois.

3. **Vérifier que dev correspond à votre compilation** :

   ```powershell
   pnpm dv:verify
   ```

   `pnpm dv:verify` compare en lecture seule via `pac` les ressources web et métadonnées présentes dans dev avec votre dossier `dist/`.

## 2. Promouvoir vers test et production

En **test** et en **prod**, ne poussez jamais de fichiers individuels :

1. Exportez la solution depuis **dev** en mode **géré** (*Managed*) — ou utilisez le paquet généré dans `flows/out/` pour une solution de flux autonome.
2. Importez la solution gérée dans **test** puis **prod**, en renseignant les variables d'environnement et références de connexion cibles lors de l'importation.
3. Si les utilisateurs francophones voient encore l'anglais dans Power Apps, vérifiez que le pack de langue **Français (`1036`)** est activé dans *Paramètres > Langues* de l'environnement Dataverse cible.

## 3. Diagnostiquer un échec d'exécution de flux

Lorsqu'un flux échoue en dev ou test :

- Ouvrez l'onglet **Runs** dans **Flows as Code** (XrmToolBox) ou l'historique d'exécution Power Automate.
- Repérez l'action rouge à l'intérieur du bloc `Try` ou l'erreur capturée dans `Catch`.
- Reproduisez l'entrée fautive dans un test unitaire sous `flows/tests/`, corrigez le script Python, relancez `pnpm check:flows` puis republiez.

## 4. Produire une livraison vérifiée (`pnpm release`)

Ne créez jamais un fichier `.zip` à la main :

```powershell
pnpm release
```

`pnpm release` exporte une copie propre du dépôt, exécute l'ensemble des vérifications (`pnpm check`, vérification de mise à niveau du kit, tests navigateur Playwright, compilation complète) et produit l'archive prête à livrer accompagnée de ses notes de version.
