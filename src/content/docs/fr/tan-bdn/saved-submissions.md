---
title: "Page Demandes de voyage (Support)"
sidebar:
  label: "Page Demandes de voyage"
---

> **Pour :** toute personne qui modifie, compile ou installe la page Demandes de voyage dans la zone Support.
> **Résultat :** vous savez ce que fait la page, quels fichiers la dessinent et comment l'intégrer dans l'application.

Ouvrez la ressource HTML `nopspi_tan_bdn_request_page.html` depuis Support sans paramètres de données pour afficher une page
comportant trois onglets :

- **My Submissions** (Mes soumissions) : demandes dont l'employé est l'utilisateur connecté.
- **My Team’s Submissions** (Soumissions de mon équipe) : demandes des subordonnés directs de l'utilisateur, ou demandes dont
  le poste d'approbateur sélectionné désigne l'utilisateur connecté comme personne approbatrice.
- **New Request** (Nouvelle demande) : choisissez un Operational Plan, Training Item ou Event Plan avec le sélecteur de plan
  standard, puis remplissez le formulaire TAN/BDN existant sur cette page.

Sélectionner le nom d'une demande ouvre ses réponses enregistrées dans la même mise en page de formulaire, en lecture seule.
Si la liste d'options d'une réponse ne peut pas être chargée, les réponses enregistrées s'affichent tout de même (avec leurs libellés
stockés) sous un avertissement. Revenir aux soumissions ramène à la liste sur la même page, sans
la recharger. La page offre des contrôles d'actualisation et de pagination ; Suivant suit l'indicateur
« d'autres enregistrements » de Dataverse.

Une liste de soumissions est d'abord lue lorsque son onglet est ouvert, puis reste montée, de sorte que sa page
survit à l'ouverture d'une demande et au retour. Une nouvelle demande inachevée reste montée lors du changement
d'onglet ; **Start over / choose another plan** demande confirmation, puis l'abandonne. Après
la soumission, Ouvrir la demande affiche le formulaire enregistré sur la même page.

Les nouvelles demandes restreignent **Purpose of travel** (Motif du voyage) selon le type de plan sélectionné :

| Type de plan | Motifs disponibles |
|---|---|
| Operational Plan | Inspection and Oversight; Other |
| Event Plan | Conference/Meetings included in the event plan; Conference/Meetings not included in the event plan; Other |
| Training Item | Mandatory Training; Non-Mandatory Training; Other |

Les libellés proviennent toujours de Dataverse. La restriction s'applique à la fois à la page Support et aux
demandes ouvertes depuis les formulaires de plan. Le motif démarre vide pour un nouveau plan, et les combinaisons
plan/motif non prises en charge sont rejetées avant qu'une demande ne soit créée. Les soumissions enregistrées existantes
conservent leurs libellés de motif historiques, y compris les combinaisons qui ne sont plus offertes pour de nouvelles demandes.

Les listes lisent `nopspi_travelrequests` (TAN BDN Request), et non l'ancienne table distincte Travel Requests.
Elles n'incluent donc pas les demandes qui n'existent que dans cette ancienne table.
La sécurité Dataverse continue de régir l'accès à tous les enregistrements. Les filtres n'accordent aucune permission.
Le filtre d'équipe utilise `systemuser.parentsystemuserid` et `nopspi_approvername` sur la table des approbateurs ;
les gestionnaires et les superviseurs additionnels doivent posséder les relations correspondantes et les permissions de
lecture. Les affectations intérimaires, les niveaux hiérarchiques indirects et la portée à l'échelle du ministère ne sont pas
inclus dans cette définition initiale d'équipe.

La commande existante sur le formulaire de plan transmet toujours les paramètres de table et d'ID et ouvre le flux de création
d'origine. La commande existante `mode=view&id=...` ouvre toujours une soumission enregistrée. Chaque
lien de ressource web existant et chaque bouton de table de plan restent inchangés.

## Les fichiers

