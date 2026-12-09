---
title: "Dépannage"
---

> **Pour :** lorsqu'un élément ne fonctionne pas. **Résultat :** vous savez quel outil révèle la cause, ainsi que le
> correctif habituel. Repérez votre symptôme ; les messages d'erreur sont abrégés, recherchez donc un extrait distinctif du vôtre.

La plupart des problèmes sont mis en évidence par un seul outil. Exécutez-le avant de deviner :

| Où cela bloque | Exécutez | Ce qu'il montre |
|---|---|---|
| votre portable, l'installation, la connexion `pac` | `.\setup.cmd -Doctor` | chaque outil et sa version, les blocages habituels, l'état de connexion ; écrit `doctor-report.txt` à envoyer. Ne modifie rien |
| le code, avant tout déploiement | `pnpm check` | formatage, lint, types, tests, vérifications des flux, compilation de la documentation |
| un flux, avant toute poussée | `pnpm flows:build` | les erreurs du flux, par nom, avant que quoi que ce soit n'atteigne Dataverse |
| noms de tables et de colonnes | `pnpm test:dataverse` | chaque nom utilisé par le code qui n'existe pas dans l'environnement |
| ce qui se trouve dans l'environnement | `pnpm dv:verify` | chaque ressource web, bouton et flux : manquant, désactivé ou ok |
| l'accès d'une personne | `pnpm dv:access [email]` | utilisateur activé, rôles (directs ou par équipe), éditeur, solution |
| un flux qui s'est exécuté | l'onglet **Runs** de Flows as Code | chaque exécution, son état et son erreur ([quand un flux échoue](/docs/fr/internal/guide/6-ship/when-a-flow-fails/)) |
| une page dans l'application | les outils de développement du navigateur (F12) | l'erreur de console et les fichiers chargés |

Lorsque vous demandez de l'aide, envoyez le **message exact**, l'**environnement** et **ce que vous avez cliqué**.

## Ma modification n'apparaît pas dans l'application

| Symptôme | Montre la cause | Correctif |
|---|---|---|
| La modification ne fait rien | `pnpm dv:verify` | manquante : poussez-la avec Web Resources Manager. Tout est ok : **Publish all customizations**, puis Ctrl+F5. F12 > Sources montre quelle version du fichier le navigateur détient |
| Aucun bouton | `pnpm dv:verify` | manquant : **Publish selected** dans Command Buttons. Présent : publiez l'application, faites Ctrl+F5, ouvrez un enregistrement *sauvegardé* (un bouton de formulaire est masqué sur les nouveaux enregistrements) |
| Command Buttons affiche *Web resource missing* | l'outil | poussez d'abord les ressources web |
| Command Buttons affiche *Blocked* | l'outil | une commande d'une autre application utilise ce nom unique ; demandez à qui elle appartient |
| Un outil refuse l'environnement | l'outil | les outils XrmToolBox poussent vers dev et test uniquement ; la prod reçoit la [solution](/docs/fr/internal/guide/6-ship/deploy/05-export-import/) |

## Le bouton ou la boîte de dialogue

