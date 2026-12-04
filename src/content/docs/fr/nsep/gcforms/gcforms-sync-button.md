---
title: "Synchroniser Formulaires GC maintenant : le bouton et sa boîte de dialogue"
sidebar:
  label: "Bouton de synchronisation"
---

> **Pour :** le responsable NSEP et l'équipe d'intégration des programmes. **Résultat :** un utilisateur peut demander une synchronisation Formulaires GC immédiatement, depuis
> le registre des formulaires Formulaires GC, et voir comment elle s'est déroulée, sans attendre le minuteur.

## Ce qu'il fait

Le bouton ouvre une boîte de dialogue. Celle-ci indique ce qui sera synchronisé, et un bouton **Start sync** écrit une ligne dans le
journal de synchronisation Formulaires GC (`nopspi_gcformssynclog`) : déclencheur **Manual**, statut **Requested**, et le formulaire visé
lorsque le bouton a été pressé sur un seul formulaire. La Fonction de synchronisation récupère la ligne, s'exécute et écrit le résultat dans la même
ligne. La boîte de dialogue lit cette ligne toutes les 3 secondes, pendant un maximum de 3 minutes, et affiche :

| Statut sur la ligne | Ce qu'affiche la boîte de dialogue |
|---|---|
| Requested ou Running | « Sync running… » avec un indicateur d'attente |
| Succeeded | « Sync finished. » avec les décomptes |
| Partial | « Sync finished with problems. » avec les décomptes |
| Failed | « The sync failed. » avec les décomptes et le résumé |
| Skipped | « A sync is already running. Try again in a few minutes. » (uniquement après que la demande a attendu 10 minutes une exécution qui détenait le verrou) |
| Aucun statut final après 3 minutes | « The sync is taking longer than usual. Check the GC Forms sync log later. » |

Les décomptes sont les formulaires lus, les soumissions reçues, confirmées, avec problèmes, et les erreurs. Dessous apparaissent les
autres lignes du résumé écrites par l'exécution, sans réponses ni renseignements personnels : les avertissements, les fichiers enregistrés sans
vérification MD5 et les types d'erreur (dans la langue de la boîte de dialogue, et omis lorsqu'ils valent 0), ainsi que les notes de l'exécution telles qu'écrites. L'exécution
écrit chaque ligne de décompte de son résumé en anglais puis en français (« Forms read / Formulaires lus : 3 »), de sorte que le journal de synchronisation
se lit dans l'une ou l'autre langue ; la boîte de dialogue ne répète pas ces lignes (`logic/summary.ts`). **Open the sync log** ouvre la ligne elle-même.

La fermeture de la boîte de dialogue arrête les lectures. Une lecture qui échoue affiche « The sync status could not be read. Check the GC Forms sync
log later. » et les détails sont consignés dans la console du navigateur.

La boîte de dialogue parle la langue de l'utilisateur : un utilisateur francophone la voit intitulée « Synchroniser Formulaires GC », avec
**Lancer la synchronisation** et chacun des messages ci-dessus en français. Les libellés se trouvent dans
`src/features/gcforms-sync/logic/words.ts`. Le bouton lui-même s'intitule **Synchroniser** en français (un libellé plus long est tronqué
sur la barre de commandes) ; le libellé est défini en dev avec `SetLocLabels` sur les deux actions d'application `nopspi_gcformssync_open*`.

## Qui peut l'utiliser

Le contrôle d'accès repose sur le privilège **Création** (`Create`) sur la table du journal de synchronisation Formulaires GC : un utilisateur qui ne peut pas créer de ligne ne peut pas
lancer une synchronisation, et la boîte de dialogue indique qu'elle n'a pas pu démarrer.

Le bouton est affiché aux rôles de sécurité **NSEP Lead** et **NSEP Integration** (la liste est `buttonRoles` dans le
`config.ts` de la fonctionnalité). La règle d'activation est la règle personnalisée `GcformsSync.canSync`, qui lit les rôles de l'utilisateur connecté
depuis l'application (`currentUserHasRole` dans le socle `@core`, rôles hérités d'une équipe inclus). Elle ne fait que masquer le bouton : un utilisateur qui
ouvrirait autrement la boîte de dialogue sans le privilège Création ne peut toujours pas lancer de synchronisation.

## Où se trouve le bouton

| Emplacement | Table | Commande | Ce qu'il synchronise |
|---|---|---|---|
| Formulaire (le registre des formulaires Formulaires GC) | `nopspi_gcformsform` | `GcformsSync.open`, paramètre `PrimaryControl` | ce formulaire uniquement |
| Grille principale (la liste du registre) | `nopspi_gcformsform` | `GcformsSync.openAll`, aucun paramètre | chaque formulaire actif |

Les deux correspondent au bouton **Sync GC Forms now**, avec la bibliothèque `nopspi_gcforms_sync_command.js` (le préfixe est celui indiqué dans
`webresources.config.mjs`) et la règle d'activation `GcformsSync.canSync` (aucun paramètre). `pnpm build` les écrit dans
`dist/deploy.json` ; l'[outil Command Buttons](/docs/fr/guide/8-reference/tools/command-buttons/) les crée dans l'application. Le
nom PascalCase de la commande provient du nom de la fonctionnalité (`gcforms-sync`), c'est donc `GcformsSync`, et non `GcFormsSync`.

## L'enregistrer dans l'application

1. Compilez et poussez les ressources web (`pnpm build`, puis Web Resources Manager). La bibliothèque est
   `nopspi_gcforms_sync_command.js`, la page est `nopspi_gcforms_sync_page.html`.
2. Dans XrmToolBox, exécutez Command Buttons, sélectionnez le dossier `dist`, puis publiez le bouton **Sync GC Forms now** pour le
   registre des formulaires Formulaires GC, sur le formulaire et sur la grille principale, chacun avec la règle d'activation `GcformsSync.canSync`.
3. Rechargez l'application. Ouvrez un formulaire Formulaires GC depuis le registre, appuyez sur **Sync GC Forms now**, et vérifiez que la boîte de dialogue affiche
   « Only the form ... will be synced. » Appuyez ensuite sur le bouton de la grille et vérifiez qu'elle affiche « All active forms will be synced. »
4. Connectez-vous en tant qu'utilisateur ne possédant aucun des deux rôles et vérifiez qu'aucun des deux boutons ne s'affiche.

## Ce qu'il écrit

| Colonne | Valeur |
|---|---|
| Name | attribué par Dataverse (`SYNC-000001`…) |
| Trigger | Manual |
| Status | Requested |
| Form | la ligne du registre depuis laquelle le bouton a été pressé (`nopspi_FormId@odata.bind`) ; vide pour une synchronisation de tous les formulaires |

Les valeurs de déclencheur et de statut sont lues depuis les métadonnées de la table à l'ouverture de la boîte de dialogue, selon leurs libellés, de sorte que le code ne
contient aucun numéro d'option. La vérification de schéma (`pnpm test:dataverse`) échoue si ces libellés changent.

## Vérifications

- Tests unitaires : `test/unit/gcforms-sync*.test.ts(x)` : les messages et règles de statut, la portée de la page, la requête, les
  vues d'exécution en cours et de résultat, l'expiration du délai, l'erreur de lecture, l'arrêt à la fermeture, et la commande.
- Test navigateur : `test/e2e/gcforms-sync.spec.ts` : démarrage, exécution en cours, puis le résultat, sur le Dataverse simulé.

## Ce qu'il reste à faire

- Publier les deux boutons et la règle d'activation dans l'application de dev (étapes ci-dessus). Il ne reste plus rien à faire dans le code.
