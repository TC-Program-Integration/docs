---
title: "Déployer : exporter, importer, revenir en arrière"
sidebar:
  label: "Exporter, importer, revenir en arrière"
---

> **Pour :** l'étape 6 de [la première fois](/docs/fr/internal/guide/6-ship/deploy/01-first-time/), et l'étape 7 de chaque
> [déploiement](/docs/fr/internal/guide/6-ship/deploy/#7-prod). **Résultat :** la solution, éprouvée dans dev, s'exécute dans test ou prod, et
> vous savez comment revenir en arrière.

Test et prod ne reçoivent jamais de modifications manuelles. Ils reçoivent **la solution**, exportée depuis dev et importée
là-bas, afin que ce qui tourne dans test soit exactement ce que vous avez testé dans dev.

## Exporter

1. **Incrémentez la version.** Dans dev, ouvrez la solution > **Solution details** (ou *Edit*) et définissez la
   version, par exemple `1.0.0.1`. Faites de même dans `flows/solution.json` (`version`) pour que la prochaine archive zip
   de `pnpm flows:build` porte le même numéro. Une solution ne peut pas être importée par-dessus une version *supérieure ou égale*
   à elle-même en tant que mise à niveau : ce numéro permet à Dataverse de savoir qu'elle est plus récente.
2. **Publish all customizations** (une modification non publiée n'est pas exportée).
3. **Export** > l'assistant lance d'abord **Check** (examinez ses avertissements ; ceux qui concernent les dépendances manquantes
   sont importants) > **Next**.
4. **Gérée ou non gérée ?**

| | Gérée (*Managed*) | Non gérée (*Unmanaged*) |
|---|---|---|
| Usage | test et prod | déplacer le travail entre environnements dev |
| Modifiable sur place | non, verrouillée | oui |
| Retrait ultérieur | supprimer la solution retire tous ses éléments | les éléments restent en place |

   Demandez à votre mentor ce que le projet utilise ; le choix par défaut est **gérée**.
5. **Export** et téléchargez l'archive zip. Nommez-la d'après la version, par exemple `CallbackRequest_1_0_0_1_managed.zip`.

Si les flux se trouvent dans une seconde solution, exportez-la aussi. L'ordre d'importation compte (ci-dessous).

## Importer dans test

1. Power Apps > basculez vers l'environnement **test** (en haut à droite ; lisez son nom deux fois).
2. **Solutions > Import solution** > le zip. Importez la solution contenant la **table en premier**, puis la
   solution des flux, car le flux exige que la table existe.
3. **Connexions.** L'assistant demande une connexion pour chaque référence de connexion. Créez-les pour
   **test**, authentifiées avec le compte sous lequel le flux doit tourner dans test (souvent un compte de service, demandez
   à votre mentor). Ne réutilisez jamais votre compte personnel en prod.
4. **Import.** Attendez la barre verte. Une barre rouge comporte un lien **Download log** : lisez-le, puis consultez
   [dépannage](/docs/fr/internal/guide/9-help/troubleshooting/#importation-et-solutions).
5. **Activez le flux.** Les flux importés arrivent souvent **désactivés** (*Off*).
6. **Publiez** si on vous le demande, puis ouvrez l'application et appuyez sur Ctrl+F5.
7. `pnpm dv:verify --env https://<test-org>.crm3.dynamics.com` vérifie que chaque ressource web, bouton
   et flux est bien arrivé, et que les flux sont activés.

### Le test de validation sommaire

Une preuve rapide que le déploiement fonctionne, avec un enregistrement que vous supprimez ensuite :

1. Ouvrez un contact de test, cliquez sur le bouton, sauvegardez une demande Normal : l'enregistrement existe, **aucune exécution du flux**.
2. Sauvegardez une demande Urgent : une exécution, *Succeeded* (réussie), le courriel arrive.
3. Supprimez les deux enregistrements de test.

Notez le résultat (et la version) dans votre tâche. Si une étape échoue, [revenez en arrière](#revenir-en-arrière) ; n'essayez pas de « corriger vite fait dans test ».

:::note[Prod]

Le cheminement est le même avec l'environnement **prod**, un mentor ou gestionnaire des mises en production, et souvent un
pipeline plutôt que des manipulations directes. Exécutez d'abord `$env:DATAVERSE_URL="https://<prod-org>.crm3.dynamics.com"; pnpm test:dataverse`
pour confirmer que la prod possède tout ce que le code utilise.

:::

## Revenir en arrière

Vous ne pouvez pas annuler une importation ; décidez donc *avant* d'importer :

| Situation | Marche à suivre |
|---|---|
| Brisé après une **première** importation (rien n'existait avant) | **supprimez la solution gérée** dans cet environnement : tous ses éléments disparaissent avec elle, **y compris les données de ses tables** |
| Brisé après une **mise à niveau** | demandez à votre mentor. Dataverse n'installe pas une version antérieure par-dessus une plus récente, et supprimer une solution gérée détruit les données de ses tables ; l'issue habituelle est donc une nouvelle version avec le correctif (ou le code précédent sous un numéro supérieur) |
| Seul un flux pose problème | désactivez ce flux (**Off**) dans l'environnement, corrigez dans dev, exportez une nouvelle version |
| Des données ont été créées par la version défectueuse | les enregistrements ne sont pas supprimés par la suppression du code ; recensez-les et corrigez-les avec le propriétaire |

Conservez toujours le zip de chaque version importée. C'est votre porte de sortie.

**Suivant :** [quand un flux échoue](/docs/fr/internal/guide/6-ship/when-a-flow-fails/), ou [produire une version](/docs/fr/internal/guide/6-ship/release/) pour
transmettre le projet.