| Chemin | Rôle |
|---|---|
| `page/RequestEntry.tsx` | le routeur partagé : `mode=review` ouvre une demande avec les contrôles de décision, `mode=view` une demande enregistrée, les paramètres de plan le formulaire de création, sans paramètre le carrefour |
| `page/support.tsx` | le point d'entrée Support distinct : le carrefour, ou une demande pour `mode=review` |
| `page/saved/ReviewRequestPage.tsx`, `page/saved/ApprovalActions.tsx`, `page/saved/approval.ts` | la page du lien de révision, les boutons Approuver et Refuser, ainsi que la vérification d'admissibilité et l'écriture de la décision |
| `page/hub/TravelRequestsPage.tsx` | les trois onglets (le composant `Tabs` du kit UI), la demande ouverte avec Retour, et la confirmation de recommencement (`ConfirmDialog`) |
| `page/hub/SubmissionList.tsx` | une liste : un `DataTable` dont la première colonne ouvre la demande, Actualiser, et Précédent / Page N / Suivant |
| `page/hub/submissions.ts` | le FetchXML de chaque liste (paginé avec le témoin de pagination Dataverse) et le sélecteur de plan |
| `page/hub/NewRequestPanel.tsx` | l'onglet Nouvelle demande : type de plan, sélecteur de plan, puis le formulaire de création |
| `page/saved/SavedRequestPage.tsx`, `page/saved/savedRequest.ts` | la vue en lecture seule, ainsi que la lecture d'une demande enregistrée et de ses modes de transport |
| `page/support.css` | l'arrière-plan de la page Support (ajouté par la compilation après les styles de la page) |

Le composant `Pagination` du kit n'est pas utilisé : il nécessite un nombre total d'éléments, ce que la pagination FetchXML ne fournit pas.
Chaque nom Dataverse utilisé par les listes et la vue provient de `config.ts` et `logic/plans.ts`.

Tests : `test/unit/tan-bdn-hub.test.tsx` (les onglets, les listes, recommencer),
`test/unit/tan-bdn-saved.test.tsx` et `test/unit/tan-bdn-load-saved.test.ts` (la vue), et
`test/unit/core/standalone-client.test.ts` (le client autonome).

## En dehors d'un formulaire

Ouverte depuis la navigation de l'application, la page n'a aucun formulaire parent. Le HTML charge
`ClientGlobalContext.js.aspx` ; sans API de formulaire parent, la page utilise la session Web API Dataverse de même origine de l'utilisateur connecté (`packages/power-kit/core/standaloneClient.ts`) pour les lectures, les métadonnées, la création de demande
et les liens de transport, et un sélecteur de plan consultable (`packages/power-kit/ui/record-picker/`) remplace le
sélecteur natif. Le chemin depuis le formulaire et la boîte de dialogue continue d'utiliser le client natif lorsqu'il est présent.

## Téléverser les ressources préparées

Utilisez la configuration existante à quatre ressources. `pnpm build` écrit les fichiers dans `dist/` ; téléversez chaque fichier vers sa ressource
existante portant le même nom dans la solution Sandbox :

- `nopspi_tan_bdn_request_command.js`
- `nopspi_tan_bdn_request_page.html`
- `nopspi_tan_bdn_request_page.js`
- `nopspi_tan_bdn_request_page.css`

Enregistrez et publiez les quatre ressources. La page partagée achemine selon ses paramètres : aucune donnée ouvre le carrefour des soumissions,
les données de table et d'ID de plan ouvrent une nouvelle demande, `mode=view&id=...` ouvre une demande enregistrée en lecture seule, et
`mode=review&id=...` ouvre une demande enregistrée avec les contrôles de décision soumis à la vérification d'admissibilité, utilisée par la
[carte de révision Teams](/docs/fr/tan-bdn/request-approvals/). Les commandes de plan existantes restent `TanBdnRequest.open` ; aucune nouvelle
ressource web ni liaison de commande n'est nécessaire.

