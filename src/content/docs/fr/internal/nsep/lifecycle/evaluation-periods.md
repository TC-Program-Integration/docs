---
title: "Périodes d'évaluation, exemptions et prolongations"
sidebar:
  label: "Périodes d'évaluation"
---

La fréquence de réévaluation d'un simulateur et la durée de validité de son certificat sont fixées par des règles que l'équipe NSEP tient à jour dans l'application : la réglementation (RAC 606.03), les exemptions nationales, les ententes BASA SIP et les exemptions propres à un appareil. Une lettre de prolongation ou d'exemption visant un certificat déplace la date de ce certificat. La décision correspond à la décision 26 dans `notes/design/decisions.md`, convenue avec le responsable NSEP le 2026-11-30.

## Les règles

RAC 606.03(5) et (6) : un simulateur de vol est réévalué au moins tous les 6 mois et son certificat demeure en vigueur jusqu'au premier jour du septième mois suivant le mois où il a été évalué ; un dispositif d'entraînement au vol tous les 12 mois, jusqu'au premier jour du treizième mois. L'article 606.03(7) permet au ministre de prolonger un certificat d'au plus 60 jours.

Les exemptions en vigueur se trouvent sur le site NSEP, `Reference/Active Exemptions` (celles qui ont été remplacées se trouvent dans `Past Exemptions`) :

| Exemption | Appareils | Période | En vigueur |
|---|---|---|---|
| NCR-024-2026 | simulateurs de vol nationaux (TP 9685), évaluations périodiques | 24 mois ; 36 mois avec un programme EEP/EEI approuvé (EASA, FAA, UK CAA) | du 2026-10-08 au 2029-10-07 |
| NCR-025-2026 | dispositifs d'entraînement au vol nationaux, niveaux 1 à 7, évaluations périodiques | 60 mois | du 2026-10-08 au 2029-10-07 |
| NCR-043-2025 | appareils situés dans un État membre de l'EASA, en Suisse ou en Norvège, sous la surveillance de l'EASA | la qualification de l'EASA | jusqu'au 2028-10-29 |

Les appareils visés par les ententes BASA SIP (FAA, UK CAA) sont évalués par l'autorité étrangère : TC délivre un certificat sans date d'expiration et la date d'échéance de l'évaluation périodique est la date d'expiration fixée par l'autorité étrangère (`FAATC BASA SIP/.../NSEP BASA SIP Process`).

## Période d'évaluation (`nopspi_evaluationperiod`)

Données de référence, une ligne par règle : nom, référence (RAC 606.03, NCR-024-2026, FAA BASA SIP), portée (tous les appareils de ce genre, ou un seul appareil), genre d'appareil (simulateur de vol, dispositif d'entraînement au vol, tout genre), règle (nombre de mois après l'évaluation, ou date d'expiration de l'autorité étrangère), mois, dates de début et de fin d'entrée en vigueur, valeur standard pour son genre (oui/non) et motif. L'exemption ou l'entente signée est jointe en tant que note.

Une **exemption globale** est une ligne partagée unique. Une **exemption pour un appareil** possède sa propre ligne, de portée One device (Un seul appareil), vers laquelle seul ce simulateur pointe. Lorsqu'une exemption prend fin ou est remplacée, modifiez une ligne ou ajoutez-en une nouvelle et déplacez ses simulateurs vers celle-ci.

Les lignes chargées en dev le 2026-11-30 :

| Nom | Règle | Standard |
|---|---|---|
| CARs 606.03 - Flight simulator | 6 mois | non |
| CARs 606.03 - Flight training device | 12 mois | non |
| NCR-024-2026 - Flight simulator | 24 mois | oui |
| NCR-024-2026 - Flight simulator, EEP/EEI | 36 mois | non |
| NCR-025-2026 - Flight training device | 60 mois | oui |
| NCR-043-2025 - EASA qualified | expiration étrangère | non |
| FAA BASA SIP | expiration étrangère | non |
| UK CAA BASA SIP | expiration étrangère | non |

Sur le simulateur, **Période d'évaluation** (*Evaluation period*) pointe vers une ligne et **Date de validité étrangère** (*Foreign valid to*) contient la date d'expiration de la FAA, de la UK CAA ou de l'EASA. L'ancienne colonne **Fréquence d'évaluation** (*Evaluation frequency* : 6, 12, 24 mois) est conservée jusqu'à ce que chaque simulateur ait une période, puis supprimée.

## Prolongation de certificat (`nopspi_certificateextension`)

Une lettre de prolongation ou d'exemption visant un certificat : type (Extension, Exemption), numéro de lettre, simulateur, le certificat (rapport d'évaluation) qu'elle prolonge, date d'octroi, date de validité précédente, date de validité et motif ; la lettre signée est jointe en tant que note. Tout inspecteur (NSEP Evaluator, NSEP Lead) les consigne : le demandeur détient la lettre originale.

