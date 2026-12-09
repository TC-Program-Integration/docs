---
title: "Power Platform pour développeurs web"
---

> **Pour :** toute personne qui connaît le développement web, mais pas Power Platform. **Lecture :** une fois, en premier.

Vous connaissez HTML, JavaScript, les API REST et les bases de données. Power Platform les utilise tous, sous
d'autres noms et avec quelques choix bien arrêtés. Cette page fait correspondre ce que vous connaissez à ce que vous allez
rencontrer. Elle explique uniquement la plateforme ; la façon dont ce dépôt l'utilise est présentée à la page suivante.

## La vue d'ensemble

```mermaid
flowchart TB
  subgraph env["Environnement (dev, test ou prod : chacun a sa propre URL et ses propres données)"]
    direction TB
    app["Application pilotée par modèle<br/>UI générée à partir des métadonnées :<br/>formulaires, vues, barre de commandes"]
    wr["Ressources web<br/>votre HTML, JS et CSS,<br/>stockés dans Dataverse"]
    flows["Flux Power Automate<br/>côté serveur : planifications,<br/>déclencheurs, connecteurs"]
    dv[("Dataverse<br/>tables, colonnes, relations,<br/>rôles de sécurité, règles métier, plugiciels,<br/>API Web OData")]
    app -->|"affiche"| wr
    app -->|"lit et écrit"| dv
    wr -->|"API cliente Xrm"| dv
    flows -->|"connecteur Dataverse"| dv
  end
  sol["Solutions : les paquets qui déplacent tout ce qui précède entre environnements"]
  sol -.-> env
```

*Où vit chaque élément. Tout ce qui se trouve dans l'encadré appartient à un seul environnement.*

Les environnements sont des copies distinctes. Le travail passe de l'un à l'autre sous forme de **solution** :

```mermaid
flowchart LR
  dev["Dev<br/>solution non gérée<br/>(vous modifiez ici)"] -->|"exporter"| zip["Archive zip de solution<br/>numéro de version"]
  zip -->|"importer"| test["Test<br/>essayer avec de vrais utilisateurs"]
  zip -->|"importer"| prod["Prod<br/>verrouillée (solution gérée)"]
```

*Le parcours d'un changement. Rien n'est modifié à la main en test ou en prod.*

| Vous connaissez | Power Platform l'appelle | Notes |
|---|---|---|
| Une base de données + son API REST | **Dataverse** | SQL hébergé en dessous, mais vous n'y accédez jamais autrement que par l'API Web, l'interface ou les connecteurs. |
| Table, colonne, ligne | **Table, colonne, ligne** (ancienne doc : *entity, attribute, record*) | Les anciens noms apparaissent encore dans les API : `EntityDefinitions`, `getEntityName()`. |
| Énumération (*Enum*) | **Choix** (anciennement : *option set, picklist*) | Stocké comme un entier (`2`), affiché comme un libellé (`High`). Les libellés peuvent changer ; les valeurs ne devraient pas. |
| Booléen | **Oui/Non** | Possède également des libellés. |
| Clé étrangère | **Recherche** (*Lookup*) | Lu sous la forme `_<colonne>_value`, écrit sous la forme `<NavigationProperty>@odata.bind`. |
| Table de jointure | **Relation N:N** | Dataverse crée une table d'intersection cachée ; vous liez les enregistrements avec Associate. |
| Suppression logique / « archivé » | **Statut** (`statecode` 0 Actif / 1 Inactif) + **Raison du statut** (`statuscode`) | La plupart des listes n'affichent que les lignes actives. Préférez la désactivation à la suppression. |
| Écrans d'administration CRUD | **Application pilotée par modèle** | Formulaires, vues et navigation générés à partir des métadonnées de table. Vous configurez au lieu de coder. |
| Fichiers statiques sur un CDN | **Ressources web** | HTML, JS, CSS, images stockés comme des lignes dans Dataverse et servis depuis l'URL de l'organisation. |
| Le SDK navigateur | **API cliente Xrm** | `Xrm.WebApi`, `Xrm.Navigation`, `formContext`... disponibles à l'intérieur de l'application. |

Une recherche dans les deux sens, avec des identifiants fictifs. Pour lire un enregistrement, l'identifiant revient dans une propriété nommée `_<colonne>_value` :