La mise à jour de ces fichiers partagés déploie l'implémentation actuelle partout où ils sont utilisés ; vérifiez donc les boîtes de dialogue de création sur les
plans autant que Support. La page Support distincte à trois ressources (`pnpm build:support-travel`, écrite
dans `tools/.out/`) demeure disponible pour les environnements qui l'utilisent déjà ; elle n'est pas requise pour la configuration à quatre ressources.

## Remplacer l'entrée de navigation

1. Dans le concepteur d'application NOIR, choisissez **Add page > Web resource**.
2. Sélectionnez la ressource HTML `nopspi_tan_bdn_request_page.html`.
3. Activez la navigation et donnez à la page le libellé **TAN/BDN Requests**.
4. Placez cette nouvelle page sous **Support**.
5. Retirez l'ancienne entrée de table de la navigation, en conservant la table dans l'application si elle est encore requise
   ailleurs. Ne supprimez ni la table, ni ses formulaires, ni aucun enregistrement.
6. Enregistrez et publiez l'application, puis actualisez l'application Sandbox en cours d'exécution.

Utilisez une page de ressource web plutôt qu'un lien de navigation par URL afin qu'elle reste à l'intérieur de l'application.
Laissez vides les paramètres de données de la ressource.
Voir le [guide de navigation dans les applications de Microsoft](https://learn.microsoft.com/en-us/power-apps/maker/model-driven-apps/app-navigation).

## Commande facultative sur la grille de table

Les liens de demande de la nouvelle page ouvrent directement le formulaire personnalisé et ne nécessitent pas de bouton dans la barre de
commandes. Si vous conservez ailleurs une grille de table TAN BDN Request, ce bouton facultatif continue de fonctionner :

1. Modifiez l'application NOIR et choisissez **Edit command bar** pour la table TAN BDN Request.
2. Choisissez **Main grid** (la liste des soumissions).
3. Ajoutez une commande intitulée **View TAN/BDN Request**.
4. Action : **Run JavaScript**.
5. Bibliothèque : `nopspi_tan_bdn_request_command.js`.
6. Fonction : `TanBdnRequest.view`.
7. Paramètre : `SelectedControlSelectedItemIds` (remplacez tout `PrimaryControl` par défaut).
8. Enregistrez et publiez la commande et l'application.

Dans Mes soumissions, cochez une ligne puis choisissez la nouvelle commande.
Le clic habituel sur la ligne ouvre toujours le formulaire principal standard de Dataverse ; cette modification ajoute
un bouton explicite pour ouvrir le formulaire personnalisé. Le même bouton fonctionne dans la vue d'équipe
pour les enregistrements que l'utilisateur a la permission de lire.

## Vérifications dans le bac à sable (Sandbox)

- Comparez une soumission enregistrée avec ses réponses stockées, y compris les valeurs faux/Non, les montants à
  zéro, les dates, les modes de transport et l'approbateur.
- Confirmez que la vue affiche le voyageur d'origine lorsqu'elle est ouverte par un gestionnaire.
- Confirmez que la vue présente des contrôles désactivés et aucune action de soumission ni de données de test.
- Vérifiez que les utilisateurs ne peuvent pas ouvrir les demandes qu'ils n'ont pas la permission de lire.
- Confirmez que le bouton de demande TAN/BDN sur un plan existant crée toujours une demande.
- Ouvrez la nouvelle page sans paramètres et vérifiez les trois onglets.
- Testez avec un compte employé et un compte gestionnaire : la liste personnelle doit être limitée à Employee ;
  la liste d'équipe doit inclure uniquement les demandes autorisées des subordonnés directs et des approbations assignées.
- Choisissez chaque type de plan pris en charge. Confirmez que ses détails remplissent le formulaire d'origine et que la nouvelle
  demande est liée à ce plan et à l'employé connecté.
- Ouvrez une demande soumise, revenez à la liste, actualisez et utilisez les contrôles de pagination.
- Saisissez un brouillon, changez d'onglet puis revenez, et confirmez que les réponses demeurent ; choisissez Recommencer et
  confirmez que le sélecteur de plan réapparaît.

Les tests locaux utilisent des réponses Dataverse simulées. Les tests dans le Sandbox sont requis pour valider les véritables
permissions de table, les données de gestionnaires et d'approbateurs, les métadonnées et le sélecteur d'enregistrement natif.

## Vérifier les liens employé-gestionnaire

La page lit les relations existantes ; elle n'attribue ni ne synchronise jamais les gestionnaires. La recherche
Employee de chaque demande doit pointer vers la ligne `systemuser` du voyageur, dont le gestionnaire
(`parentsystemuserid`) doit pointer vers la ligne `systemuser` du gestionnaire. Le poste d'approbateur sélectionné
peut indépendamment accorder l'inclusion dans cette liste lorsque sa personne approbatrice (`nopspi_approvername`)
pointe vers l'utilisateur qui consulte. L'inclusion dans une liste n'accorde pas l'accès à l'enregistrement dans Dataverse.

Le formulaire de création écrit Employee à partir de l'ID de l'utilisateur connecté, et non du nom ou du courriel saisis pour le
voyageur. Les demandes historiques ou importées doivent également avoir cette recherche renseignée. Un changement de gestionnaire
modifie quel gestionnaire voit les demandes existantes ; cette liste utilise la relation actuelle, et non le
gestionnaire au moment de la soumission. La voie par approbateur assigné utilise de la même façon le titulaire actuel du poste.

Exécutez ces requêtes en lecture seule dans l'environnement Sandbox ciblé (requiert un profil
Power Platform CLI authentifié) :

