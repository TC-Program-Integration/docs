---
title: "Migration de la v1 (acc) vers la v2"
sidebar:
  label: "Migration (v1 vers v2)"
---

Les données en service se trouvent dans l'environnement **acc**. `pnpm migrate` les convertit en lignes v2. La commande **ne se connecte jamais à Dataverse** : elle lit des fichiers exportés avec l'outil Configuration Migration Tool (CMT) de Microsoft et écrit un paquet CMT qu'une personne importe. Les deux extrémités utilisent CMT, qui est fourni avec pac (`pac tool cmt`).

:::note
Première étape : types d'aéronefs et simulateurs. Mise à l'essai en dev le 2026-11-24 avec 5 simulateurs : les exportations CMT ont été lues comme prévu ; les valeurs de choix, les valeurs de date seule (sans décalage de jour), les recherches internes au paquet et les recherches vers les entreprises existantes ont été enregistrées correctement ; une deuxième importation a mis à jour les 10 lignes sans en ajouter aucune. Puis le chargement complet : 138 types d'aéronefs et 260 simulateurs, aucun doublon, nouvelles lignes créées avec leurs identifiants fixes, chaque décompte de colonnes remplies égal au paquet moins la liste des problèmes.

L'étape 2 (évaluations et entrées d'horaire) a été mise à l'essai en dev le 2026-11-24 avec 4 visites, les quatre flux désactivés : identifiants fixes conservés, statuts actifs et inactifs, dates d'achèvement, entrées de 08:00 à 17:00 heure de l'Est en heure normale d'hiver et en heure avancée, personnes liées à des utilisateurs ou conservées comme libellés ; une deuxième importation a mis à jour les 9 lignes sans en ajouter aucune ; aucun flux ne s'est exécuté. Le chargement complet attend le responsable (noms pour CK, JB, EP, BC ; les visites de 2026, qu'aucune source chargée ne contient).
:::

:::caution
Les entreprises de dev ne sont pas celles de acc : elles ont d'autres identifiants et il y manque quatre exploitants utilisés par 38 simulateurs (deux sites d'Air Canada, CAE YUL INC, Helisim). Ces exploitants restent vides en dev. Chaque environnement est apparié à sa propre exportation.
:::

## Étapes

