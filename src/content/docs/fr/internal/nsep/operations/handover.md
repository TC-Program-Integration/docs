---
title: "Passation : connexions et propriétaires des flux"
sidebar:
  label: "Passation"
---

> **Pour :** le responsable NSEP et les propriétaires des flux au sein de l'équipe. **Résultat :** chaque flux v2 continue de s'exécuter lorsque le compte qui l'a créé quitte l'organisation, et l'équipe reçoit les courriels en cas d'échec.

## Pourquoi

Un flux agit sous l'identité du compte de ses connexions. Chaque connexion correspond à une ouverture de session auprès d'un service (Dataverse, Outlook, OneDrive, Word), et le flux s'exécute avec cette session. Lorsque le compte est désactivé, chaque exécution échoue et Power Automate désactive le flux après des échecs répétés. Seuls les propriétaires et copropriétaires du flux reçoivent les courriels d'échec et de désactivation, de sorte qu'un flux appartenant à une seule personne peut s'arrêter sans que personne dans l'équipe n'en soit avisé.

## Ce qui existe

Les flux v2 utilisent quatre connecteurs. Chaque référence de connexion est nommée `nopspi_<FlowKey><Connector>`, selon les noms que `pnpm flows:build` affiche pour chaque flux. Une référence de connexion est renseignée une seule fois, à l'aide d'une connexion, dans Power Apps > Solutions > NSEP > la référence de connexion.

| Connecteur | Suffixe de la référence de connexion | Flux qui l'utilisent |
|---|---|---|
| Dataverse | `Dataverse` | Tous les flux |
| Office 365 Outlook | `Outlook` | Deadlines, GC Forms health, Intake email, QTG review, Request status |
| OneDrive for Business | `onedriveforbusiness` | Intake email |
| Word Online (Business) | `wordonlinebusiness` | Qualification profile |

Les références de connexion de chaque flux listé ici :

| Flux | Références de connexion |
|---|---|
| NSEP Calculate working days | `nopspi_CalculateWorkingDaysDataverse` |
| NSEP Deadlines | `nopspi_DeadlinesDataverse`, `nopspi_DeadlinesOutlook` |
| NSEP Evaluation completed | `nopspi_EvaluationCompletedDataverse` |
| NSEP Evaluation report issued | `nopspi_EvaluationReportIssuedDataverse` |
| NSEP Evaluation schedule | `nopspi_EvaluationScheduleDataverse` |
| NSEP GC Forms health | `nopspi_GcFormsHealthDataverse`, `nopspi_GcFormsHealthOutlook` |
| NSEP Intake email | `nopspi_IntakeEmailDataverse`, `nopspi_IntakeEmailOutlook`, `nopspi_IntakeEmailonedriveforbusiness` |
| NSEP QTG review | `nopspi_QtgReviewDataverse`, `nopspi_QtgReviewOutlook` |
| NSEP Qualification profile | `nopspi_QualificationProfileDataverse`, `nopspi_QualificationProfilewordonlinebusiness` |
| NSEP Request message retention | `nopspi_RequestMessageRetentionDataverse` |
| NSEP Request share | `nopspi_RequestShareDataverse` |
| NSEP Request status | `nopspi_RequestStatusDataverse`, `nopspi_RequestStatusOutlook` |
| NSEP Schedule entry moved | `nopspi_ScheduleEntryMovedDataverse` |

## Variable d'environnement

Le flux de conservation des messages de demande lit une variable d'environnement, définie dans chaque environnement :

| Variable | Valeur par défaut | Signification |
|---|---|---|
| `nopspi_NsepMessageRetentionMonths` | 0 | Le nombre de mois pendant lesquels un courriel d'exploitant (message de demande) est conservé après la fermeture de sa demande. 0 conserve tous les courriels. |

Le flux est créé désactivé, la variable étant à 0 : il ne supprime rien. Définissez la variable et activez le flux seulement
lorsque le service de gestion des documents a fixé la période. Le flux supprime alors chaque jour les courriels des demandes
fermées depuis plus longtemps que ce nombre de mois, les plus anciens d'abord, au plus 500 par jour.

## Qui

- **Le propriétaire de connexion** est le compte qui ouvre une session dans les connexions. En dev, il s'agit pour l'instant du compte du développeur. Pour le MVP en test et en production, il s'agit d'un membre permanent du programme, à titre de propriétaire intérimaire. Les comptes de stagiaires ne sont jamais utilisés : le compte du propriétaire de la v1 a été désactivé et ses flux se sont arrêtés. Un compte d'automatisation NSEP dédié (modèle TC `TC.<Team>Automation-...`) les remplace une fois le MVP accepté ; voir [Après le MVP](#après-le-mvp).
- **Les copropriétaires** de chaque flux v2 sont deux membres permanents du programme, ainsi que le groupe Microsoft 365 du programme, National Simulator Evaluation Program, afin que les courriels d'échec et de désactivation parviennent à l'équipe et que n'importe lequel d'entre eux puisse rediriger une connexion. Un ancien développeur agit à titre de relève et n'est pas le propriétaire de connexion.

:::note

Un copropriétaire peut modifier, activer et désactiver un flux, mais ne peut pas changer l'identité sous laquelle il s'exécute. Une référence de connexion contient une seule connexion, et une connexion correspond à une seule session, donc le flux s'exécute sous un seul compte par connecteur dans chaque environnement. Seul le changement de connexion (voir [Changer de compte](#changer-de-compte)) modifie cela.

