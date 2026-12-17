---
title: "Calculer les jours ouvrables"
---

Flux enfant : un autre flux lui transmet une date de début et un nombre de jours ouvrables, et reçoit en retour la date
tombant ce nombre de jours ouvrables plus tard. Les jours du lundi au vendredi comptent, à l'exception des jours fériés : samedi, dimanche et les jours fériés sont
sautés. Le processus QTG v2 l'appellera au moyen d'une action Run a Child Flow pour ses échéances et ses dates d'évaluation (dans la v1,
`QTGAccepted6` (deux fois), `QTGFirstReview4` et `SetPre-EvalDateInitalQTGCheck2` le faisaient).

## Le flux

`flows/calculate-working-days/flow.py` (clé `CalculateWorkingDays`, nom complet
« NSEP Calculate working days ») est un flux de la solution NSEP. Il possède son propre identifiant de flux de travail fixe
(défini dans `flows/solution.json`), auquel les appelants font référence ; ce n'est pas celui du flux v1, de sorte que
l'importation de la solution NSEP laisse le flux v1 intact. Sa définition est
`flow.json` (dans le dépôt du projet), générée par `pnpm flows:build`.

1. **Déclencheur** (*Trigger*) : appelé par un autre flux avec deux entrées.
2. **Initialiser la date courante** (*Initialize current date*) : la date de début, sous forme de date (`yyyy-MM-dd`, l'heure du jour étant retirée).
3. **Initialiser les jours ajoutés** (*Initialize days added*) : 0.
4. **Si jours à ajouter** (*If days to add*, le nombre est supérieur à 0), trois étapes, les deux premières avant la boucle :
   1. **Lister les jours fériés** (*List holidays*) : répertorie les entrées d'horaire de type Jour férié (`nopspi_scheduleentries`, type Holiday,
      `statecode` actif) qui se terminent à la date de début ou après celle-ci, en conservant leur début et leur fin.
   2. **Développer les jours fériés** (*Expand holidays*) : pour chaque jour férié, ajoute à un tableau la date de l'Est (`yyyy-MM-dd`)
      de chaque jour, du début à la fin, les deux jours inclus.
   3. **Ajouter des jours ouvrables** (*Add working days*), une boucle Do until qui répète :
      1. **Jour suivant** (*Next day*) : le lendemain de la date courante.
      2. **Passer au jour suivant** (*Move to next day*) : la date courante devient ce jour.
      3. **Si jour ouvrable** (*If working day* — ni samedi, ni dimanche, ni dans les dates de jours fériés) : **Compter le jour ouvrable**
         (*Count working day*) ajoute un aux jours ajoutés.

      La boucle s'arrête lorsque les jours ajoutés atteignent le nombre demandé, ou à ses limites : 200 itérations
      (jours civils, soit environ 142 jours ouvrables) ou une heure.
5. **Si limite atteinte** (*If limit reached* — moins de jours ajoutés que demandé) : **Arrêter limite atteinte** (*Stop limit reached*) termine l'exécution en
   échec (*Failed*) avec le motif, afin que l'action Run a Child Flow de l'appelant échoue au lieu d'utiliser une date trop hâtive.
6. **Répondre avec la date résultante** (*Respond with result date*) : la date courante, renvoyée à l'appelant.

Ce flux utilise Dataverse pour lire les jours fériés.

## Entrées et sortie

Les appelants envoient les entrées et lisent la sortie par clé ; les clés ne changent donc pas :

| Clé | Type | Signification |
|---|---|---|
| `text` (entrée) | texte | La date de début, par exemple `@utcNow()` ou `2026-10-26`. Seule la partie date est utilisée. |
| `number` (entrée) | nombre | Le nombre de jours ouvrables à ajouter. 0 ou moins retourne la date de début. |
| `resultdate` (sortie) | texte | La date atteinte, `yyyy-MM-dd`. Les appelants lisent `body/resultdate`. |

La date de début elle-même n'est pas comptée : vendredi plus 1 jour ouvrable donne le lundi suivant.

## Les jours fériés sont sautés