```powershell
pnpm dv:q tools/queries/employee-manager-audit.xml --env https://YOUR-SANDBOX.crm3.dynamics.com
pnpm dv:q tools/queries/request-manager-audit.xml --env https://YOUR-SANDBOX.crm3.dynamics.com
```

Chaque requête écrase `tools/.out/last-query.txt` ; enregistrez le premier résultat avant d'exécuter le second.
Passez en revue par rapport à la liste officielle du personnel : gestionnaires manquants (sauf les sommets légitimes de la hiérarchie),
gestionnaires désactivés, liens d'auto-gestion, cycles hiérarchiques, affectations erronées de gestionnaires, demandes
sans Employee et postes d'approbateur sans personne approbatrice. Les résultats des requêtes sont limités aux
permissions du compte qui interroge ; utilisez donc un compte autorisé à auditer l'ensemble du répertoire du personnel.
Une recherche renseignée à elle seule ne prouve pas que le gestionnaire est la bonne personne.

L'outil existant OrgChart Manager Sync peut prévisualiser les liens de gestionnaires proposés et signaler les problèmes ;
voir [OrgChart Manager Sync](/docs/fr/guide/8-reference/tools/orgchart-manager-sync/). Passez en revue son aperçu avant
d'appliquer toute modification. Cette revue n'écrit aucune relation d'employé et ne modifie aucun rôle de sécurité.

Les gestionnaires ont également besoin de la permission de lire la table des demandes, les lignes d'utilisateurs/approbateurs associées, ainsi que les libellés
de réponses enregistrées et les relations de transport. Vérifiez les permissions avec le véritable compte de test gestionnaire ;
une consultation réussie avec un compte administrateur ne prouve pas que le gestionnaire peut la voir. La sécurité hiérarchique des gestionnaires
est un paramètre Dataverse distinct et ne découle pas automatiquement du filtre de cette page.

## Essayer le côté gestionnaire localement

```powershell
pnpm dv:preview tan-bdn-request --data tools/preview/manager-data.json
```

Ouvrez `http://localhost:5600/?feature=tan-bdn-request&hub=1`. Le sélecteur **Preview as** change
l'utilisateur fictif connecté. **No source record** ouvre la page de navigation sans paramètres de plan.
L'aperçu de plan existant demeure disponible lorsque cette case est décochée.