:::

Le compte du propriétaire de connexion a besoin :

- d'une licence Power Automate ;
- du droit Envoyer en tant que (*Send As*) sur la boîte aux lettres partagée NSEP, et de l'accès à son dossier de réception ;
- de l'accès en lecture au site SharePoint du modèle de profil de qualification ;
- d'un rôle de sécurité Dataverse permettant de lire et d'écrire dans les tables NSEP ;
- de son OneDrive, qui héberge le dossier temporaire de réception (`nopspi_NsepIntakeTempFolder`).

## Ajouter le groupe copropriétaire

Une fois un flux créé, ajoutez le groupe comme copropriétaire :

1. Ouvrez Power Automate, puis Solutions > NSEP.
2. Ouvrez le flux, puis cliquez sur Share (Partager).
3. Sous Edit details / Co-owners (Modifier les détails / Copropriétaires), ajoutez le groupe Microsoft 365 du programme.

Effectuez cette opération pour chaque flux de la solution NSEP (seize au moment de la rédaction), et ajoutez les deux membres permanents à la même étape.

## Changer de compte

Effectuez cette opération avant le départ du propriétaire de connexion, ou après une panne.

1. Le nouveau compte se connecte à [make.powerapps.com](https://make.powerapps.com) dans l'environnement (dev, test ou prod).
2. Il crée ses connexions, une par connecteur du tableau ci-dessus.
3. Dans Solutions > NSEP, ouvrez chaque référence de connexion, choisissez Edit (Modifier), sélectionnez la nouvelle connexion et cliquez sur Save (Enregistrer).
4. Activez tout flux qui avait été désactivé.
5. Vérifiez les exécutions suivantes dans l'onglet Runs de Flows as Code, ou dans l'historique des exécutions de chaque flux dans Power Automate.
6. Une fois que les nouvelles connexions fonctionnent, supprimez les anciennes connexions.

:::caution

Ne supprimez les anciennes connexions qu'après l'étape 5. Une connexion qui est encore utilisée ne peut pas être redirigée.

:::

## Avant le départ du développeur

Effectuez cette opération au moins trois semaines avant la fin de 2026, en test et en production :

1. Le propriétaire intérimaire se connecte et crée les cinq connexions (le tableau ci-dessus).
2. Vérifiez que son compte dispose des accès énumérés ci-dessus (licence, droit *Send As* sur la boîte aux lettres partagée, lecture SharePoint, rôle Dataverse, son OneDrive pour le dossier temporaire de réception).
3. Redirigez chaque référence de connexion ([Changer de compte](#changer-de-compte)).
4. Exécutez chaque flux une fois et vérifiez les exécutions.

La synchronisation Formulaires GC n'a besoin de rien ici : la fonction s'exécute sous son identité gérée et aucun flux ne l'appelle (décision 23).

### Accès Azure pour test et production

L'environnement dev est volontairement large : l'identité gérée `id-nsep-gcforms-dev` possède Storage Blob Data Owner et Storage Queue Data Contributor sur le groupe de ressources, afin que toute personne ajoutée au groupe puisse créer du stockage sans demande à l'équipe infonuagique. Les environnements de test et de production doivent être plus restreints, et chaque environnement reçoit sa propre identité et son propre groupe de ressources :

- Accordez à l'identité ces rôles uniquement sur le compte de stockage et le coffre de clés (Key Vault), et non sur le groupe de ressources.
- Désactivez les clés partagées sur chaque compte de stockage, afin qu'un Contributor ne puisse pas lire les données avec une clé.
- Attribuez les rôles du coffre de clés directement sur le coffre lui-même.
- Conservez un point de terminaison privé pour la fonction et le stockage dans chaque environnement, et réglez les constats de conformité sur le stockage (liaison privée et restrictions réseau) avant la mise en production.
- Inscrivez les identités et leurs rôles sur cette page à l'intention du propriétaire intérimaire avant le départ du développeur.

## Après le MVP

Une fois le MVP accepté :

1. Demandez le compte d'automatisation NSEP selon le modèle TC (`TC.<Team>Automation-...`) et donnez-lui les accès ci-dessus.
2. Redirigez les références de connexion vers ce compte.
3. Supprimez les connexions du propriétaire intérimaire une fois que les exécutions réussissent.

## Les anciens flux SharePoint

New Visit et Set Reference Data (le bouton « Save Plan Changes ») appartiennent à l'ancienne liste de planification et s'exécutent sous la connexion d'un ancien développeur. Le calendrier enregistre dans Dataverse et ne les utilise pas. Ils sont désactivés en même temps que la liste lors de la bascule, de sorte que personne n'a besoin de reprendre leur connexion ; d'ici là, la liste continue de fonctionner avec cette connexion.

## Signes que le compte n'est plus actif

- L'équipe reçoit des courriels d'échec ou de désactivation de Power Automate au sujet d'un flux NSEP.
- Les exécutions échouent avec une erreur d'autorisation ou de connexion.
- Un flux apparaît comme désactivé (*Off*).

Lorsque vous observez l'un de ces signes, suivez la procédure [Changer de compte](#changer-de-compte).