1. **Exporter acc (lecture seule).** Exécutez `pac tool cmt`, choisissez *Export data*, connectez-vous à acc et chargez le schéma `flows/lib/migration/export-schemas/acc-simulators.xml`. Enregistrez le fichier zip sous `flows/out/migration/in/acc.zip`.
2. **Exporter les entreprises de la cible.** Même procédure, connecté à la cible (dev d'abord), avec `target-enterprises.xml`. Enregistrez sous `flows/out/migration/in/target.zip`. Les exploitants sont appariés à ces lignes.
3. **Construire le paquet.**

   ```text
   pnpm migrate --acc flows/out/migration/in/acc.zip --target flows/out/migration/in/target.zip --subset 5
   ```

   Omettez `--subset` pour traiter tous les simulateurs. La commande affiche le nombre de lignes par table et de problèmes par type, et écrit `nsep-migration.zip` et `issues.csv` dans `flows/out/migration` (git ignore `flows/out` : les fichiers contiennent des données réelles).
4. **Passer en revue `issues.csv`** avec le responsable.
5. **Importer dans dev.** `pac tool cmt`, *Import data*, connectez-vous à dev, choisissez `nsep-migration.zip`. Vérifiez les lignes dans l'application. Les environnements de test et de production ne reçoivent le même paquet qu'une fois celui-ci éprouvé en dev et approuvé.

| Option | Signification |
|---|---|
| `--acc <zip>` | L'exportation CMT de acc. |
| `--target <zip>` | L'exportation CMT des `nopspi_enterprises` de la cible. |
| `--out <dir>` | Dossier de sortie ; par défaut `flows/out/migration`. |
| `--subset <n>` | Uniquement les n plus petits ID TC et les types d'aéronefs qu'ils utilisent, pour tester une importation. |
| `--today <YYYY-MM-DD>` | Le jour de bascule ; une date de dernière certification postérieure est laissée vide et listée. Par défaut aujourd'hui. |

## Règles

- **Les réexécutions mettent à jour.** Les colonnes clés (ID TC, nom du type d'aéronef) sont marquées pour que CMT effectue l'appariement dessus, de sorte qu'une nouvelle importation met à jour les lignes existantes, même lorsqu'elles ont un autre identifiant, au lieu d'en ajouter.
- **Les identifiants sont fixes à la création.** L'identifiant de chaque ligne est dérivé de sa clé et écrit de la manière dont les propres exportations de CMT l'écrivent (comme identifiant d'enregistrement et comme champ de clé primaire), afin qu'un nouvel environnement obtienne les mêmes identifiants à chaque fois.
- **Les types d'aéronefs** proviennent de `nopspi_simulatoraircrafttype` dans acc, un par nom.
- **Les simulateurs** proviennent de `cr161_simulators` dans acc, un par ID TC. Un ID TC qui n'est pas un nombre (la valeur provisoire) n'est pas migré. L'exploitant est apparié à l'entreprise de la cible par identifiant, puis par nom ; aucune correspondance ou plusieurs correspondances le laissent vide. Le niveau de qualification et la fréquence d'évaluation conservent leur ordre (v1 `632980000 + n` devient `897630000 + n`). Une date de dernière certification dans le futur est laissée vide.
- **Tout ce qui est exclu ou vide** forme une ligne dans `issues.csv` (table, clé, type, détail).

  ```csv
  table,key,kind,detail
  simulators,"TC ID ABC",tc-id-not-numeric,"Not migrated: the TC ID is not a number."
  ```

| Type de problème | Signification |
|---|---|
| `tc-id-not-numeric` | Non migré ; le responsable lui attribue un simulateur réel ou Proposed. |
| `inactive-in-acc`, `duplicate-tc-id` | Non migré. |
| `no-operator`, `operator-not-in-target`, `operator-ambiguous` | Exploitant laissé vide. |
| `no-aircraft-type` | Type d'aéronef laissé vide. |
| `no-qualification-level`, `unknown-qualification-level` | Niveau laissé vide. |
| `no-frequency`, `unknown-frequency` | Fréquence laissée vide. |
| `no-date-last-certified`, `bad-date-last-certified`, `last-certified-in-future` | Date laissée vide. |

## Étape 2 : évaluations et entrées d'horaire

Conception et décisions : `notes/migration/evaluations.md`. Les évaluations proviennent du plan SharePoint par l'[importation de l'historique](/docs/fr/internal/nsep/operations/import-history/), et non des certifications de acc, qui ne fournissent que le NOIR ID.

1. **Lire SharePoint (lecture seule)** avec Microsoft Graph : la liste PlanFromApp et le suivi 2025 au format JSON, ainsi que le classeur de planification final de chaque année. Enregistrez-les dans `flows/out/migration/in/sharepoint/`.
2. **Exécuter l'importation de l'historique** avec la correspondance des initiales fournie par le responsable, ce qui écrit `report.md`, `evaluations.csv` et `entries.csv` dans `flows/out/migration/history/`.
3. **Exporter avec CMT (lecture seule) :** la cible avec `target-evaluations.xml` (ses utilisateurs et ses simulateurs), enregistrée sous `flows/out/migration/in/target-evaluations.zip` ; acc avec `acc-certifications.xml`, enregistrée sous `flows/out/migration/in/acc-certifications.zip`.
4. **Construire le paquet.**

   ```text
   pnpm migrate --step evaluations --history flows/out/migration/history `
     --target flows/out/migration/in/target-evaluations.zip --acc flows/out/migration/in/acc-certifications.zip --subset 5
   ```

   `--visits list:2994,list:3001` sélectionne des visites données au lieu de `--subset`. `--skip <visit ids>` exclut des visites qui figurent déjà dans la cible sous une autre clé, comme une évaluation créée par l'étape 3 à partir du Request Tracker (même simulateur, à un jour d'intervalle). Avant d'importer, comparez le paquet à chaque évaluation de la cible.

   Le planificateur d'une année ne donne que les visites de cette année jusqu'à aujourd'hui : les dates ultérieures proviennent de la liste PlanFromApp, parce qu'elles ont été déplacées (l'exemption de 2026). En 2026, les visites passées proviennent du planificateur du 2026-09-15.
5. **Désactiver** NSEP Evaluation completed, NSEP Evaluation schedule, NSEP Schedule entry moved et NSEP Schedule check dans la cible, **importer** avec CMT, vérifier, puis **les réactiver**. Les lignes importées ne doivent pas les démarrer : lors d'une réimportation, Evaluation completed écraserait les dates des simulateurs et ajouterait des évaluations.

:::caution
Chaque importation de cette étape, y compris une réexécution, s'effectue avec les quatre flux désactivés.
:::

| Règle | |
|---|---|
| Clés | L'identifiant d'une évaluation provient de son identifiant de visite (`list:<SharePoint item id>` pour la liste), sur lequel CMT effectue aussi l'appariement ; celui d'une entrée provient de l'identifiant de visite et de la personne, de sorte que les réimportations mettent à jour. |
| Simulateur | Trouvé par ID TC dans l'exportation cible ; une visite dont l'ID TC n'est pas un simulateur à cet endroit n'est pas migrée. |
| Statut | Les raisons de statut v2 ; Completed et Cancelled sont inactifs. Une évaluation Completed reçoit sa fin prévue comme date d'achèvement. |
| Entrées | De 08:00 à 17:00 heure de l'Est les jours de l'évaluation, stockées en UTC ; une personne introuvable dans la cible conserve le texte comme libellé. Le nom est l'évaluation, le premier jour et la personne : CMT apparie une ligne dont l'identifiant manque à la cible d'après son nom, et le nom de l'évaluation seul se répète entre les visites d'un même simulateur (le premier chargement complet avait déplacé 14 entrées sur d'autres visites ainsi). |
| NOIR ID | Tiré de la certification acc du même ID TC le même jour, sinon le même mois ; plusieurs valeurs le laissent vide. |

| Type de problème (étape 2) | Signification |
|---|---|
| `simulator-not-in-target`, `duplicate-visit`, `bad-planned-start` | Évaluation non migrée. |
| `unknown-type`, `unknown-status` | Recurrent ou Planned utilisé. |
| `bad-planned-end`, `bad-travel-days` | Valeur omise (fin = début). |
| `noir-ambiguous` | NOIR ID laissé vide. |
| `certification-not-matched` | Une certification acc ne correspond à aucune évaluation ; le responsable décide s'il en manque une. |
| `person-not-in-target`, `entry-without-person`, `duplicate-entry` | Personne de l'entrée laissée vide (texte conservé comme libellé), ou entrée non migrée. |

## Étape 3 : demandes provenant du Request Tracker

Conception : `notes/migration/requests.md`. Les lignes du suivi deviennent des demandes, avec leurs soumissions QTG et, lorsqu'elles ont une date de début d'évaluation, des évaluations ; c'est là que se trouvent les visites de 2026. Cette étape exige le schéma comprenant le statut de demande On hold, les types de demande Upgrade et Relocation ainsi que la colonne Priority level.

1. **Lire le suivi (lecture seule)** avec Microsoft Graph dans `flows/out/migration/in/sharepoint/requests.json`.
2. **Exporter la cible avec CMT** à l'aide de `target-evaluations.xml` (utilisateurs, simulateurs, entreprises).
3. **Construire le paquet.**

   ```text
   pnpm migrate --step requests --tracker flows/out/migration/in/sharepoint/requests.json `
     --target flows/out/migration/in/target-evaluations.zip --people flows/out/migration/in/people.json `
     --history flows/out/migration/history --subset 5
   ```

   `--people` associe les noms attribués du suivi à des courriels d'utilisateurs (le responsable le confirme) ; `--history` évite de créer deux fois une visite que le plan possède déjà.
4. **Désactiver** NSEP Request status, NSEP QTG review, NSEP Request share, NSEP Deadlines et les quatre flux de l'étape 2, **importer**, vérifier, puis **les réactiver**.

| Règle | |
|---|---|
| Clés | L'identifiant de la demande provient de l'identifiant d'élément du suivi (`tracker:<id>`), celui de la soumission QTG provient de la demande et de son numéro, celui de l'évaluation provient du même `tracker:<id>` que son identifiant de visite. |
| Simulateur | Le simulateur de la cible ayant cet ID TC, sinon un simulateur Proposed créé dans le même paquet (`NEW-TRK-<id>` lorsque l'ID TC est vide). |
| Statut et type | Comme dans la note de conception ; Delayed devient On hold, Completed est inactif. |
| Exploitant, promoteur, responsable | Appariés par nom (entreprises) ou via la correspondance des personnes (utilisateurs) ; sans correspondance, le texte est placé dans les détails. Un promoteur sans correspondance devient une nouvelle entreprise (le choix du responsable jusqu'à ce qu'une liste de clients existe). |
| Détails | Les notes du suivi, puis les valeurs pour lesquelles la v2 n'a pas de colonne (LOI acknowledged, LOC, folder link, serial, FAA ID, builder). |

## Types d'aéronefs OACI depuis Databricks (preuve de concept)

Les types d'aéronefs OACI proviennent du Registre d'immatriculation des aéronefs civils canadiens dans Databricks, et non de acc. Conception, constats et synchronisation automatisée à venir : `notes/inputs/aircraft-types-databricks.md`.

1. **Exporter (lecture seule).** Dans Databricks, exécutez la requête enregistrée **Aircraft Types** et téléchargez le résultat en CSV, enregistré sous `flows/out/migration/in/databricks/aircraft-types.csv`.
2. **Construire le paquet.**

   ```text
   pnpm migrate --step icao-types --register flows/out/migration/in/databricks/aircraft-types.csv `
     --out flows/out/migration/icao-types
   ```

   Une ligne de `nopspi_icaoaircrafttype` par indicatif de type OACI (556 en novembre 2026). Aucune exportation cible n'est nécessaire.
3. **Importer** avec CMT après le déploiement du schéma contenant la table. Aucun flux ne lit cette table, il n'est donc nécessaire de désactiver aucun flux.

| Règle | |
|---|---|
| Clé | L'indicatif, en majuscules : l'identifiant en découle et CMT effectue l'appariement dessus, de sorte que les réimportations mettent à jour. |
| Valeurs | Constructeur, catégorie, moteurs, type de moteur et catégorie de turbulence de sillage : la valeur la plus fréquente des lignes du type. Modèles, noms courants et certificats de type : les valeurs distinctes, triées, séparées par `; `. Le `null` de l'exportation équivaut à aucune valeur. |
| Problèmes | `list-cut` : une liste plus longue que sa colonne est tronquée. `no-designator` : lignes du registre sans indicatif, comptées. |

### Liaison des types d'aéronefs v1

Chaque type d'aéronef v1 pointe vers son type OACI (`nopspi_icaotypeid`). La correspondance est revue par le responsable dans `flows/lib/migration/data/aircraft-type-icao.csv` : une ligne par nom v1, avec l'indicatif, un indice de confiance (`sure`, `likely`, `check`, `generic`), le nombre de simulateurs utilisant le nom et une note.

1. Le responsable passe en revue les lignes `check` (et les lignes `likely`), définit l'indicatif et change la confiance à `sure`. Une ligne `generic` (un dispositif d'entraînement sans aéronef) conserve un indicatif vide.
2. `pnpm migrate --step type-mapping --out flows/out/migration/type-mapping` écrit le paquet : les types OACI absents du registre (E170, E190, E290, A20N, CRJ7, marqués « not in the Canadian register; added by hand »), puis les liens, appariés sur le nom du type d'aéronef. Les lignes `check` sont exclues et listées dans `issues.csv` (`mapping-to-check`).
3. Importez-le avec CMT après le paquet des types OACI.

## Exigences des QPS du TP 9685

Les exigences des QPS viennent de la source structurée des QPS, pas d'acc : le XML que `flows/qps.py source` écrit à partir du fichier Word du TP, avec les décisions du responsable du PNES appliquées (`notes/inputs/lead-tp9685-material.md`). La source et le fichier Word sont internes et restent hors du dépôt.

1. **Construire la source.** `uv run python flows/qps.py source --docx <fichier Word du TP 9685> --lead <classeur QPS du responsable> --edition 3 --tables all --decisions <classeur de révision rempli> --titles <titres proposés>` écrit le XML et son classeur de révision. Le dernier classeur révisé par le responsable suffit à reconstruire une source révisée : un titre gardé est celui qu'il montrait, un titre changé est le sien. `--titles` ne remplit que les titres qu'aucun classeur n'a encore tranchés. `--levels <classeur des niveaux des tableaux du responsable>` donne à chaque tableau ses niveaux (B2B : B; C3E et D3B : niveau 4, avec PT, ST, MT comme marques) et corrige les titres qui nomment un autre tableau; une exigence sans aucun des niveaux de son tableau les reçoit.
2. **Construire le paquet.**

   ```text
   pnpm migrate --step qps --source "TP9685 QPS Rev 3 source (all tables).xml" --out flows/out/migration/qps
     [--target flows/out/migration/in/qps.zip]
   ```

   La base de qualification de l'édition (TP 9685 Rev 3) et une ligne de `nopspi_qpsrequirement` par élément (4 157 pour la Rev 3), les parents avant les enfants. Un premier chargement n'a besoin d'aucune exportation de la cible. Pour charger une édition de nouveau, exporter d'abord la cible avec `target-qps.xml` (les lignes de l'édition et les éléments d'examen QTG) et la passer en `--target` : issues.csv liste alors ce que l'importation laissera derrière elle (voir Nouvelle importation ci-dessous).
3. **Importer** après la publication du schéma qui contient la table, avec CMT ou avec `pac data import --data <zip> --environment <url>` (et `pac data export --schemaFile <schéma> --dataFile <zip>` pour l'exportation de la cible). `pac data` n'existe que dans la version Windows (.NET Framework) de pac, comme celle qu'installe l'extension Power Platform Tools de VS Code, pas dans l'outil `pac` multiplateforme; il fait tourner CMT. Aucun flux ne lit cette table.
4. **Nettoyer** après une nouvelle importation : supprimer chaque `stale-row` et vider chaque `stale-value` d'issues.csv dans l'application.

| Règle | |
|---|---|
| Clé | L'édition et l'ID de l'élément : l'id vient des deux et CMT apparie sur l'ID de l'élément, donc une nouvelle importation d'une édition met à jour ses lignes. |
| Édition | Le nom `--edition` (par défaut `TP 9685 Rev 3`) avec un id fixe tiré du nom, norme TP 9685, édition tirée de la source. |
| Valeurs | Les titres avec leur source, les textes, les niveaux (`B (R), C`) et leur clé de filtre (`\|B\|C\|`), l'appendice et le genre tirés de l'id du tableau, si l'élément est une exigence (il énonce ce qu'il faut vérifier) ou un en-tête, l'entrée du TP et chaque correction avec son statut. |
| Problèmes | `no-title` : un élément que la source a laissé sans titre. Avec `--target` : `stale-row` (une ligne de l'édition que la source n'a plus, avec le nombre d'éléments d'examen QTG qui la visent) et `stale-value` (une colonne qui a une valeur dans la cible mais que la source laisse maintenant vide). |
| Nouvelle importation | CMT ajoute et met à jour mais ne supprime jamais, et le paquet omet les valeurs vides : une valeur devenue vide (un texte divisé en sous-éléments, une correction devenue inutile) garde son ancien contenu, et un ID d'élément que la source n'a plus reste une ligne. Le rapport `--target` liste les deux; déplacer les éléments d'examen QTG d'une ligne périmée avant de la supprimer. |

## Rattrapage : ce que lisent les vues de l'application

La revue de l'application du 2026-11-25 a révélé des pages vides parce que les étapes précédentes laissent vides des colonnes que les flux remplissent plus tard. Cette étape les remplit en une seule fois, comme le feraient les flux, à partir d'une seule exportation en lecture seule de la cible.

1. **Exporter la cible avec CMT** à l'aide de `target-backfill.xml` (simulateurs, demandes, soumissions QTG, évaluations, les bases de qualification v1, le paramètre de calendrier), enregistré sous `flows/out/migration/in/backfill.zip`.
2. **Construire le paquet.**

   ```text
   pnpm migrate --step backfill --target flows/out/migration/in/backfill.zip --out flows/out/migration/backfill
   ```

3. **Importer** avec CMT, avec les flux **activés**. Seule la date d'achèvement des évaluations démarre un flux : Evaluation completed ferme alors chacune d'elles, définit les dates de son simulateur, planifie la prochaine évaluation périodique et termine sa demande, comme lorsqu'un responsable saisit la date. Aucun flux ne réagit aux autres colonnes.

| Table | Ce qui est écrit |
|---|---|
| Base de qualification | Une ligne par nom v1 de `nopspi_qualbasis` : la norme (v1 `632980000 + n` devient v2 `897630000 + n`), l'édition et l'année (la valeur provisoire v1 `1033` laissée vide). Une ligne v1 sans norme est listée (`no-standard`). |
| Paramètre de calendrier | La ligne unique que lit la page Calendrier, avec les valeurs par défaut du schéma (planification provisoire, avertissements, mois, couleur par évaluation), uniquement lorsque la cible n'en a aucune. |
| Simulateur | Prochaine échéance d'évaluation = date de dernière certification + 6, 12 ou 24 mois selon la fréquence (12 lorsqu'elle est vide, listée comme `no-frequency`), comme le fait Evaluation completed. Uniquement celles qui sont vides. |
| Demande | Prochaine date d'échéance des demandes actives, selon la règle de Request status : date préliminaire (Waiting for QTG), échéance de révision de la soumission QTG ouverte (QTG review), date sur place (QTG accepted, Scheduled). Uniquement celles qui sont vides. Une demande sans exploitant reçoit l'exploitant de son simulateur (`backfill_links.py`) ; une demande dont le simulateur n'en a pas reste vide. |
| Évaluation | Terminée le (`Completed on`) = la fin prévue (ou le début) d'une évaluation active qui s'est terminée avant le jour où l'étape s'exécute et n'a pas de date d'achèvement. Le résultat reste vide, ce que le flux traite comme qualifié. |

## Pourquoi CMT

Les outils du projet lisent Dataverse uniquement ([accès et sécurité](/docs/fr/internal/guide/9-help/access-and-security/)). CMT laisse l'opération d'écriture entre les mains d'une personne, avec l'outil de Microsoft, en dev ou en test, et fournit les valeurs brutes (numéros de choix, identifiants de recherche, dates) que la sortie texte de pac ne donne pas.