```json
{ "pidev_callbackrequestid": "9d2a7c4e-0b1f-4c3d-8e5a-6f7b8c9d0e1f", "_pidev_contact_value": "3b1e0c9d-4f2a-4e6b-8a7c-5d9e1f0a2b3c" }
```

Pour écrire le lien, le corps utilise la propriété de navigation et l'ensemble d'entités, avec `@odata.bind` :

```json
{ "pidev_Contact@odata.bind": "/contacts(3b1e0c9d-4f2a-4e6b-8a7c-5d9e1f0a2b3c)" }
```
| Tâches cron, webhooks, colle d'intégration | **Flux infonuagiques Power Automate** | Construits dans un concepteur (ou ici, en tant que code). Même moteur qu'Azure Logic Apps. |
| Clients/identifiants OAuth pour une intégration | **Connexions** et **références de connexion** | Une connexion est un compte authentifié pour un connecteur ; une référence est un emplacement nommé utilisé par un flux, renseigné par environnement. |
| Livraison Git / artéfact de déploiement | **Solution** | Une archive zip de personnalisations. Non gérée en dev (modifiable), gérée en prod (verrouillée). |
| Portée npm / espace de noms | **Éditeur** et son **préfixe** | Chaque nom personnalisé commence par le préfixe (`pidev_`). Choisissez l'éditeur une seule fois par projet. |
| Serveurs de préproduction/production | **Environnements** | Organisations distinctes ayant chacune leur propre URL et leurs propres données : `<org>.crm3.dynamics.com`. |
| Rôles et permissions | **Rôles de sécurité**, **divisions**, **équipes** | Au niveau des lignes : un rôle définit créer/lire/écrire/supprimer à la portée utilisateur, division ou organisation. |
| Déclencheurs BD / intergiciels serveur | **Plugiciels** (C#), **règles métier**, **flux de travail classiques** | S'exécutent dans Dataverse à la création ou à la mise à jour. Non couverts par ce projet, mais ils peuvent exister et modifier vos données. |

## Les noms : ce qui piège tout le monde

Une seule colonne possède jusqu'à quatre noms. Utiliser le mauvais est l'erreur la plus fréquente.

| Nom | Exemple | Utilisé dans |
|---|---|---|
| Nom complet | `Position` | L'interface utilisateur. Traductible, change librement. Ne l'utilisez jamais dans le code. |
| Nom logique | `pidev_manager` | FetchXML, `$select`, `$filter`, argument de table de `Xrm.WebApi`, `getAttribute` du formulaire. Tout en minuscules. |
| Nom de schéma | `pidev_Manager` | Propriétés de navigation pour écrire des colonnes de recherche : `pidev_Manager@odata.bind`. Sensible à la casse. |
| Propriété de lecture de recherche | `_pidev_manager_value` | Lecture de l'identifiant d'une colonne de recherche depuis l'API Web. |

Les tables ont la même distinction, plus le **nom de jeu d'entités** (*entity set name*) utilisé dans les URL de l'API Web,
les chemins `@odata.bind` et dans les actions Dataverse de Power Automate : `account` → `accounts`,
`pidev_address` → `pidev_addresses` (les tables personnalisées reçoivent habituellement le nom logique suivi de « s » ou
« es », ce qui donne des pluriels parfois particuliers).

Les règles suivies par ce dépôt pour ces noms figurent dans
[conventions](/docs/fr/internal/guide/8-reference/project/conventions/#noms-dataverse).

## Où s'exécute votre code

```
Page de formulaire (Xrm global)
 ├── command.js ← chargé lorsque l'utilisateur clique sur votre bouton de commande
 │      └── Xrm.Navigation.navigateTo(...) ouvre :
 └── <iframe> page.html + page.js  (Xrm réside sur window.parent)
```

- Il n'y a **aucun code serveur** dans ce projet. Tout s'exécute dans le navigateur de l'utilisateur, avec
  **les permissions de l'utilisateur**. S'il ne peut pas lire une table, votre page ne le peut pas non plus. Testez avec le
  rôle d'un utilisateur normal, et pas seulement comme administrateur.
- Les ressources web ne sont **pas un site web autonome**. Elles fonctionnent uniquement dans l'application, là où
  l'utilisateur est connecté et où Xrm existe. C'est pourquoi l'aperçu local simule Xrm.
- Il n'y a aucune étape de compilation sur le serveur. Les fichiers compilés sont téléversés et **publiés** (le
  Web Resources Manager dans XrmToolBox fait les deux).
- Les personnalisations sont mises en cache. Après la publication, faites une actualisation forcée (Ctrl+F5), sinon l'ancien script continue de s'exécuter.

## Communiquer avec Dataverse

| Méthode | Utiliser pour |
|---|---|
| `Xrm.WebApi` (dans le navigateur) | opérations CRUD depuis les ressources web |
| API Web sur HTTP (`/api/data/v9.2/`) | métadonnées, tout ce qui manque à `Xrm.WebApi` |
| FetchXML | requêtes riches (jointures, agrégats) ; également ce dont les vues sont faites |
| Connecteur Dataverse | flux |

OData en une minute :
```
GET accounts?$select=name,_ownerid_value&$filter=statecode eq 0 and contains(name,'air')&$orderby=name&$top=10
```
Les chaînes dans les filtres utilisent des apostrophes simples, doublées lorsqu'elles en contiennent une.
Demandez les valeurs formatées (libellés de choix, noms de colonnes de recherche) avec l'en-tête
`Prefer: odata.include-annotations="*"` ; elles sont retournées sous la forme
`<propriété>@OData.Community.Display.V1.FormattedValue`.

## Solutions et environnements

- **Dev** est l'endroit où vous apportez vos modifications, à l'intérieur de votre solution **non gérée**. Ajoutez toujours les composants
  à la solution (Solutions → votre solution → Ajouter un élément existant / Nouveau). Les éléments créés hors d'une
  solution aboutissent dans la « Solution par défaut » et se perdent facilement au déploiement.
- **Test/Prod** reçoivent la solution par exportation et importation (souvent **gérée** : verrouillée, supprimable
  d'un bloc). Ne modifiez pas la prod à la main ; l'importation suivante l'écrase ou entre en conflit avec elle.
- Une solution transporte les tables, colonnes, formulaires, vues, applications, ressources web, flux, références de
  connexion et rôles de sécurité. Elle ne transporte **pas** les lignes de données ni les connexions (identifiants).

## Les flux en une minute

Un flux est composé d'un déclencheur (planification, ligne modifiée, bouton, HTTP) et d'une liste d'actions. Chaque action
possède `runAfter` : quelle action précédente elle attend et avec quel résultat (Succeeded, Failed...).
Les expressions commencent par `@` (`@outputs('Find_user')?['body/value']`) et ressemblent à un petit
langage fonctionnel (`concat`, `formatDateTime`, `if`, `equals`). Les exécutions sont répertoriées dans l'historique des
exécutions du flux, où les entrées et sorties de chaque action peuvent être ouvertes : c'est votre débogueur.

## Licences et limites que vous rencontrerez

- Les actions du connecteur Dataverse dans les flux sont **premium** : le propriétaire du flux doit disposer d'une licence qui
  les inclut.
- Les appels à l'API Web sont limités par utilisateur (limites de protection du service). Évitez les boucles de requêtes ; récupérez
  les données en une seule requête avec `$filter` plutôt qu'une requête par ligne.
- Les boucles de flux peuvent traiter des éléments en parallèle. Exécutez-les un à la fois lorsque l'ordre importe ou lorsque la
  boucle écrit dans une variable.

## Pour aller plus loin

La documentation de Microsoft est utile dès que vous savez quoi chercher :
[Guide du développeur Dataverse](https://learn.microsoft.com/power-apps/developer/data-platform/),
[Référence de l'API cliente](https://learn.microsoft.com/power-apps/developer/model-driven-apps/clientapi/reference),
[API Web](https://learn.microsoft.com/power-apps/developer/data-platform/webapi/overview),
[Expressions Power Automate](https://learn.microsoft.com/azure/logic-apps/workflow-definition-language-functions-reference).
Mots peu familiers : [glossaire](/docs/fr/internal/guide/8-reference/project/glossary/).

**Suivant :** [Comment fonctionne le projet](/docs/fr/internal/guide/1-learn/02-how-the-project-works/)
