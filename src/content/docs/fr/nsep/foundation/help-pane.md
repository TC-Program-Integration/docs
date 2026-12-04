---
title: "Le bouton d'aide et son volet"
sidebar:
  label: "Bouton d'aide et volet"
---

> **Pour :** l'équipe NSEP et toute personne qui assure la maintenance de l'application. **Résultat :** chaque page disposant d'une aide affiche un bouton **Aide** (*Help*).
> Il ouvre un volet à côté du formulaire ou de la vue, contenant une aide courte et claire pour cette page, en anglais ou en français.

## Ce que voit l'utilisateur

Le bouton **Aide** se trouve dans la barre de commandes du formulaire et des vues de chaque table qui dispose d'une aide. Il ouvre un volet
latéral à droite, à côté de l'enregistrement, afin que l'utilisateur puisse lire les étapes tout en les effectuant. Le volet affiche :

- ce qu'est la page, en une ou deux phrases ;
- un avertissement, lorsqu'un point important ne doit pas être manqué ;
- les étapes, dans l'ordre ;
- les statuts ou les champs de la page et la signification de chacun ;
- **Regarder comment faire** (*Watch how*) : de courtes vidéos d'utilisation de la page, lorsque la rubrique en comporte (le lecteur ne se charge que lorsqu'une vidéo est choisie) ;
- **Si quelque chose semble anormal** (*When something looks wrong*) : situations et marche à suivre ;
- **Toujours besoin d'aide ?** (*Still need help?*) : l'équipe Program Integration ;
- **Plus d'aide** (*More help*), au bas de chaque page : les guides **Glossaire** (les termes de l'application et du programme),
  **En provenance des anciens outils** (où se trouve maintenant chaque élément de l'outil de suivi des demandes, de l'application de planification et de la première application NSEP)
  et **Nouveautés** (les changements de chaque version), ainsi que **Signaler un problème** (un court formulaire qui envoie la page
  et l'enregistrement avec le message). Un guide remplace l'aide de la page dans le volet, avec **Retour à l'aide de cette
  page** au-dessus de son titre.

Sur un formulaire, le bouton transmet également au volet l'identifiant et la raison du statut de l'enregistrement (`table`, `id`, `status` dans son paramètre
de données), pour les besoins propres de la page ; sur une vue, seule la table est transmise.

Le volet s'ouvre dans la langue de l'utilisateur (en français pour un utilisateur francophone) et comporte un sélecteur vers l'autre langue. L'application
possède un seul volet d'aide : cliquer sur **Aide** sur une autre page affiche l'aide de cette page dans le même volet.

**Le volet ouvert suit l'utilisateur.** Une fois par seconde, il lit l'adresse de l'application (`page/useFollowPage.ts`,
`logic/followPage.ts`) : un formulaire ou une vue donne sa table (et l'identifiant de l'enregistrement sur un formulaire), tandis que le Calendrier et Mon travail
donnent leurs clés de rubrique (`HelpConfig.pages`). Lorsqu'il s'agit d'une autre page, le volet affiche son aide depuis le début et, sur un
formulaire, il lit la raison du statut de l'enregistrement pour **Signaler un problème**. Une page qu'il ne peut pas nommer (un tableau de bord, une autre ressource
web) laisse le volet tel quel. Un guide ou le formulaire de signalement reste ouvert lorsque la page change ; **Retour** mène alors
à l'aide de la nouvelle page. L'intervalle de vérification est `HelpConfig.followEveryMs` (1 000 ms).

## Aide selon le rôle du lecteur

Chaque personne voit l'aide correspondant à ce qu'elle peut faire. Une étape, un statut, un champ, un problème, un avertissement ou une vidéo peut être marqué
avec les rôles NSEP auxquels il s'adresse (`roles: ["lead"]` ; ceux de l'avertissement sont `warningRoles`). Le volet lit les
rôles de sécurité de l'utilisateur connecté, y compris ceux de ses équipes (NSEP Lead, NSEP Evaluator, NSEP Reader, NSEP Integration, nommés dans
`src/features/help/config.ts` ; Mon travail lit la même liste), et omet ce qui est destiné aux autres rôles. Sous le résumé,
il indique « Aide pour votre rôle : Évaluateur. » avec **Tout afficher** (et pour revenir, **Afficher uniquement mon rôle**), afin que personne ne
s'interroge sur une partie qu'il ne voit pas. Un élément sans rôle s'adresse à tout le monde ; un utilisateur sans rôle NSEP (un
administrateur) voit tout, sans mention.

La rubrique Mon travail marque chaque carte avec les rôles qui la possèdent ; un test vérifie qu'ils correspondent aux cartes de la page.
La logique se trouve dans `logic/audience.ts` et est testée dans `test/unit/help-audience.test.tsx`.

## Les pages qui disposent d'une aide

