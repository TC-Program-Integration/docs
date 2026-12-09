---
title: "Échéances"
---

Un flux quotidien destiné à l'équipe responsable. Chaque jour de semaine à 7 h, heure de l'Est, il dresse la liste des travaux dont l'échéance approche et, s'il y en a, envoie un seul courriel contenant six tableaux :

1. les demandes actives dont l'évaluation préliminaire ou l'évaluation sur place est due dans les 5 jours, les demandes avec SLA en premier ;
2. les dates préliminaires perdues : les demandes avec SLA toujours en révision QTG dont la date d'évaluation préliminaire est dépassée ;
3. les soumissions QTG ouvertes dont la révision est due dans les 3 jours ;
4. les évaluations dont le certificat est dû dans les 5 jours et qui n'ont aucun rapport d'évaluation délivré ;
5. **Réception Formulaires GC : aucune synchronisation réussie depuis** : les formulaires Formulaires GC actifs dont la dernière synchronisation réussie remonte à plus d'une heure, ou qui n'en ont jamais eu, avec la dernière erreur de chacun ;
6. **Avertissements du calendrier : évaluations signalées dans les 14 prochains jours** : les entrées de type Évaluation actives qui portent un indicateur (chevauchement, conflit avec un congé ou un jour férié, fin de semaine, jour férié) et dont les jours s'étendent d'aujourd'hui jusqu'à 14 jours plus tard.

Lorsqu'aucune des six listes ne contient de ligne, aucun courriel n'est envoyé.

Un exemple du début du courriel, avec des nombres fictifs. L'objet est en anglais puis en français, suivi de la date du jour, et chaque liste a un titre (les lignes sont inventées) :

```text
Subject: Upcoming NSEP deadlines / Échéances NSEP à venir - 2026-12-04

1. Demandes actives dont l'échéance est dans 5 jours
   Numéro     SLA  Statut          Préliminaire  Sur place
   REQ-0411   Oui  QTG review      2026-12-07    (vide)
   REQ-0415   Non  Waiting for QTG (vide)        2026-12-09

2. Dates préliminaires perdues
   Nothing to list.
```

Le cinquième tableau surveille la réception Formulaires GC. La fonction de synchronisation consigne chaque exécution réussie sur la ligne de registre de son formulaire (`nopspi_gcformsform`, dernière réussite). Un formulaire qui n'a pas été synchronisé depuis une heure, ou qui ne l'a jamais été, est répertorié ici. Une exécution en échec est signalée immédiatement par le flux d'alertes Formulaires GC (`flows/gcforms-alerts/`), donc ce tableau vise une fonction qui ne s'exécute pas du tout. La liste fait partie de l'exécution des jours de semaine, comme les cinq autres.

