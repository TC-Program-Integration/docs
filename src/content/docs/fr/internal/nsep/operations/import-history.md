---
title: "Importation de l'historique"
---

La commande lit l'ancien horaire (la liste SharePoint PlanFromApp, le suivi figé de 2025 et les classeurs de planification Excel de 2023 à 2026) et prépare des lignes pour `nopspi_evaluation` et `nopspi_scheduleentry`. Elle **n'écrit jamais dans Dataverse** : Dataverse est interrogé en lecture seule, donc la commande produit un rapport pour le responsable et des fichiers CSV qu'une étape vérifiée charge ensuite.

```text
node tools/import-history/cli.ts --list list.json --tracker tracker.csv `
  --planner 2024:planner-2024.xlsx --planner 2025:planner-2025.xlsx `
  --initials initials.json --simulators simulators.csv
```

| Option | Signification |
|---|---|
| `--list <file>` | L'exportation de la liste, en JSON (un tableau, ou `{value: [...]}` de Graph) ou en CSV. Indiquez-la en premier : en cas de doublon, la première source l'emporte. |
| `--tracker <file>` | Le suivi de 2025, en JSON ou en CSV. |
| `--planner <year>:<file.xlsx>` | Un classeur Excel de planification (première feuille), année 2023 à 2026. À répéter pour chaque année. |
| `--initials <file>` | Correspondance JSON associant des initiales à un utilisateur (identifiant ou courriel) : `{"AB": "name@example.org"}`. Une valeur `label:JD, Jane Doe` conserve un ancien membre sous forme de texte sur l'entrée (aucun utilisateur). Les initiales sans correspondance restent comme libellés et sont signalées. |
| `--simulators <file>` | Tableau JSON ou fichier CSV comportant une colonne `tc id` ; les ID TC absents de cette liste sont signalés. |
| `--out <dir>` | Emplacement où les fichiers sont écrits. |
| `--no-dry-run` | Écrit `report.md`, `evaluations.csv` et `entries.csv` dans `--out`. Sans cette option (comportement par défaut), le rapport est affiché et rien n'est écrit. |

## Ce qu'il fait

- **Types et statuts.** Recurrent et Initial sont conservés ; Re-qual devient Special. Dans la liste, Complete devient Completed, Proposed, Tentative, Scheduled et Booked conservent leur statut, et Planned, Pending ainsi que les valeurs vides deviennent Planned. Tout autre statut de la liste devient Planned et est signalé. Les lignes d'historique (suivi, classeurs de planification) datées jusqu'à aujourd'hui deviennent Completed.
- **Dates.** Les évaluations couvrent des journées entières. Les jours de déplacement proviennent du début et de la fin réels par rapport aux dates prévues (le plus grand écart, de 0 à 5), ou de la colonne de déplacement.
- **Personnes.** « AB/CD/EF » génère une entrée par personne. Les valeurs provisoires (« To be determined », « Null », « New Inspector 1 ») ne créent aucune entrée.
- **Doublons.** Une ligne par VISIT ID, puis une par TC ID et début prévu ; la première source l'emporte. Une ligne de la liste a pour clé son identifiant d'élément SharePoint (`list:<id>`) lorsque VISIT ID est vide, comme c'est le cas sur la liste rechargée le 2026-11-12.
- **Classeurs de planification.** Une ligne peut contenir deux visites (dates prévues de 1re et de 2e évaluation, chacune avec une colonne SES) ; la date couvre un seul jour, car les classeurs n'ont pas de date de fin. Un texte à la place de la date (CANCELLED, Postponed) est signalé et non importé. Les noms de famille et les initiales sont appariés sans tenir compte de la casse ; une espace, `/`, `,` et `or` séparent les personnes.
- **Annulées.** Une ligne de classeur dont la colonne SES indique Cancelled devient une évaluation Cancelled sans entrée.
- **Source.** Chaque ligne conserve son fichier d'origine dans `source`.

## Le rapport

Des totaux, puis une section par problème que le responsable doit régler : initiales sans utilisateur, valeurs provisoires, ID TC qui ne sont pas des simulateurs, lignes sans ID TC, dates illisibles (ignorées), déplacements asymétriques, visites passées qui ne sont pas à Complete, blocs qui incluent un jour de fin de semaine, doublons, même personne affectée à deux évaluations le même jour, liste et classeur en désaccord sur les dates, et statuts de liste inconnus de l'outil.

La forme d'une section (le libellé et les totaux sont fictifs) :

```text
Totaux : 412 lignes lues, 398 évaluations, 14 entrées de calendrier, 3 ignorées

Valeurs provisoires (2)
  Ligne 118, évaluation « To be determined » : aucune entrée créée.
  Ligne 203, inspecteur « New Inspector 1 » : aucune entrée créée.
```

La ligne correspondante de `evaluations.csv` montre le même problème, une ligne par entrée. Les noms de colonnes sont illustratifs ; les vrais se trouvent dans `tools/import-history/formats.ts` :

```csv
source,visitId,tcId,plannedStart,person,status
planner-2025.xlsx,V-2025-0147,1234,2025-03-04,AB/CD,Scheduled
```

:::caution
Les noms d'en-tête de chaque format se trouvent dans `tools/import-history/formats.ts` et proviennent des notes, et non des fichiers réels (question ouverte 3 des exigences du calendrier). Vérifiez-les par rapport aux vrais classeurs et ne modifiez que ce tableau.
:::

## Voir le résultat dans l'aperçu local

Une exécution réelle écrit `evaluations.csv` et `entries.csv` dans `--out`. Pour les visualiser sur la page Calendrier sans toucher à Dataverse, convertissez-les en données d'aperçu et démarrez l'aperçu avec celles-ci :

```
node tools/import-history/previewCli.ts <out dir> tools/.out/history/mock-data.json
pnpm dv:preview schedule --data tools/.out/history/mock-data.json
```

Le fichier est bâti sur les données d'aperçu de base (`tools/preview/mock-data.json`), conserve les mêmes identifiants à chaque reconstruction et réside dans `tools/.out/`, que git ignore. Les entrées sans personne s'affichent sous « Needs a person » (Personne requise) ; les anciens membres s'affichent par leur libellé d'initiales.
