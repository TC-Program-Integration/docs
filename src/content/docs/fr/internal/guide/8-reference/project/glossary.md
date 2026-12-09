---
title: "Glossaire"
---

> **Référence.** Termes de Power Platform et du projet que vous rencontrerez, en ordre alphabétique.

| Terme | Signification |
|---|---|
| **API cliente / Xrm** (*Client API / Xrm*) | L'API JavaScript disponible dans les applications pilotées par modèle : `Xrm.WebApi`, `Xrm.Navigation`, `Xrm.Utility`, `formContext`. |
| **appaction** | La table Dataverse qui stocke un bouton moderne de barre de commandes d'une application pilotée par modèle. L'[outil Command Buttons](/docs/fr/tools/plugins/command-buttons/) écrit ces lignes. |
| **Application pilotée par modèle** (*Model-driven app*) | Une application dont les écrans sont générés à partir des métadonnées des tables (formulaires, vues, plan de site). |
| **Associer / Dissocier** (*Associate / Disassociate*) | Lier ou délier deux lignes via une relation N:N (`associate()` dans le socle `@core`). |
| **Barre de commandes / commande** (*Command bar / command*) | Les boutons au-dessus d'un formulaire ou d'une vue. Une commande exécute une fonction JavaScript issue d'une ressource web (ou Power Fx). |
| **Choix** (*Choice*) | Une colonne à options fixes : valeur entière + libellé. Anciens noms : groupe d'options (*option set*), liste de choix (*picklist*). Un *choix global* est partagé par plusieurs colonnes. |
| **Colonne principale / nom principal** (*Primary column / primary name*) | La colonne affichée comme nom de la ligne dans les recherches et les listes (`name`, `fullname`, `subject`). |
| **Composant (React)** | Une fonction qui retourne du JSX pour des props données. Une page est un composant composé d'autres plus petits (`Field`, `Row`, `SaveBar`). |
| **Connecteur** (*Connector*) | Un habillage autour de l'API d'un service pour les flux : Dataverse, SharePoint, Outlook, Teams... Standard ou premium. |
| **Connexion** (*Connection*) | Un compte connecté pour un connecteur (votre Outlook, un compte SharePoint). Appartient à une personne ; ne figure pas dans les solutions. |
| **Dataverse** | La plateforme de données : tables, sécurité, Web API. Ancien nom : Common Data Service (encore présent dans les identifiants de connecteurs : `shared_commondataserviceforapps`). |
| **deploy.json** | `dist/deploy.json`, écrit par `pnpm build` : toutes les ressources web et tous les boutons de commande de la compilation, lus par `pnpm dv:verify` et l'outil Command Buttons ([format](/docs/fr/internal/guide/8-reference/project/configuration/#distdeployjson)). |
| **Division** (*Business unit*) | Un nœud dans l'arborescence de l'organisation ; l'étendue d'un rôle de sécurité (« Division », « Organisation ») est mesurée par rapport à elle. |
| **Éditeur / préfixe** (*Publisher / prefix*) | Le propriétaire des composants d'une solution. Son préfixe (`pidev`) commence chaque nom personnalisé ; son préfixe de valeur d'option commence les valeurs de choix personnalisées. |
| **Entité** (*Entity*) | Ancien nom de table. Toujours présent dans les API (`EntityDefinitions`, `entityName`). |
| **Environnement** (*Environment*) | Une organisation Dataverse avec sa propre URL, ses propres données et applications (dev, test, prod). |
| **Équipe (propriétaire / équipe de groupe)** (*Team*) | Un groupe d'utilisateurs pouvant posséder des lignes et détenir des rôles de sécurité. Une équipe de groupe reflète un groupe Entra ID. |
| **État (React)** (*State*) | Ce qu'un composant retient entre les rendus (`useState`, `useReducer`). L'écran est dessiné à partir de lui. |
| **Exécution de flux** (*Flow Run*) | La table Dataverse (`flowrun`) qui conserve les exécutions des flux de solution, 28 jours par défaut. L'onglet Runs de [Flows as Code](/docs/fr/tools/plugins/flows-as-code/#onglet-runs) la lit. |
| **FetchXML** | Le langage de requête XML de Dataverse ; les vues sont stockées en FetchXML. `pnpm dv:q` l'exécute. |
| **Fichier de liens** (*Links file*) | Un fichier du dépôt qui relie les fichiers locaux à ce qu'ils deviennent dans Dataverse, avec des chemins relatifs, afin que l'équipe le partage : `webresources.links.xml` (ressources web) et `flows.links.json` (flux). |
| **formContext** | Le formulaire courant dans l'API cliente : son enregistrement, ses colonnes et ses contrôles. Les commandes le reçoivent sous forme de `PrimaryControl`. |
| **Formulaire** (*Form*) | L'écran de modification d'un enregistrement dans une application pilotée par modèle, conçu dans le concepteur de formulaires. Les formulaires ont des événements OnLoad/OnSave et OnChange sur les colonnes. |
| **Hook (React)** | Une fonction dont le nom commence par `use` (`useState`, `useEffect`, `useSaveBar`). Les composants appellent des hooks pour conserver un état ou dialoguer avec l'extérieur. |
| **JSX** | La syntaxe semblable à HTML dans les fichiers `.tsx`. La compilation la transforme en appels de fonction. |
| **Kit** | Les fichiers partagés que possède chaque projet créé à partir du gabarit de départ : socle (`@core`), kit UI, flowkit, outils, tests, configurations, documentation partagée. Listés dans `kit.json` ; récupérés avec `pnpm kit:update` ([Mettre à jour le kit](/docs/fr/internal/guide/7-maintain/update-the-kit/)) ; un correctif fait dans un projet remonte avec `pnpm kit:push --pr` ([Renvoyer les modifications du kit](/docs/fr/internal/guide/7-maintain/send-kit-changes-back/)). |
| **Nom complet / logique / de schéma** (*Display / logical / schema name*) | Les noms d'une table ou d'une colonne ; voir [Power Platform](/docs/fr/internal/guide/1-learn/01-power-platform/#les-noms--ce-qui-piège-tout-le-monde). |
| **Nom de jeu d'entités** (*Entity set name*) | Le pluriel utilisé dans les URL de la Web API et `@odata.bind` (`accounts`, `pidev_addresses`). |
| **pac** | Power Platform CLI, l'outil en ligne de commande de Microsoft. Nous l'utilisons pour nous connecter et exécuter des requêtes. |
| **Plan de site** (*Sitemap*) | La navigation latérale gauche de l'application. |
| **Plugiciel** (*Plugin*) | Code C# enregistré sur des événements Dataverse (création, mise à jour...). S'exécute côté serveur ; peut modifier ou rejeter vos écritures. Ne pas confondre avec un outil XrmToolBox, également appelé greffon ou plugiciel. |
| **Power Automate (flux infonuagique)** (*cloud flow*) | Flux de travail dotés de déclencheurs et d'actions, bâtis sur Azure Logic Apps. |
| **Power Fx** | Langage de formules semblable à Excel des applications canevas et des commandes modernes. Non utilisé dans ce gabarit de départ. |
| **PrimaryControl** | Le paramètre de commande qui transmet `formContext` à votre fonction. |
| **Propriété de navigation** (*Navigation property*) | Le nom utilisé pour écrire une recherche (`pidev_Manager@odata.bind`). Sensible à la casse. |
| **Props** | Les entrées d'un composant React : `<TextField spec value onChange />`. |
| **Publier / Publier toutes les personnalisations** | Rend visibles aux utilisateurs les modifications de formulaires, ressources web et applications. L'oublier est le classique « mon changement ne fait rien ». |
| **Recherche** (*Lookup*) | Une colonne pointant vers une ligne d'une autre table (une clé étrangère). |
| **Réducteur** (*Reducer*) | Une fonction `(state, action) → new state`. Gardez-la à l'extérieur du composant (une fonction simple, testée sans React) lorsqu'un formulaire comporte des règles entre ses champs. |
| **Référence de connexion** (*Connection reference*) | Un emplacement nommé dans une solution qu'un flux utilise ; à l'importation, vous le remplissez avec une connexion de cet environnement. |
| **Règle métier** (*Business rule*) | Logique sans code sur un formulaire ou une table (afficher/masquer, définir une valeur, valider). S'exécute en parallèle de vos scripts. |
| **Relation N:N** (*N:N relationship*) | Plusieurs-à-plusieurs entre deux tables, stockée dans une table d'intersection cachée. |
| **Ressource web** (*Web resource*) | Un fichier (HTML, JS, CSS, image) stocké dans Dataverse et servi depuis l'URL de l'organisation. |
| **Rôle de sécurité** (*Security role*) | Un ensemble de privilèges (création, lecture, écriture, suppression, ajout, ajout à, attribution, partage) par table, chacun à une profondeur (utilisateur, division, division et sous-divisions, organisation). |
| **Solution** | Le paquet qui transporte les personnalisations entre les environnements. |
| **Solution gérée / non gérée** (*Managed / unmanaged solution*) | Non gérée : modifiable, utilisée en dev. Gérée : verrouillée, importée en test/prod, désinstallable d'un bloc. |
| **Statut / raison du statut** (*Status / status reason*) | `statecode` (Actif 0 / Inactif 1) et `statuscode` (une raison par état). |
| **StrictMode** | Une enveloppe React qui exécute les effets deux fois en développement afin de révéler du code qu'il n'est pas sûr de répéter. Ne fait rien en production. |
| **Version publiée** (*Release*) | Une archive zip vérifiée du projet, produite avec `pnpm release` à partir d'une copie propre, accompagnée de ses notes ([Produire une version](/docs/fr/internal/guide/6-ship/release/)). |
| **Vue** (*View*) | Une liste enregistrée de lignes (colonnes, filtre, tri) sur une table. Stockée en FetchXML. |
| **Web API** | L'API REST OData v4 de Dataverse sous `/api/data/v9.2/`. |
| **XrmToolBox** | Une application Windows qui héberge des outils pour Dataverse. L'équipe utilise [trois d'entre eux](/docs/fr/internal/guide/8-reference/tools/overview/) pour pousser vers dev. |
