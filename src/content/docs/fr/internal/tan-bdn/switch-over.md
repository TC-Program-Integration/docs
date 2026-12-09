---
title: "Basculer depuis l'ancienne boîte de dialogue"
---

> **Guide, à faire une fois.** Remplace les ressources web existantes de la boîte de dialogue par celles de ce projet. Jusqu'à l'étape 6,
> les anciens boutons continuent de fonctionner.

La commande est `TanBdnRequest.open`. `page.js` contient React, si bien qu'il pèse environ 0,8 Mo, ou environ
265 Ko avec `pnpm build --minify`.

Les ressources web suivent désormais la convention de nommage du gabarit de départ, `<prefix>_<feature>_<file>`, ce sont donc de nouvelles
ressources web plutôt que des mises à jour des anciennes.

| Ancienne ressource web | Nouvelle ressource web |
|---|---|
| la bibliothèque de commande (`TanBdnCommands.js`) | `nopspi_tan_bdn_request_command.js` |
| `nopspi_requestDialog.html` | `nopspi_tan_bdn_request_page.html` |
| `nopspi_requestDialog.js` | `nopspi_tan_bdn_request_page.js` |
| `nopspi_requestDialog.css` | `nopspi_tan_bdn_request_page.css` |

## Étapes (dev d'abord, puis prod)

Les étapes 1 à 5 sont effectuées en dev. La prod reçoit les ressources web et les boutons avec la solution
([Déployer : prod](/docs/fr/internal/guide/6-ship/deploy/#7-prod)) ; effectuez ensuite l'étape 5 là-bas, puis l'étape 6 en dernier.

```mermaid
flowchart TB
  b["1. pnpm build"] --> w["2. Web Resources Manager :<br/>créer les quatre nouvelles ressources web"]
  w --> btn["3. Command Buttons :<br/>publier les trois nouveaux boutons"]
  btn --> v["4. pnpm dv:verify"]
  v --> t{"5. Créer une demande de test<br/>avec le nouveau bouton : cela fonctionne-t-il ?"}
  t -->|"oui"| rm["6. Une fois que prod fonctionne :<br/>supprimer les anciens boutons,<br/>puis les anciennes ressources web"]
  t -->|"non"| back["Continuer d'utiliser l'ancien bouton ;<br/>il reste intact jusqu'à l'étape 6"]
```

*L'ordre de basculement.*

1. `pnpm build`. Les quatre fichiers sont dans `dist/`, nommés `nopspi_tan_bdn_request_*` ; la compilation écrit aussi
   `webresources.links.xml` et `dist/deploy.json` avec un bouton par table de plan (Event Plan,
   Training Item, Operational Plan), tous exécutant `TanBdnRequest.open`.
2. Dans XrmToolBox, **Web Resources Manager** connecté à dev : **Open > Local folder...** > `dist`,
   cochez les quatre fichiers `nopspi_tan_bdn_request_*` et créez-les dans la solution ; puis **Link files**
   > **Use a links file...** > `webresources.links.xml`. Les modifications ultérieures passent par **Push changes**
   ([Déployer](/docs/fr/internal/guide/6-ship/deploy/)).
3. **Command Buttons** : sélectionnez le dossier du projet, l'application et la solution. Les trois boutons apparaissent comme
   *Missing* ; **Publish selected** les crée et publie l'application. Ils apparaissent à côté des anciens
   boutons TAN/BDN, qui ne sont pas modifiés.
4. `pnpm dv:verify` : les quatre ressources web et les trois boutons doivent être `ok`.
5. Ouvrez chaque type de plan, cliquez sur le nouveau bouton **TAN/BDN request** et créez une demande de test (« Fill
   with test data » aide). La demande doit apparaître avec ses modes de transport. Exécutez ensuite
   `pnpm test:dataverse` sur l'environnement : chaque vérification doit réussir.
6. Une fois que prod fonctionne, supprimez les anciens boutons TAN/BDN dans le concepteur de commandes, puis retirez les quatre anciennes
   ressources web de la solution et supprimez-les (dans le navigateur ; pac ne propose pas de suppression pour celles-ci).

Si un problème survient à l'étape 5, continuez d'utiliser l'ancien bouton : rien d'ancien ne change avant l'étape 6. Les
nouveaux boutons peuvent être masqués ou supprimés dans le concepteur de commandes.
