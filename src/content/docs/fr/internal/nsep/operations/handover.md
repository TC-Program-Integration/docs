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

| Connecteur             | Suffixe de la référence de connexion | Flux qui l'utilisent                                                 |
| ---------------------- | ------------------------------------ | -------------------------------------------------------------------- |
| Dataverse              | `Dataverse`                          | Tous les flux                                                        |
| Office 365 Outlook     | `Outlook`                            | Deadlines, GC Forms health, Intake email, QTG review, Request status |
| OneDrive for Business  | `onedriveforbusiness`                | Intake email                                                         |
| Word Online (Business) | `wordonlinebusiness`                 | Qualification profile                                                |

Les références de connexion de chaque flux listé ici :

| Flux                           | Références de connexion                                                                             |
| ------------------------------ | --------------------------------------------------------------------------------------------------- |
| NSEP Calculate working days    | `nopspi_CalculateWorkingDaysDataverse`                                                              |
| NSEP Deadlines                 | `nopspi_DeadlinesDataverse`, `nopspi_DeadlinesOutlook`                                              |
| NSEP Evaluation completed      | `nopspi_EvaluationCompletedDataverse`                                                               |
| NSEP Evaluation report issued  | `nopspi_EvaluationReportIssuedDataverse`                                                            |
| NSEP Evaluation schedule       | `nopspi_EvaluationScheduleDataverse`                                                                |
| NSEP GC Forms health           | `nopspi_GcFormsHealthDataverse`, `nopspi_GcFormsHealthOutlook`                                      |
| NSEP Intake email              | `nopspi_IntakeEmailDataverse`, `nopspi_IntakeEmailOutlook`, `nopspi_IntakeEmailonedriveforbusiness` |
| NSEP QTG review                | `nopspi_QtgReviewDataverse`, `nopspi_QtgReviewOutlook`                                              |
| NSEP Qualification profile     | `nopspi_QualificationProfileDataverse`, `nopspi_QualificationProfilewordonlinebusiness`             |
| NSEP Request message retention | `nopspi_RequestMessageRetentionDataverse`                                                           |
| NSEP Request share             | `nopspi_RequestShareDataverse`                                                                      |
| NSEP Request status            | `nopspi_RequestStatusDataverse`, `nopspi_RequestStatusOutlook`                                      |
| NSEP Schedule entry moved      | `nopspi_ScheduleEntryMovedDataverse`                                                                |

## Variable d'environnement

Le flux de conservation des messages de demande lit une variable d'environnement, définie dans chaque environnement :

| Variable                            | Valeur par défaut | Signification                                                                                                                                                  |
| ----------------------------------- | ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `nopspi_NsepMessageRetentionMonths` | 0                 | Le nombre de mois pendant lesquels un courriel d'exploitant (message de demande) est conservé après la fermeture de sa demande. 0 conserve tous les courriels. |

Le flux est créé désactivé, la variable étant à 0 : il ne supprime rien. Définissez la variable et activez le flux seulement
lorsque le service de gestion des documents a fixé la période. Le flux supprime alors chaque jour les courriels des demandes
fermées depuis plus longtemps que ce nombre de mois, les plus anciens d'abord, au plus 500 par jour.

## Qui

- **Le compte d'automatisation** est propriétaire des flux, de leurs références de connexion et de leurs connexions. C'est un compte de service de TC créé pour le programme (pas une personne), avec une licence Power Apps premium et le droit Envoyer en tant que sur la boîte partagée du PNES, donc un départ n'arrête jamais un flux. Les flux de la v1 se sont arrêtés quand le compte de leur propriétaire a été désactivé ; c'est pourquoi aucun compte personnel n'est utilisé.
- **Les détenteurs des identifiants** sont des membres permanents du programme (et le développeur). Ils gardent le mot de passe du compte, ouvrent une session sous ce compte quand une connexion doit être créée ou réparée, et changent son mot de passe tous les 90 jours.
- **Les copropriétaires** de chaque flux v2 sont le groupe Microsoft 365 du programme, Programme national d'évaluation des simulateurs, et les membres permanents, pour que les courriels d'échec et de désactivation parviennent à l'équipe.

:::note

Un copropriétaire peut modifier, activer et désactiver un flux, mais ne peut pas changer l'identité sous laquelle il s'exécute. Une référence de connexion contient une seule connexion, et une connexion correspond à une seule session, donc le flux s'exécute sous un seul compte par connecteur dans chaque environnement. Seul le compte propriétaire d'une connexion peut la placer dans une référence de connexion.

:::

Le compte d'automatisation a besoin, dans chaque environnement :

- d'une licence Power Apps ou Power Automate premium (les flux utilisent le connecteur Dataverse) ;
- de l'accès complet et du droit Envoyer en tant que sur la boîte partagée du PNES ;
- d'un accès en lecture au site SharePoint du modèle de profil de qualification ;
- des rôles Dataverse **NSEP Integration** (les tables du PNES) et **Environment Maker** (pour posséder et modifier ses flux et ses références de connexion) ;
- de son OneDrive, qui contient le dossier temporaire de l'admission (`nopspi_NsepIntakeTempFolder`).

## Ajouter le groupe copropriétaire

Après la création d'un flux, ajoutez le groupe comme copropriétaire :