- **Avery Manager** : My Submissions affiche une demande personnelle ; My Team's Submissions affiche quatre
  demandes : les deux subordonnés directs ainsi qu'une approbation assignée. Une demande correspondant aux deux critères n'apparaît qu'une fois.
- **Riley Direct Report** : deux soumissions personnelles ; la liste d'équipe affiche Sam, le subordonné direct de Riley.
  Sam est un subordonné indirect d'Avery, sa demande n'apparaît donc pas dans la liste d'équipe d'Avery.
- **Morgan Other Manager** : une demande personnelle et cinq demandes d'équipe ou assignées. La demande de Taylor
  est exclue. Casey n'a ni gestionnaire ni approbateur et est exclu de toutes les listes d'équipe.

Ouvrez une demande d'équipe pour vérifier que la vue en lecture seule conserve le nom enregistré de l'employé, et non celui du gestionnaire.
L'aperçu local évalue les filtres FetchXML des soumissions, mais n'émule pas les permissions
Dataverse ni une véritable connexion. Ce sont des identités fictives ; ce sélecteur n'existe que dans l'aperçu local.
Les gestionnaires directs admissibles et les approbateurs assignés voient **Approve** et **Deny** sous la dernière section Travel Directive
d'un formulaire enregistré entièrement chargé. Le voyageur ne peut pas décider de sa propre demande, et la demande doit encore avoir
le statut **Request Created**. Approuver définit Approval Status au choix de métadonnées **Approved** et `nopspi_approved` à
`true` ; Refuser sélectionne **Rejected** (ou **Denied**) et définit ce booléen à `false`. Les valeurs de décision proviennent des métadonnées en
direct, et non des nombres de l'aperçu. Les boutons sont désactivés pendant l'enregistrement et disparaissent après la réussite ; un échec
d'écriture affiche une erreur et permet de réessayer. Les deux listes visitées rechargent leur page courante après une décision. Tous les contrôles
de décision, libellés de statut et messages sont en anglais et en français.

Dans l'aperçu, les mises à jour sont conservées en mémoire jusqu'au rechargement de la page (le paramètre `persistUpdatesInMemory` des données simulées) ; elles
ne touchent jamais Dataverse. Les gestionnaires doivent disposer de l'accès en écriture à l'enregistrement et aux champs d'approbation. Les vérifications d'admissibilité du
navigateur n'appliquent pas l'autorisation en dehors de cette page et n'empêchent pas deux réviseurs de s'écraser mutuellement : appliquez les
mêmes vérifications de gestionnaire, d'approbateur, d'état en attente et d'auto-approbation côté serveur avant la mise en production. La
[carte de révision Teams](/docs/fr/tan-bdn/request-approvals/) ouvre cette vue ; le
[courriel de décision](/docs/fr/tan-bdn/request-decision/) gère le statut enregistré.

Exécutez les vérifications automatisées côté gestionnaire avec :

```powershell
pnpm exec vitest run test/unit/tan-bdn-team-scope.test.ts
pnpm exec playwright test --config playwright.manager.config.ts
```

Avant de publier, répétez avec des comptes de test employé et gestionnaire dans le Sandbox : confirmez que chaque subordonné
direct et demande assignée apparaît, que les demandes non liées ou indirectes sont exclues, que les échecs de permission
sont affichés et que le formulaire enregistré reste en lecture seule. La couverture intérimaire, les niveaux hiérarchiques plus profonds et la
supervision à l'échelle du ministère exigent une décision explicite de portée et ne sont pas inclus par ce filtre.

Validation de la revue : 519 tests unitaires réussis (2 ignorés), les deux tests de navigateur gestionnaire réussis, et
les 21 tests de navigateur existants réussis. TypeScript, la vérification ESLint standard, la mise en forme des fichiers modifiés
et les vérifications de syntaxe JavaScript ont réussi. Ces résultats valident l'application et
les données fictives ; un audit en direct des liens du personnel et des permissions demeure requis.
