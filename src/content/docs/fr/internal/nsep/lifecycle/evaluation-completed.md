---
title: "Évaluation terminée"
---

Lorsqu'une évaluation est terminée, l'évaluation est fermée et son résultat décide de la suite. Une évaluation **Not qualified** (Non qualifiée) entraîne uniquement le rejet de sa demande active (inspection non réussie). Tout autre résultat (qualifié, qualifié avec restrictions ou aucun résultat) met à jour les dates du simulateur, consigne la date d'échéance du certificat, planifie la prochaine évaluation périodique et termine la demande. Le flux n'envoie aucun courriel.

## Le flux

`flows/evaluation-completed/flow.py` (clé `EvaluationCompleted`, nom complet « NSEP Evaluation completed ») est un flux de la solution NSEP. Sa définition est `flow.json` (dans le dépôt du projet), générée par `pnpm flows:build`.

1. **Déclencheur** : une évaluation est modifiée et sa date d'achèvement (`nopspi_completedon`) passe à une date (l'expression de filtre est `nopspi_completedon ne null`). Effacer la date ne démarre pas le flux.
2. **Obtenir l'évaluation** (*Get evaluation*) : lit l'évaluation, avec son simulateur (la règle et le nombre de mois de sa période d'évaluation, sa date de validité étrangère, son ancienne fréquence d'évaluation et son ID TC) et sa demande (pour le `statecode`, le type de demande et le SLA).
3. **Mettre à jour l'évaluation** (*Update evaluation*) : `statuscode` Completed, avec `statecode` 1 dans la même mise à jour. Cette étape s'exécute pour tout résultat, avant l'aiguillage.
4. **Si non qualifié** (*If not qualified*, le résultat est l'option Not qualified dans `nopspi_result`) :
   - **Si la demande est active (non qualifié)** (*If request active (not qualified)*) : lorsque l'évaluation a une demande et que la demande a `statecode` 0, **Reject request** définit `statuscode` à Rejected, `statecode` à 1 et le motif de rejet à Inspection not successful (l'option dans `nopspi_rejectionreason`), en une seule mise à jour. `request-status` envoie ensuite le courriel de rejet.
   - Rien d'autre ne change : le simulateur conserve ses dates, aucune évaluation suivante n'est planifiée et aucune date d'échéance de certificat n'est définie.