1. Ouvrez Power Automate, puis Solutions > NSEP.
2. Ouvrez le flux, puis Partager.
3. Sous Modifier les détails / Copropriétaires, ajoutez le groupe Microsoft 365 du programme.

Faites-le pour chaque flux de la solution NSEP, et ajoutez les membres permanents à la même étape.

## Configurer le compte dans un environnement

Faites-le une fois par environnement (dev, test, production), et de nouveau après un échec.

1. Un administrateur ajoute le compte à l'environnement et lui donne les deux rôles ci-dessus.
2. Un détenteur des identifiants ouvre une session sous le compte sur [make.powerautomate.com](https://make.powerautomate.com), choisit l'environnement et crée ses quatre connexions : **Microsoft Dataverse** (pas « Microsoft Dataverse (legacy) »), **Office 365 Outlook**, **OneDrive for Business** et **Word Online (Business)**, chacune avec **OAuth** (session sous le compte), jamais un principal de service, un certificat ou une identité fédérée.
3. Un administrateur fait du compte le propriétaire des flux et des références de connexion du PNES.
4. Sous le compte, dans Solutions > NSEP, ouvrez chaque référence de connexion, choisissez Modifier, sélectionnez la connexion du compte et enregistrez. Activez ensuite les flux qui étaient actifs.
5. Vérifiez les exécutions suivantes dans l'onglet Runs de Flows as Code, ou dans l'historique d'exécution de chaque flux dans Power Automate. Un flux qui envoie un courriel doit le faire depuis la boîte partagée.
6. Une fois les exécutions réussies, supprimez les anciennes connexions que plus rien n'utilise.

:::caution

Ne supprimez une ancienne connexion qu'après l'étape 5, et seulement si aucune référence de connexion (du PNES ou d'une autre solution) ne l'utilise encore.

:::

Les flux qui lisent le courriel (NSEP Intake email, NSEP Request mail) restent désactivés en dev : le paramètre de la boîte partagée y désigne la vraie boîte de réception, et le dev ne doit jamais la lire.

## Le mot de passe du compte

Le mot de passe doit être changé avant 90 jours, sinon le compte est suspendu. Sur un portable de TC, sur le réseau de TC ou le RPV :

1. Appuyez sur Ctrl+Alt+Suppr et choisissez **Modifier un mot de passe**.
2. Remplacez le nom d'utilisateur par l'identifiant réseau du compte, puis tapez le mot de passe actuel et le nouveau deux fois.
3. Transmettez le nouveau mot de passe aux autres détenteurs par téléphone ou en personne, jamais par courriel ou clavardage.

Les flux continuent de fonctionner : les connexions conservent un jeton de session, pas le mot de passe. Si une connexion affiche plus tard « Réparer la connexion », un détenteur ouvre de nouveau une session sous le compte sur cette connexion.

:::tip

Sur un portable de TC, la page de connexion de TC ouvre d'elle-même une session sous l'utilisateur Windows du portable, donc une connexion au navigateur sous le compte peut vous demander votre propre clé d'accès. Changez le mot de passe avec Ctrl+Alt+Suppr comme ci-dessus et, pour une connexion au navigateur, choisissez « Utiliser un autre compte » ou un appareil qui n'est pas un portable de TC.

:::

### Accès Azure pour test et production

L'environnement dev est volontairement large : l'identité gérée `id-nsep-gcforms-dev` possède Storage Blob Data Owner et Storage Queue Data Contributor sur le groupe de ressources, afin que toute personne ajoutée au groupe puisse créer du stockage sans demande à l'équipe infonuagique. Les environnements de test et de production doivent être plus restreints, et chaque environnement reçoit sa propre identité et son propre groupe de ressources :

- Accordez à l'identité ces rôles uniquement sur le compte de stockage et le coffre de clés (Key Vault), et non sur le groupe de ressources.
- Désactivez les clés partagées sur chaque compte de stockage, afin qu'un Contributor ne puisse pas lire les données avec une clé.
- Attribuez les rôles du coffre de clés directement sur le coffre lui-même.
- Conservez un point de terminaison privé pour la fonction et le stockage dans chaque environnement, et réglez les constats de conformité sur le stockage (liaison privée et restrictions réseau) avant la mise en production.

La synchronisation Formulaires GC n'a besoin d'aucune connexion : la fonction s'exécute sous son identité gérée et aucun flux ne l'appelle (décision 23).

## Les anciens flux SharePoint

New Visit et Set Reference Data (le bouton « Save Plan Changes ») appartiennent à l'ancienne liste de planification et s'exécutent sous la connexion d'un ancien développeur. Le calendrier enregistre dans Dataverse et ne les utilise pas. Ils sont désactivés en même temps que la liste lors de la bascule, de sorte que personne n'a besoin de reprendre leur connexion ; d'ici là, la liste continue de fonctionner avec cette connexion.

## Signes que le compte n'est plus actif

- L'équipe reçoit des courriels d'échec ou de désactivation de Power Automate au sujet d'un flux NSEP.
- Les exécutions échouent avec une erreur d'autorisation ou de connexion.
- Un flux apparaît comme désactivé (_Off_).
- Le mot de passe du compte n'a pas été changé dans les 90 jours (le compte est suspendu).

Lorsque vous observez l'un de ces signes, suivez la procédure [Configurer le compte dans un environnement](#configurer-le-compte-dans-un-environnement).