Un jour est sauté lorsqu'il s'agit d'un samedi, d'un dimanche ou d'un jour férié. Les jours fériés proviennent des entrées d'horaire de type
Jour férié dans Dataverse (`nopspi_scheduleentries`, type Holiday, actif), celles qui se terminent à la date de début ou après celle-ci (une entrée sans fin compte pour un jour).
Un jour férié va de son début à sa fin, les deux jours inclus : chaque jour de cette plage est sauté, et un jour férié
commencé avant la date de début saute encore ses jours restants.
Elles sont lues une seule fois, avant la boucle, et converties en dates de l'Est, afin que le début et la fin d'un jour férié
(stockés en UTC) soient comparés en tant que jours civils. La date de début elle-même n'est pas comptée. Ce flux ne fait que lire les entrées.

Dans la v1, un jour férié tombant un jour de semaine comptait comme un jour ouvrable. La v2 le saute.

**Un cas détaillé.** Le départ est le jeudi 2026-12-03, le nombre est 2, et le vendredi 2026-12-04 est un jour férié :

| Jour | Résultat |
|---|---|
| Jeudi 2026-12-03 | la date de départ, non comptée |
| Vendredi 2026-12-04 | un jour férié : sauté |
| Samedi et dimanche | sautés |
| Lundi 2026-12-07 | jour ouvrable 1 |
| Mardi 2026-12-08 | jour ouvrable 2 : `resultdate` vaut `2026-12-08` |

## Paramètres

`flows/lib/calculate_working_days/settings.py` nomme les clés d'entrée et de sortie, le format de date, les
numéros des jours de fin de semaine, les limites de boucle (`LOOP_COUNT` 200, `LOOP_TIMEOUT` `PT1H`) et les deux variables.

## Modifications par rapport à la v1

- Les actions sont renommées (`Current_Date_Initalize` devient `Initialize_current_date`, `Do_until` devient
  `Add_working_days`, et ainsi de suite). Les titres d'entrée du déclencheur sont désormais `text` et `number` (c'étaient
  StartDate et NumberofDays), et le titre de sortie est `resultdate` (c'était ResultDate) ; les clés sont
  identiques, les appelants ne sont donc pas touchés.
- La date de début est formatée en date dès le départ, de sorte qu'une exécution à 0 jour retourne aussi `yyyy-MM-dd`.
- 0 jour retourne la date de début. Dans la v1, la boucle s'exécutait toujours une fois, si bien que le compteur dépassait 0 et que la
  condition (compteur égal à 0) n'était jamais remplie : elle atteignait sa limite de 200 itérations et retournait une date 200 jours
  plus tard (ou s'arrêtait après un jour lorsque ce jour était un samedi).
- La boucle s'arrête lorsque le compteur atteint le nombre ou le dépasse (`greaterOrEquals`), et pas uniquement lorsqu'il
  l'égale.
- Une boucle interrompue par une limite fait échouer l'exécution ; la v1 retournait la date qu'elle avait atteinte.
- Les jours fériés sont sautés : les entrées d'horaire actives de type Jour férié sont lues avant la boucle. La v1 les comptait comme
  des jours ouvrables.

## Valeurs dynamiques

- **Variables d'environnement** : aucune. Le flux ne lit aucun paramètre d'environnement (il n'envoie aucun courriel et ne contient aucun lien vers des enregistrements).
- **Clés de choix** : l'option Holiday du type d'entrée d'horaire (`nopspi_scheduleentry`, `nopspi_type`, libellé anglais
  « Holiday »). Les premières actions du flux recherchent son numéro, et le filtre sur les jours fériés le lit avec
  `value_text`, de sorte qu'aucun numéro n'est écrit dans le flux. Le `statecode` (actif) reste un nombre, tel que Dataverse le définit.

## Tests

`flows/lib/calculate_working_days/tests/test_calculate_working_days.py` vérifie l'identifiant de flux de travail, les
clés d'entrée et de sortie, les limites de boucle, la liste des jours fériés (avant la boucle, type Holiday, actif, se terminant à la
date de début ou après), les jours des plages de jours fériés (heure de l'Est), la garde des jours ouvrables (fin de semaine et jours fériés), la garde à 0 jour,
l'échec en cas de limite atteinte et la correspondance entre le `flow.json` documenté et ce que le code génère. Exécuté par `pnpm test:flows`, et donc par
`pnpm check`.