| Table | Rubrique d'aide |
|---|---|
| `nopspi_request` | Une demande, de la lettre d'intention à l'évaluation ; chaque statut avec sa prochaine étape et qui l'exécute |
| `nopspi_qtgsubmission` | Révision d'un QTG ; le résultat (aucun pour l'instant, Accepté, Modifications requises) |
| `nopspi_requestdocument` | Un fichier reçu : Stocké, En quarantaine, Échec d'intégrité |
| `nopspi_simulator` | L'appareil, son identifiant TC `NEW-`, ses statuts et son cycle d'évaluation |
| `nopspi_simulatorcontact` | Une personne-ressource par rôle |
| `nopspi_evaluation` | Déroulement d'une évaluation ; les huit étapes avec leur prochaine étape |
| `nopspi_evaluationreport` | Le rapport et son profil de qualification FSTD |
| `nopspi_scheduleentry` | Une entrée de calendrier ; la modifier dans le Calendrier |
| `nopspi_planchange` | Un brouillon du Calendrier : Brouillon, Appliquée, Ignorée, Obsolète |
| `nopspi_servicestandard` | Les règles d'échéance en jours ouvrables |
| `nopspi_calendarsetting` | Les règles du Calendrier |
| `nopspi_aircrafttype`, `nopspi_icaoaircrafttype`, `nopspi_qualificationbasis` | Les listes de référence |
| `nopspi_evaluationperiod`, `nopspi_certificateextension` | Périodes d'évaluation et prolongations de certificat (`evaluation-periods.ts`) |
| `nopspi_intakeform` | Le formulaire de réception, ses statuts et comment une modification atteint Formulaires GC |
| `nopspi_intakepage` | Une page : Page suivante, Dernière page et acheminements |
| `nopspi_intakequestion` | Une question : textes, type, identifiants verrouillés |
| `nopspi_intakeroute` | Un acheminement : sur la page, réponse, aller à la page |
| `nopspi_intakechoice` | Une option, et pourquoi son renommage exige la mise à jour de la liste de libellés du flux de réception |
| `nopspi_gcformsform` | Le registre des formulaires de Formulaires GC et Synchroniser Formulaires GC maintenant |
| `nopspi_gcformssynclog` | Le journal de synchronisation : statuts et compteurs |
| `nopspi_gcformssubmission` | Une soumission en zone de transit : statuts et comment relancer une soumission en échec |

Une page sans rubrique affiche « Il n'y a pas encore d'aide pour cette page. »

Deux pages qui ne sont ni le formulaire ni la vue d'une table ont leur propre bouton d'aide, qui ouvre le même volet sur leur rubrique
(`pageTopics` dans `content/index.ts`, ouvert avec `showHelp(pageHelpData(key))` depuis `command/pane.ts`) :

| Page | Clé | Rubrique d'aide |
|---|---|---|
| Calendrier (la page Horaire) | `schedule` | Planification avec brouillons et Enregistrer les modifications du plan ; le point d'interrogation dans son en-tête |
| Mon travail (la page d'accueil) | `my-work` | Les cartes de chaque rôle |

## Ajouter ou modifier l'aide

L'aide est du code, dans `src/features/help/content/` : un fichier par table, chacun contenant une rubrique `en` et une rubrique `fr` de même
structure (`logic/types.ts`). Pour ajouter une page :

1. Ajoutez un fichier à côté des autres, et une ligne pour sa table dans `content/index.ts`.
2. Ajoutez la table à `helpTables` dans `webresources.config.mjs` : cela place un bouton d'aide sur son formulaire et sur ses vues.
3. Exécutez `pnpm build`, téléversez les ressources web et créez les boutons (ci-dessous).

Les tests (`test/unit/help-content.test.ts`) vérifient que chaque rubrique possède les mêmes étapes, termes, problèmes et vidéos dans
les deux langues, sans texte vide, et que chaque table dotée d'un bouton d'aide possède une rubrique et inversement.

Un statut peut porter sa valeur stockée `value`, son étape suivante `next` et `who` l'exécute ; un statut comportant une prochaine étape doit avoir une valeur.
Une vidéo est `{ title, embedUrl, minutes }`, avec l'adresse d'incorporation SharePoint du fichier dans cette langue ; le
titre et l'adresse diffèrent selon la langue, la durée est identique. Les guides se trouvent dans `content/extra/` (un fichier chacun,
répertorié dans `content/extra/index.ts`) et suivent les mêmes règles.

Rédigez pour quelqu'un qui n'a jamais vu la page : les noms affichés à l'écran, les étapes dans l'ordre, quoi faire lorsque quelque chose ne va pas.
Laissez de côté la façon dont elle est construite ; cela appartient aux autres pages de cette documentation.

## Vidéos

Les courtes vidéos sont répertoriées dans `src/features/help/content/videos.ts` (regroupant `videos-work.ts`, `videos-roles.ts` et
`videos-gcforms.ts`) : pour chaque capsule, son nom de fichier, les rubriques qui l'affichent, ses titres dans les deux langues, sa durée,
les rôles auxquels elle s'adresse et l'adresse d'incorporation SharePoint de son fichier anglais et de son fichier français. Une capsule dont l'adresse
est vide n'est pas affichée ; une capsule apparaît donc dans **Regarder comment faire** dès que les deux fichiers sont téléversés et leurs adresses renseignées.
Les capsules proviennent des démonstrations enregistrées, une tâche chacune (environ 1 minute), commentées : le fichier anglais montre l'application en
anglais avec une voix anglaise, le fichier français montre l'application en français avec une voix française, et le volet lit le
fichier de sa propre langue.

