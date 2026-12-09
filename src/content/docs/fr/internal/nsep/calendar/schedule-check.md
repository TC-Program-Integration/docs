---
title: "Vérification de l'horaire"
---

Le flux écrit les indicateurs d'alerte d'une entrée de calendrier : **Chevauchement**, **Conflit avec des vacances ou un jour férié**, **Fin de semaine** et **Jour férié**.
La page du calendrier pose ces indicateurs pendant qu'une personne planifie ; ce flux marque chaque modification, qu'elle ait été faite sur la page, dans la grille,
dans un formulaire ou par une importation, afin que la vue « Entrées signalées » et, plus tard, le résumé quotidien des [échéances](/docs/fr/internal/nsep/lifecycle/deadlines/) puissent lire
les mêmes indicateurs. Les indicateurs sont stockés sur l'entrée (`nopspi_flags`, un choix multiple) et écrits uniquement lorsqu'ils diffèrent, de sorte que le flux
ne se déclenche jamais lui-même. Les propres règles de la page figurent dans les exigences (FR-15, règle 8 et décision 11).

## Le flux

`flows/schedule-check/flow.py` (clé `ScheduleCheck`, nom complet « NSEP Schedule check ») est un flux dans la solution
NSEP. Ses étapes se trouvent dans `flows/lib/schedule_check/`, et ses règles sont testées dans `flows/tests/test_schedule_check.py`.

1. **Déclencheur** : une entrée d'horaire (`nopspi_scheduleentries`) est ajoutée, ou modifiée dans son début, sa fin, sa personne
   (`nopspi_personid`) ou sa raison du statut. Il n'y a aucune condition sur l'état : une entrée annulée est également vérifiée, afin que ses
   indicateurs périmés soient effacés.
2. **Recherche de choix** : les options utilisées par le flux sont lues à l'exécution (voir [Valeurs dynamiques](#valeurs-dynamiques)). Elle arrive
   en premier, afin que les tests de type dans le corps puissent la lire.
