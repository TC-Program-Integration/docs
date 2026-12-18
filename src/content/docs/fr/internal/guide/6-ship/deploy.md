---
title: "Déployer"
---

> **Pour :** déployer une fonctionnalité ou un flux dans dev, vérifier qu'il s'y trouve, puis le passer en prod.
> **Prérequis :** le rôle System Customizer dans dev, `pac` connecté et les outils XrmToolBox installés.
> **Résultat :** votre travail s'exécute dans dev et la prod le reçoit par importation de solution.

Tout passe par la **solution non gérée du projet dans dev**. Test et prod reçoivent cette solution
par exportation et importation (ou via le pipeline de votre organisation), jamais par des modifications manuelles.

**Première fois ?** Les éléments n'existent pas encore dans Dataverse et quelques étapes ne se font qu'une
seule fois. Suivez [La première fois](/docs/fr/internal/guide/6-ship/deploy/01-first-time/) avec un mentor, puis revenez à cette boucle.

```mermaid
flowchart TB
  b["1. Compiler<br/>pnpm build, pnpm flows:build"] --> w["2. Ressources web<br/>Web Resources Manager"]
  w --> c["3. Boutons<br/>Command Buttons"]
  c --> f["4. Flux<br/>Flows as Code"]
  f --> v["5. Vérifier<br/>pnpm dv:verify"]
  v --> t{"6. Essayer dans dev<br/>scénario principal, un scénario d'erreur"}
  t -->|"fonctionne"| p["7. Prod<br/>exportation et importation de solution"]
  t -->|"ne fonctionne pas"| fix["Corriger le code"] --> b
```

*La boucle de déploiement. Les étapes 2 à 4 poussent uniquement vers dev.*

## Avant de commencer

| Vérification | Comment |
|---|---|
| `pac` est connecté à **dev** | `pac org who` ([installer et se connecter](/docs/fr/internal/guide/2-set-up/01-install/)) |
| Vous pouvez y travailler | `pnpm dv:access` : votre compte existe, est activé, possède le rôle System Customizer, et l'éditeur ainsi que la solution du projet existent |
| Les outils XrmToolBox sont installés | `tools\xrmtoolbox\install.cmd` ([outils XrmToolBox](/docs/fr/internal/guide/8-reference/tools/overview/)) |
| Le code est prêt | `pnpm check` réussit (les crochets git et l'intégration continue l'exécutent aussi) |

`pnpm dv:access new.student@example.com` vérifie le compte d'une autre personne (il faut un accès en lecture
aux utilisateurs et aux rôles), et `--roles "System Customizer,Basic User"` modifie les rôles attendus. Chaque
commande `dv:` accepte `--env https://<org>.crm3.dynamics.com` pour cibler un autre environnement que celui
sélectionné dans `pac`, et fonctionne uniquement en lecture seule. Si le problème concerne les accès, consultez
[accès et sécurité](/docs/fr/internal/guide/9-help/access-and-security/) avant d'essayer autre chose.

## Une seule commande

`pnpm deploy:dev` fait les étapes 1 à 5 ci-dessous en un seul passage : le schéma, les flux, les ressources web, les
boutons de commande et, si le projet en a une, la fonction Azure. Il s'arrête à la première erreur, exécute
`pnpm dv:verify`, puis marque le commit localement par `deployed/dev/<heure>` (l'étiquette n'est pas poussée). Il a
besoin de `deploy.config.json` à la racine du projet, et refuse un arbre modifié ainsi que toute branche autre que
`main`. Il demande confirmation avant de s'exécuter, et nomme la connexion XrmToolBox dans la question :

```powershell
pnpm deploy:dev --dry-run               # les commandes et l'organisation cible, rien n'est exécuté
pnpm deploy:dev                         # demande confirmation, puis déploie chaque étape configurée
pnpm deploy:dev --only flows,webresources
```

