---
title: "Le calendrier dans l'application : rôles, plan de site et premiers utilisateurs"
sidebar:
  label: "Rôles et configuration de l'application"
---

> **Pour :** l'administrateur d'environnement et l'équipe Program Integration. **Résultat :** les membres de l'équipe NSEP ouvrent le calendrier depuis
> l'application, voient ce que leur rôle permet et peuvent planifier. Le code est terminé ; ces étapes s'effectuent dans le portail des créateurs parce que
> l'outil de schéma ne crée pas encore les rôles de sécurité ni l'application, et ce dépôt ne fait que lire Dataverse
> ([accès et sécurité](/docs/fr/internal/guide/9-help/access-and-security/)).

## 1. Les rôles

Les trois rôles de la conception v2 (`notes/design/overview.md`) sont créés une fois dans l'environnement (copiez **Basic User** et
retirez ce qu'il accorde sans que le rôle en ait besoin), puis attribués à des **équipes**, et non à des personnes (décision 13). Le rôle **NSEP
Integration** de la [synchronisation Formulaires GC](/docs/fr/internal/nsep/gcforms/gcforms-access/) est distinct. Les privilèges sur toutes les autres tables NSEP, et les
deux interrupteurs (qui voit toutes les demandes, qui lit les réponses de la lettre d'intention), se trouvent dans [Rôles et accès](/docs/fr/internal/nsep/foundation/roles/).

Profondeur : **Org** désigne l'organisation, **BU** la division (*business unit*), **-** aucun accès. La page lit ce que l'utilisateur connecté est
autorisé à lire ; ainsi, un privilège manquant se traduit par un calendrier vide ou un échec d'enregistrement, jamais par des données erronées.

| Table | NSEP Lead | NSEP Evaluator | NSEP Reader |
|---|---|---|---|
| Entrée d'horaire (`nopspi_scheduleentry`) | Création, Lecture, Écriture, Suppression, Ajout, Ajout à : Org | Lecture : Org. Création, Écriture, Ajout, Ajout à : Org (qui peut modifier l'entrée de qui relève du paramètre du calendrier, ci-dessous) | Lecture : Org |
| Évaluation (`nopspi_evaluation`) | Création, Lecture, Écriture, Ajout, Ajout à : Org | Lecture : Org. Écriture, Ajout à : Org | Lecture : Org |
| Modification du plan (`nopspi_planchange`, les brouillons) | Création, Lecture, Écriture, Suppression, Ajout : Org | Création, Lecture, Écriture, Ajout : Org | Lecture : Org |
| Paramètre du calendrier (`nopspi_calendarsetting`) | Création, Lecture, Écriture : Org | Lecture : Org | Lecture : Org |
| Simulateur, type d'aéronef, utilisateur | Lecture : Org | Lecture : Org | Lecture : Org |

