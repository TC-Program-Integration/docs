---
title: "Prochaine étape sur les formulaires"
---

> **Pour :** l'équipe NSEP et toute personne qui assure la maintenance de l'application. **Résultat :** le formulaire d'un enregistrement indique, dans un panneau en haut de son
> premier onglet, ce qui se passe ensuite pour l'enregistrement dans son statut actuel et qui l'exécute, et avertit de ce qui doit être corrigé.

## Ce que voit l'utilisateur

Un formulaire muni du **panneau Prochaine étape** affiche une carte en haut de son premier onglet :

- **Le statut** sous forme de badge, dans la couleur que lui attribue le volet d'aide.
- **Suivant :** ce qui se passe ensuite, puis **qui** l'exécute (le rôle, dans une pastille grise).
- **Développement** (ou **Exercice**) : une étiquette en pointillés dans dev et dans l'environnement d'exercice, jamais en production.
- **Aide :** ouvre le volet d'aide de la page, comme le fait le bouton Aide.
- **Avertissements**, une ligne chacun, avec un lien vers le champ à corriger. Le lien ouvre l'onglet qui contient le champ :

| Avertissement | Quand | Lien |
|---|---|---|
| « La réception a relevé 2 problèmes à corriger » | Une demande dont Problèmes de réception n'est pas vide (un problème par ligne). | Afficher les problèmes |
| « L'identifiant TC est temporaire (NEW-)… » | Un simulateur dont l'identifiant TC commence par `NEW-`. | Aller à l'identifiant TC |

Un enregistrement sans prochaine étape (un enregistrement terminé, un nouvel enregistrement) et sans rien à corriger n'affiche aucun panneau : le script de formulaire masque toute la
section du panneau, afin que le formulaire n'ait aucune carte vide en haut, et l'affiche de nouveau (en transmettant le formulaire au panneau) dès
que l'enregistrement a quelque chose à signaler (`command/panelSection.ts`). Le thème du panneau suit l'application qui l'entoure, et non la préférence
d'affichage de l'utilisateur : il lit la couleur que l'application peint derrière lui et demeure clair dans une application claire, afin de ne jamais apparaître
comme une carte sombre dans un formulaire blanc, et sombre uniquement dans une application sombre (`page/appTheme.ts`). La préférence de contraste s'applique toujours.
Le panneau suit l'enregistrement : il se met à jour
lorsque le statut ou la colonne d'un avertissement est modifié sur le formulaire, et de nouveau après une sauvegarde ou une actualisation, car les flux peuvent
avoir fait avancer l'enregistrement. Un nouvel enregistrement n'affiche aucune prochaine étape. Le texte est dans la langue de l'utilisateur.

Le panneau se trouve sur le premier onglet uniquement (une ressource web réside dans un seul onglet). Un formulaire **sans** le panneau affiche les mêmes
éléments dans **une seule** barre de notification en haut, séparés par `|` : la prochaine étape, les avertissements et la note sur l'environnement
(« Ceci est l'environnement de développement : ce qui est fait ici ne compte pas comme un travail réel. »). Il s'agit volontairement d'une seule barre : l'application
regroupe deux barres ou plus sous « Vous avez N notifications », ce qui masquerait la prochaine étape.

L'environnement d'exercice, une fois choisi ([Environnement d'exercice](/docs/fr/internal/nsep/operations/practice-environment/)), est ajouté à
`practiceHosts` dans `config.ts`. acc n'y figure pas : il contient les données utilisées aujourd'hui.

## D'où provient le texte

La prochaine étape n'est pas écrite en double : il s'agit de `next` et de `who` du statut dans la rubrique d'aide de la table
(`src/features/help/content/`), repérés par la valeur stockée `value` du statut ([Le bouton d'aide et son volet](/docs/fr/internal/nsep/foundation/help-pane/)).
Modifier la prochaine étape d'un statut dans la rubrique d'aide la modifie aussi dans la barre.

La colonne lue pour chaque table se trouve dans `src/features/next-step/config.ts` :

| Table | Colonne |
|---|---|
| `nopspi_request`, `nopspi_simulator`, `nopspi_evaluation`, `nopspi_planchange` | `statuscode` (raison du statut) |
| `nopspi_qtgsubmission` | `nopspi_outcome` (vide correspond à une révision ouverte) |
| `nopspi_requestdocument`, `nopspi_gcformssubmission` | `nopspi_status` |

La colonne doit figurer sur le formulaire (elle peut être masquée) pour que le panneau ou la barre puisse la lire. La logique se trouve dans `logic/nextStep.ts`
et `logic/panel.ts`, testée dans `test/unit/next-step-logic.test.ts` ; le script de formulaire est `command/index.ts`, testé dans
`test/unit/next-step-command.test.ts` ; le panneau est `page/` (`NextStepPanel.tsx`), testé dans
`test/unit/next-step-panel.test.tsx`.

Le script de formulaire transmet le formulaire au panneau : au chargement, il trouve le contrôle du panneau, récupère la fenêtre du cadre
(`getContentWindow`) et y dépose le contexte du formulaire (`logic/link.ts`). Le panneau lit le formulaire à partir de là et ajoute
ses propres gestionnaires de modification. Il se peut que le cadre soit encore en train de charger sa page lorsque le script de formulaire s'exécute, et la fenêtre obtenue est
alors remplacée, formulaire compris. Une actualisation ou une sauvegarde peut également recharger la page du panneau après qu'il a reçu le formulaire. Le
script de formulaire inspecte donc la fenêtre du cadre toutes les demi-secondes pendant 10 secondes et transmet le formulaire à toute fenêtre qui n'a pas
marqué qu'elle le possède (`deliverForm`), puis recommence après chaque actualisation ou sauvegarde (`form.data.addOnLoad`). Sans
cela, le panneau restait vide sur certains formulaires (constaté sur le simulateur) et après Actualiser (constaté sur une demande en français).

## Déployer

La fonctionnalité se compose de deux ressources web : le script de formulaire `nopspi_next_step_command.js` (variable globale `NextStep`) et le panneau
`nopspi_next_step_page.html` (avec ses fichiers `.js` et `.css`). Téléversez-les avec Web Resources Manager
(`webresources.links.xml`). L'outil Command Buttons n'enregistre pas les événements de formulaire ; chaque formulaire principal les reçoit donc une fois, dans le
concepteur de formulaires ou dans son FormXml :

1. Bibliothèques de formulaires : ajoutez `nopspi_next_step_command.js`.
2. Événements, Lors du chargement (*On Load*) : fonction `NextStep.onLoad`, option **Passer le contexte d'exécution en tant que premier paramètre** cochée.
3. Le panneau : une nouvelle section à une colonne en haut du premier onglet, libellé masqué, contenant la ressource web
   `nopspi_next_step_page.html` sous le nom **`WebResource_nsepnextstep`** (le nom que le script recherche), libellé
   masqué, sans bordure, sans barre de défilement, haute de 2 lignes (98 pixels : le panneau avec un avertissement mesure environ 85 pixels).
4. Enregistrez et publiez.

Formulaires qui le possèdent en dev : les formulaires principaux des sept tables ci-dessus. Les formulaires vivent en dev et parviennent en test et en production
avec la solution NSEP exportée de dev; ils ne sont pas conservés dans le dépôt.