Un nouveau flux doit toujours être créé une fois dans XrmToolBox (Flows as Code, **Plus**, **Créer de nouveaux
flux...**) : la commande ne met à jour que les flux qui existent. Les options et le fichier sont décrits dans
[les commandes](/docs/fr/internal/guide/8-reference/project/commands/#livraison) et
[la configuration](/docs/fr/internal/guide/8-reference/project/configuration/#deployconfigjson).

Les étapes ci-dessous font le même travail, une à la fois. Utilisez-les quand une seule étape doit s'exécuter seule,
ou quand la commande s'arrête et que vous voulez voir où.

## 1. Compiler

```powershell
pnpm build              # formatage, lint, vérification des types, puis dist/
pnpm flows:build        # si vous avez modifié des flux
```

`pnpm build` génère `dist/`, `webresources.links.xml` (pour Web Resources Manager) et
`dist/deploy.json` (pour Command Buttons et `dv:verify`). Elle affiche chaque ressource web ainsi que le
point d'entrée de chaque bibliothèque de commandes, lu à partir du fichier `command.js` compilé :

```text
  pidev_quick_task_command.js
  pidev_quick_task_page.js
  pidev_quick_task_page.html
  pidev_quick_task_page.css

Command entry points (command designer: Library and Function):
  Library  pidev_quick_task_command.js
  Function QuickTask.open
```

`pnpm flows:build` écrit `flows/out/<key>/flow.json` pour chaque flux ainsi que `flows/out/flows.json`
(pour `dv:verify`), et dresse la liste des références de connexion requises par chaque flux.

## 2. Pousser les ressources web

Dans XrmToolBox, connectez-vous à dev et ouvrez **Web Resources Manager**. **Push changes** exécute
`pnpm build`, affiche ce qui a changé, pousse les fichiers et les publie.

Cela nécessite le fichier de liens une seule fois par ordinateur : **Link files** > **Use a links file...** >
`webresources.links.xml`. Si les ressources web d'une fonctionnalité n'existent pas encore, créez-les d'abord avec
**Open > Local folder...** > `dist` ([la première fois](/docs/fr/internal/guide/6-ship/deploy/03-web-resources-and-button/)).

## 3. Créer ou mettre à jour les boutons

Décrivez chaque bouton dans `webresources.config.mjs` (`buttons`) et compilez. Dans XrmToolBox, ouvrez
**Command Buttons**, choisissez le dossier du projet, l'application et la solution, vérifiez l'état de chaque
bouton (*Missing*, *Up to date*, *Different*...), puis cliquez sur **Publish selected**. L'outil crée ou met à jour
les boutons et publie l'application ; il n'en supprime jamais
([états et paramètres](/docs/fr/internal/guide/8-reference/tools/overview/#boutons-de-commande--deployjson)).

Un bouton ne change que lorsque son libellé, sa table ou son point d'entrée change. La plupart des déploiements sautent cette étape.

## 4. Pousser les flux

Dans XrmToolBox, ouvrez **Flows as Code**, choisissez la solution, puis cliquez sur **Push changes**. Chaque fichier lié
`flows/out/<key>/flow.json` est vérifié, puis le flux est désactivé, mis à jour et réactivé.
Lier un fichier, configurer `buildCommand` et créer un nouveau flux :
[Construire un flux](/docs/fr/internal/guide/5-flows/build-a-flow/#4-pousser-et-exécuter-en-dev).

Si quelqu'un a modifié le flux dans le concepteur, reportez d'abord le changement dans `flow.py`, sinon la poussée
l'écrasera.

## Un même flux dans plusieurs solutions

Un flux appartient à une solution par **appartenance**. Chaque solution possède son propre fichier zip, et le zip d'une
solution contient les flux qui en sont membres. Un flux n'est pas copié : il est compilé une seule fois
(`flows/out/<key>/flow.json`), et chaque zip qui l'inclut embarque ce même JSON. Dans l'environnement,
le flux correspond à un seul workflow, doté d'un seul identifiant, présent dans chaque solution qui le contient.

- **Solution d'origine et préfixe.** L'objet racine de `flows/solution.json` définit la solution d'origine. Chaque
  flux est compilé avec le préfixe de cette solution, de sorte que ses références de connexion (`<prefix>_<Flow><Connector>`)
  et ses variables d'environnement conservent ce préfixe dans toutes les solutions. Une solution supplémentaire peut avoir un autre
  préfixe ; `build-all` affiche alors un avertissement, car le flux partagé garde le préfixe d'origine.
- **Identifiant `workflow_id` fixe.** Un flux présent dans deux solutions ou plus doit définir `workflow_id` dans son `flow.py`.
  Sans cela, son identifiant est dérivé du nom unique de la solution d'origine ; renommer cette solution,
  ou déplacer le flux vers une autre solution d'origine, créerait un nouveau flux. `build-all` s'arrête et nomme les
  solutions concernées.
- **Appartenance dans le fichier.** Ajoutez le dossier du flux dans le tableau `flows` de chaque solution qui doit
  le contenir, dans `flows/solution.json` ([configuration](/docs/fr/internal/guide/8-reference/project/configuration/#flowssolutionjson)),
  puis exécutez `pnpm flows:build`. Compilez une seule solution avec
  `uv run python flows/build-all.py --only-solution <uniquename>`.
- **Dans l'environnement.** Le fichier ne façonne que les archives zip. Pour modifier les solutions qui contiennent un flux dans
  dev ou test, utilisez Flows as Code : clic droit > **Add to solution...** ou **Remove from this
  solution** ([Solutions d'un flux](/docs/fr/tools/plugins/flows-as-code/#solutions-dun-flux)).
  Déplacer un flux revient à faire les deux : l'ajouter à la nouvelle solution, puis le retirer de l'ancienne.

## 5. Vérifier

```powershell
pnpm dv:verify
```

Cette commande lit `dist/deploy.json` et `flows/out/flows.json` issus des dernières compilations et vérifie que chaque
ressource web existe exactement sous le nom compilé, que chaque bouton existe et que chaque flux existe et est activé :

```text
ok  Web resource    pidev_quick_task_command.js                 exists
NO  Web resource    pidev_quick_task_page.css                   missing: upload it
ok  Command button  Quick task (account)                         exists
NO  Flow            Overdue task reminder                        exists but is off
```

Elle ne peut pas détecter si une ressource web a été **publiée**. Si tout existe et que vous voyez encore
l'ancienne version : cliquez sur **Publish all customizations** (Publier toutes les personnalisations), puis faites Ctrl+F5.

## 6. Essayer dans dev

Ouvrez un enregistrement, appuyez sur Ctrl+F5, puis cliquez sur le bouton. Parcourez le scénario principal et un scénario d'erreur,
et vérifiez l'enregistrement sauvegardé. Pour les flux, ouvrez l'onglet **Runs** de Flows as Code : vous y voyez chaque exécution, son état
et son erreur ([quand un flux échoue](/docs/fr/internal/guide/6-ship/when-a-flow-fails/)).

Quelque chose ne va pas : corrigez le code et refaites un tour de boucle. Le tableau des symptômes se trouve dans
[dépannage](/docs/fr/internal/guide/9-help/troubleshooting/).

## 7. Prod

Les outils XrmToolBox refusent la production. La prod reçoit la solution :

1. Vérifiez que la prod dispose de ce que le code utilise :
   `$env:DATAVERSE_URL="https://<prod-org>.crm3.dynamics.com"; pnpm test:dataverse`
2. Incrémentez la version de la solution dans dev (et `version` dans `flows/solution.json`).
3. Exécutez **Publish all customizations**, exportez la solution (en mode géré, sauf avis contraire de votre
   organisation), puis importez-la dans prod ou lancez le pipeline.
4. Définissez les connexions de prod pour les flux et activez-les.
5. Effectuez un test sommaire avec un enregistrement de test, puis supprimez-le. `pnpm dv:verify --env <prod url>` confirme
   que chaque élément est bien arrivé.

Solution gérée ou non gérée, ordre d'importation, test sommaire et marche arrière :
[exporter, importer, revenir en arrière](/docs/fr/internal/guide/6-ship/deploy/05-export-import/).

**Suivant :** transmettre le projet avec [produire une version](/docs/fr/internal/guide/6-ship/release/).
