---
title: "Rôles et accès NSEP"
sidebar:
  label: "Rôles et accès"
---

> **Pour :** l'administrateur de l'environnement et l'équipe Program Integration. **Résultat :** les quatre rôles de sécurité NSEP avec le
> privilège exact sur chaque table NSEP, et les deux interrupteurs qu'un administrateur peut activer : qui voit toutes les demandes et qui lit les
> réponses de la lettre d'intention. Les tables du calendrier et les tables de Formulaires GC conservent leurs pages détaillées
> ([Calendrier : rôles et configuration de l'application](/docs/fr/internal/nsep/calendar/calendar-setup/), [Configuration d'accès à Formulaires GC](/docs/fr/internal/nsep/gcforms/gcforms-access/)) ; cette page présente la matrice complète.

Les rôles sont créés dans l'environnement (copier **Basic User**, retirer ce dont le rôle n'a pas besoin), ajoutés à la solution NSEP et
attribués à des **équipes**, jamais à des personnes (décision de conception 13). Dataverse refuse ce qu'un rôle n'autorise pas, de sorte que les pages et
l'application se contentent de masquer ce qu'un utilisateur ne peut pas faire.

## 1. Les quatre rôles

| Rôle | Qui | Ce qu'ils font |
|---|---|---|
| **NSEP Lead** | l'équipe des responsables (2 à 3) | Décide des demandes, affecte, planifie et applique le calendrier, modifie les paramètres |
| **NSEP Evaluator** | inspecteurs et évaluateurs | Révise les soumissions QTG, mène les évaluations, planifie son propre horaire |
| **NSEP Reader** | quelques observateurs | Lit, ne modifie rien |
| **NSEP Integration** | l'équipe Program Integration | Construit et exploite l'application : la conception du formulaire de réception, le registre Formulaires GC, les clés et la synchronisation, le soutien ; tous les droits sur chaque table NSEP |