5. **Sinon** (*Otherwise*, qualifié, qualifié avec restrictions ou résultat vide) :
   - **Mettre à jour le simulateur** (*Update simulator*) : date de dernière certification = la date d'achèvement. Prochaine évaluation due = selon la [période d'évaluation](/docs/fr/internal/nsep/lifecycle/evaluation-periods/) du simulateur : voir « Dates » ci-dessous. Une date ultérieure déjà inscrite sur le simulateur (par exemple une date repoussée par une prolongation de certificat) est conservée.
   - **Trouver la norme de certificat** (*Find certificate standard*) : trouve la norme de service Certificate (échéance Certificate) pour la demande de l'évaluation : le type de demande et le SLA de la demande. Une évaluation sans demande utilise le type Recurrent et aucun SLA. Voir « Échéance du certificat » ci-dessous.
   - **Si la norme de certificat est trouvée** (*If certificate standard found*) : lorsque la norme comporte des jours ouvrables, **Calculate certificate due** les ajoute à la date d'achèvement à l'aide de calculate-working-days (du lundi au vendredi, sans les jours fériés), et **Update certificate due** écrit le résultat dans `nopspi_certificatedue` de l'évaluation.
   - **Trouver les évaluations ultérieures** (*Find later evaluations*) : liste une évaluation active (`statecode` 0) de **ce simulateur uniquement** (`_nopspi_simulatorid_value` égal au simulateur de l'évaluation) planifiée après la date d'achèvement.
   - **S'il n'y a aucune évaluation ultérieure** (*If no later evaluation*, la liste est vide) : **Create next evaluation** ajoute une évaluation pour le simulateur avec le type Recurrent, le début prévu = la prochaine échéance d'évaluation, `statuscode` Planned et le nom `<ID TC> - Recurrent - <date d'échéance yyyy-MM-dd>` (l'ID TC du simulateur, par exemple `1234 - Recurrent - 2027-05-01`). Aucun `statecode` n'est défini à la création : le statut Planned est actif, donc la ligne est active. Si deux exécutions se chevauchent et en créent chacune une, la plus récente est annulée (`statuscode` Cancelled, `statecode` 1), de sorte qu'une seule reste active (`flows/lib/nsep/dedupe.py`).
   - **Si la demande est active** (*If request active*) : lorsque l'évaluation a une demande et que la demande a `statecode` 0, **Complete request** définit `statuscode` à Completed, avec `statecode` 1 dans la même mise à jour. Une évaluation sans demande, ou dont la demande est déjà fermée, laisse la demande intacte.

## Échéance du certificat

La date d'échéance du certificat (`nopspi_certificatedue`, date seulement) correspond à la date d'achèvement plus les jours ouvrables de la norme de service Certificate (5 jours ouvrables, selon la proposition officielle). La norme est recherchée à l'aide du type de demande et du SLA de la demande de l'évaluation, de la même manière que les autres normes d'étape : une ligne propre au type de demande est utilisée avant une ligne générique (sans type), et seules les normes actives comptent.

Lorsqu'**aucune norme Certificate n'est trouvée**, rien n'est consigné et le flux poursuit son exécution : l'évaluation conserve une date d'échéance de certificat vide, et le flux d'échéances n'a alors aucune date à surveiller pour elle. Aucune erreur n'est levée.

**Un cas détaillé.** L'évaluation est achevée le vendredi 2026-11-27, et la norme est de 5 jours ouvrables, sans jour férié entre les deux :

| Jour ouvrable | Date |
|---|---|
| 1 | lundi 2026-11-30 |
| 2 | mardi 2026-12-01 |
| 3 | mercredi 2026-12-02 |
| 4 | jeudi 2026-12-03 |
| 5 | vendredi 2026-12-04 |

L'échéance du certificat est `2026-12-04`. Un jour férié dans cet intervalle la repousse d'un jour ouvrable, comme dans [Calculer les jours ouvrables](/docs/fr/internal/nsep/foundation/calculate-working-days/).

Le chemin « non qualifié » ne définit jamais de date d'échéance de certificat.

## Dates

Toutes les dates sont au format `yyyy-MM-dd`. La date d'achèvement est la date inscrite dans l'évaluation, et non le moment où le flux s'est exécuté. La prochaine date d'échéance est calculée selon la même formule pour la date du simulateur et le début prévu de la nouvelle évaluation, de sorte que les deux concordent toujours. Elle suit le RAC 606.03(6) et les exemptions (`due_date.py`) :

- **Règle des mois** : la prochaine évaluation est due le dernier jour du mois situé, selon les mois de la période (ou de l'ancienne fréquence), après le mois d'achèvement. Le certificat demeure en vigueur jusqu'au premier jour du mois suivant, de sorte que la formule est `addDays(addToTime(startOfMonth(completed), months + 1, 'Month'), -1)`. Évalué le 2026-03-15 selon 6 mois : en vigueur jusqu'au 2026-10-01, dû le 2026-09-30. Les mois proviennent de la période ; un simulateur qui n'a pas encore de période utilise son ancienne fréquence (6, 24, ou 12 autrement et lorsqu'elle est vide).
- **Règle d'expiration étrangère** (BASA SIP, EASA) : la date de validité étrangère du simulateur, lorsqu'elle est remplie ; sinon la règle des mois.

## Échecs

Le flux n'envoie aucun courriel, il n'y a donc aucune liste d'erreurs. Chaque étape s'exécute après la réussite de la précédente : une étape en échec termine l'exécution en échec (*Failed*), et les étapes suivantes ne s'exécutent pas. Rien n'est réessayé. Une norme Certificate manquante ne constitue pas un échec (voir ci-dessus).

## Paramètres

`flows/lib/evaluation_completed/settings.py` contient les mois de l'ancienne fréquence (6, 12 et 24), l'unité de mois et les noms des actions qui lisent l'évaluation, trouvent les évaluations ultérieures, trouvent la norme de certificat et calculent la date d'échéance du certificat.

Le code est divisé par tâche : `steps.py` (la lecture et la fermeture de l'évaluation, le simulateur, la demande terminée), `branches.py` (la vérification non qualifié, la demande rejetée, la date d'échéance du certificat) et `next_evaluation.py` (la prochaine évaluation périodique), `due_date.py` (la prochaine date d'échéance d'évaluation), ainsi que `flows/lib/nsep/dedupe.py` (la protection contre les doublons après une création, partagée avec request-status).

## Points en suspens

- La nouvelle évaluation n'a pas de fin prévue. Définissez-la lorsque la règle de fin prévue sera connue. Son nom suit la règle `<ID TC> - <libellé du type> - <début prévu>`, identique à celle de l'évaluation créée par request-status.
- Les créations ne définissent que `statuscode`, jamais `statecode` (le statut actif rend la ligne active). Vérifiez lors de la première exécution en dev que la nouvelle évaluation apparaît bien comme active.
- `Get evaluation` utilise `$expand` sur une action *Get a row by ID*. Vérifiez lors de la première exécution en dev que le simulateur et la demande développés reviennent bien, avec le type de demande et le SLA de la demande.
- Le résultat est lu depuis l'évaluation (`nopspi_result`). Vérifiez lors de la première exécution en dev que l'option Not qualified est bien celle que contient la colonne de résultat.
- Lorsqu'aucune norme Certificate n'est trouvée, la date d'échéance du certificat reste vide et personne n'est avisé. Décidez si l'équipe responsable devrait recevoir une notification, une fois la norme Certificate ajoutée à la table.

## Valeurs dynamiques

Le flux ne lit aucune variable d'environnement : il n'envoie aucun courriel et ne construit aucun lien d'enregistrement, il n'en déclare donc aucune.

Chaque valeur de choix et de statut est recherchée à l'exécution selon son libellé anglais, dès les premières actions du flux (`List_Choice_values`, `Select_Choice_values`, `Choice_values` et `If_Choice_values_missing`, qui fait échouer l'exécution lorsqu'un libellé manque). Les clés lues sont :

- `nopspi_evaluation` : `statuscode` Completed et Planned ; `nopspi_result` Not qualified ; `nopspi_type` Recurrent ; `nopspi_evaluationfrequency` Every 6 months et Every 24 months (to confirm) (sur le simulateur ; Every 12 months n'est pas recherché, car 12 est la valeur par défaut).
- `nopspi_evaluationperiod` : `nopspi_rule` Foreign authority's expiry.
- `nopspi_request` : `statuscode` Rejected et Completed ; `nopspi_rejectionreason` Inspection not successful ; `nopspi_type` Recurrent (lorsque l'évaluation n'a pas de demande).
- `nopspi_servicestandard` : `nopspi_deadline` Certificate.

Les valeurs de `statecode` (0 et 1) restent des nombres. Le libellé « Recurrent » dans le nom de la prochaine évaluation est du texte, pas une recherche.

## Tests

`flows/lib/evaluation_completed/tests/` comprend cinq fichiers de test et un module d'assistance. `test_due_date.py` vérifie la règle de date : la période développée, les mois (période ou ancienne fréquence), le premier jour du mois + mois + 1 moins un jour, et la date de validité étrangère selon la règle d'expiration étrangère. `test_dynamic_values.py` vérifie qu'aucun numéro de choix ne figure dans la définition, que les actions de recherche viennent en premier, que la recherche lit les options Every 6 months et Every 24 months (to confirm), et que les vérifications du flux réussissent. `test_evaluation_completed.py` vérifie le déclencheur (Modified, la colonne de date d'achèvement, l'expression de filtre non nulle), l'évaluation fermée avec les deux colonnes de statut pour chaque résultat, la condition non qualifié, la demande rejetée avec le motif d'inspection uniquement lorsqu'elle est active, le chemin non qualifié ne modifiant ni simulateur, ni évaluation suivante, ni certificat, ainsi que l'absence de courriels et de gestion d'erreurs. `test_qualified_path.py` vérifie les dates du simulateur (6, 24 ou 12 mois selon l'option de fréquence, avec les clés de recherche des options 6 et 24 mois), le filtre des évaluations ultérieures, la prochaine évaluation périodique créée uniquement lorsqu'il n'en existe aucune, et la demande terminée uniquement lorsqu'elle est liée et active. `test_certificate_due.py` vérifie la recherche de la norme Certificate (échéance, type de demande ou Recurrent, SLA ou faux), la recherche de la norme uniquement sur le chemin qualifié, la date d'échéance du certificat écrite uniquement lorsqu'une norme est trouvée, et le fait que la date est écrite sur cette évaluation. Le dernier test de `test_evaluation_completed.py` vérifie que le fichier `flow.json` documenté correspond à ce que le code compile. Exécuté par `pnpm test:flows`, et donc par `pnpm check`.
