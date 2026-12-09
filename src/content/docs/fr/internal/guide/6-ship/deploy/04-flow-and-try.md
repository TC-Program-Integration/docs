---
title: "Déployer, la première fois : flux, puis essai"
sidebar:
  label: "Flux, puis essai"
---

> **Pour :** les étapes 4 et 5 de [la première fois](/docs/fr/internal/guide/6-ship/deploy/01-first-time/). **Résultat :** le flux *Callback alert*
> est dans dev et activé, `pnpm dv:verify` indique que tout est en place et les trois demandes d'essai
> se comportent comme prévu.

## 4. Le flux

Un flux atteint Dataverse de deux façons. Vous utilisez la première une seule fois, la seconde tous les jours ensuite.

| | Première fois | Chaque fois par la suite |
|---|---|---|
| Quoi | **créer** le flux à partir de son fichier avec [Flows as Code](/docs/fr/tools/plugins/flows-as-code/) (**More > Create new flows...**). Le zip de solution produit par `pnpm flows:build` est l'autre option | **pousser** `flow.json` avec Flows as Code |
| Pourquoi | Flows as Code ne crée un flux qu'à partir d'un fichier lié ; la fenêtre crée les références de connexion et les variables d'environnement requises | rapide : aucune exportation ni importation |
| Ce qu'elle crée | le flux, désactivé | rien ; elle remplace les étapes du flux |

### Vérifier les paramètres et compiler

`flows/solution.json` contient le véritable `publisher` du projet (son nom unique, tiré de l'étape 1), `prefix`,
et un `uniqueName` pour la solution de flux. `flows/callback-alert/settings.py` contient les vrais noms
de l'étape 2 (nom d'ensemble de la table `pidev_callbackrequests`, colonne de recherche `_pidev_contact_value`).

```powershell
pnpm flows:build
```

La commande formate, applique le lint et vérifie les types du code Python, valide chaque flux (une erreur arrête la compilation en
indiquant la raison), puis génère :

```text
flows/out/CallbackAlert/flow.json          the flow, to read or to push
flows/out/flows.json                       key, name and id of each flow, for dv:verify
flows/out/MyProjectFlows_1_0_0_0.zip       the solution to import once
```

Ses dernières lignes énumèrent les **références de connexion** dont chaque flux a besoin (ici une pour Dataverse et une
pour Outlook).

### Le lier dans Flows as Code

Le fichier de liens doit nommer le flux avant que Flows as Code puisse le créer.

1. Si la solution de flux n'est pas encore dans dev, créez-la : Power Apps (dev) > **Solutions > New
   solution**, avec les champs `displayName`, `uniqueName`, l'éditeur et `version` de
   `flows/solution.json`.
2. `pnpm flows:build` ajoute le flux à `flows/flows.links.json` : `id` correspond au `workflowId` dans
   `flows/out/flows.json`, `name` à son nom, et `file` vaut `out/CallbackAlert/flow.json`. Elle configure aussi
   `buildCommand` à `pnpm flows:build`. Vérifiez que l'entrée est présente et autorisez la commande de compilation une fois :
   chaque poussée recompilera d'abord automatiquement.
3. Dans XrmToolBox, connectez-vous à dev et ouvrez **Flows as Code**. Répondez *dev* lorsqu'on vous le demande. Chargez la
   solution de flux (**Load flows > Flows of a solution...**) et réglez **Folder...** sur le dossier
   `flows` du projet.

### Le créer (première fois seulement)

1. **More > Create new flows...**. La fenêtre affiche les flux du fichier de liens que dev ne possède
   pas encore. Cochez le flux et créez-le. La fenêtre crée d'abord les références de connexion et les
   variables d'environnement manquantes, puis le flux. Il est créé **désactivé**.
2. Avant d'activer le flux, ouvrez la solution dans Power Apps (dev). Ouvrez chaque nouvelle référence de
   connexion et choisissez une connexion authentifiée sous **votre compte** (ou le compte de service du projet).

**Ou : importer le zip.** Power Apps (dev) > **Solutions > Import solution > Browse** > le zip >
**Next**. L'assistant demande une connexion pour chaque référence de connexion (une vers Dataverse, une vers
Outlook, authentifiée sous **votre compte**) : sélectionnez-les ou créez-les, puis cliquez sur **Import**. Le flux arrive dans une nouvelle
solution, probablement **désactivé**. Liez-le ensuite comme ci-dessus, en utilisant **Link to an existing file** >
`flows/out/CallbackAlert/flow.json`. Si votre projet conserve les flux dans la même solution que la
table, ajoutez-y également le flux : dans *Callback request* > **Add existing > Automation > Cloud flow**.

### L'inspecter et l'activer

Ouvrez le flux dans Power Automate. Vous devriez reconnaître la structure que vous avez écrite : un déclencheur, deux *Get a row*, une
condition et un courriel dans une portée `Try`, avec une portée `Catch` à côté. Un **avertissement** rouge sur une
étape (par exemple « connection invalid ») indique un problème de connexion, non un problème de code : ouvrez l'étape
et choisissez une connexion valide. Activez ensuite le flux (**On**).

À partir de maintenant, toute modification suit ce cycle : modifiez `flow.py`, cliquez sur **Push changes**
([la boucle de déploiement](/docs/fr/internal/guide/6-ship/deploy/#4-pousser-les-flux)). Une modification effectuée dans le concepteur doit être reportée
dans `flow.py`, sinon la prochaine poussée l'écrasera.

## 5. Essayer dans dev

Vérifiez d'abord que chaque élément est présent :

```powershell
pnpm dv:verify
```

Chaque ligne doit afficher `ok` : les quatre ressources web, le bouton et le flux (existe et est activé).
Un `NO` désigne ce qui manque ([la boucle de déploiement](/docs/fr/internal/guide/6-ship/deploy/#5-vérifier)).

Ensuite, effectuez ces trois essais sur un vrai contact, avec votre mentor.

| Essai | Résultat attendu |
|---|---|
| **Une demande normale** (priorité Normal) | la boîte de dialogue sauvegarde ; un enregistrement *Callback request* contient chaque champ tel que saisi ; **aucune exécution du flux** |
| **Une demande Urgent avec un numéro de téléphone** | l'enregistrement existe ; une exécution, **Succeeded** (réussie) ; le propriétaire du contact reçoit le courriel (vérifiez sa boîte de réception, ou *Éléments envoyés* du compte de la connexion) |
| **Une demande qu'une règle doit refuser** (Urgent sans téléphone) | la boîte de dialogue affiche le message de la règle et **rien** n'est sauvegardé |

Où regarder :

- **L'enregistrement :** l'application > Callback requests > ouvrez-le et comparez chaque champ à ce que vous avez saisi.
- **L'exécution :** l'onglet **Runs** de Flows as Code affiche chaque exécution, son état et son erreur ;
  un double-clic l'ouvre dans Power Automate, où chaque étape montre ses entrées et ses sorties
  ([quand un flux échoue](/docs/fr/internal/guide/6-ship/when-a-flow-fails/)).
- **Aucune exécution du tout :** le flux est désactivé (Off), ou le filtre du déclencheur ne correspondait pas (Urgent porte le numéro
  `2` ; vérifiez les valeurs numériques des choix de l'étape 2).

Corrigez, recompilez, poussez de nouveau et répétez. Quand les trois essais se comportent correctement, votre travail est dans dev.

**Suivant :** [Exporter, importer, revenir en arrière](/docs/fr/internal/guide/6-ship/deploy/05-export-import/).