| Symptôme | Montre la cause | Correctif |
|---|---|---|
| Le bouton ne fait rien, console : `QuickTask is not defined` | console F12 | la bibliothèque doit être `<prefix>_<feature>_command.js` et la fonction telle qu'affichée par `pnpm build` (`QuickTask.open`) ; publiez ensuite |
| Dialogue vide ou erreur 404 | `pnpm dv:verify` | une ressource web est manquante ou mal nommée : les noms doivent correspondre exactement à ce que `pnpm build` affiche, préfixe inclus |
| Le dialogue se charge sans styles ni script | `pnpm dv:verify` | `page.html` référence ses fichiers `page.js` / `page.css` par leur nom complet (`<prefix>_<feature>_page.js`) ; téléversez les trois fichiers exactement sous les noms affichés par `pnpm build` |
| Dialogue vide, console : `page.html has no #root element.` | console F12 | remettez `<div id="root">` dans `page.html` |
| « This page must be opened from a record » | le bouton | l'enregistrement est nouveau (sauvegardez-le d'abord), ou le bouton ne passe pas `PrimaryControl` : dans Command Buttons, **Settings > Copy parameter format from a command...** ([outils](/docs/fr/internal/guide/8-reference/tools/overview/#boutons-de-commande--deployjson)) |
| « The Power Apps client API (Xrm) is not available » | | la page a été ouverte hors de l'application : ouvrez-la depuis l'application, ou utilisez `pnpm dv:preview` |
| « Save the record first. » | | comportement attendu sur un nouvel enregistrement ; masquez la commande sur les formulaires de création si nécessaire |
| Où est mon `console.log` ? | console F12 | il s'exécute dans l'iframe du dialogue : sélectionnez ce cadre dans la liste de contexte de la console |
| Les traces d'appels pointent vers un immense `page.js` | | déboguez avec `pnpm dv:preview`, où les cartes sources sont intégrées |

## L'enregistrement ou la lecture échoue

| Message (ou extrait) | Montre la cause | Correctif |
|---|---|---|
| `Resource not found for the segment 'pidev_address'` | `pnpm test:dataverse` | le nom logique a été utilisé là où le nom d'ensemble d'entités est requis : `Metadata.recordPath`, ou `pnpm dv:pull` ([lire des données réelles](/docs/fr/internal/guide/4-build/read-real-data/)) |
| `An undeclared property 'pidev_manager'` / `does not have a property named` sur `@odata.bind` | la page de la relation | le nom ou la casse de la propriété de navigation est erroné : utilisez le nom de schéma (`pidev_Manager`) dans `config.ts` |
| `Could not find a property named 'pidev_manager'` à la lecture | | une colonne de recherche se lit sous la forme `_pidev_manager_value` : `readLookup(record, "pidev_manager")` |
| Un choix enregistré avec la valeur `100000002` | `pnpm dv:pull <table>` | les valeurs numériques des options n'ont pas été réglées : Low 0, Normal 1, Urgent 2 ; corrigez les enregistrements existants |
| `principal user ... is missing prv<Action><Table> privilege` | `pnpm dv:access [email]` | le rôle ne possède pas ce privilège : demandez la modification du rôle. Testez avec un utilisateur normal, ne contournez jamais le contrôle |
| « You do not have permission » | `pnpm dv:access [email]` | demandez à votre mentor le bon rôle sur la table |
| `A record with matching key values already exists` | | une clé secondaire ou un doublon : recherchez d'abord la ligne existante |
| `0x80040217 ... Does Not Exist` | `pnpm dv:q` | un mauvais identifiant, ou une ligne que l'utilisateur ne peut pas voir : vérifiez le partage et le propriétaire |
| HTTP 429 / « Number of requests exceeded » | | limites de protection du service : faites une seule requête avec `$filter`, pas une par ligne |

## Un flux ne s'exécute pas ou échoue

| Symptôme | Montre la cause | Correctif |
|---|---|---|
| `pnpm flows:build` s'arrête : « not a Power Automate expression function », parenthèses/crochets qui « do not match », `items('X'): used outside the 'X' loop`, « not initialized » | `pnpm flows:build` | le message nomme l'expression ; corrigez `flow.py` ([ce que vérifie la compilation](/docs/fr/internal/guide/5-flows/build-a-flow/03-rules-and-testing/)) |
| Poussée refusée : « Unable to parse template language expression » | `pnpm flows:build` | recompilez : la compilation détecte les fonctions inconnues et les parenthèses/crochets déséquilibrés |
| Aucune exécution du tout | `pnpm dv:verify` | le flux est désactivé, ou le filtre du déclencheur ne correspond pas |
| Une exécution a échoué | l'onglet **Runs** | [quand un flux échoue](/docs/fr/internal/guide/6-ship/when-a-flow-fails/) recense les erreurs habituelles |
| L'onglet Runs est vide | le message de l'onglet | aucune exécution dans la période, pas d'accès en lecture sur la table Flow Run, ou exécutions datant de plus de 28 jours : consultez l'historique des exécutions dans Power Automate |
| Create new flows laisse un flux grisé | la colonne **Ready** de la fenêtre | un fichier manquant, un fichier contenant des erreurs, ou un flux dont l'identifiant est hors de la solution ; la fenêtre crée elle-même les références de connexion et les variables d'environnement : [le créer](/docs/fr/internal/guide/6-ship/deploy/04-flow-and-try/#le-créer-première-fois-seulement) |

## Importation et solutions

| Le message indique | Montre la cause | Correctif |
|---|---|---|
| « Invalid character specified for publisher unique name » | `pnpm dv:q tools/queries/publishers.xml` | le nom complet a été utilisé : mettez son `uniquename` dans `flows/solution.json` |
| dépendance manquante | le journal d'importation | importez d'abord la solution qui la détient (la table avant le flux), ou ajoutez-la à la vôtre |
| la version n'est pas plus récente | | incrémentez la version dans dev (et dans `flows/solution.json`), puis exportez de nouveau |
| une connexion ne peut pas être créée | `pnpm dv:access` | il se peut que vous n'ayez pas ce droit dans cet environnement : demandez à votre mentor |
| quoi que ce soit d'autre | **Download log** | trouvez la première ligne contenant « error » et envoyez-la |
| Le flux est désactivé après l'importation | `pnpm dv:verify --env <url>` | définissez ses connexions, puis activez-le |

## Installation, `pac` et connexion

| Symptôme | Montre la cause | Correctif |
|---|---|---|
| Incertain de ce qui ne va pas dans votre installation | `.\setup.cmd -Doctor` | envoyez `doctor-report.txt` |
| `scoop`, `git`, `node`, `pnpm`, `uv`, `pac` ou `code` n'est pas reconnu | `.\setup.cmd -Doctor` | ouvrez un **nouveau** terminal ; puis faites la vérification au début d'[installer et se connecter](/docs/fr/internal/guide/2-set-up/01-install/) et corrigez le `PATH` |
| L'installateur Scoop s'arrête : le dossier existe et n'est pas vide | | Scoop est déjà installé : ne supprimez pas le dossier ; ajoutez `$HOME\scoop\shims` au `PATH` |
| `claude` n'est pas reconnu | | la CLI Claude Code s'installe séparément (pas par Scoop) : suivez ses instructions officielles, puis vérifiez avec `Get-Command claude` |
| `node --version` n'est pas v24 | `Get-Command node -All` | `.\setup.cmd -Clean` nettoie l'autre version de Node et installe Node 24 |
| `pnpm` n'est pas reconnu après l'installation de Node | | `corepack enable pnpm`, puis ouvrez un nouveau terminal |
| L'installation bloque à l'étape 4 (pnpm) sans rien afficher | | corepack demande de télécharger pnpm et la question est masquée : faites Ctrl+C, exécutez `pnpm install` une fois et répondez Y, puis relancez `setup.cmd` (une version à jour de `setup` ne pose plus la question) |
| « NVM blocked package-manager execution » (NVM4306), ou « pnpm is not installed for this Node.js version » | `.\setup.cmd -Doctor` | nvm bloque les outils qu'il n'a pas installés, ou nvm exécute une autre version de Node. `.\setup.cmd -Clean` nettoie nvm et installe Node 24 et pnpm avec Scoop |
| Fonctionne maintenant, brisé dans un nouveau terminal | `.\setup.cmd -Doctor` (la ligne « new terminal ») | `.\setup.cmd -Clean` |
| « running scripts is disabled » | | `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned` (sans être administrateur) ; cela ne corrige que ce message |
| Une installation expire, ou erreur de certificat ou 403 | | un mandataire (proxy) bloque le téléchargement : envoyez le message complet aux TI ; inspectez l'intérieur du dossier partiel avant de le supprimer |
| `python` ouvre le Microsoft Store | | utilisez `py`, ou désactivez les alias d'exécution d'application Python dans les paramètres Windows |
| « You don't have access to this » lors de la connexion | | l'accès conditionnel a bloqué cette méthode : utilisez `pac auth create`, rien d'autre ([accès et sécurité](/docs/fr/internal/guide/9-help/access-and-security/)) |
| Une commande `dv:` ou `test:dataverse` dit que `pac` n'est pas connecté | `pac org who` | `pac auth create --environment <url>`, ou `pac auth select` sur le bon profil |
| `dv:q` indique que l'entité est introuvable | | `entity name=` attend le nom logique (en minuscules), pas le nom complet |
| Plusieurs erreurs « file is being used by another process » | | `$env:PAC_CONCURRENCY=2; pnpm test:dataverse` |
| Les tests navigateur ne trouvent pas Edge | | `PW_CHANNEL=chrome`, ou `PW_EXECUTABLE_PATH` ([commandes](/docs/fr/internal/guide/8-reference/project/commands/#variables-denvironnement)) |

## React, l'aperçu et les tests

| Symptôme | Montre la cause | Correctif |
|---|---|---|
| Console : `process is not defined` | console F12 | une bibliothèque lit `process.env` : ajoutez la variable à `define` dans `tools/features.mjs` |
| Console : `Invalid hook call` | `pnpm why react` | deux copies de React, ou un hook appelé hors d'un composant |
| Lint : `React Hook useEffect has a missing dependency` | `pnpm lint` | ajoutez-la, ou déplacez la valeur dans l'effet ; ne mettez pas la règle sous silence |
| Lint : `Cannot access variable before it is declared` / `Calling setState synchronously within an effect` | `pnpm lint` | une règle du compilateur React : calculez la valeur pendant le rendu, ou passez-la en argument |
| Un champ affiche l'ancienne valeur | | conservez tout ce que l'écran affiche dans `useState` / `useReducer`, pas dans une variable ni une référence (`ref`) |
| L'aperçu charge deux fois | | `<StrictMode>` exécute les effets deux fois en développement ; ce n'est pas le cas en production |
| Un filtre renvoie toutes les lignes dans l'aperçu | | Dataverse simulé ne gère que `eq` / `ne` ([Dataverse simulé](/docs/fr/internal/guide/8-reference/web-resources/mock-dataverse/#ce-que-prend-en-charge-la-simulation)) ; testez cela dans dev |
| « The mock data has no table ... » | | ajoutez la table aux données simulées ([format](/docs/fr/internal/guide/8-reference/web-resources/mock-dataverse/#format-du-fichier-de-données)), ou `pnpm dv:pull <table> --into` |
| « The preview does not mock ... » | | ajoutez la requête dans `tools/preview/mock-metadata.mjs` |
| Avertissement de test : `not wrapped in act(...)` | | attendez (`await`) l'action utilisateur ; attendez avec `waitFor` ou `findBy...` |
| Test : `Unable to find an accessible element with the role ...` | `screen.debug()` | le nom accessible du contrôle diffère (un `*` dans le libellé, un champ masqué), ou ciblez-le par `#id` |
| Un test passe seul mais échoue avec les autres | | ne modifiez les données que par `installMockDataverse(edit)`, qui copie les données de test |

## Le kit, `kit:push` et le crochet pre-push

| Symptôme | Montre la cause | Correctif |
|---|---|---|
| `kit:push` énumère des fichiers qui n'appartiennent qu'à vous (un outil ou une requête de votre application) | `pnpm kit:push --pr --dry-run` | ajoutez-les à `exclude` dans `kit.json` avant de pousser |
| « the gh CLI did not do it » | `gh auth status` | la branche est poussée : ouvrez la demande de tirage sur GitHub, ou installez `gh` et lancez `gh auth login` |
| `push-conflict` | | le gabarit de départ a aussi modifié le fichier : exécutez `pnpm kit:update`, fusionnez le fichier `.kit-new`, puis renvoyez |
| Chaque `git push` crée une branche `kit-push/...` | `autopush` dans `kit.json` | retirez `autopush` pour n'afficher que les changements ; supprimez la branche avec `git push <starter url> --delete kit-push/<project folder>` |
| Le crochet pre-push n'a rien fait | | requiert `starterRepo` (ou `starter`) dans `kit.json` ; exécutez `pnpm exec simple-git-hooks` après avoir modifié `package.json` |

[Renvoyer les modifications du kit au gabarit de départ](/docs/fr/internal/guide/7-maintain/send-kit-changes-back/).

Absent d'ici ? Notez le message, l'environnement et ce que vous avez cliqué, puis demandez de l'aide. Lorsque vous trouvez
la réponse, ajoutez une ligne au tableau.