Les 28 capsules (56 fichiers) se trouvent sur le site SharePoint NSEP, dans **Documents > General > NSEP app help
videos**, afin que toute l'équipe NSEP puisse les lire (téléversées le 2026-11-29). Chaque fichier est nommé
`nsep-NN-<topic>-en.mp4` ou `…-fr.mp4` et répertorié par son **UniqueId** ; le volet lit
`…/_layouts/15/embed.aspx?UniqueId=<id>`, uniquement lorsque la personne choisit la vidéo.

Pour en ajouter une : téléversez les deux fichiers MP4 dans ce dossier, relevez leurs UniqueId (les détails du fichier, l'adresse de
**Partager > Incorporer**, ou `_api/web/GetFolderByServerRelativeUrl(...)/Files` du dossier), et ajoutez une
entrée `clip([enId, frId], ...)`. Pour remplacer une capsule, téléversez le nouveau fichier par-dessus l'ancien sous le même nom : l'UniqueId
reste identique, rien ne change donc dans le code.

| Fichier | Affichée sur |
|---|---|
| `nsep-01` à `nsep-03` | Demande (depuis Formulaires GC, par courriel, accepter) ; `nsep-01` aussi sur Simulateur |
| `nsep-04` | Demande, Évaluation (planifier) |
| `nsep-05` | Soumission QTG, Demande (ajouter) |
| `nsep-06` à `nsep-08` | Soumission QTG (modifications requises, soumise de nouveau, acceptée) ; `nsep-07` aussi sur Demande |
| `nsep-09` | Calendrier, Évaluation, Entrée d'horaire, Modification de plan (planifier) |
| `nsep-10` | Évaluation, Simulateur (terminer) |
| `nsep-11` | Rapport d'évaluation, Évaluation, Simulateur (rapport et profil) |
| `nsep-12` | Mon travail, Simulateur (visite guidée de l'application) |
| `nsep-13` | Soumission Formulaires GC, Demande (un exploitant remplit le formulaire) |
| `nsep-14` à `nsep-16` | Formulaire Formulaires GC, journal de synchronisation et soumission ; `nsep-16` aussi sur Document de demande (dépannage) |
| `nsep-17` | Formulaire de réception, page, question, acheminement et option (le formulaire en données) |
| `nsep-18` à `nsep-21` | Formulaire et question de réception (modifier, publier et vérifier) |
| `nsep-22` | Mon travail, pour Program Integration uniquement (la page d'accueil telle que cette équipe la voit) |
| `nsep-23` | Demande, Évaluation, Simulateur, Soumission QTG, Document de demande, Soumission Formulaires GC, Modification de plan, Mon travail (le panneau Prochaine étape sur chaque enregistrement) |
| `nsep-24` | Mon travail, Calendrier, Demande (comment utiliser l'aide) |
| `nsep-25` | Mon travail, Demande (Signaler un problème) |
| `nsep-26` à `nsep-28` | Mon travail, pour un responsable, un évaluateur et un lecteur (chacune affichée uniquement à ce rôle) |

Les capsules ont été enregistrées les 2026-11-28 et 2026-11-29 à l'aide du banc de démonstration (`.playwright-mcp/demo`, scènes `n01` à
`n21` et `m01` à `m07`), une fois dans chaque langue, après l'arrivée des fonctionnalités en dev.

## Déployer

La fonctionnalité se compose de cinq ressources web : `nopspi_help_command.js`, `nopspi_help_page.html`, `nopspi_help_page.js`,
`nopspi_help_page.css` et l'icône du bouton `nopspi_help_icon.svg` (un point d'interrogation dans un cercle, conservé sous
`src/features/help/images/icon.svg` ; la compilation le copie dans `dist/`). Téléversez-les avec Web Resources Manager
(`webresources.links.xml`). Les boutons figurent dans `dist/deploy.json` ; créez-les avec l'outil Command Buttons :

| Emplacement | Fonction | Paramètre |
|---|---|---|
| Formulaire principal | `Help.open` | PrimaryControl |
| Grille principale | `Help.openFromView` | PrimaryControl |

Les deux fonctions font la même chose ; la grille possède son propre nom afin que les boutons de formulaire et de grille d'une table reçoivent des
noms de commande distincts. La page s'ouvre dans le volet latéral `nsepHelp` (`Xrm.App.sidePanes`), d'une largeur de 420 pixels.

L'outil Command Buttons ne définit qu'une icône de police ; l'icône SVG est donc définie séparément sur chaque bouton d'aide : dans le concepteur
de commandes (**Icône > Utiliser la ressource web** > `nopspi_help_icon.svg`), ou en définissant `iconwebresourceid` sur le bouton. Les boutons d'aide
n'ont pas d'`icon` dans `webresources.config.mjs`, de sorte que l'outil laisse cette icône intacte.