Les comptes de service sont distincts : les flux s'exécutent sous le compte de l'équipe (un membre de l'équipe Lead), et la fonction Formulaires GC
possède son propre rôle **NSEP GC Forms service** ([Configuration d'accès à Formulaires GC](/docs/fr/internal/nsep/gcforms/gcforms-access/)).

## 2. La matrice des privilèges

Lettres : **C** création (*Create*), **R** lecture (*Read*), **W** écriture (*Write*), **D** suppression (*Delete*), **A** ajout (*Append* : joindre cette ligne à une autre), **AT** ajout à (*Append To* : permettre à
d'autres lignes de se joindre à celle-ci). **tout** désigne chaque privilège de la table (C R W D A AT, plus attribution et
partage sur une table appartenant à un utilisateur). La profondeur est **Organisation** pour chaque privilège, sauf mention contraire en note ; un tiret indique l'absence d'accès.
Une table enfant a besoin de **Append** sur elle-même et de **Append To** sur son parent, la matrice donne donc les deux.

| Table | NSEP Lead | NSEP Evaluator | NSEP Reader | NSEP Integration |
|---|---|---|---|---|
| Demande `nopspi_request` | C R W A AT | R AT (voir interrupteur 1) | R (voir interrupteur 1) | tout |
| Soumission QTG `nopspi_qtgsubmission` | C R W D A AT | C R W A | R | tout |
| Document de demande `nopspi_requestdocument` | C R W D A | R A | R | tout |
| Message de la demande `nopspi_requestmessage` (projet pilote de l'assistant IA) | R W A AT | R | R | tout |
| Simulateur `nopspi_simulator` | C R W A AT | R AT (une prolongation pointe vers lui) | R | tout |
| Personne-ressource du simulateur `nopspi_simulatorcontact` | C R W D A | R | R | tout |
| Type d'aéronef `nopspi_aircrafttype`, base de qualification `nopspi_qualificationbasis` | C R W A AT | R | R | tout |
| Évaluation `nopspi_evaluation` | C R W A AT | R W AT | R | tout |
| Rapport d'évaluation `nopspi_evaluationreport` | C R W D A | C R W A AT | R | tout |
| Période d'évaluation `nopspi_evaluationperiod` | C R W D A AT | R AT | R | tout |
| Prolongation de certificat `nopspi_certificateextension` | C R W D A AT, attribution, partage | C R W A AT, D à profondeur Utilisateur | R | tout |
| Norme de service `nopspi_servicestandard` | C R W AT | R | R | tout |
| Entrée d'horaire `nopspi_scheduleentry` | C R W D A AT | C R W A AT (voir le paramètre du calendrier) | R | tout |
| Modification de plan `nopspi_planchange` | C R W D A | C R W A | R | tout |
| Paramètre du calendrier `nopspi_calendarsetting` | C R W | R | R | tout |
| Registre Formulaires GC `nopspi_gcformsform` | R | - | - | tout |
| Soumission Formulaires GC `nopspi_gcformssubmission` | R | - | - | tout |
| Journal de synchronisation Formulaires GC `nopspi_gcformssynclog` | C R | - | - | tout |
| Élément de revue QTG `nopspi_qtgreviewitem` | C R W D A AT | C R W A à profondeur Utilisateur | R à profondeur Utilisateur | tout |
| Exigence des QPS `nopspi_qpsrequirement` | C R W D A AT | R AT | R | tout |
| Type d'aéronef OACI `nopspi_icaoaircrafttype` | C R W A AT | R | R | tout |
| Conception de la réception : formulaire `nopspi_intakeform`, page `nopspi_intakepage`, question `nopspi_intakequestion`, choix `nopspi_intakechoice`, parcours `nopspi_intakeroute` | - | - | - | tout |
| Entreprise `nopspi_enterprises` (détenue par la solution NOIR) | R AT | R | R | R |
| Rétroaction `nopspi_feedback` | C, R W à profondeur Utilisateur | C, R W à profondeur Utilisateur | C, R W à profondeur Utilisateur | tout |
| Utilisateur `systemuser`, division | R | R | R | R |

Notes sur les choix :
- **Évaluateur sur Demande.** Un évaluateur lit les demandes et y joint des soumissions QTG et des notes, mais ne les modifie pas :
  le statut est défini par les flux, le responsable affecte l'inspecteur. L'écriture par l'évaluateur sur Évaluation concerne les dates et les jours de déplacement qu'un
  planificateur propose ; la page Calendrier les applique en un seul lot, elle a donc besoin du droit d'écriture.
- **Intégration a tous les droits** (décidé le 2026-12-15) : l'équipe Program Integration construit et exploite
  l'application ; le rôle a donc chaque privilège à profondeur Organisation sur chaque table NSEP, y compris les tables
  de conception de la réception, et une nouvelle table NSEP lui donne les mêmes droits dans la modification qui l'ajoute.
  Décider des demandes reste le travail du responsable par pratique, non par privilège. Les profils de sécurité de
  colonne (interrupteur 2 et réponses en zone de transit) sont distincts et inchangés.
- **Suppression** n'est accordée que lorsque les données sont les données de travail propres de l'utilisateur (documents, personnes-ressources, rapports, brouillons, entrées) et au
  responsable. Les demandes, les simulateurs et les évaluations ne sont jamais supprimés : ils se terminent à Terminée, Rejetée, Retirée ou Annulée.
- **Lecture sur les tables Formulaires GC pour le responsable** concorde avec [Configuration d'accès à Formulaires GC](/docs/fr/internal/nsep/gcforms/gcforms-access/) (le registre, les lignes en zone de transit
  et les documents sont destinés à la lecture par l'équipe Program Integration et les responsables). Le responsable crée une ligne de journal de synchronisation en appuyant sur le
  bouton, raison pour laquelle le responsable dispose du privilège Création à cet endroit.
- **Plusieurs rôles** (un responsable qui évalue aussi, par exemple) s'additionnent : Dataverse accorde le privilège le
  plus large de tous les rôles de la personne, directs ou par une équipe, et les pages lisent chaque rôle NSEP de la même
  façon (Mon travail affiche les cartes de chaque rôle, le volet d'aide les parties de chacun, le Calendrier permet de
  planifier dès qu'un des rôles est un rôle de planificateur). Un second rôle ne retire rien. Une personne sans rôle
  NSEP, comme un administrateur système, voit toutes les cartes et toute l'aide.
- **La fonction et les flux** n'utilisent pas ces rôles. Le rôle de la fonction est **NSEP GC Forms service** ; les flux agissent sous le
  compte de l'équipe, qui fait partie de l'équipe Lead.

## 3. Interrupteur 1 : les évaluateurs et les lecteurs voient toutes les demandes

Par défaut, un évaluateur ne lit que les demandes qu'il possède ou qui sont **partagées** avec lui, et il en va de même pour le lecteur. L'interrupteur
leur donne accès à toutes les demandes.

- **Désactivé (par défaut).** Les privilèges sur Demande pour l'évaluateur et le lecteur sont à profondeur **Utilisateur**.
- **Activé.** L'administrateur attribue le rôle supplémentaire **NSEP All Requests** à l'équipe des évaluateurs (ou à l'équipe des lecteurs, ou aux deux).
  Ce rôle donne la lecture au niveau Organisation sur Demande, Soumission QTG et Document de demande, et rien d'autre. Retirer ce rôle désactive
  l'interrupteur.

:::caution

Lorsque l'interrupteur est désactivé, un inspecteur ne voit une demande que lorsqu'elle est partagée avec lui. Le flux [Partage de demande](/docs/fr/internal/nsep/lifecycle/request-share/)
partage une demande avec son inspecteur lorsque le responsable définit ou modifie l'inspecteur, et le partage se répercute en cascade sur ses soumissions QTG
et ses documents (les deux relations sont en cascade au partage, vérifié en dev) ; [Révision QTG](/docs/fr/internal/nsep/lifecycle/qtg-review/) partage une
soumission ajoutée ultérieurement. Les demandes qui avaient un inspecteur avant l'importation du flux ne sont pas partagées tant que leur inspecteur
ne change pas ; laissez donc l'interrupteur **activé** pour l'équipe des évaluateurs d'ici là, ou redéfinissez ces inspecteurs. Un inspecteur
précédent conserve son accès (son retrait est manuel).

:::

## 4. Interrupteur 2 : qui lit les réponses de la lettre d'intention

Les réponses qu'un exploitant donne dans le formulaire de lettre d'intention se trouvent sur la demande : les onze dernières lignes de la table Demande dans
[Modèle de données](/docs/fr/internal/nsep/foundation/data-model/) (les réponses sur la formation, le MQTG et la dynamique, la description de la modification, la qualification de type,
l'identifiant auprès de l'autorité, l'autorité d'approbation et le texte des problèmes de réception). Elles peuvent être de niveau Protégé B, elles sont donc restreintes en lecture par un
**profil de sécurité de colonne**.

- **Désactivé (par défaut).** Seuls les membres du profil **NSEP Intake Answers** les lisent. Le profil contient l'équipe NSEP Lead.
- **Activé.** L'administrateur ajoute l'équipe des lecteurs, l'équipe des évaluateurs ou les deux au profil. Retirer l'équipe le désactive.

Les colonnes doivent être marquées **Activer la sécurité des colonnes** (*Enable column security*) une seule fois, dans le portail des créateurs (colonne de la table, Options avancées). Ni
Schema as Code ni le DSL de schéma du Starter ne définissent cette propriété (vérifié dans leur code le 2026-11-16) : il s'agit donc d'une étape manuelle, et une
poussée ultérieure de Schema as Code peut nécessiter de vérifier qu'elle ne l'a pas réinitialisée. Accordez au profil la lecture (et la mise à jour pour le responsable) sur chacune de
ces colonnes. Un utilisateur extérieur au profil voit l'onglet des réponses vide, avec les colonnes affichées comme verrouillées.

Les réponses en zone de transit d'une soumission Formulaires GC (`nopspi_answers`) suivent une règle plus stricte : aucun rôle ne les lit. Seuls le compte du
flux de réception et la fonction y accèdent, au moyen d'un second profil **NSEP GC Forms Answers** qui contient ces deux comptes et personne d'autre.
La même étape manuelle s'applique à cette colonne.

## 5. Ce qui existe en dev

Créé le 2026-11-16 dans l'environnement dev, tout dans la solution NSEP : les rôles NSEP Lead, NSEP Evaluator, NSEP Reader, NSEP Integration, NSEP All Requests
et NSEP GC Forms service, avec les privilèges de la section 2 ajoutés à une copie des privilèges de Basic User ; et les deux profils de sécurité
de colonne NSEP Intake Answers (les neuf colonnes de réponses de la lettre d'intention sur la demande) et NSEP GC Forms Answers (`nopspi_answers`), ces
dix colonnes étant marquées comme sécurisées.

Configuré le 2026-11-17 dans la division Program Integration (la division propre des rôles ; les autres divisions ont des copies des mêmes rôles, qui
ne sont pas utilisées). Équipes, chacune avec son rôle :

| Équipe | Rôle | Membres en dev |
|---|---|---|
| NSEP Lead team | NSEP Lead | le responsable de programme (un utilisateur désactivé en dev n'est pas ajouté) |
| NSEP Evaluators | NSEP Evaluator | les inspecteurs et évaluateurs |
| NSEP Readers | NSEP Reader | un observateur (désactivé en dev tant qu'il n'a pas de licence Dynamics) |
| Program Integration team | NSEP Integration | l'équipe Program Integration |

L'interrupteur 1 (NSEP All Requests) et l'interrupteur 2 (le profil des réponses de réception) sont désactivés. Le profil NSEP Intake Answers contient l'équipe NSEP Lead
(lecture et mise à jour sur les neuf colonnes de réponses). NSEP GC Forms Answers et l'utilisateur d'application de la fonction restent à faire.

Testé le 2026-11-17 : en tant que responsable, les réponses de réception sécurisées sont lisibles ; en tant qu'évaluateur (par emprunt d'identité),
une demande partagée avec lui est visible et une demande non partagée ne l'est pas. La vérification pour le lecteur attend la licence de l'observateur.

Rôle Évaluateur : les privilèges globaux sur les tables de gestion documentaire Dataverse `msdyn_dmsrequest` et `msdyn_dmsrequeststatus` sont conservés
intentionnellement pour l'instant ; passez-les en revue avant la production.

Modification de plan et Évaluateur : une modification de plan comporte une recherche vers une évaluation ; la modification de plan a donc besoin de **Append** et l'évaluation de **Append To** ; la
première version de la page du calendrier avait omis Append, et la matrice ci-dessus l'inclut désormais.

## 6. Ce qui ne figure pas ici

- L'**application** et son **plan de site** sont construits à la main ([Calendrier : rôles et configuration de l'application](/docs/fr/internal/nsep/calendar/calendar-setup/), section 3, et
  `notes/design/app-layout.md`) ; le rôle détermine également les zones qu'une personne voit, au moyen des privilèges ci-dessus.
- Les **équipes et les personnes** (qui fait partie de quelle équipe) relèvent de la liste du responsable et du travail de l'administrateur, par environnement.
- Les environnements **test et production** reçoivent les rôles avec la solution gérée ; les affectations d'équipes y sont refaites.

## 7. Vérifier

Une fois les rôles en place, connectez-vous avec un utilisateur de test par rôle et vérifiez ([Calendrier : rôles et configuration de l'application](/docs/fr/internal/nsep/calendar/calendar-setup/), section
5, couvre le calendrier) : le lecteur ne peut rien créer ni modifier ; l'évaluateur peut ajouter une soumission QTG à une demande qu'il peut
voir et ne peut pas modifier la demande ; l'utilisateur Intégration voit toutes les zones, y compris le groupe Conception du formulaire, et peut modifier toute ligne NSEP ; avec l'interrupteur 1 désactivé, une
demande non partagée est invisible pour un évaluateur, et lorsqu'il est activé, elle est visible ; avec l'interrupteur 2 désactivé, l'onglet des réponses est verrouillé pour un
évaluateur, et lorsqu'il est activé, il est lisible.
