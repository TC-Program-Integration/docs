---
title: "Accès, sécurité et dépannage"
---

> **Pour :** connaître les règles de sécurité incontournables du projet et résoudre rapidement les erreurs courantes sur votre poste ou dans Dataverse.
> **Résultat :** un environnement de travail conforme aux politiques d'accès et des solutions immédiates aux blocages fréquents.

## 1. Règles d'accès et de sécurité

- **Lecture seule depuis le poste** : tous les outils en ligne de commande (`pnpm dv:*`) passent exclusivement par `pac` sous votre session interactive et n'effectuent que des lectures.
- **Aucun contournement** : si une connexion Entra ID, MFA, pare-feu ou politique d'accès conditionnel bloque `pac` ou XrmToolBox, **arrêtez-vous et demandez l'accès approprié** — ne tentez jamais d'extraire un jeton du navigateur ni d'écrire un script contournant les contrôles.
- **Zéro secret ni donnée personnelle dans Git** : ne commitez jamais de clé API, d'identifiant client ni de données réelles non anonymisées dans `mock-data.json`.
- **Production protégée** : n'utilisez jamais XrmToolBox pour modifier directement **prod** ; passez toujours par l'importation d'une solution gérée.

## 2. Services d'exécution locaux

Lorsque vous lancez `pnpm dev`, trois processus tournent uniquement sur `localhost` :

| Service | Adresse | Rôle |
|---|---|---|
| Serveur d'aperçu | [http://localhost:5600](http://localhost:5600) | Affiche les ressources web compilées avec `mock-xrm.js` et sélecteur de langue `1033` / `1036` |

## 3. Dépannage rapide

| Symptôme | Cause probable et solution |
|---|---|
| `setup.cmd` échoue sur un chemin avec `(` ou OneDrive | Déplacez le dépôt dans un chemin simple comme `C:\Dev\Mon-Projet`, hors de OneDrive, puis relancez `.\setup.cmd -Doctor` |
| Les options de choix restent en anglais quand je passe en français dans Power Apps | Vérifiez que la langue **Français (`1036`)** est activée dans l'environnement Dataverse et que le composant recharge `Metadata.columnOptions(..., language)` quand `language` change |
| `test/unit/file-length.test.ts` échoue | Un fichier de code, de test ou de flux dépasse **175 lignes** : découpez-le en modules cohérents |
| `setup.cmd` échoue sur le téléchargement de Chromium (bloqué par les TI) | Choisissez d'utiliser Microsoft Edge à l'invite interactive, ou lancez `.\setup.cmd -SkipBrowser` (`playwright.config.ts` utilise Edge par défaut) |
| Les greffons XrmToolBox de l'équipe sont ignorés durant `setup.cmd` | Connectez-vous au réseau permettant GitHub, exécutez `gh auth login`, puis lancez `pnpm xrm` |
| `pac` retourne une erreur d'authentification sur `pnpm dv:q` / `pnpm dv:access` | Exécutez `pac auth list` puis `pac auth select` ou recréez le profil avec `pac auth create --environment <url>` |
