---
title: "Flows as Code"
---

> **Référence.** L'outil XrmToolBox Flows as Code, version 1.7.0 : il pousse les fichiers JSON de flux depuis
> le dépôt vers les flux infonuagiques d'une solution Dataverse, sans exporter ni importer de solution,
> crée de nouveaux flux à partir de leurs fichiers, ajoute des flux à d'autres solutions ou les retire d'une solution, et
> répertorie les exécutions récentes avec leurs erreurs. Étapes dans l'ordre :
> [Construire un flux](/docs/fr/guide/5-flows/build-a-flow/#4-pousser-et-exécuter-en-dev).

## Onglet Flows

| Action | Effet |
|---|---|
| **Load flows** | **Flows of a solution...** ou **All cloud flows of the organization**. La dernière solution se rouvre à la connexion ; les solutions récentes sont sur la page de démarrage. |
| **Folder...** | le dossier du dépôt qui contient les fichiers de flux et `flows.links.json` (le dossier `flows` du projet) |
| clic droit > **Link to an existing file...** | lie un flux à un fichier que vous avez déjà : `out/<key>/flow.json` pour ce projet |
| **Save to folder** | écrit la version de l'environnement de chaque flux sous forme d'un `<flow name>.json` indenté et le lie ; il repère aussi les fichiers existants et propose de les lier |
| **Push changes** | pousse les fichiers liés (ci-dessous) |
| **More > Create new flows...** | crée les flux du fichier de liens que l'organisation ne possède pas encore, désactivés, à partir de leurs fichiers liés (ci-dessous) |
| **More > Turn on ticked flows** / **Turn off ticked flows** | active ou désactive les flux cochés (l'ancien menu déroulant Turn on / off se trouve maintenant sous More) |
| **Compare** | votre fichier par rapport à la version de l'environnement (outil intégré ou votre propre outil de comparaison) |
| **Refresh from disk** | relit chaque fichier lié |
| clic droit > **Open in your editor**, **Open in Power Automate**, **Turn on** / **Turn off**, **Unlink** | tel que nommé |
| clic droit > **Add to solution...** | ajoute les flux à une ou plusieurs autres solutions non gérées, avec leurs références de connexion et variables d'environnement (ci-dessous) |
| clic droit > **Remove from this solution** | retire le flux uniquement de la solution chargée ; le flux reste dans ses autres solutions (ci-dessous) |
| **Settings** | **Build command...**, **Build folder...** (utilisés lorsque le fichier de liens n'a pas de `buildCommand`), **Editor command...**, **Compare tool...**, **Forget environment answers** |

Les liens vont dans [`flows.links.json`](/docs/fr/guide/8-reference/project/configuration/#flowslinksjson), avec des chemins relatifs à
celui-ci, afin que l'équipe le valide dans Git. `pnpm flows:build` ajoute les flux qu'il compile au fichier ; un flux que vous liez
à la main (clic droit > **Link to an existing file...**) conserve sa propre entrée. Les identifiants des flux sont les mêmes dans chaque environnement où la solution est importée,
donc un seul dossier fonctionne pour dev et test. Les chemins dans le fichier ne peuvent pointer qu'à l'intérieur du dossier.

Chaque ligne de la liste affiche :

| Colonne | Valeurs |
|---|---|
| On / Off | si le flux est activé |
| Managed | les flux gérés sont en lecture seule ici : modifiez-les là où ils sont développés, puis importez la solution |
| State | *Same as the organization* (Identique à l'organisation) ; *Changed, not pushed* (Modifié, non poussé — bleu) ; *Changed, has errors* (Modifié, comporte des erreurs — rouge) ; *Not saved to the folder* (Non enregistré dans le dossier — gris) |

Cochez des flux pour agir sur plusieurs à la fois ; sans rien de coché, **Save to folder** agit sur chaque flux
affiché. Clic droit > **Compare with organization** (ou double-clic) en compare un. Save to folder
n'écrase jamais un fichier ayant des modifications non poussées sans demander, et laisse intacts les fichiers qui contiennent déjà
la même définition. **Unlink** oublie un lien et conserve le fichier. Renommer un fichier signifie
modifier aussi son chemin dans `flows.links.json`.

### Surveillance des fichiers

Les fichiers sont surveillés : un fichier enregistré affiche *Changed, not pushed*. L'indentation et les fins de ligne ne
comptent pas comme des modifications, seul le contenu JSON compte. La barre d'état affiche **Watching N file(s)** ; cliquez dessus
pour voir les dossiers surveillés et la dernière modification détectée. Une barre jaune nomme les fichiers relus et indique combien
comportent des erreurs. **Refresh from disk** relit chaque fichier (après un `git pull` ou un changement de
branche). Settings > **Reopen last solution** désactive la réouverture de la dernière solution à la connexion.

## Ce que fait une poussée

```mermaid
sequenceDiagram
  actor Dev as Vous
  participant X as Flows as Code
  participant F as flows/out/KEY/flow.json
  participant O as Dataverse (dev ou test)
  Dev->>X: Push changes
  X->>F: buildCommand (pnpm flows:build), puis vérifier le fichier
  X->>O: relire le flux : modifié par quelqu'un d'autre ?
  alt modifié par quelqu'un d'autre
    X-->>Dev: décoché, comparer d'abord
  else inchangé
    X->>O: désactiver le flux
    X->>O: mettre à jour sa définition
    X->>O: le réactiver
    X-->>Dev: poussé (ou : flux DÉSACTIVÉ, et pourquoi)
  end
```

- **Compiler d'abord** : la `buildCommand` de `flows.links.json` s'exécute dans le dossier du fichier de liens avant
  chaque poussée, une fois que vous l'avez autorisée (et de nouveau chaque fois qu'elle change). Une compilation échouée arrête la poussée.
- **Vérifications** : JSON valide, un déclencheur, `runAfter` nommant des actions du même bloc, chaque connexion
  déclarée dans `connectionReferences`. `pnpm flows:build` vérifie bien plus de règles ([vérifications flowkit](/docs/fr/guide/8-reference/flows/flowkit/#vérifications)).
- **Désactiver, mettre à jour, réactiver** : un flux activé est désactivé, mis à jour, puis réactivé (Dataverse
  n'accepte pas une nouvelle définition pour un flux activé). Un flux désactivé est mis à jour et reste désactivé.
  Si une mise à jour est refusée, un flux qui était activé est réactivé avec sa définition précédente. Si
  sa réactivation échoue, le résultat indique en rouge que le flux est DÉSACTIVÉ (OFF), jusqu'à ce que vous le corrigiez et l'activiez.
  Les exécutions déjà démarrées se terminent avec la définition précédente.
- **Non cochables** : les flux comportant des erreurs et les flux gérés.
- **Modifié par quelqu'un d'autre** : chaque flux est d'abord relu ; un flux modifié depuis votre chargement est
  décoché et peut être comparé (**Compare...**) ; le cocher écrase leur modification après votre confirmation.
- **Outil de comparaison** : les deux côtés sont indentés de la même manière avant la comparaison, afin que seuls les changements réels
  apparaissent. Settings > **Compare tool...** configure le vôtre (WinMerge, Beyond Compare, VS Code avec
  `--diff`), utilisé par **Open in compare tool** dans la fenêtre de comparaison.
- **Développement et test uniquement** : demandé une fois par environnement ; la production et les environnements libellés
  PROD dans XrmToolBox sont refusés.

## Créer de nouveaux flux

**More > Create new flows...** crée les flux de `flows.links.json` dont l'identifiant n'est pas encore dans
l'organisation, dans la solution chargée. Chacun est créé **désactivé**, à partir de son fichier lié, avec
l'identifiant du fichier de liens, de sorte que le flux possède le même identifiant dans chaque environnement.

Avant de créer un flux, la fenêtre crée aussi ce qui manque au flux dans la solution :

- **les variables d'environnement**, à partir des paramètres du fichier de flux : nom d'affichage, type, valeur par défaut
  (la valeur par défaut de développement qu'écrit flowkit) et description ;
- **les références de connexion**, sans connexion (les connexions ne sont pas stockées dans Dataverse).

La fenêtre répertorie d'abord les flux. Un flux qui peut être créé est coché, et sa colonne **Ready** indique
« Ready: creates first ... » avec les noms des références de connexion et variables d'environnement qu'il
crée. Un flux ne peut pas être coché (il est grisé, et la colonne **Ready** explique pourquoi) lorsque :

- son fichier est manquant ou comporte des erreurs ;
- un flux portant son identifiant existe en dehors de la solution chargée (ajoutez plutôt ce flux à la solution).

La commande de compilation s'exécute d'abord, comme lors d'une poussée, et uniquement en développement et test, comme lors d'une poussée. Un lien
peut contenir un champ facultatif `"description"`, qui est attribué au nouveau flux.

Avant d'activer le flux, ouvrez la solution dans Power Apps (dev), ouvrez chaque nouvelle référence de
connexion et choisissez une connexion (connectée avec votre compte ou le compte de service du projet).

Le bouton **Also add to other solutions...** de la fenêtre ajoute chaque flux créé, avec ses références de
connexion et ses variables d'environnement, aux solutions que vous choisissez (voir ci-dessous).

## Solutions d'un flux

Un flux peut figurer dans plus d'une solution non gérée. Les deux options de menu ne modifient que l'appartenance : le
flux n'est jamais copié ni supprimé, donc son identifiant et son historique d'exécution restent intacts.

- **Add to solution...** ajoute les flux sélectionnés à une ou plusieurs autres solutions non gérées. Par défaut
  (**Also add its connection references and environment variables**), il ajoute également les propres références de
  connexion et variables d'environnement du flux, trouvées par nom. Il n'utilise jamais la fonction « ajouter les composants requis »
  de Dataverse, qui ajouterait des tables entières. Une référence ou variable absente de
  l'environnement est signalée, pas créée.
- **Remove from this solution** retire le flux uniquement de la solution chargée. Le flux reste, et
  reste dans ses autres solutions, que la fenêtre de confirmation énumère. C'est refusé lorsqu'il s'agit de la dernière
  solution du flux : un flux hors de toute solution est invisible pour l'outil. Ses références de connexion et
  variables d'environnement ne sont pas retirées, car d'autres flux peuvent les utiliser.

Les solutions gérées et système (Default, Active, Basic) ne sont jamais proposées. Développement et test uniquement,
comme pour la poussée.

Pour déplacer un flux d'une solution à une autre :

1. Chargez l'ancienne solution (**Load flows**).
2. Clic droit sur le flux > **Add to solution...** > la nouvelle solution.
3. Clic droit sur le flux > **Remove from this solution**.

## Onglet Runs

Les exécutions récentes des flux chargés, lues depuis la table Dataverse **Flow Run** (`flowrun`).
En lecture seule, donc cela fonctionne sur n'importe quel environnement, production incluse.

| Colonne | Depuis `flowrun` |
|---|---|
| Flow, Status, Start, Duration, Trigger | `workflow`, `status`, `starttime`, `duration`, `triggertype` |
| Error code, Error message | `errorcode`, `errormessage` |

| Contrôle | Choix |
|---|---|
| Show | **All runs** ou **Failed only** |
| Last N days | 1, 3, 7, 14, 28 ou 60 ; 7 par défaut |
| **Failed first** | place les exécutions en échec en haut (les exécutions en échec sont en rouge) |
| **Refresh** (F5) | relit les exécutions |
| double-clic sur une exécution | l'ouvre dans Power Automate, où chaque action affiche ses entrées et sorties |
| clic droit > **Copy error** (Ctrl+C) | copie le flux, l'exécution, le statut, le début, le déclencheur, le code et le message d'erreur, ainsi que l'adresse de l'exécution : ce qu'il faut envoyer lorsque vous demandez de l'aide |

Au plus 5 000 des exécutions les plus récentes sont affichées. Dataverse conserve les exécutions 28 jours par défaut. Seuls les flux dans des
solutions y ont des exécutions, et chaque propriétaire de flux doit disposer d'un accès en lecture sur Flow Run pour que ses exécutions soient
enregistrées. L'historique peut manquer des exécutions en cas de forte charge : l'historique propre à Power Automate est complet.
La requête n'a pas encore été testée sur un environnement réel.

| L'onglet indique | Cause |
|---|---|
| the run history cannot be read | l'historique d'exécution des flux infonuagiques dans Dataverse est désactivé pour l'environnement (centre d'administration Power Platform > l'environnement > **Settings** > **Product** > **Features** > **Cloud flow run history in Dataverse**), ou votre rôle n'a pas d'accès en lecture sur Flow Run : demandez à votre administrateur |
| no runs in the last N days | les flux ne se sont pas exécutés, l'historique conserve moins de jours, ou il a été désactivé |

L'ouverture d'une exécution dans Power Automate nécessite l'identifiant d'environnement, que XrmToolBox connaît pour la plupart des connexions.

## Limites

- Uniquement les flux à l'intérieur de solutions Dataverse (enregistrements `workflow` de catégorie 5) ; pas « Mes flux ».
- Les nouveaux flux sont créés à partir de fichiers liés avec **Create new flows** (qui crée aussi leurs références de
  connexion et variables d'environnement manquantes), ou arrivent avec une importation de solution. Il ne crée jamais
  de flux hors d'une solution.
- Une modification faite dans le concepteur est écrasée lors de la poussée suivante : recopiez-la d'abord dans `flow.py`.

## Sécurité

L'outil utilise votre connexion XrmToolBox et vos droits. Rien ne change dans l'environnement sans
**Push changes**, **Create new flows** (pour les flux que vous cochez), **Add to solution...**, **Remove from
this solution**, **Also add to other solutions...**, ou **Turn on** / **Turn off** ; l'onglet Runs ne fait que
lire.
La commande de compilation, la commande d'éditeur et l'outil de comparaison s'exécutent sur votre ordinateur avec vos droits ; une commande de compilation
provenant du dépôt ne s'exécute qu'après votre autorisation. Les réglages restent sur votre ordinateur (dossiers,
réponses d'environnement, commande d'éditeur). De plus, **Open in your editor** utilise `code` par défaut (modifiez-le
dans Settings > **Editor command...**) et se rabat sur le Bloc-notes.

## Touches

Ctrl+F recherche les flux par nom, F5 recharge (sur l'onglet Runs : relit les exécutions), F1 ouvre l'aide.

## Installation

`tools\xrmtoolbox\install.cmd` ([Outils XrmToolBox](/docs/fr/guide/8-reference/tools/overview/#les-installer-ou-les-mettre-à-jour)) ; le zip
contient `FlowsAsCode.dll`.
