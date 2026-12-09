---
title: "Horaire de l'évaluation"
---

Maintient le calendrier d'une évaluation synchronisé avec l'évaluation. Lorsque les dates prévues ou le statut de l'évaluation
changent, ses entrées d'horaire de type Évaluation se déplacent vers ces dates, ou sont annulées lorsque l'évaluation est
annulée. Ce flux et [Entrée d'horaire déplacée](/docs/fr/internal/nsep/calendar/schedule-entry-moved/) fonctionnent de pair : lorsque quelqu'un déplace une entrée,
cet autre flux déplace l'évaluation, et celui-ci règle ensuite les entrées aux dates de l'évaluation. Ils ne peuvent pas boucler,
pour la raison expliquée dans [Pourquoi la paire ne boucle pas](#pourquoi-la-paire-ne-boucle-pas).

## Le flux

`flows/evaluation-schedule/flow.py` (clé `EvaluationSchedule`, nom complet « NSEP Evaluation schedule ») est un flux dans
la solution NSEP. Sa définition est `flow.json` (dans le dépôt du projet), générée par `pnpm flows:build`. Les
étapes et les paramètres se trouvent dans `flows/lib/schedule_sync/`.

1. **Déclencheur** : une évaluation (`nopspi_evaluations`) est ajoutée ou modifiée dans son début prévu, sa fin prévue ou son statut.
2. **Lister les entrées d'horaire** : les entrées d'horaire (`nopspi_scheduleentries`) de cette évaluation dont le type est
   Évaluation (voir [Valeurs dynamiques](#valeurs-dynamiques)).
3. **Pour chaque entrée d'horaire**, tour à tour :
   1. **Nouveau début (UTC)** et **Nouvelle fin (UTC)** : les nouvelles heures de l'entrée, à partir des dates prévues de l'évaluation (voir
      [Les heures](#les-heures)).
   2. **Si évaluation annulée** (le statut de l'évaluation est Annulé) :
      - **Si entrée non annulée** : lorsque l'entrée n'est pas encore Annulée, **Annuler l'entrée d'horaire** règle son
        `statecode` à 1 et son `statuscode` à Cancelled.
   3. **Sinon** :
      - **Si les heures diffèrent** : lorsque le début ou la fin de l'entrée diffère de la nouvelle valeur, **Mettre à jour les heures de
        l'entrée d'horaire** définit les deux.

## Les heures

Une entrée est placée aux jours de l'évaluation en heure de l'Est, et enregistrée en UTC :

| Heure de l'entrée | Jour (Est) | Heure civile (Est) |
|---|---|---|
| Début | Début prévu | 08 h 00 (`DAY_START`) |
| Fin | Fin prévue, ou le début prévu lorsque la fin prévue est vide | 17 h 00 (`DAY_END`) |

La conversion est `convertToUtc(concat(<day>, 'T', DAY_START, ':00'), 'Eastern Standard Time')`, de sorte que l'entrée affiche
les bonnes heures aussi bien à l'heure avancée qu'à l'heure normale. Le jour est lu comme une date (son heure de la journée n'est pas utilisée).

## Règles

- **Une entrée n'est écrite que lorsqu'elle diffère.** Le début et la fin sont comparés aux nouvelles valeurs, en tant qu'instants
  (ticks), avant la mise à jour. Dataverse retourne `2026-11-02T13:00:00Z` et la conversion donne
  `2026-11-02T13:00:00.0000000Z` : le même instant dans deux textes, donc la comparaison porte sur l'instant. Une entrée qui
  possède déjà les bonnes heures n'est pas écrite, et ne déclenche donc pas `schedule-entry-moved` de nouveau.
- **L'annulation est également vérifiée** : une entrée déjà Annulée n'est pas réécrite.
- **Seules les entrées de type Évaluation** sont déplacées. Les vacances, les jours fériés, les réunions et les autres entrées ne sont pas touchés.

## Pourquoi la paire ne boucle pas

Les deux flux écrivent dans les données l'un de l'autre, donc chacun doit s'arrêter lorsque rien n'a changé :

1. Entrée d'horaire déplacée n'écrit les dates prévues de l'évaluation que lorsqu'elles diffèrent des jours de l'Est de l'entrée.
2. Ce flux n'écrit l'entrée que lorsque ses heures diffèrent de 08 h 00 et 17 h 00 des jours de l'évaluation.
3. Une fois que ce flux a réglé une entrée, ses jours de l'Est correspondent de nouveau aux jours prévus de l'évaluation, donc Entrée d'horaire déplacée ne trouve
   rien à écrire. La chaîne se termine après au plus une écriture dans chaque flux (trois exécutions en tout après la modification d'un utilisateur).
4. De même, une modification des dates de l'évaluation se termine avec l'entrée réglée aux mêmes heures, et Entrée d'horaire déplacée
   ne trouve aucune différence.

La vérification est effectuée avant chaque écriture, et l'écriture se trouve à l'intérieur. Les tests exécutent les deux règles, l'une après l'autre, sur des
modifications aléatoires couvrant les changements d'heure avancée de 2026, et vérifient que la chaîne se termine et que le tour suivant n'écrit rien.

## Paramètres

`flows/lib/schedule_sync/settings.py` : `DAY_START` = `"08:00"` et `DAY_END` = `"17:00"` (Est). Le fuseau horaire est
le fuseau partagé (`lib/nsep/settings.py`).

## Valeurs dynamiques

- **Variables d'environnement** : aucune. Le flux n'envoie aucun courriel et n'écrit aucun lien.
- **Clés de choix** : lues à l'exécution par `lookup_for` (`flows/lib/schedule_sync/steps.py`, `CHOICE_KEYS`), et placées
  en premier dans le flux, avant la liste :
  - `nopspi_scheduleentry` `nopspi_type` « Evaluation » : le filtre de liste et les entrées de type Évaluation.
  - `nopspi_evaluation` `statuscode` « Cancelled » : l'évaluation est annulée.
  - `nopspi_scheduleentry` `statuscode` « Cancelled » : l'entrée est annulée (et n'est pas réécrite lorsqu'elle l'est déjà).
- **Statecode** : les valeurs `statecode` 0 et 1 de l'entrée sont écrites sous forme de nombres (valeurs système de Dataverse).
- Une option manquante termine l'exécution en échec (*Failed*) avec `ChoiceValueMissing`, avant même qu'une entrée ne soit lue.

## Points en suspens

- On suppose que le corps du déclencheur Dataverse transporte `_nopspi_evaluationid_value` et `nopspi_type` sous forme d'entier, et
  les colonnes de date comme des dates lues par `formatDateTime`. À vérifier lors de la première exécution en dev.
- La liste inclut les entrées qui sont déjà Annulées. Lorsque l'évaluation n'est pas annulée, une telle entrée voit ses
  heures réglées de nouveau (elle demeure Annulée). À décider s'il vaut mieux ne pas y toucher.
- Une fin prévue vide est traitée comme le début prévu pour les entrées. La paire remplit alors la fin prévue
  avec le début prévu (voir Entrée d'horaire déplacée).

## Tests

`flows/lib/schedule_sync/tests/test_evaluation_schedule.py` vérifie l'identifiant du flux de travail, le déclencheur (table, message,
colonnes de filtre), le filtre de liste, les heures, la branche d'annulation, le fait que chaque mise à jour se trouve dans une vérification des valeurs actuelles
et nouvelles, et le fait que le `flow.json` documenté correspond à la compilation. La paire est testée dans
`flows/lib/schedule_sync/tests/test_pair.py`. Exécuté par `pnpm test:flows`, et donc par `pnpm check`.
