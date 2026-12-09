---
title: "Entrée d'horaire déplacée"
---

Lorsqu'une personne déplace l'entrée de calendrier d'une évaluation, l'évaluation prend les nouvelles dates. L'entrée est celle qu'écrit le
contrôle de calendrier : son début et sa fin. Ce flux et [Horaire de l'évaluation](/docs/fr/internal/nsep/calendar/evaluation-schedule/) fonctionnent de pair :
ce flux déplace les dates prévues de l'évaluation vers les jours de l'Est de l'entrée, et cet autre flux règle ensuite les
autres entrées de l'évaluation à ces dates. Ils ne peuvent pas boucler, pour la raison expliquée dans
[Pourquoi la paire ne boucle pas](#pourquoi-la-paire-ne-boucle-pas).

## Le flux

`flows/schedule-entry-moved/flow.py` (clé `ScheduleEntryMoved`, nom complet « NSEP Schedule entry moved ») est un flux dans
la solution NSEP. Sa définition est `flow.json` (dans le dépôt du projet), générée par `pnpm flows:build`. Les
étapes se trouvent dans `flows/lib/schedule_sync/moved_steps.py`.

1. **Déclencheur** : une entrée d'horaire (`nopspi_scheduleentries`) est modifiée dans son début ou sa fin. Les conditions du déclencheur
   ne conservent que les entrées actives (`statecode` 0) qui ont une évaluation. Une entrée inactive (annulée ou
   fermée) ne démarre pas le flux.
2. **Recherche de choix** : les options utilisées par le flux sont lues à l'exécution (voir [Valeurs dynamiques](#valeurs-dynamiques)).
3. **Si l'entrée est une évaluation** : le type de l'entrée est Évaluation. Le reste du flux se trouve à l'intérieur de cette vérification, donc les entrées
   d'autres types s'arrêtent ici.
4. **Obtenir l'évaluation** : lit l'évaluation de l'entrée (`nopspi_evaluations`) : son début prévu et sa fin prévue.
5. **Nouveau début prévu** et **Nouvelle fin prévue** : les dates de l'Est du début de l'entrée et de sa fin.
6. **Si les dates diffèrent** : lorsque le début prévu ou la fin prévue diffère de la nouvelle date (une fin prévue vide
   diffère de toute date), **Mettre à jour les dates de l'évaluation** définit les deux dates prévues.

Rien d'autre n'est écrit. Les entrées d'autres types ne dépassent pas l'étape 3, et les entrées sans évaluation ne démarrent pas
le flux.

## Valeurs dynamiques

- **Variables d'environnement** : aucune. Le flux n'envoie aucun courriel et n'écrit aucun lien.
- **Clés de choix** : `nopspi_scheduleentry` `nopspi_type` « Evaluation », lue à l'exécution par `lookup_for`
  (`flows/lib/schedule_sync/moved_steps.py`, `CHOICE_KEYS`). La recherche constitue les premières actions du flux. Le test de type
  ne peut pas être dans le déclencheur, parce qu'une condition de déclencheur ne peut pas lire la recherche, il est donc la première condition
  après la recherche.
- **Statecode** : la valeur `statecode` 0 (actif) du déclencheur reste un nombre (valeur système de Dataverse).
- Une option manquante termine l'exécution en échec (*Failed*) avec `ChoiceValueMissing`, avant même qu'une entrée ne soit lue.

## Règles

- **L'évaluation n'est écrite que lorsqu'elle diffère.** Les dates prévues actuelles sont comparées aux nouvelles dates, sous forme de
  texte (`yyyy-MM-dd`), avant la mise à jour. Un déplacement qui conserve les mêmes jours (un changement d'heure dans la journée) n'écrit
  rien.
- **Les jours sont en heure de l'Est.** Le début et la fin de l'entrée sont en UTC ; le jour est le jour civil de l'Est de chacun, donc une entrée
  à 08 h 00 heure de l'Est correspond au même jour que le début prévu, et non au jour précédent.
  Par exemple, une entrée qui commence à 22 h 00 heure de l'Est le jeudi 2026-12-03 est stockée en UTC à 03 h 00 le
  vendredi 2026-12-04. Son jour reste le jeudi 2026-12-03, car le jour se lit en heure de l'Est.
- **La réattribution de l'entrée à une autre personne** n'est pas traitée ici. Le contrôle de calendrier écrit la personne
  (`nopspi_personid`), ce qui ne modifie ni le début ni la fin, donc ce flux ne démarre pas.

## Pourquoi la paire ne boucle pas

1. Ce flux n'écrit l'évaluation que lorsqu'une date prévue diffère du jour de l'Est de l'entrée.
2. Horaire de l'évaluation écrit ensuite l'entrée à 08 h 00 et 17 h 00 sur ces jours (Est). Les jours de l'Est de l'entrée sont
   les mêmes jours, donc ce flux relit les mêmes dates.
3. Ce flux ne trouve donc aucune différence et n'écrit rien. La chaîne se termine après au plus trois exécutions (ce flux,
   Horaire de l'évaluation, puis ce flux de nouveau).

Les deux flux comparent avant d'écrire, donc aucun n'écrit une valeur que l'autre vient d'écrire. Les tests modélisent les deux
règles et les exécutent l'une contre l'autre, sur des déplacements aléatoires couvrant les changements d'heure avancée de 2026, et vérifient que la
chaîne se termine et que le tour suivant n'écrit rien.

## Paramètres et espaces réservés

Il n'a aucun paramètre qui lui soit propre. Les limites de journée qu'utilise Horaire de l'évaluation se trouvent dans
`flows/lib/schedule_sync/settings.py` (`DAY_START` `"08:00"`, `DAY_END` `"17:00"`). Le fuseau horaire est le fuseau partagé
(`lib/nsep/settings.py`).

## Points en suspens

- Une évaluation sans fin prévue reçoit une entrée qui se termine à son début prévu. Ce flux remplit alors la
  fin prévue vide de l'évaluation avec ce même jour : une écriture supplémentaire, après quoi la chaîne s'arrête. À décider si une
  fin prévue vide devrait plutôt rester vide.
- On suppose que le corps du déclencheur transporte `_nopspi_evaluationid_value` et `nopspi_type` sous forme d'entier, et le début et la fin
  comme des horodatages UTC. À vérifier lors de la première exécution en dev.
- Une entrée inactive ne démarre pas le flux (condition du déclencheur). Un déplacement d'une entrée dont la raison du statut est
  Annulée mais qui est encore active déplace tout de même son évaluation. À décider
  si cela devrait être le cas.

## Tests

`flows/lib/schedule_sync/tests/test_schedule_entry_moved.py` vérifie l'identifiant du flux de travail, le déclencheur (table, message, colonnes de filtre
et conditions, dont celle de l'état actif), la recherche en premier suivie de la vérification de type, la lecture de
l'évaluation à l'intérieur de cette vérification, le fait que l'unique mise à jour se trouve à l'intérieur de la vérification des dates prévues, le fait qu'aucun numéro de choix n'est
écrit, et le fait que le `flow.json` documenté correspond à la compilation. La paire (les deux règles, l'une contre
l'autre, jusqu'à stabilisation) est testée dans `flows/lib/schedule_sync/tests/test_pair.py`. Exécuté par `pnpm test:flows`, et donc par `pnpm check`.