Pourquoi Org et non BU ou Utilisateur : les entrées et les brouillons que créent les flux et l'importation d'historique appartiennent à l'équipe NSEP Lead,
et chaque planificateur doit voir tous les brouillons (le brouillon partagé est la raison d'être de la page). « Modifier uniquement vos propres entrées » correspond au
paramètre **Les évaluateurs modifient uniquement les leurs** (avec **Rôles pouvant modifier celles des autres**), appliqué par la page ; Dataverse seul ne peut pas l'exprimer
pour des lignes appartenant à une équipe. Un utilisateur qui écrit d'une façon ou d'une autre par un autre outil n'est limité que par ces privilèges.

## 2. La ligne des paramètres du calendrier

Une seule ligne dans **Paramètre du calendrier** (*Calendar setting*). Créez-la une fois, en tant que responsable, avec les valeurs souhaitées ; la page utilise les valeurs par défaut de
[la page Horaire](/docs/fr/internal/nsep/calendar/schedule-page/) tant que la ligne n'existe pas. La ligne se modifie dans le propre formulaire de l'application, généré à partir du
schéma (une table d'une seule ligne destinée à deux ou trois responsables n'a pas besoin de sa propre page, et un écran en moins fait une chose de moins
à maintenir pour l'équipe suivante) ; la page lit la ligne à chaque ouverture.

| Colonne | Valeur à configurer |
|---|---|
| Mode de planification | **Brouillon** (rien n'est enregistré tant que personne n'appuie sur Enregistrer ; recommandé) ou Immédiat |
| Politique de chevauchement, de fin de semaine et de jour férié | Autoriser, **Avertir** (par défaut) ou Bloquer, chacune |
| Rôles de planificateur | Noms des rôles autorisés à planifier, séparés par `;` : définissez `NSEP Lead; NSEP Evaluator`. **Laisser vide signifie que la page ne masque rien** : un utilisateur NSEP Reader verrait les contrôles de planification et seul l'échec d'enregistrement l'arrêterait |
| Les évaluateurs modifient uniquement les leurs, Rôles pouvant modifier celles des autres | Voir ci-dessus |
| Nombre maximal de jours de déplacement | 0 à 10 (enregistré ; la page ne l'utilise pas : le formulaire de planification autorise de 0 à 5 jours, le maximum qu'une évaluation puisse avoir) |
| Afficher les espaces réservés, vue par défaut, coloration par défaut | Le démarrage par défaut de la page |

## 3. L'application et son plan de site

L'application pilotée par modèle **NSEP** compte six zones, une par public (regroupées le 2026-12-15). Chaque zone a au
plus deux groupes d'au plus cinq entrées, et une liste qu'une carte de Mon travail donne déjà (Mes demandes, À décider,
En retard) n'est pas répétée dans la navigation : le lien **Tout voir** de sa carte ouvre la vue.

| Zone | Groupe | Entrées |
|---|---|---|
| Accueil | Accueil | Mon travail (`nopspi_my_work_page.html`) |
| Demandes | Demandes | Demandes ouvertes, Soumissions QTG à examiner, Documents reçus, Demandes terminées |
| Simulateurs | Registre | Simulateurs, À évaluer, Périodes d'évaluation |
| | Référence | Types d'aéronef, Types d'aéronef OACI, Bases de qualification, Exigences des QPS |
| Évaluations | Planification | Calendrier (`nopspi_schedule_page.html`), Évaluations, Évaluations signalées, Changements au plan |
| | Résultats | Rapports, Prolongations de certificat |
| Réception | Conception du formulaire | Formulaires de réception, Carte du formulaire (`nopspi_intake_map_page.html`), Pages, Questions, Choix |
| | Formulaires GC | Formulaires, Soumissions, Journal de synchronisation |
| Administration | Règles | Normes de service, Paramètre du calendrier |
| | Soutien | Commentaires, Utilisateurs |

Qui voit une entrée suit les privilèges de table des rôles ([Rôles et accès](/docs/fr/internal/nsep/foundation/roles/)) :
une entrée sur une table que l'utilisateur ne peut pas lire est masquée, et une zone sans entrée restante est masquée.
Les entrées de ressource web et de vue portent la même règle sous forme d'élément `Privilege` (Carte du formulaire :
écriture sur le formulaire de réception ; entrées Formulaires GC : lecture sur leur table). La grille Évaluation porte le
bouton **Ouvrir le calendrier** (voir [les boutons](/docs/fr/internal/nsep/calendar/schedule-page/)) ; publiez les
ressources web et les deux boutons **Ouvrir dans le calendrier** de la manière décrite à la page
[bouton Formulaires GC](/docs/fr/internal/nsep/gcforms/gcforms-sync-button/).

## 4. Personnes et intégration

Chaque personne qui utilise le calendrier existe en tant qu'utilisateur Dataverse activé et détient l'un des rôles par l'intermédiaire d'une équipe avant la
mise en production ; la vue Équipe énumère les personnes ayant une entrée dans ce qui est chargé, plus l'utilisateur connecté, de sorte qu'une personne sans
entrée y apparaît dès qu'elle en a une.

1. Le responsable fournit la liste : nom, courriel professionnel, rôle. Un nom provisoire dans l'ancienne liste (« À confirmer ») n'est **pas** un
   utilisateur : il devient une entrée non attribuée.
2. L'administrateur vérifie que chaque personne est **Activée** (*Enabled*) dans l'environnement (un éditeur fréquent de l'ancienne liste est
   désactivé en dev) et l'ajoute à l'équipe correspondant à son rôle.
3. Une personne qui a quitté conserve son historique grâce au libellé de personne sur les entrées (initiales et nom), sans utilisateur.
4. Vérifiez en tant qu'utilisateur de chaque rôle (ci-dessous).

## 5. Première vérification, avec chaque rôle

1. **NSEP Reader** (avec les rôles de planificateur définis ci-dessus) : ouvre Calendrier, voit les entrées et les brouillons, n'a ni **Proposer** ni
   **Enregistrer les modifications du plan**, ne peut pas glisser d'éléments.
2. **NSEP Evaluator** : glisse l'une de ses propres entrées (elle devient un brouillon en attente), appuie sur Enregistrer, et le déplacement est enregistré ; sa
   tentative sur l'entrée d'une autre personne suit le paramètre (bloquée, ou autorisée s'il figure dans **Rôles pouvant modifier celles des autres**).
3. **NSEP Lead** : modifie la ligne des paramètres (par exemple Fin de semaine : Bloquer), recharge le calendrier, et un déplacement sur une fin de semaine est refusé avec un
   message.
4. **Aucun rôle** : les boutons et la zone ne sont pas affichés ; la page, ouverte par son adresse, n'affiche aucune entrée (aucun privilège de
   lecture).
5. Tout le monde : **Ouvrir dans le calendrier** sur une évaluation ouvre la semaine de son début prévu.