3. **Fenêtre d'effet** : le premier et le dernier jour de l'Est de l'entrée déclenchante, les jours qu'elle touche (cinq jours de chaque côté,
   le maximum de jours de déplacement d'une évaluation), ainsi que **Est un jour férié** et **Est une entrée de personne** (une Évaluation ou des Vacances).
4. **Lister les entrées à vérifier** : l'entrée déclenchante. Lorsqu'il s'agit d'un jour férié, également les entrées Évaluation dont les heures tombent
   dans cette fenêtre. Lorsqu'il s'agit d'une Évaluation ou de Vacances avec une personne, également les entrées Évaluation de cette personne dans
   cette fenêtre, sauf celles de la même évaluation, dans n'importe quel état. Chaque entrée listée vient avec les jours de déplacement de son
   évaluation.
5. **Pour chaque entrée** : les jours de l'Est de l'entrée, ses jours de déplacement, sa personne et son évaluation, et les fenêtres avec lesquelles les règles
   comparent. Puis les requêtes de règles (les autres entrées qui chevauchent, les vacances et les jours fériés dans la fenêtre, les jours fériés sur les
   jours de l'évaluation), la règle de fin de semaine, ce que chaque règle produit, la liste des indicateurs voulus et la liste des indicateurs
   stockés sur l'entrée.
6. **Si les indicateurs diffèrent** : lorsqu'un indicateur est voulu et non stocké, ou stocké et non voulu, **Mettre à jour les indicateurs de l'entrée** écrit les
   indicateurs que produisent les règles (vide lorsqu'il n'y en a aucun).

## Valeurs dynamiques

- **Variables d'environnement** : aucune. Le flux n'envoie aucun courriel.
- **Clés de choix** : `nopspi_scheduleentry` `nopspi_type` (`Evaluation`, `Vacation`, `Holiday`) et `nopspi_flags` (`Overlap`,
  `Vacation or holiday clash`, `Weekend`, `Holiday`). Elles sont lues à l'exécution par `lookup_for`, à partir des clés dans
  `flows/lib/schedule_check/steps.py` (`CHOICE_KEYS`), qui réutilisent les clés de `flows/lib/nsep/values/`. Une option manquante
  termine l'exécution en échec (*Failed*) avec `ChoiceValueMissing`, avant même qu'une entrée ne soit lue.
- **Statecode** : 0 (actif) reste un nombre : une valeur système de Dataverse.

## Règles

Chaque règle vise une entrée **Évaluation active**. Toute autre entrée n'a aucun indicateur, et un indicateur qu'elle stocke encore est effacé.

**Un cas détaillé.** La personne P a une évaluation du lundi 2026-12-07 au mercredi 2026-12-09, sans jours de déplacement. Le mardi 2026-12-08, P a aussi une autre entrée active, de type Évaluation, qui n'est pas une vacance :

- La fenêtre de l'évaluation va du lundi 08 h au mercredi 17 h, heure de l'Est. L'entrée du mardi s'y trouve, donc **Chevauchement** est posé sur la première évaluation.
- La fenêtre de l'entrée du mardi chevauche la première, donc **Chevauchement** est posé aussi sur elle.
- Aucune des deux évaluations ne tombe un week-end ou un jour férié, donc aucun autre indicateur n'est posé.

Si l'entrée du mardi est déplacée au samedi 2026-12-12, les deux chevauchements sont effacés, et **Fin de semaine** n'est posé que sur l'entrée déplacée.

- **Jours.** Une entrée couvre ses jours de l'Est : de 08 h 00 (`DAY_START`) son premier jour à 17 h 00 (`DAY_END`) son dernier,
  les heures que possède l'entrée d'une évaluation. Les jours de déplacement élargissent la fenêtre de jours complets avant et après.
- **Chevauchement.** Une autre entrée active de la même personne qui n'est pas des Vacances chevauche la fenêtre, jours de déplacement compris.
  Les entrées d'une même évaluation ne comptent pas l'une contre l'autre. Une entrée sans personne n'a aucun chevauchement.
- **Conflit avec des vacances ou un jour férié.** Des Vacances actives de la personne, ou un Jour férié actif (qui n'a pas de personne), chevauchent la
  fenêtre, jours de déplacement compris.
- **Fin de semaine.** Un samedi ou un dimanche figure parmi les jours d'évaluation. Les jours de déplacement ne comptent pas.
- **Jour férié.** Un Jour férié actif figure parmi les jours d'évaluation. Les jours de déplacement ne comptent pas.
- **Écrit uniquement lorsqu'il diffère.** Chaque indicateur est comparé à la liste stockée, de sorte que l'ordre des numéros n'a pas
  d'importance. Rien n'est écrit lorsque les indicateurs sont égaux.
- **Un jour férié revérifie ses évaluations.** Lorsqu'un jour férié est ajouté, modifié ou annulé, les entrées Évaluation dont les
  jours se situent à cinq jours ou moins des jours du jour férié sont revérifiées, et écrites uniquement lorsqu'elles diffèrent.
- **Les évaluations d'une personne sont revérifiées.** Lorsqu'une Évaluation ou des Vacances d'une personne sont ajoutées, modifiées ou annulées,
  les autres entrées Évaluation de cette personne dont les jours se situent à cinq jours ou moins de ses jours sont revérifiées (pas celles
  de la même évaluation), et écrites uniquement lorsqu'elles diffèrent. Des vacances n'ont aucun indicateur propre : elles posent l'indicateur de conflit sur
  les évaluations avoisinantes.

## Pourquoi le flux ne boucle pas

1. Le flux écrit uniquement `nopspi_flags`, qui ne fait pas partie des colonnes du déclencheur, donc sa propre écriture ne le démarre pas.
2. Chaque écriture se trouve derrière la comparaison des indicateurs stockés et voulus. Une deuxième exécution pour la même entrée ne trouve
   rien à écrire.

Les tests exécutent les règles sur un modèle dans `flows/tests/schedule_check_model.py` (une exécution n'écrit rien lorsque les indicateurs sont
égaux, et une deuxième exécution se stabilise), et vérifient la structure du JSON du flux.

## Paramètres et espaces réservés

- `MAX_TRAVEL_DAYS` vaut 5 (`flows/lib/schedule_check/settings.py`), le maximum de jours de déplacement permis par le schéma. C'est la portée
  de la revérification des jours fériés.
- Les limites de journée sont `DAY_START` et `DAY_END` dans `flows/lib/schedule_sync/settings.py`, et le fuseau horaire est le
  fuseau partagé (`flows/lib/nsep/settings.py`).

## Points en suspens

- **Une entrée déplacée laisse encore ses anciens voisins périmés.** Le déclencheur ne transporte que les nouvelles valeurs, donc les entrées près
  des anciens jours (les autres évaluations de sa personne, ou les évaluations d'un jour férié ou près de vacances qui ont été déplacés) conservent
  les indicateurs qu'elles avaient jusqu'à ce qu'elles changent. Une modification des seuls jours de déplacement d'une évaluation ne démarre pas ce flux non plus,
  car le déclencheur porte sur les entrées.
- **L'écriture d'un choix multiple** est la liste des numéros d'options séparés par des virgules, et une liste vide est écrite comme null. Le
  flux lit un point-virgule de la même manière. À vérifier lors de la première écriture en dev.
- **Structure, pas exécution.** Les tests vérifient les composants des expressions du flux, et les règles sur le modèle. La première
  exécution en dev devrait vérifier un déplacement qui crée un chevauchement, une évaluation déplacée sur une autre de la même personne (l'autre est
  marquée), un jour férié ajouté un jour d'évaluation, et une entrée annulée. Elle vérifie aussi que les colonnes de personne et
  d'évaluation du déclencheur (`_nopspi_personid_value`, `_nopspi_evaluationid_value`) se trouvent dans le corps du déclencheur.
- **Heures des entrées.** Les règles comparent les jours, donc une entrée enregistrée à d'autres heures que de 08 h 00 à 17 h 00 est comparée selon sa
  fenêtre, et non selon ses propres heures.

## Tests

`flows/tests/test_schedule_check.py` contient un test pour chaque règle (chevauchement, la même évaluation, les jours de déplacement dans le
chevauchement, le conflit, la fin de semaine sans déplacement, le jour férié sans déplacement, la revérification des jours fériés), un test pour une écriture qui
n'a pas lieu lorsque les indicateurs sont égaux, et un test pour une entrée qui n'est pas une Évaluation. Il contient aussi la revérification des
évaluations d'une personne (un déplacement sur une autre évaluation de la personne, les entrées de l'autre personne et de la même évaluation
laissées intactes, une deuxième exécution qui n'écrit rien), ainsi qu'une évaluation annulée et des vacances. Ces tests exécutent les règles sur le modèle
dans `flows/tests/schedule_check_model.py`. `flows/tests/test_schedule_check_flow.py` vérifie le JSON du flux : le déclencheur, la
recherche, les fenêtres de déplacement, la règle « actif seulement », les requêtes, les deux clauses supplémentaires de la liste et l'écriture conditionnelle.
Exécuté par `pnpm test:flows`, et donc par `pnpm check`.
