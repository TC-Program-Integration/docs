---
title: "OrgChart Manager Sync"
---

> **Référence.** L'outil XrmToolBox OrgChart Manager Sync, version 1.0.0 : il définit le
> **gestionnaire** (**Manager**, `parentsystemuserid`) de chaque employé dans un environnement de développement ou de test à partir de l'OrgChart de l'entreprise,
> après un aperçu en lecture seule. Il ne fait pas partie du déploiement des ressources web, des boutons ou des flux ; il renseigne un
> champ utilisateur. Son onglet **Help** couvre les mêmes points à l'intérieur de l'outil.

Il préfère ignorer et signaler plutôt que deviner, et il n'écrit rien qu'il ne vous ait montré d'abord.

## D'où provient le plan

| Entrée | Bouton | Ce qu'il charge |
|---|---|---|
| **A. L'OrgChart** | **Crawl OrgChart...** | lance l'exploration pour vous, puis charge l'organigramme enregistré |
| | **Open OrgChart...** | un organigramme enregistré précédemment par `pnpm orgchart:crawl` (JSON GetChartData, une liste de ceux-ci, ou un HAR) |
| **B. Un fichier de plan** | **Open plan CSV...** | `orgchart-sync-plan.csv`, créé par `pnpm orgchart:plan` ([l'outil en ligne de commande](/docs/fr/internal/orgchart/orgchart-sync/)) |

**Crawl OrgChart...** demande le dossier `orgchart-sync` (exige `node` dans le PATH et `pnpm install`
effectué une fois), tout l'organigramme ou une branche (identifiant de case ou URL), le nombre de passes et où enregistrer
le JSON. Il exécute `node tools\orgchart.mjs crawl ...` comme processus enfant, affiche sa sortie dans le panneau du journal
et charge le fichier à la fin. **Stop** arrête l'exploration. Microsoft Edge sans tête (*headless Edge*) se connecte à l'OrgChart
avec votre session Windows ; l'outil lui-même ne lit et ne transmet aucun identifiant, témoin ou jeton. C'est
le seul appel réseau autre que vers Dataverse, et c'est l'exploration qui l'effectue, pas l'outil.

### Format du CSV de plan

RFC 4180, UTF-8, une ligne d'en-tête, ces colonnes :

`employeeId, employeeName, employeeEmail, managerId, managerName, managerEmail, unit`

Une ligne ressemble à ceci (les GUID et les noms sont fictifs) :

```csv
employeeId,employeeName,employeeEmail,managerId,managerName,managerEmail,unit
3b1e0c9d-4f2a-4e6b-8a7c-5d9e1f0a2b3c,"Doe, Jane",jane.doe@example.org,7f3c0e2a-1b2d-4e5f-8a9b-0c1d2e3f4a5b,Sam Roe,sam.roe@example.org,Unité exemple
```

Le nom est entre guillemets parce qu'il contient une virgule : lisez le fichier avec un lecteur CSV, jamais en coupant aux virgules.

`employeeId` et `managerId` sont des GUID `systemuserid` Dataverse ; les autres colonnes servent à l'affichage et aux
rapports. Les problèmes sont listés en premier et ces lignes sont ignorées, jamais corrigées silencieusement :

| Problème | Résultat |
|---|---|
| un GUID invalide | ligne ignorée |
| un employé qui est son propre gestionnaire | ligne ignorée |
| un employé sur plusieurs lignes | toutes ses lignes ignorées |
| un cycle (détecté après la lecture d'aperçu, à l'aide des gestionnaires actuels de toute personne absente du plan) | lignes ignorées |
| un fichier vide | rien à prévisualiser |

## Étapes

1. Connectez-vous à un environnement **dev ou test**. Chargez le plan (tableau ci-dessus).
2. **Preview** (lecture seule). Entrée organigramme : l'outil lit les utilisateurs internes activés de
   l'environnement, apparie les personnes par nom, trouve le superviseur de chaque personne en remontant les unités et
   construit le plan. Chaque ligne reçoit une classe ([ci-dessous](#classes-de-lignes)). Un avertissement s'affiche lorsqu'une classe
   inattendue représente plus de 25 % du plan. Le plan est construit par environnement : se reconnecter signifie
   refaire l'aperçu.
3. Lisez les compteurs et le tableau. Filtrez-le, sélectionnez une ligne pour ses détails, décochez les lignes que vous ne voulez pas écrire.
4. **Apply** n'est activé qu'après un aperçu du même fichier, de la même connexion et de la même case à cocher. Il demande dev ou
   test (une fois), puis affiche l'environnement, la réponse et le nombre de lignes : « This writes to Dataverse. »
5. Enregistrez les résultats et les problèmes si vous en avez besoin ([fichiers de sortie](#fichiers-de-sortie)).

Exécuter le même fichier de nouveau est sans danger : les lignes déjà correctes ne sont pas réécrites.

**Only set empty managers** est activé par défaut : les lignes *Will change* sont listées mais pas écrites. Le désactiver
demande une deuxième confirmation.

## Classes de lignes

Chaque ligne appartient à une seule classe.

| Classe | Signification | Écrite |
|---|---|---|
| *Will set* (Sera défini) | l'employé n'a pas encore de gestionnaire | oui |
| *Will change* (Sera modifié) | l'employé a un autre gestionnaire | uniquement lorsque **Only set empty managers** est désactivé |
| *Already correct* (Déjà correct) | le gestionnaire est déjà celui prévu | non |
| *Employee not found* / *Employee disabled* | aucun utilisateur utilisable pour l'employé | non |
| *Manager not found* / *Manager disabled* | aucun utilisateur utilisable pour le gestionnaire | non |
| *Issue* (Problème) | un GUID invalide, un auto-gestionnaire, un employé en double ou un cycle | non, listée |

## Comment les personnes sont appariées (entrée organigramme)

Une personne n'est acceptée que lorsqu'**exactement un** utilisateur correspond ; les autres ne sont jamais devinées. Les accents, la casse et
la ponctuation sont ignorés. Règles, dans l'ordre :

1. Prénom et nom de famille.
2. Si plusieurs utilisateurs le partagent, le deuxième prénom ou l'initiale tranche, lorsque les deux côtés en ont un.
3. Sinon, les mêmes mots dans n'importe quel ordre entre prénom, deuxième prénom et nom de famille.
4. Sinon, le premier mot du prénom et le dernier mot du nom de famille.

Les personnes acceptées par les règles 2 à 4 sont marquées `RelaxedMatch` dans la liste de révision afin que vous puissiez les
vérifier. Les correspondances plus lâches (un second nom de famille, par exemple) ne sont suggérées que comme *Name differs slightly*
dans **Resolve unmatched...**. Les personnes sans correspondance, avec plusieurs correspondances ou dont le gestionnaire est non apparié sont
listées et jamais devinées : **Save reports > People to review...** les exporte. Les personnes au sommet de l'organigramme n'ont aucun
gestionnaire à définir et ne sont pas listées.

### Resolve unmatched...

1. **Preview** d'abord ; le résumé indique combien de personnes n'ont pas pu être appariées.
2. **Resolve unmatched...** les énumère avec la raison (aucun utilisateur, plusieurs partagent le nom, ou le nom
   diffère légèrement).
3. Restreignez la liste par raison (aucun utilisateur, plusieurs utilisateurs partagent le nom, le nom diffère légèrement, pas encore choisi,
   choisi), par unité, ou par mots dans le nom ou l'unité.
4. Sélectionnez une personne, cherchez parmi les utilisateurs Dataverse à droite (ou cochez **Only suggested users (same or
   similar name)** ; ces utilisateurs sont marqués `*` et listés en premier), puis **Use this user**.
5. **OK** : l'aperçu s'exécute de nouveau avec vos choix. Ils durent jusqu'à ce que vous chargiez un autre organigramme.

## L'écran

- Une **bannière** sous la barre d'outils indique la prochaine étape. Elle est rouge pour un environnement d'apparence production
  et ambre lorsqu'un élément requiert de l'attention.
- La **barre d'outils** suit l'ordre du travail : **1 Get the plan**, **2 Check**, **3 Write**. Chaque bouton
  possède une info-bulle.
- **Show / Unit / Search** filtrent le tableau par classe (avec compteurs), unité et mots dans un nom, courriel ou unité.
- La colonne **Write** coche les lignes qu'Apply écrit ; seules les lignes qui peuvent être écrites ont une case à cocher.
  **Tick shown** et **Untick shown** modifient chaque ligne visible, vous permettant d'appliquer d'abord une unité ou quelques
  personnes. Les lignes décochées sont signalées comme *Skipped*.
- Le **panneau de détails** explique la ligne sélectionnée : identifiants, gestionnaire actuel et prévu, pourquoi elle est dans sa
  classe, et ce qu'Apply en fera.
- Le **journal** consigne chaque étape. Il ne contient jamais de secrets.

## Comment il écrit

Les lignes sont envoyées sous forme de requêtes `UpdateRequest` qui ne définissent que `parentsystemuserid`, par lots `ExecuteMultipleRequest`
d'au plus 100 (`ContinueOnError`, `ReturnResponses`). **Stop** termine le lot en cours
et s'arrête. Un lot qui échoue sur une erreur temporaire est réessayé une fois ; les erreurs de validation ne le sont pas.

| Réglage (menu **Settings**) | Par défaut | Signification |
|---|---|---|
| Parallel batches | 1 | 1 à 4 lots écrits en parallèle ; chacun utilise son propre clone de la connexion. 1 est le plus sûr. |

## Fichiers de sortie

| Menu **Save reports** | Fichier |
|---|---|
| **Result of the last apply...** | `timestamp, employeeId, employeeName, managerId, managerName, previousManagerId, outcome, message` ; `outcome` vaut `Updated`, `Skipped` (y compris les lignes que vous avez décochées), `Failed` ou `NotAttempted` |
| **Issues found in the plan...** | la liste des problèmes : ligne, raison, valeurs |
| **People to review...** | entrée organigramme : `kind, detail` avec les lignes `RootUser`, `MissingManager`, `RelaxedMatch` et `Unmatched` |

:::caution[Noms réels]

Le plan, l'organigramme enregistré et chaque exportation contiennent des noms réels, des adresses courriel et des identifiants. Ne les enregistrez
que là où ils peuvent être conservés, et ne les partagez pas. L'outil affiche cet avis à chaque enregistrement.

:::

## Sécurité

- **Développement et test uniquement.** Avant la première écriture, vous répondez **Dev** ou **Test** pour
  l'environnement connecté (conservé pour la session, par connexion). Il n'y a pas de choix production.
- Si le nom ou l'URL de l'organisation contient `prod`, `production` ou `prd`, **Apply** reste désactivé.
  Preview fonctionne tout de même.
- Il n'utilise que la connexion XrmToolBox : aucun cache de connexion, fichier de jeton ou profil PAC n'est lu, aucun
  mot de passe n'est demandé, et il ne communique qu'avec l'organisation connectée.
- Il ne supprime jamais rien ; il ne définit que le gestionnaire.

Plus de détails sur les règles communes : [Outils XrmToolBox](/docs/fr/internal/guide/8-reference/tools/overview/#règles-de-sécurité-communes).

## Installation

Contrairement aux trois autres outils, celui-ci ne figure pas dans
[`tools/xrmtoolbox/tools.json`](/docs/fr/internal/guide/8-reference/project/configuration/#toolsxrmtoolboxtoolsjson), donc `install.cmd` ne
le récupère pas. Fermez XrmToolBox, puis copiez `OrgChartManagerSync.dll` dans son dossier Plugins
([le trouver](/docs/fr/internal/guide/2-set-up/01-install/02-xrmtoolbox-tools/#1-trouver-le-dossier-plugins)), débloquez-le
(`Unblock-File`), et démarrez XrmToolBox. Il apparaît sous **OrgChart Manager Sync** dans la liste **Tools**.

Source : le greffon est dans le dépôt GitHub privé `OrgChartManagerSync` ; l'outil en ligne de commande d'exploration et de planification
qu'il peut lancer se trouve dans `orgchart-sync`. La version 1.0.0 y est publiée sous le nom
`OrgChartManagerSync-v1.0.0.zip` (la DLL, compilée par CI) : téléchargez-la depuis la page des versions (*Releases*), décompressez-la et
copiez la DLL comme ci-dessus. Une version est créée en poussant une étiquette telle que `v1.1.0`.

Pour le compiler depuis les sources (depuis `XrmTools\`) :

```powershell
.\build-all.ps1 -Only OrgChartManagerSync            # écrit dans out\OrgChartManagerSync\
.\build-all.ps1 -Only OrgChartManagerSync -Deploy    # le copie aussi dans le dossier Plugins (XrmToolBox fermé)
```
