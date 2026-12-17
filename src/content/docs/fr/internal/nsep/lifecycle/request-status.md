---
title: "Statut de la demande"
---

Lorsque le statut d'une demande change, ce flux fait avancer la demande : il calcule la date d'évaluation préliminaire pour une demande avec SLA, confirme la date sur place, crée l'évaluation planifiée une seule fois, modifie le simulateur lorsque la demande l'exige et avise les personnes concernées. La personne-ressource reçoit un courriel bilingue (en anglais d'abord, puis en français). L'inspecteur reçoit un courriel en anglais avec un lien vers la demande lorsque l'évaluation doit être planifiée, et l'équipe responsable en reçoit un lorsqu'une date préliminaire est perdue.

## Le flux

`flows/request-status/flow.py` (clé `RequestStatus`, nom complet « NSEP Request status ») est un flux de la solution NSEP. Sa définition est `flow.json` (dans le dépôt du projet), générée à partir du code.

1. **Déclencheur** : une ligne de demande est ajoutée ou modifiée (`nopspi_requests`, Added ou Modified), filtrée sur `statuscode`, de sorte que seule une nouvelle demande ou un changement de statut le démarre.
2. **Initialiser les erreurs** (*Initialize errors*) : le tableau des erreurs (`Errors`), vide.
3. **Obtenir la demande** (*Get request*) : lit la demande en développant son responsable, son inspecteur et son simulateur.
4. **Initialiser la date préliminaire** (*Initialize preliminary date*) et **Initialiser la date sur place** (*Initialize on-site date*) : des variables contenant chaque date au format `yyyy-MM-dd`, vides lorsque la demande n'en a aucune. Les courriels les affichent, et la comparaison avec la date du jour les utilise.
5. **Conditions de statut** sur le nouveau `statuscode`, après la recherche de choix au début du flux (les numéros de statut sont lus au moment de l'exécution, voir Valeurs dynamiques). Une condition par statut nécessitant un traitement, dans cet ordre :
   - **Statut par défaut** (la première condition) : une demande ajoutée avec le statut système **Active** (1) est définie à **Received** (Reçue). Une raison de statut ne peut pas être la valeur par défaut d'une table (les métadonnées le refusent : vérifié le 2026-11-16), de sorte qu'une demande créée manuellement dans l'application, ou par tout outil qui ne précise pas de statut, démarre à Active et cette étape la passe à Received, que lit la vue « Needs a decision » (Décision requise). Cette mise à jour constitue un changement de statut, donc le flux s'exécute de nouveau pour Received, qui n'a pas de cas.
   - **Waiting for QTG** (En attente de QTG) : une demande avec SLA reçoit sa date préliminaire lorsqu'elle est vide : la norme de service préliminaire est trouvée, les jours ouvrables après le jour de réception sont ajoutés avec calculate-working-days, et la date est enregistrée. Un courriel est envoyé à la personne-ressource : la demande est acceptée, veuillez soumettre le QTG, avec la date d'évaluation préliminaire. Une demande sans SLA ne reçoit aucune date : un courriel est envoyé à la personne-ressource pour l'informer que la demande est acceptée, l'inviter à soumettre le QTG et préciser que le NSEP planifiera l'évaluation.
   - **QTG accepted** (QTG accepté) : l'aiguillage se fait selon le SLA et la date préliminaire :
     - Avec SLA et date du jour inférieure ou égale à la date préliminaire : la date sur place est définie à la date préliminaire (lorsque la date sur place est vide), et la personne-ressource reçoit par courriel la date sur place confirmée.
     - Avec SLA et date préliminaire dépassée : aucune date n'est définie. L'équipe responsable reçoit le courriel « Preliminary date forfeited for `<number>`: reschedule », avec le lien.
     - Sans SLA : aucune date n'est définie. La personne-ressource reçoit un courriel (bilingue) indiquant que le QTG a été accepté et que le NSEP communiquera avec elle pour planifier l'évaluation sur place. L'inspecteur reçoit un courriel pour la planifier, avec le lien (l'équipe responsable lorsqu'il n'y a pas d'inspecteur).
   - **Information required** (Renseignements requis) : la personne-ressource reçoit un courriel (bilingue) indiquant qu'il manque des renseignements ou des documents à la demande et l'invitant à corriger les points ci-dessous puis à soumettre de nouveau. Les problèmes de réception de la demande sont énumérés lorsqu'il y en a, suivis de la liste du « dossier complet » de la demande (voir [Les listes de dossier complet](#les-listes-de-dossier-complet)).
   - **Scheduled** (Planifiée) : lorsque la demande n'a aucune évaluation ACTIVE (une évaluation annulée ne compte plus), une évaluation est créée : le simulateur de la demande, la demande, le type Initial pour un nouveau simulateur, Recurrent pour une demande périodique, Special autrement, le début prévu égal à la date sur place (ou à la date du jour lorsqu'il n'y en a pas), le même jour comme fin prévue (une nouvelle évaluation couvre une journée jusqu'à ce qu'un planificateur la modifie, afin que le calendrier ait un début et une fin), le statut Planned (aucun `statecode` n'est défini à la création). Le nom de l'évaluation est `<ID TC> - <libellé du type> - <début prévu yyyy-MM-dd>`, par exemple `1234 - Recurrent - 2027-05-01`. Ensuite, la personne-ressource reçoit la date par courriel.
   - **Completed** (Terminée) : selon le type de demande, une suspension volontaire passe le simulateur à Voluntarily suspended, une remise en service le passe à Active. Ensuite, la personne-ressource reçoit un courriel indiquant que la demande est terminée, avec les responsabilités de l'exploitant en vertu de la norme TP 9685 (maintenir l'appareil conforme à ses normes, aviser le NSEP de tout changement de statut, l'utiliser uniquement dans des programmes de formation approuvés), sauf dans le cas d'une suspension volontaire.
   - **Rejected** (Rejetée) : la personne-ressource reçoit par courriel un texte choisi selon le motif de rejet (voir les règles ci-dessous).
   - **Withdrawn** (Retirée) : la personne-ressource reçoit le statut par courriel.

   Received, QTG review, Changes required et On hold n'ont aucun cas : rien ne se passe pour eux.
6. **Trouver le QTG ouvert** (*Find open QTG*) et **Mettre à jour la prochaine date d'échéance** (*Update next due date*) : après les cas, chaque changement de statut écrit la **prochaine date d'échéance** de la demande (`nopspi_nextduedate`), soit le jour où quelque chose est dû, que lit la vue Overdue (En retard) de l'application. Waiting for QTG : la date d'évaluation préliminaire (pour une demande avec SLA ; aucune pour une demande sans SLA). QTG review : la date d'échéance de révision de la soumission QTG ouverte (la plus récente sans résultat ; `qtg-review` la définit avant de modifier le statut). QTG accepted et Scheduled : la date sur place lorsque la demande en a une. Tout autre statut l'efface (Received, Changes required, Information required, On hold, Completed, Rejected, Withdrawn) : une demande en attente de l'exploitant, en suspens ou terminée n'est pas en retard. Les dates proviennent des propres variables de l'exécution, de sorte qu'une date écrite plus tôt dans la même exécution est utilisée. La mise à jour ne redémarre pas le flux : le déclencheur surveille uniquement le statut.
7. **En cas d'erreurs** (*If errors*) : lorsque le tableau des erreurs n'est pas vide, l'exécution se termine en échec (*Failed*) avec les entrées comme message d'erreur (`a | b`).

Chaque envoi est entouré d'un gestionnaire d'erreur (*catch*) : un courriel en échec est consigné dans le tableau des erreurs et les autres étapes se poursuivent, afin qu'une mauvaise adresse n'interrompe pas les autres. L'exécution se termine en échec (*Failed*) à la fin si une erreur a été consignée.

## Règles

- **Date préliminaire pour les demandes avec SLA uniquement.** Une demande sans SLA n'a pas de date préliminaire ; sa personne-ressource est informée que le NSEP planifiera l'évaluation. Une valeur SLA vide équivaut à l'absence de SLA.
- **Dates écrites uniquement lorsqu'elles sont vides.** La date préliminaire et la date sur place ne sont écrites que lorsque leur variable est vide, de sorte qu'une date saisie manuellement n'est pas modifiée.
- **La date sur place est la date préliminaire.** Il n'y a plus de norme de service sur place. Une demande avec SLA dont le QTG est accepté au plus tard à sa date préliminaire reçoit cette date comme date sur place, confirmée à la personne-ressource.
- **Date préliminaire perdue.** Une demande avec SLA dont le QTG est accepté après sa date préliminaire ne reçoit aucune date ; l'équipe responsable est invitée à replanifier.

  **Exemple.** Une demande avec SLA a une date préliminaire le mercredi 2026-12-09. Le QTG l'accepte le mardi 2026-12-08 : la date sur place est fixée au 2026-12-09. S'il l'accepte plutôt le jeudi 2026-12-10, la date préliminaire est perdue et aucune date n'est écrite.
- **Jours ouvrables tirés de la norme de service.** La norme d'évaluation préliminaire est la ligne active pour l'étape, pour le type de la demande ou sans type, et pour le SLA de la demande. La ligne propre au type de la demande est utilisée avant une ligne générique.
- **Aucune norme, aucune date.** Lorsqu'aucune norme de service n'est trouvée, aucune date n'est écrite ; une erreur est plutôt consignée et l'exécution se termine en échec (*Failed*).
- **Une évaluation par demande.** Les évaluations actives de la demande sont d'abord listées ; l'évaluation n'est créée que s'il n'y en a aucune. Si deux exécutions se chevauchent et en créent chacune une, la plus récente est annulée (`flows/lib/nsep/dedupe.py`).
- **Simulateur selon le type de demande.** Seules une suspension volontaire et une remise en service modifient le simulateur. Son `statecode` va de pair avec son statut (actif).
- **Texte de rejet selon le motif.** Le courriel envoyé à la personne-ressource dépend du motif de rejet de la demande :
  - QTG reviews exhausted (Révisions QTG épuisées) : le QTG n'a pas été accepté après cinq révisions, un remboursement de 50 % sera émis et une nouvelle demande doit être soumise.
  - Inspection not successful (Inspection non réussie) : l'inspection n'a pas été réussie ; les problèmes relevés doivent être corrigés et une nouvelle demande doit être soumise.
  - Tout autre motif, ou aucun : le texte de rejet générique.
- **Destinataires.** La personne-ressource est l'adresse courriel du contact de la demande. L'inspecteur est l'inspecteur de la demande ; lorsqu'il n'y en a pas, l'équipe responsable (variable de courriel de l'équipe responsable NSEP).
- **Signature.** Chaque courriel à la personne-ressource termine chaque langue par la signature NSEP du responsable : le programme, Aviation civile de Transports Canada, le gouvernement du Canada et la boîte aux lettres partagée (`lib/nsep/email.py`).

## Les listes de dossier complet

Les réponses types du responsable sont les listes de « dossier complet » (`flows/lib/nsep/package_texts.py`), envoyées dans l'accusé de réception et dans le courriel Information required. Le formulaire de demande remplace la lettre d'intention et le profil de qualification, donc aucune liste ne demande ces gabarits ; les documents passent par le canal S-Filer de l'organisation. `flows/lib/nsep/packages.py` choisit la liste à l'exécution selon le type de demande et le **parcours d'évaluation** (un parcours vide correspond au Canada) ; la première règle qui correspond l'emporte :

| Parcours | Type de demande | Liste |
|---|---|---|
| Foreign | Nouveau simulateur, mise à niveau, remise en service | Foreign : le MQTG, les documents de qualification de l'autorité étrangère, le formulaire de recouvrement des coûts signé pour cette évaluation |
| BASA SIP | Nouveau simulateur, mise à niveau, remise en service, périodique | BASA SIP : formulaires FAA T001 (avec T001a) et T002 |
| Tout parcours | Nouveau simulateur, mise à niveau, remise en service | Initial : les données de validation proposées (TP 9685, 3.2) s'il y a lieu, le QTG proposé ; une demande par configuration ou modèle d'aéronef |
| Tout parcours | Modification | Modification ou mise à jour : une lettre de conformité (3.4.3 c), le MQTG proposé si la modification le remasterise ou le révise |
| Tout parcours | Périodique (au Canada ou à l'étranger), suspension volontaire, relocalisation | aucune |

Les qualifications provisoires et additionnelles utilisent la liste initiale jusqu'à ce qu'elles aient la leur.

La liste Foreign donne deux liens vers le formulaire de recouvrement des coûts (formulaire 26-0622 de TC), tous deux sur
ce site : d'abord une copie statique à imprimer et signer (`/docs/internal/nsep/forms/nsep-cost-recovery-agreement.pdf`), puis le
formulaire tel que TC le publie, que l'on peut remplir (`/docs/internal/nsep/forms/nsep-cost-recovery-agreement-fillable.pdf`). Le
formulaire de TC est un formulaire Adobe dynamique : hors d'Adobe Reader, il n'affiche ni les logos ni les numéros de
page, ou seulement « Please wait... ». La copie statique est ce formulaire imprimé depuis Adobe Reader : tous les
lecteurs l'affichent de la même façon; c'est une image du formulaire, qu'il faut imprimer pour la remplir.

## Paramètres et espaces réservés

`flows/lib/request_status/texts.py` contient les courriels (l'objet et le corps en anglais et en français de chacun), et `settings.py` contient les noms d'actions et de variables, le code d'erreur ainsi que les libellés anglais des types d'évaluation (`EVALUATION_TYPE_LABELS`, utilisés dans le nom de l'évaluation).

Les courriels comportent des espaces réservés entre accolades, remplis par les étapes : `{number}` est le numéro de demande, `{date}` une date (`yyyy-MM-dd`), `{issues_en}` et `{issues_fr}` les problèmes de réception (vides lorsqu'il n'y en a pas), `{package_en}` et `{package_fr}` la liste de dossier complet de la demande (vides lorsque son type n'en a pas) et `{responsibilities_en}` et `{responsibilities_fr}` les responsabilités de l'exploitant (vides pour une suspension volontaire). Les textes anglais et français sont courts et polis, dans le ton de la correspondance du gouvernement du Canada, et se terminent par leur dernière phrase : la signature est ajoutée par `lib.nsep.email.bilingual`. Les textes français sont des ébauches jusqu'à ce qu'un réviseur francophone les ait relus.

Les valeurs partagées proviennent de `flows/lib/nsep/` : la boîte aux lettres partagée, l'adresse de l'équipe responsable, le lien d'enregistrement, la date de l'Est, le flux enfant et les normes de service.

## Points en suspens

- Les liens d'enregistrement sont construits à partir des variables d'URL d'environnement NSEP et d'identifiant d'application (`environment_record_link`), et non à partir de `@odata.context`. Définissez les deux valeurs dans chaque environnement après l'importation.
- La variable de courriel de l'équipe responsable pointe vers la boîte aux lettres partagée en développement. Définissez-la à l'adresse de groupe de l'équipe responsable lorsqu'elle existera.
- Les textes français sont des ébauches à faire réviser.
- Le texte de rejet QTG indique « after five reviews » (après cinq révisions), ce qui correspond au plafond de cinq soumissions dans qtg-review (`MAX_SUBMISSIONS`). Modifiez les deux ensemble si le plafond change.
- Les normes de service doivent exister dans Dataverse (évaluation préliminaire, pour les types de demande et les SLA utilisés). Sans elles, le flux consigne une erreur pour la date qu'il ne peut pas calculer.

## Valeurs dynamiques

Le flux lit ses valeurs propres à l'environnement par l'entremise de variables d'environnement, déclarées dans `Flow(environment_variables=...)` : la boîte aux lettres partagée NSEP, le courriel de l'équipe responsable NSEP, l'URL d'environnement NSEP et l'identifiant d'application NSEP (`flows/lib/nsep/environment.py`). Les liens d'enregistrement utilisent l'URL d'environnement et l'identifiant d'application ; l'adresse de l'équipe responsable provient de sa variable.

Les numéros de choix ne sont pas inscrits en dur dans le flux. Les premières actions constituent la recherche de choix (`lookup_for`), qui lit les numéros de ces options selon leur libellé anglais : les sept statuts dotés d'une condition, les motifs de rejet, les types de demande (new simulator, recurrent, voluntary suspension, reinstatement), les types d'évaluation (Initial, Recurrent, Special), le statut d'évaluation Planned, les statuts de simulateur (Active, Voluntarily suspended) et l'échéance d'évaluation préliminaire des normes de service, ainsi que les types et parcours que lisent les listes de dossier complet (`PACKAGE_KEYS` et `RESPONSIBILITY_KEYS` de `lib/nsep/packages.py`). La liste est `CHOICE_KEYS` dans `settings.py`. Les valeurs de `statecode` restent numériques.

## Tests

`flows/lib/request_status/tests/` (unittest) vérifie : que le flux réussit les vérifications de flowkit (ce qui inclut les variables d'environnement déclarées) ; que la recherche de choix vient en premier et que la définition ne contient aucun numéro de choix ; le déclencheur (table, Modified, filtre sur `statuscode`) ; les conditions de statut, une par statut traité et aucune condition pour les autres ; la règle de chaque cas (la date écrite dans sa branche, les courriels et leur ordre) ; que chaque courriel à la personne-ressource présente l'anglais d'abord puis le français dans un même message ; que chaque envoi possède son gestionnaire d'erreur et que les erreurs terminent l'exécution en échec ; que les dates ne sont écrites que lorsqu'elles sont vides ; la date préliminaire uniquement pour les demandes avec SLA ; les trois branches de QTG accepted ; le courriel Information required avec les problèmes de réception ; le texte de rejet selon le motif ; l'évaluation créée uniquement lorsque la demande n'en a aucune, avec son nom ; le statut du simulateur pour une suspension volontaire (Voluntarily suspended) et une remise en service (Active, valeur intégrée 1) ; et que le fichier `flow.json` documenté correspond à la compilation. Exécuté par `pnpm test:flows`, et donc par `pnpm check`.