## Les flux

**NSEP Simulator period** (`flows/simulator-period/flow.py`, `flow.json` (dans le dépôt du projet)) :

1. **Déclencheur** : un simulateur est ajouté, ou son niveau, sa période d'évaluation ou sa date de validité étrangère change.
2. **Si aucune période** (*If no period*), et que le niveau est défini : **Find standard period** liste la ligne active, globale et standard correspondant au genre d'appareil du simulateur (niveaux A à D : simulateur de vol ; niveaux numériques : dispositif d'entraînement au vol), la plus récente en vigueur en premier, et **Set period** y fait pointer le simulateur.
3. **Sinon** (*Otherwise*) : **Get period** lit la règle ; selon la règle d'expiration étrangère, lorsque la date de validité étrangère est renseignée et diffère de la prochaine échéance d'évaluation, **Set next due** la copie.

Le fait de définir la période redémarre le flux ; cette exécution vérifie uniquement l'expiration étrangère et n'écrit rien lorsque les dates concordent, de sorte que le flux ne boucle pas.

**NSEP Certificate extended** (`flows/certificate-extended/flow.py`, `flow.json` (dans le dépôt du projet)) :

1. **Déclencheur** : une lettre est ajoutée, ou sa date de validité change (uniquement cette colonne, afin que la propre écriture du flux ne le redémarre pas).
2. **Get simulator** lit la prochaine échéance d'évaluation. **Keep valid to before** l'inscrit sur la lettre lorsque la lettre n'en a pas. **Move next due** fixe la prochaine échéance d'évaluation à la date de validité de la lettre lorsqu'elle est postérieure.
3. **Si un certificat est nommé** (*If certificate named*) : **Get report** lit la date de validité du rapport et **Move report valid to** la fixe à la date de validité de la lettre lorsqu'elle est postérieure.

Une date vide compte comme 1900-01-01 dans les comparaisons, de sorte que toute lettre lui est postérieure. Une lettre ne recule jamais une date.

La prochaine échéance d'évaluation après une évaluation est fixée par [évaluation terminée](/docs/fr/internal/nsep/lifecycle/evaluation-completed/) à partir de la période : la veille du premier jour du mois (mois d'évaluation + mois + 1), ou la date de validité étrangère.

Les étapes se trouvent dans `flows/lib/evaluation_periods/` ; les clés de choix dans `flows/lib/nsep/values/periods.py`.

## Tests

`flows/lib/evaluation_periods/tests/` : `test_simulator_period.py` vérifie les colonnes déclencheuses, le filtre de la période standard (standard, active, globale, genre d'appareil selon le niveau, la plus récente en premier), les vérifications de niveau et de résultat trouvé, la mise à jour d'expiration étrangère et le fichier `flow.json` documenté. `test_certificate_extended.py` vérifie le déclencheur (date de validité uniquement), les comparaisons de dates postérieures, la date de validité précédente, la mise à jour du certificat et le fichier `flow.json` documenté.

## Points en suspens

- Les exemptions ne couvrent que les évaluations périodiques : confirmer avec le responsable si la première période après une évaluation initiale correspond à celle du RAC (6 ou 12 mois).
- Les périodes sont chargées manuellement en dev ; les environnements acc et prod doivent les recevoir de la migration (une étape de données).
- Une fois que le rattrapage aura attribué une période à chaque simulateur, supprimer l'ancienne colonne de fréquence d'évaluation et son mécanisme de repli.