Le sixième tableau affiche les indicateurs que la vérification de l'horaire définit sur les entrées de calendrier d'une évaluation (`nopspi_flags`, voir [Vérification de l'horaire](/docs/fr/internal/nsep/calendar/schedule-check/)), afin qu'un planificateur voie les conflits des deux semaines à venir. Ce flux lit les indicateurs et ne les modifie pas.

## Le flux

`flows/deadlines/flow.py` (clé `Deadlines`, nom complet « NSEP Deadlines ») est un flux de la solution NSEP. Sa définition est `flow.json` (dans le dépôt du projet), générée à partir du code. Ses étapes se trouvent dans `flows/lib/deadlines/`, et ses paramètres dans `flows/lib/deadlines/settings.py`.

1. **Déclencheur** : une récurrence chaque jour à 07:00, fuseau horaire Eastern Standard Time (heure normale de l'Est). Les premières actions constituent la recherche de choix (voir Valeurs dynamiques ci-dessous), puis :
2. **Initialiser les erreurs de courriel** (*Initialize email errors*) : un tableau vide pour les échecs d'envoi.
3. **Si jour de semaine** (*If weekday*) : aujourd'hui (heure de l'Est) n'est ni samedi ni dimanche. La suite ne s'exécute que les jours de semaine. Le déclencheur est quotidien et non hebdomadaire, car l'assistant de récurrence ne choisit les jours que pour un horaire hebdomadaire ; la vérification de jour de semaine est plutôt une condition.
4. **Lister les demandes** (*List requests*) : les demandes actives (`statecode` 0) dont la date d'évaluation préliminaire ou la date sur place est inférieure ou égale à aujourd'hui plus 5 jours. Triées par SLA décroissant, puis par date de réception croissante. Colonnes : identifiant, numéro, SLA, statut, les deux dates.
5. **Sélectionner les demandes** (*Select requests*) et **Créer le tableau des demandes** (*Create requests table*) : une ligne par demande, avec le numéro en tant que lien vers l'enregistrement de la demande, le SLA comme Yes ou No, le libellé du statut et les deux dates (`yyyy-MM-dd`, vides lorsqu'elles ne sont pas définies). **Requests table html** (un Compose) est le même balisage avec le balisage de lien échappé (`&lt;`, `&gt;`, `&quot;`, qu'écrit *Create HTML table*) reconverti en HTML : le courriel utilise celui-ci.
6. **Lister les demandes perdues** (*List forfeited requests*) : les demandes avec SLA = oui (`nopspi_sla` vrai), actives, au statut Waiting for QTG, QTG review ou Changes required, dont la date d'évaluation préliminaire est antérieure à aujourd'hui. Même ordre qu'à l'étape 4.
7. **Sélectionner les demandes perdues** (*Select forfeited requests*), **Créer le tableau des demandes perdues** (*Create forfeited requests table*) et **Forfeited requests table html** : mêmes cellules et même déséchappement qu'aux étapes 5 et 6.
8. **Lister les soumissions** (*List submissions*) : les soumissions QTG sans résultat (`nopspi_outcome` vide) dont la date d'échéance de révision est inférieure ou égale à aujourd'hui plus 3 jours. `$expand` lit le numéro de la demande et le nom complet du réviseur.
9. **Sélectionner les soumissions** (*Select submissions*), **Créer le tableau des soumissions** (*Create submissions table*) et **Submissions table html** : une ligne par soumission : le numéro de la demande (un lien vers la demande), le numéro de soumission, la date d'échéance de révision et le réviseur.
10. **Lister les certificats** (*List certificates*) : les évaluations dont la date d'échéance du certificat (`nopspi_certificatedue`) est inférieure ou égale à aujourd'hui plus 5 jours, les plus anciennes en premier. `$expand` lit les rapports de chaque évaluation avec leur date de délivrance (`nopspi_issuedon`).
11. **Filtrer les certificats** (*Filter certificates*, un Filter array) : conserve les évaluations n'ayant aucun rapport délivré (voir Règles).
12. **Sélectionner les certificats** (*Select certificates*), **Créer le tableau des certificats** (*Create certificates table*) et **Certificates table html** : une ligne par évaluation : un lien vers l'enregistrement d'évaluation et sa date d'échéance du certificat.
13. **Lister les formulaires Formulaires GC** (*List GC Forms forms*, `flows/lib/deadlines/gcforms.py`) : les lignes de registre actives (`nopspi_active`) dont la dernière réussite (`nopspi_lastsuccesson`) est antérieure à il y a une heure (en UTC, la fenêtre rétrospective `GCFORMS_HOURS`), ou est vide. Triées par dernière réussite, la plus ancienne en premier. **Select GC Forms forms** donne le nom du formulaire, sa dernière réussite (heure de l'Est, `yyyy-MM-dd HH:mm`, ou « never ») et sa dernière erreur ; **Create GC Forms table** est le tableau HTML. Le tableau ne contient aucun lien, donc le courriel utilise son balisage tel quel.
14. **Lister les avertissements du calendrier** (*List calendar warnings*, `flows/lib/deadlines/calendar_warnings.py`) : les entrées d'horaire (`nopspi_scheduleentry`) actives (`statecode` 0), de type Evaluation, portant un indicateur (`nopspi_flags` n'est pas nul), et dont les jours s'étendent d'aujourd'hui à 14 jours plus tard : le début est antérieur à minuit heure de l'Est après ce jour-là, et la fin correspond à minuit aujourd'hui ou après. Triées par début, la plus ancienne en premier. `$expand` lit le nom complet de la personne (`nopspi_PersonId`). **Select calendar warnings** donne une ligne par entrée : son nom en tant que lien vers l'enregistrement d'entrée, ses premier et dernier jours (heure de l'Est, `yyyy-MM-dd`), la personne et les noms des indicateurs. Les noms proviennent de la recherche de choix, à partir des numéros d'indicateur dans la liste stockée. **Create calendar warnings table** est le tableau HTML ; **Calendar warnings table html** est son balisage avec les liens échappés reconvertis, comme pour les demandes.
15. **S'il y a des lignes** (*If any rows*) : l'une des six listes comporte au moins une ligne. Alors :
    1. **Envoyer le courriel des échéances** (*Send deadlines email*) : depuis la boîte aux lettres partagée vers l'équipe responsable (`nopspi_NsepLeadTeamEmail`), avec nouvelles tentatives (2). L'objet est en anglais puis en français ; le corps est en anglais, dans la mise en page des courriels NSEP, avec les six listes sous un titre chacune (une liste vide affiche « Nothing to list. »).
    2. **Consigner l'erreur de Send deadlines email** (*Record error of Send deadlines email*) : lorsque l'envoi a échoué, son message est ajouté à `EmailErrors`.
    3. **En cas d'erreurs de courriel** (*If email errors*) : lorsque `EmailErrors` n'est pas vide, l'exécution se termine en échec (*Failed*, code `DeadlinesEmailFailed`) avec les messages.

## Règles

- « Aujourd'hui » désigne la date à l'heure de l'Est. Les dates prospectives correspondent à aujourd'hui plus le nombre de jours des paramètres, au format `yyyy-MM-dd`, de sorte qu'une demande due le dernier jour est incluse.
- Priorité sans blocage : plusieurs demandes peuvent être actives à la fois. Chaque liste de demandes est triée avec le SLA en premier (oui avant non), puis par date de réception (la plus ancienne en premier), afin que les dossiers avec SLA figurent au sommet de chaque tableau.
- Une demande compte une seule fois par liste, pour l'une ou l'autre date : une demande dont la date préliminaire est dans la fenêtre et dont la date sur place est ultérieure est répertoriée.
- Date préliminaire perdue : uniquement les demandes avec SLA. Une demande sans SLA n'a pas de date préliminaire, elle n'est donc jamais répertoriée ici. Une demande quitte la liste lorsque son statut avance au-delà de QTG review.
- Une soumission compte uniquement tant qu'elle n'a pas de résultat. Une soumission acceptée ou nécessitant des modifications quitte la liste.
- Un certificat est considéré comme délivré lorsqu'un rapport d'évaluation de l'évaluation possède une date de délivrance. Une évaluation sans rapport, ou dont les rapports n'ont aucune date de délivrance, reste dans la liste jusqu'à ce qu'un rapport soit délivré, y compris après l'expiration de la date d'échéance de son certificat (elle est en retard, donc elle continue de s'afficher).
- La vérification d'absence de rapport est un *Filter array* et non un filtre OData : OData ne peut pas filtrer sur les rapports d'une évaluation. Les rapports développés de chaque évaluation sont lus sous forme de texte, et une évaluation est conservée lorsque ce texte ne comporte aucune date de délivrance. Dans le texte, une date définie est une chaîne entre guillemets après `"nopspi_issuedon":`, et une date vide est `null`. La propriété de navigation est `nopspi_evaluation_evaluationreport_evaluationid` (la relation un-à-plusieurs entre l'évaluation et le rapport d'évaluation dans `dist/schema.json`).
- Un avertissement du calendrier compte tant que son entrée est active, de type Evaluation et porte au moins un indicateur. Ses jours sont les dates à l'heure de l'Est de son début et de sa fin : une entrée terminée avant aujourd'hui, ou qui commence après le jour limite de la fenêtre, n'est pas répertoriée. La vérification de l'horaire définit les indicateurs sur les entrées Evaluation uniquement, de sorte que la liste ne contient ni jours fériés ni vacances.
- Samedi et dimanche : aucune liste, aucun courriel.
- Le courriel est destiné à l'équipe responsable, lue depuis la variable d'environnement `nopspi_NsepLeadTeamEmail` (la boîte aux lettres partagée jusqu'à ce que l'équipe responsable dispose d'une adresse de groupe ; définie par environnement après l'importation).

## Paramètres et espaces réservés

`flows/lib/deadlines/settings.py` :

| Nom                                  | Valeur                   | Signification                                                          |
| ------------------------------------ | ------------------------ | ---------------------------------------------------------------------- |
| `DAILY_HOUR`, `DAILY_MINUTE`         | 7, 0                     | L'heure, heure de l'Est, chaque jour de semaine                        |
| `REQUEST_DAYS_AHEAD`                 | 5                        | Horizon pour les demandes                                              |
| `REVIEW_DAYS_AHEAD`                  | 3                        | Horizon pour les révisions QTG                                         |
| `CERTIFICATE_DAYS_AHEAD`             | 5                        | Horizon pour les certificats à échoir                                  |
| `CALENDAR_DAYS_AHEAD`                | 14                       | Horizon pour les avertissements du calendrier (entrées d'évaluation signalées) |
| `SATURDAY`, `SUNDAY`                 | 6, 0                     | Numéros `dayOfWeek()` ignorés                                          |
| `FULLNAME`                           | `fullname`               | La colonne du nom complet du réviseur et de la personne                |
| `GCFORMS_HOURS`                      | 1                        | Un formulaire Formulaires GC est listé lorsque sa dernière réussite est antérieure à ce délai |
| `EMAIL_ERRORS`                       | `EmailErrors`            | Le tableau des échecs d'envoi                                          |
| `EMAIL_SUBJECT`                      | "Upcoming NSEP deadlines / Échéances NSEP à venir" | L'objet, anglais puis français, suivi de la date du jour |

Les noms d'action de chaque liste, ses lignes, son tableau et son HTML (`REQUESTS_*`, `FORFEITED_*`, `SUBMISSIONS_*`, `CERTIFICATES_*`, `GCFORMS_*`, `CALENDAR_*`) figurent dans le même fichier. La propriété de navigation des rapports se trouve dans `flows/lib/deadlines/certificates.py` (`REPORTS`), puisque `flows/lib/nsep` ne la nomme pas.

## Valeurs dynamiques

Rien de propre à un environnement n'est inscrit en dur dans le flux. Le flux déclare quatre variables d'environnement (`flows/lib/nsep/environment.py`), lues avec `.expression` ou `.interpolated` :

| Variable                     | Utilisée pour                                              |
| ---------------------------- | ---------------------------------------------------------- |
| `nopspi_NsepLeadTeamEmail`   | l'adresse à laquelle le courriel des échéances est envoyé  |
| `nopspi_NsepSharedMailbox`   | la boîte aux lettres d'expédition du courriel (lue par l'assistant de courriel) |
| `nopspi_NsepEnvironmentUrl`  | le début de chaque lien d'enregistrement dans les tableaux |
| `nopspi_NsepAppId`           | le paramètre `&appid=` des liens d'enregistrement, lorsqu'il n'est pas vide |

Les numéros de statut de demande ne sont jamais inscrits en dur. Le flux commence par une recherche de choix (`CHOICE_KEYS`, dans `flows/lib/deadlines/steps.py`) : la colonne de statut de la demande, avec les trois statuts du filtre des dates perdues (les clés de choix `Waiting for QTG`, `QTG review` et `Changes required` de `nopspi_request` `statuscode`) ; le type Evaluation de `nopspi_scheduleentry` `nopspi_type` ; et les quatre indicateurs de `nopspi_scheduleentry` `nopspi_flags` (`Overlap`, `Vacation or holiday clash`, `Weekend`, `Holiday`). Chaque numéro est lu à l'exécution avec `value_text()` dans le filtre OData, et les noms d'indicateur des avertissements du calendrier sont décodés à partir des numéros avec `value()` dans la cellule Flags. Le déclencheur de récurrence est inchangé. `statecode` 0 (actif) reste un nombre : c'est une valeur système de Dataverse.

## Points en suspens

- Les tableaux de demandes affichent la date d'évaluation préliminaire et la date sur place dans deux colonnes, et non dans une seule colonne « date » : une demande peut arriver à échéance à l'une ou l'autre date.
- La vérification des certificats lit les rapports développés sous forme de texte JSON (voir Règles). Vérifiez lors de la première exécution en dev que les rapports développés reviennent avec `nopspi_issuedon` comme date entre guillemets lorsqu'elle est définie et `null` lorsqu'elle est vide, et que le nom de la propriété de navigation correspond à celui ci-dessus. Sinon, le *Filter array* est le seul endroit à modifier.
- Les liens sont construits à partir de la variable d'URL d'environnement (`environment_record_link` dans `flows/lib/nsep/links.py`) : vérifiez lors de la première exécution en dev que le lien ouvre bien l'enregistrement.
- Le libellé de statut repose sur l'annotation de valeur formatée de la colonne de choix ; vérifiez-le lors de la première exécution en dev.
- `nopspi_NsepAppId` est vide, de sorte que les liens ouvrent l'enregistrement sans `appid`.
- La cellule Flags lit la liste stockée de numéros d'options : vérifiez lors de la première exécution en dev qu'une entrée comportant deux indicateurs affiche les deux noms séparés par une virgule, et qu'une entrée comportant un seul indicateur n'affiche que ce nom.

## Tests

`flows/lib/deadlines/tests/test_lists.py` vérifie l'ordre des demandes (SLA décroissant, puis date de réception croissante) dans les deux listes de demandes, la colonne SLA, le filtre des dates perdues (SLA, actif, après la date préliminaire, les trois statuts de révision uniquement), le filtre et l'ordre des certificats, les rapports développés, le *Filter array* et le fait que la sélection et le tableau les lisent dans l'ordre. `flows/lib/deadlines/tests/test_deadlines.py` vérifie que le flux réussit `check()`, le déclencheur quotidien à 07:00 heure de l'Est, la garde de jour de semaine, le filtre et l'expansion des soumissions ouvertes, la condition de courriel (un envoi uniquement lorsqu'au moins une des six listes comporte des lignes, vers la variable de l'équipe responsable), l'objet anglais puis français avec les six tableaux, les nouvelles tentatives et la gestion des erreurs, l'absence de numéro de choix (89763xxxx) dans la définition, la recherche en premier, les variables d'environnement déclarées (`check()`) et la correspondance entre le fichier `flow.json` documenté et la compilation. `flows/lib/deadlines/tests/test_tables_html.py` vérifie que chacun des cinq tableaux déséchappés est suivi de son Compose et que le courriel lit ceux-ci. `flows/lib/deadlines/tests/test_calendar_warnings.py` vérifie la liste du calendrier : l'horizon de 14 jours, le filtre Evaluation actif avec un indicateur, les minuits de l'Est en UTC, l'ordre, l'expansion de la personne, les clés de choix du type et des quatre indicateurs, les cellules (le lien, les deux jours à l'heure de l'Est, la personne, les noms des indicateurs) ainsi que les en-têtes du tableau, sa place dans le courriel et dans la condition *any-rows*. `flows/lib/deadlines/tests/test_gcforms.py` vérifie la liste Formulaires GC : le filtre actif, le seuil d'une heure en UTC, la dernière réussite vide, l'ordre, les cellules, le tableau, son titre dans le courriel et sa place dans la condition *any-rows*. Exécuté par `pnpm test:flows`, et donc par `pnpm check`.
