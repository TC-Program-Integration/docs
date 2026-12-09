---
title: "Synchronisation des affectations intérimaires (SharePoint vers Dataverse) : Démarrage rapide : pousser le flux"
sidebar:
  label: "Démarrage rapide : pousser le flux"
---

> Partie 2 sur 3 de [Synchronisation des affectations intérimaires (SharePoint vers Dataverse)](/docs/fr/internal/tan-bdn/acting-sync/).

## Démarrage rapide : pousser le flux

Le flux est déclaré dans `flows/acting-sync-daily/flow.py`, qui ne fait que déclarer le flux ; les
étapes qu'il exécute sont dans `flows/lib/acting_sync/` (organisation dans [le flux et son fonctionnement](/docs/fr/internal/tan-bdn/acting-sync/03-flow-and-operation/#le-code)). `pnpm flows:build` écrit
`flows/out/ActingSync/flow.json` (le JSON généré se trouve à la fin de cette page) ; modifiez `flow.py` et
recompilez plutôt que d'éditer le JSON à la main. Comment les flux sont écrits et poussés :
[Construire un flux](/docs/fr/internal/guide/5-flows/build-a-flow/).

1. Dans make.powerapps.com, environnement dev, assurez-vous que le flux TAN-BDN Acting Sync existe dans la
   solution, avec une connexion SharePoint et une connexion Dataverse pour le compte sous lequel le flux doit s'exécuter. Les
   références de connexion utilisées par le flux sont `nopspi_ActingSyncDataverse` et `nopspi_ActingSyncSharePoint`
   (le préfixe provient de `flows/solution.json`).
2. `pnpm flows:build`.
3. Dans XrmToolBox (Flows as Code, connecté à dev) : choisissez la solution, **Link to existing file**
   `flows/out/ActingSync/flow.json`, **Push changes**.
4. `pnpm dv:verify` doit indiquer le flux à `ok` et activé. Exécutez-le une fois (depuis Power Automate), puis consultez
   l'exécution dans l'onglet **Runs** de Flows as Code (une ligne non appariée apparaît comme avertissement sur une exécution réussie) ([quand un flux échoue](/docs/fr/internal/guide/6-ship/when-a-flow-fails/)). Vérifiez que chaque ligne dont la date de fin est passée est inactive,
   et que les lignes énumérées comme sans correspondance dans l'avertissement sont bien celles attendues.
5. Pour test et prod, le flux voyage avec la solution (le plugiciel refuse la production).

Deux noms dans le JSON sont déduits et non vérifiés : le nom de jeu d'entités de la table
`nopspi_actingassignmentses` et les noms de recherche `nopspi_Position` / `nopspi_Actor`. Si la première
exécution échoue sur ces noms, exécutez `pnpm dv:q tools/queries/acting-entity-set.xml` et envoyez la sortie.

Les étapes ci-dessous décrivent ce que fait le flux, pour le lire ou le reconstruire à la main.

---

**Précédent :** [Source, table Dataverse et correspondance des utilisateurs](/docs/fr/internal/tan-bdn/acting-sync/01-data-model/) · **Suivant :** [Le flux, dev et prod, et la suite](/docs/fr/internal/tan-bdn/acting-sync/03-flow-and-operation/)
