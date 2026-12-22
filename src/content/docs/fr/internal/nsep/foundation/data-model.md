---
title: "Modèle de données"
---

Les tables NSEP v2, écrites sous forme de code dans `schema/` avec le [DSL de schéma](/docs/fr/tools/libraries/power-kit/schema-dsl/)
(conception : `notes/design/overview.md`, sections 2, 3, 5 et 7). `pnpm schema:build` (ou `pnpm build`) les vérifie
et écrit `dist/schema.json` ; l'outil Schema as Code dans XrmToolBox pousse ce fichier vers un
environnement de développement ([Définir le schéma en code](/docs/fr/internal/guide/4-build/define-the-schema/)).

- **Solution** : `NSEPTables` (éditeur `Program_Integration`, préfixe `nopspi`), et non la solution `NSEP` des
  flux : autrement, une importation gérée du paquet ne contenant que les flux supprimerait les tables.
- **Libellés** : chaque table, colonne, choix et raison du statut possède un libellé en anglais et un libellé en français.
- **Valeurs de choix** : écrites 0, 1, 2… dans `schema/` et stockées sous forme 897630000, 897630001… (préfixe
  d'option 89763). Le code les lit par nom, par exemple `RequestType.NewSimulator.value`.
- **Dates** : date seule pour un jour (reçue le, dates d'échéance, terminée le, début prévu et fin prévue d'une
  évaluation, qui est planifiée en jours complets) ; date et heure locales de l'utilisateur pour un instant (début et fin
  d'une entrée d'horaire). La description de chaque colonne précise lequel s'applique.
- **Statut** : lorsqu'un enregistrement comporte des étapes, ce sont des raisons du statut, de sorte que les enregistrements
  terminés sont inactifs et disparaissent des vues actives. Dataverse conserve ses raisons intégrées Actif (1) et Inactif (2)
  à côté de celles ci-dessous ; les flux ne les définissent jamais, sauf Actif et Inactif sur un simulateur, où il s'agit
  des valeurs métier.

```mermaid
erDiagram
  nopspi_enterprises ||--o{ nopspi_simulator : "exploitant, commanditaire"
  nopspi_qualificationbasis |o--o{ nopspi_simulator : "base de qualification"
  nopspi_evaluationperiod |o--o{ nopspi_simulator : "période d'évaluation"
  nopspi_simulator ||--o{ nopspi_certificateextension : "simulateur (obligatoire)"
  nopspi_evaluationreport |o--o{ nopspi_certificateextension : "certificat"
  nopspi_aircrafttype |o--o{ nopspi_simulator : "type d'aéronef"
  nopspi_simulator ||--o{ nopspi_request : "simulateur (obligatoire)"
  nopspi_simulator ||--o{ nopspi_simulatorcontact : "simulateur (parent)"
  nopspi_enterprises |o--o{ nopspi_request : "exploitant, commanditaire"
  nopspi_request ||--o{ nopspi_qtgsubmission : "demande (parent)"
  nopspi_simulator ||--o{ nopspi_evaluation : "simulateur (obligatoire)"
  nopspi_request |o--o{ nopspi_evaluation : "demande"
  nopspi_evaluation ||--o{ nopspi_evaluationreport : "évaluation (obligatoire)"
  nopspi_request |o--o{ nopspi_gcformssubmission : "demande"
  nopspi_gcformsform ||--o{ nopspi_gcformssubmission : "formulaire (restreindre)"
  nopspi_gcformsform |o--o{ nopspi_gcformssynclog : "formulaire"
  nopspi_request ||--o{ nopspi_requestdocument : "demande (parent)"
  nopspi_request ||--o{ nopspi_requestmessage : "demande (parent)"
  nopspi_gcformssubmission |o--o{ nopspi_requestdocument : "soumission"
  nopspi_evaluation |o--o{ nopspi_scheduleentry : "évaluation"
  nopspi_evaluation |o--o{ nopspi_planchange : "évaluation"
  nopspi_scheduleentry |o--o{ nopspi_planchange : "entrée d'horaire"
  nopspi_servicestandard {
    choice nopspi_requesttype
    choice nopspi_deadline
    yesno nopspi_sla
    int nopspi_workingdays
  }
```

Les personnes (responsable, inspecteur, réviseur, la personne d'une entrée d'horaire) sont des colonnes de recherche
vers la table des utilisateurs Dataverse, `systemuser` ; elles sont omises du diagramme.

## Où se trouve le schéma

`schema/` contient un fichier par table, dans des dossiers classés par groupe. Une table qui nécessite plusieurs fichiers
dispose d'un dossier avec un `index.ts` (la table) et ses parties à côté ; les parties utilisées par plus d'une table vont
dans `shared/`. `project.ts` reste tout en haut : les outils le lisent.

```
schema/
  index.ts                 les tables, dans l'ordre de création, et les noms importés par le code
  project.ts               le projet : clé, identifiant, éditeur et solution
  shared/                  about, capabilities, choices, existing
  simulators/
    simulator/             index.ts (la table), profile.ts, technical.ts
    simulator-contact.ts
    aircraft-type.ts
    qualification-basis.ts
  requests/
    request/               index.ts (la table), intake.ts, outcome.ts, application.ts, eligibility.ts, eligibility-details.ts, eligibility-choices.ts
    qtg-submission.ts
    request-document.ts
    gcforms/
      form.ts
      submission/           index.ts (la table), status.ts
      sync-log/             index.ts (la table), counts.ts
    service-standard.ts
  evaluations/
    evaluation.ts
    evaluation-planning.ts
    evaluation-report.ts
    schedule-entry.ts
  calendar/
    choices.ts
    plan-change.ts
    calendar-setting.ts
```

Le module de tables des flux (`flows/lib/nsep/tables/`) reflète les mêmes groupes.

## Simulateur (`nopspi_simulator`)

Un appareil d'entraînement simulant le vol (FSTD). Il fusionne `cr161_simulatordevices` (le profil technique)
et `cr161_simulators` (le cycle de certification et la base de qualification) de la v1. Appartient à l'organisation.
Le suivi des modifications est activé : Dataverse devient la source de vérité pour les simulateurs lors de la mise en service,
et une phase ultérieure mettra à jour le registre initial des simulateurs à partir de la v2 en lisant ce qui a changé (l'identifiant TC est la clé partagée).

Raison du statut : **Actif** (intégré), **Proposé** (la réception crée un nouveau simulateur avec cette valeur),
**Suspendu volontairement**, sous l'état Actif ; **Inactif** (intégré).

| Colonne | Type | Obligatoire | Signification |
| --- | --- | --- | --- |
| `nopspi_tcid` | texte 20, principale | oui | Identifiant TC ; clé secondaire `nopspi_Simulator_tcId`, donc unique. Valeur temporaire `NEW-` + numéro de demande pour un nouveau simulateur envoyé sans identifiant (voir les règles ci-dessous) |
| `nopspi_name` | texte 200 | | Courte description, telle que l'exploitant et le type d'aéronef |
| `nopspi_operatorid` | recherche vers entreprise | recommandé | L'exploitant |
| `nopspi_sponsorid` | recherche vers entreprise | | Le commanditaire |
| `nopspi_aircrafttypeid` | recherche vers type d'aéronef | | Aéronef que l'appareil simule |
| `nopspi_manufacturer` | texte | | Fabricant du FSTD |
| `nopspi_manufacturerserial` | texte | | Identifiant ou numéro de série du fabricant |
| `nopspi_tcdesignator` | texte | | Indicatif de Transports Canada |
| `nopspi_qualificationlevel` | choix Niveau de qualification | | Niveau A à D, Niveau 1 à 7, MCC, IPC |
| `nopspi_qualificationbasisid` | recherche vers base de qualification | | Norme en vertu de laquelle l'appareil est qualifié |
| `nopspi_naaqualificationlevel` | texte | | Niveau attribué par l'autorité d'un autre pays |
| `nopspi_initialapprovaldate` | date seule | | Jour de la première approbation |
| `nopspi_datelastcertified` | date seule | | Jour de la dernière évaluation terminée |
| `nopspi_evaluationfrequency` | choix | | Tous les 6 mois, Tous les 12 mois, Tous les 24 mois (à confirmer ; proposé par l'ancien outil de suivi, pas encore confirmé) |
| `nopspi_nextevaluationdue` | date seule | | Jour d'échéance de la prochaine évaluation périodique : date de dernière certification + fréquence, stockée (et non une formule) et définie par le flux d'évaluation terminée |
| `nopspi_location`, `nopspi_street`, `nopspi_cityprovince`, `nopspi_postalcode`, `nopspi_country` | texte | | Emplacement et adresse de l'appareil |
| `nopspi_aerodynamicmodel`, `nopspi_enginedatarevision`, `nopspi_flightcontroldatarevision`, `nopspi_fmsmodel`, `nopspi_hostcomputer`, `nopspi_motionsystem`, `nopspi_primaryengine`, `nopspi_systemdisplay`, `nopspi_approach1`, `nopspi_approach2` | texte | | Profil technique |
| `nopspi_yearofmanufacture` | nombre entier 1950-2100 | | Année de fabrication de l'appareil (une année en texte dans la v1) |
| `nopspi_fadecversion`, `nopspi_avionicssuite`, `nopspi_avionicsstandardrevision`, `nopspi_primarythrust`, `nopspi_alternateengine`, `nopspi_alternateenginethrust`, `nopspi_visualgroundsegment`, `nopspi_efbclass`, `nopspi_gpsmodel`, `nopspi_projector`, `nopspi_imagegenerator`, `nopspi_controlloadingsystem` | texte 200 | | Profil technique du profil de qualification (FADEC, avionique, poussée, moteur de rechange, segment visuel au sol, EFB, GPS, projecteur, générateur d'images, système d'effort aux commandes) |
| `nopspi_operatorfstdid`, `nopspi_naafstdid`, `nopspi_naaname`, `nopspi_naaqualificationbasis`, `nopspi_tcpilottyperating`, `nopspi_alternatemeansofcompliance` | texte 200 | | Identifiants et approbations du profil de qualification : identifiants FSTD de l'exploitant et de la NAA, nom et base de la NAA, qualification de type de pilote TC, autre moyen de conformité |
| `nopspi_naarecurrentdue` | date seule | | Jour d'échéance de l'évaluation périodique de la NAA |
| `nopspi_airports`, `nopspi_additionalqualifications`, `nopspi_restrictions` | multiligne 4 000 | | En voie d'abandon : les listes sont des lignes de tables enfants (voir Listes du simulateur), un élément par ligne |

**Capacités** (`nopspi_capabilities`, choix multiple, vide par défaut) : les capacités pour lesquelles l'appareil est qualifié.
Ses options sont le choix global Capacité (`nopspi_capability`, 38 options, de CAT I à Fumée). La même colonne figure sur
le rapport d'évaluation, où elle contient les capacités que l'évaluation a confirmées. La valeur stockée est la liste des
numéros d'options, par exemple `897630000,897630003`. Les 38 colonnes Oui/Non de capacité (`nopspi_cati` à `nopspi_smoke`)
sont en voie d'abandon : le transfert de données `capabilities` les copie dans cette colonne, puis elles sont supprimées.
Elles fusionnent les champs texte `cr161_*txt` de `cr161_simulatordevices` de la v1 et les colonnes Oui/Non de
`nopspi_certificateandreport` ; HUD/HUG (un doublon de HUD/HGS), Exemption approval (qui n'est pas une capacité) et
Convertible (un texte du profil) ne sont pas des capacités.

Relations : des demandes et des évaluations pointent vers lui (la suppression d'un simulateur qui en possède est refusée).
Ses contacts sont ses enfants (supprimés avec lui).

## Listes du simulateur (tables enfants et Convertible en)

Les listes d'un simulateur sont des lignes de tables enfants, et non des mémos : une ligne par élément, supprimée avec le
simulateur. Les anciennes colonnes de texte (`nopspi_airports`, `nopspi_additionalqualifications`, `nopspi_restrictions`
et `nopspi_convertible`) sont en voie d'abandon ; le transfert de données `simulator-lists` les copie dans ces lignes et
ces liens.

| Table | Signification | Colonnes |
| --- | --- | --- |
| `nopspi_simulatorairport` | Un aéroport où l'appareil est utilisé (Aéroport du simulateur) | `nopspi_name` (principale), `nopspi_icaocode`, `nopspi_simulatorid` (parentale) |
| `nopspi_simulatorqualification` | Une qualification supplémentaire (Qualification supplémentaire) | `nopspi_name` (principale), `nopspi_simulatorid` (parentale) |
| `nopspi_simulatorrestriction` | Une restriction visant l'appareil (Restriction) | `nopspi_name` (principale), `nopspi_details`, `nopspi_simulatorid` (parentale) |

**Convertible en** (`nopspi_simulator_aircrafttype_convertible`) est une relation plusieurs-à-plusieurs entre les
simulateurs et les types d'aéronefs : les types d'aéronefs vers lesquels un simulateur se convertit. Elle remplace le
texte `nopspi_convertible` du profil.

## Personne-ressource du simulateur (`nopspi_simulatorcontact`)

Une personne à contacter au sujet d'un simulateur, dans un rôle donné. Remplace les six groupes de personnes-ressources du
profil de qualification de la v1 (quatre colonnes chacun, sur la ligne de l'appareil). Appartient à l'utilisateur.

Le rôle est l'un des six suivants, avec une personne-ressource par rôle et par simulateur : Direction de l'exploitant,
Technique de l'exploitant, Représentant TC de l'exploitant, Direction du commanditaire, Technique du commanditaire,
Représentant TC du commanditaire.

| Colonne | Type | Obligatoire | Signification |
| --- | --- | --- | --- |
| `nopspi_name` | texte 200, principale | oui | Nom de la personne-ressource |
| `nopspi_simulatorid` | recherche vers simulateur, parentale | oui | L'appareil ; la personne-ressource est supprimée avec lui |
| `nopspi_role` | choix Rôle | oui | Le rôle que la personne joue pour le simulateur |
| `nopspi_title` | texte 200 | | Titre du poste |
| `nopspi_phone` | texte 50, téléphone | | Numéro de téléphone |
| `nopspi_email` | texte 200, courriel | | Adresse courriel |

La clé secondaire `nopspi_SimulatorContact_simulatorRole` (simulateur + rôle) impose une seule personne-ressource par rôle
et par simulateur.

## Type d'aéronef (`nopspi_aircrafttype`)

Type d'aéronef qu'un simulateur représente, dans une seule table pour deux sources (décision 28). Appartient à l'organisation.

La colonne `nopspi_source` (choix) indique d'où vient une ligne :

- **Registre** : chargée du Registre des aéronefs civils canadiens par la synchronisation du registre. Créée et mise à
  jour seulement par la synchronisation, jamais à la main ; un type qui quitte le registre est rendu inactif, et non
  supprimé. La synchronisation attend l'accès en lecture au registre accordé par l'équipe EBIDA ; d'ici là, la liste est
  chargée à la main depuis la requête du registre.
- **Manuel** : un type générique, provisoire ou nouveau ajouté par l'équipe (valeur par défaut). La synchronisation ne le
  modifie jamais. Seuls les rôles Responsable NSEP et Intégration NSEP créent et modifient les lignes manuelles ; tout le
  monde peut lire la table.

Les colonnes du registre contiennent les données du registre pour une ligne de type Registre. Un type porte son nom
complet (fabricant, modèle, série, nom courant), sans les mots de remplissage du registre.

| Colonne | Type | Obligatoire | Signification |
| --- | --- | --- | --- |
| `nopspi_name` | texte 100, principale | oui | Nom du type ; clé secondaire `nopspi_AircraftType_name`, donc unique (la réception et la migration font la correspondance dessus) |
| `nopspi_source` | choix Source | oui | Registre (créée par la synchronisation) ou Manuel (ajoutée par l'équipe) ; Manuel par défaut |
| `nopspi_icaodesignator` | texte 10 | non | Indicatif de type d'aéronef OACI, tel que B738 (du registre) |
| `nopspi_manufacturer` | texte 200 | non | Le constructeur du type |
| `nopspi_models` | multiligne 4 000 | non | Constructeur, modèle et série de chaque ligne du registre, séparés par `; ` |
| `nopspi_popularnames` | texte 1 000 | non | Noms courants, tels que DASH 8 Q400 |
| `nopspi_category` | texte 50 | non | Aéronef à voilure fixe, giravion ou aérostat |
| `nopspi_engines` | texte 10 | non | Nombre de moteurs |
| `nopspi_enginetype` | texte 50 | non | Type de moteur |
| `nopspi_wakecategory` | texte 50 | non | Catégorie de turbulence de sillage OACI |
| `nopspi_typecertificates` | texte 1 000 | non | Numéros de certificat de type canadien, séparés par `; ` |
| `nopspi_refreshedon` | date seule | non | Jour du dernier chargement des colonnes du registre |
| `nopspi_icaotypeid` | recherche vers type d'aéronef OACI | non | En voie d'abandon : les colonnes du registre sont maintenant sur cette table. Conservée jusqu'à ce que le transfert de données des types d'aéronefs l'ait lue |

Relations : des simulateurs pointent vers lui (la suppression d'un type utilisé par un simulateur est refusée). Les
simulateurs se convertissent vers des types d'aéronefs par la relation Convertible en (voir Listes du simulateur).

## Type d'aéronef OACI (`nopspi_icaoaircrafttype`)

En voie d'abandon (décision 28) : les colonnes du registre de chaque type OACI sont maintenant sur le type d'aéronef
lui-même. La table est conservée jusqu'à ce que le transfert de données `aircraft-types` les ait copiées, puis elle est
supprimée avec sa recherche. Elle a été chargée du Registre d'immatriculation des aéronefs civils canadiens depuis
Databricks (preuve de concept : `notes/inputs/aircraft-types-databricks.md` ; le chargement est dans [la page sur la migration](/docs/fr/internal/nsep/operations/migration/)). Appartient à l'organisation.

| Colonne | Type | Obligatoire | Signification |
| --- | --- | --- | --- |
| `nopspi_designator` | texte 10, principale | oui | Indicatif de type OACI, tel que B738 ; clé secondaire, donc unique |
| `nopspi_manufacturer` | texte 200 | non | Le constructeur indiqué par la majorité des lignes du registre pour ce type |
| `nopspi_models` | multiligne 4 000 | non | Constructeur, modèle et série de chaque ligne du registre, séparés par `; ` |
| `nopspi_popularnames` | texte 1 000 | non | Noms courants, tels que DASH 8 Q400 |
| `nopspi_category` | texte 50 | non | Aéronef à voilure fixe, giravion ou aérostat |
| `nopspi_engines` | texte 10 | non | Nombre de moteurs |
| `nopspi_enginetype` | texte 50 | non | Type de moteur |
| `nopspi_wakecategory` | texte 50 | non | Catégorie de turbulence de sillage OACI |
| `nopspi_typecertificates` | texte 1 000 | non | Numéros de certificat de type canadien, séparés par `; ` |
| `nopspi_refreshedon` | date seule | non | Jour du dernier chargement de la ligne depuis Databricks |

## Base de qualification (`nopspi_qualificationbasis`)

Norme de qualification et édition en vertu desquelles un simulateur est qualifié. Données de référence, migrées depuis
`nopspi_qualbasis` de la v1 (69 lignes, l'année 1033 corrigée). Appartient à l'organisation.

| Colonne | Type | Obligatoire | Signification |
| --- | --- | --- | --- |
| `nopspi_name` | texte 200, principale | oui | Titre affiché sur le simulateur |
| `nopspi_standard` | choix | | TP 9685 (TCCA), 14 CFR Part 60 (FAA), AC 120 (FAA), CS-FSTD (EASA), JAR-FSTD (JAA/EASA), Autre |
| `nopspi_issue` | texte 50 | | Édition ou révision |
| `nopspi_year` | nombre entier 1950-2100 | | Année de publication de l'édition |

Relations : les simulateurs pointent vers elle ; les exigences des QPS pointent vers l'édition du TP 9685 dont elles
font partie.

## Exigence des QPS (`nopspi_qpsrequirement`)

Un élément d'un tableau des QPS du TP 9685 : une section, un en-tête, une exigence ou un essai objectif, tiré de la
source structurée des QPS (`flows/qps.py source`, révisée par le responsable du PNES). Les éléments forment un arbre
(`nopspi_parentid`), à la manière du XML de Justice Laws des règlements. Chargés avec `pnpm migrate --step qps`
([migration](/docs/fr/internal/nsep/operations/migration/)) ; en lecture seule dans l'application. Appartient à l'organisation.

| Colonne | Type | Obligatoire | Signification |
| --- | --- | --- | --- |
| `nopspi_itemid` | texte 50, principale | oui | Le tableau et le numéro, par exemple `A2A-1.b.4` (un point d'une liste : `A3A-3.b.4(i)`) ; clé secondaire avec l'édition |
| `nopspi_editionid` | recherche vers base de qualification | oui | L'édition du TP 9685, par exemple TP 9685 Rev 3 |
| `nopspi_qpstable` | texte 10 | | Le tableau des QPS, par exemple A2A (une partie numérotée de nouveau à partir de 1 est `D1B-2`) |
| `nopspi_appendix` | choix (appendice des QPS) | | Le dispositif et l'aéronef du tableau (A à F) |
| `nopspi_kind` | choix | | Exigences générales, Essais objectifs, Fonctions et essais subjectifs |
| `nopspi_label` | texte 50 | | Le numéro de l'élément, unique parmi ses voisins, par exemple 1.b.4 |
| `nopspi_parentid` | recherche vers exigence des QPS | | L'élément sous lequel il se trouve |
| `nopspi_title` | texte 400 | | Le titre court (note marginale) |
| `nopspi_titlesource` | choix | | TP, Responsable, Autre tableau, Proposé, Ébauche |
| `nopspi_text`, `nopspi_testdetails`, `nopspi_tolerance`, `nopspi_conditions`, `nopspi_notes` | multiligne 10 000 | | Les textes de l'élément, comme dans le TP |
| `nopspi_levels` | texte 200 | | Les niveaux visés, une marque après son niveau : `B (R), C, D` |
| `nopspi_levelskey` | texte 100 | | Les niveaux entre barres, `\|B\|C\|D\|`, pour filtrer par niveau |
| `nopspi_soc`, `nopspi_heading`, `nopspi_reserved` | oui/non | | Un énoncé de conformité est requis ; une section, catégorie ou un en-tête qui ne fait que regrouper ; un numéro réservé |
| `nopspi_requirement` | oui/non | | L'élément énonce ce qu'il faut vérifier ; le contraire d'en-tête (un numéro réservé n'est ni l'un ni l'autre). La liste d'examen liste ceux-ci |
| `nopspi_depth`, `nopspi_order` | nombre entier | | 1 pour une section, 2 pour 1.a… ; la place de l'élément dans son tableau |
| `nopspi_tpentry`, `nopspi_correction` | texte 400, texte 400 | | L'entrée imprimée dans le TP (un numéro ou un titre), et comment la source l'a corrigée (avec la décision du responsable) |

## Période d'évaluation (`nopspi_evaluationperiod`)

Règle indiquant la fréquence de réévaluation d'un simulateur : RAC 606.03, exemption nationale, entente BASA SIP ou
exemption pour un appareil donné (décision 26 ; [Périodes d'évaluation](/docs/fr/internal/nsep/lifecycle/evaluation-periods/)). Appartient à l'organisation,
avec notes pour le document signé. Un simulateur pointe vers une ligne (`nopspi_evaluationperiodid`) et conserve la date d'expiration de l'autorité
étrangère dans `nopspi_foreignvalidto`.

| Colonne | Type | Obligatoire | Signification |
| --- | --- | --- | --- |
| `nopspi_name` | texte 200, principale | oui | Affiché sur le simulateur |
| `nopspi_reference` | texte 100 | oui | RAC 606.03, NCR-024-2026, FAA BASA SIP |
| `nopspi_scope` | choix | oui | Tous les appareils de son genre, Un seul appareil |
| `nopspi_devicekind` | choix | oui | Simulateur de vol, Appareil d'entraînement au vol, Tout appareil |
| `nopspi_rule` | choix | oui | Mois après l'évaluation, Expiration de l'autorité étrangère |
| `nopspi_months` | nombre entier 1-120 | | Mois entre les évaluations |
| `nopspi_effectivefrom`, `nopspi_effectiveto` | date seule | | Période d'application de la règle |
| `nopspi_standard` | Oui/Non | | La période attribuée à un nouveau simulateur de son genre |
| `nopspi_reason` | mémo 4 000 | | Motif et conditions |

## Prolongation de certificat (`nopspi_certificateextension`)

Lettre de prolongation ou d'exemption sur le certificat d'un simulateur ; le flux de prolongation de certificat déplace la
prochaine évaluation prévue du simulateur et la date de validité du rapport lorsqu'elle est ultérieure. Appartient à l'utilisateur, avec notes pour la lettre.

| Colonne | Type | Obligatoire | Signification |
| --- | --- | --- | --- |
| `nopspi_name` | texte 100, principale | oui | Numéro de la lettre |
| `nopspi_kind` | choix | oui | Prolongation, Exemption |
| `nopspi_simulatorid` | recherche vers simulateur (restreindre) | oui | Le simulateur |
| `nopspi_evaluationreportid` | recherche vers rapport d'évaluation (restreindre) | | Le certificat prolongé |
| `nopspi_grantedon` | date seule | | Jour de signature de la lettre |
| `nopspi_validtobefore` | date seule | | La date avant la lettre (remplie par le flux) |
| `nopspi_validto` | date seule | oui | Le nouveau dernier jour en vigueur |
| `nopspi_reason` | mémo 4 000 | | Motif de l'octroi |

## Entreprise (`nopspi_enterprises`, existante)

Organisation exploitante ou commanditaire. Détenue par la solution NOIR (SurveillancePlanningandTracking) :
le schéma la déclare comme une table existante (`existingTable`, clé primaire `nopspi_enterprisesid`, jeu
d'entités `nopspi_enterpriseses`) et ne fait que pointer des recherches vers elle ; il ne la crée ni ne la modifie jamais. NOIR doit
être installée partout où NSEP l'est (décision ouverte 8 de la conception).

## Demande (`nopspi_request`)

Une demande adressée à NSEP. Fusionne `cr161_nseprequests` et `cr161_newsimulatorevaluationrequest` de la v1 ; aucune
donnée migrée. Appartient à l'utilisateur.

Raison du statut (conception, section 3), définie par les flux request-status et qtg-review :

| Statut | État | Valeur |
| --- | --- | --- |
| Reçue | Actif | 897630000 |
| En attente de QTG | Actif | 897630001 |
| Révision QTG | Actif | 897630002 |
| Modifications requises | Actif | 897630003 |
| QTG accepté | Actif | 897630004 |
| Planifiée | Actif | 897630005 |
| Renseignements requis | Actif | 897630009 |
| En attente | Actif | 897630010 |
| Terminée | Inactif | 897630006 |
| Rejetée | Inactif | 897630007 |
| Retirée | Inactif | 897630008 |

| Colonne | Type | Obligatoire | Signification |
| --- | --- | --- | --- |
| `nopspi_number` | texte 20, principale, numérotation automatique `NSEP-{SEQNUM:5}` | | Numéro de demande, attribué par Dataverse à la création |
| `nopspi_type` | choix Type de demande | oui | Nouveau simulateur, Périodique, Modification, Suspension volontaire, Rétablissement, Mise à niveau, Relocalisation |
| `nopspi_simulatorid` | recherche vers simulateur | oui | L'appareil ; la réception crée un simulateur Proposé pour un nouveau simulateur |
| `nopspi_operatorid` | recherche vers entreprise | recommandé | L'exploitant qui présente la demande |
| `nopspi_contactname` | texte 200 | | Personne à qui écrire |
| `nopspi_contactemail` | texte 200, courriel | | Reçoit l'accusé de réception |
| `nopspi_contactphone` | texte 50, téléphone | | Numéro de téléphone de la personne-ressource |
| `nopspi_sla` | Oui/Non | | L'exploitant possède une entente de niveau de service (SLA) |
| `nopspi_receivedon` | date seule | oui | Jour d'arrivée de la demande |
| `nopspi_leadid` | recherche vers utilisateur | | Responsable NSEP attitré |
| `nopspi_inspectorid` | recherche vers utilisateur | | Inspecteur affecté par le responsable |
| `nopspi_preliminaryevaluationdate` | date seule | | Définie lorsque le responsable accepte la demande |
| `nopspi_onsitedate` | date seule | | Jour de début de l'évaluation sur place |
| `nopspi_nextduedate` | date seule | | Le prochain jour où une action est due sur la demande, défini par les flux, jamais à la main (la vue En retard la lit) |
| `nopspi_details` | multiligne 10 000 | | Ce que l'exploitant demande |
| `nopspi_requestform` | fichier | | En voie d'abandon : les fichiers sont des documents de demande. Le fichier reçu par la réception |
| `nopspi_sladocument` | fichier | | En voie d'abandon : les fichiers sont des documents de demande. L'entente signée |
| `nopspi_refunddue` | Oui/Non | | Remboursement de 50 % dû après cinq révisions QTG |
| `nopspi_paymentconfirmedon` | date seule | | Jour de confirmation du paiement |
| `nopspi_receiptnumber` | texte 50 | | Le numéro de reçu du paiement, tel que fourni par les finances ; saisi par le personnel du PNES |
| `nopspi_invoicetype` | choix (local) | | Ce que la facture couvre : Frais de demande (897630000), Recouvrement des coûts (897630001), Remboursement (897630002) |
| `nopspi_rejectionreason` | choix (local) | | Révisions QTG épuisées (897630000), Inspection non concluante (897630001), Autre (897630002) |
| `nopspi_intakeissues` | multiligne 10 000 | | Écrit par la réception : une ligne par vérification échouée (conception, section 4) ; lu par le responsable ; vide lorsque chaque vérification a réussi |
| `nopspi_requestedevaluationdate` | date seule | | Jour demandé par l'exploitant |
| `nopspi_priority` | choix | | Régulière, Accélérée |
| `nopspi_prioritylevel` | choix | | Classement du responsable : 1 (plus urgent), 2, 3, 4, S/O lorsqu'il ne s'applique pas |
| `nopspi_sponsorid` | recherche vers entreprise | | Le commanditaire nommé dans la lettre d'intention |
| `nopspi_affectstraining` | Oui/Non | | Le changement touche la formation et les vérifications des pilotes |
| `nopspi_trainingchanges` | multiligne 4 000 | | Façon dont la formation et les vérifications changent |
| `nopspi_impactsmqtg` | Oui/Non | | Le changement a une incidence sur le MQTG |
| `nopspi_dynamicschanges` | Oui/Non | | Le changement modifie la dynamique en vol ou au sol |
| `nopspi_modificationdescription` | multiligne 4 000 | | Description de la modification ou de la mise à jour |
| `nopspi_typerating` | texte 100 | | Qualification de type d'aéronef associée |
| `nopspi_authorityid` | texte 100 | | Identifiant de l'appareil auprès de l'autorité locale ou étrangère |
| `nopspi_approvalauthority` | texte 200 | | Autorité d'approbation opérationnelle de TCCA |
| `nopspi_evaluationroute` | choix (local) | | Canada, Étranger, BASA SIP : choisit les documents demandés par les courriels ; vide équivaut à Canada |
| `nopspi_deviceuse` | choix (local) | | Programme de formation approuvé, Location sans équipage seulement, Autres fins (recouvrement des coûts) |
| `nopspi_qtgcommitment` | choix (local) | | Lieu d'exécution des essais QTG : Usine (45 jours avant) ou Sur place (30 jours avant) |
| `nopspi_qtgpresentation` | choix (local) | | Présentation des essais du QTG : Essais manuels, Essais automatiques |
| `nopspi_costrecoverycontact` | multiligne 2 000 | | Évaluation à l'étranger : qui signe et paie le formulaire de recouvrement des coûts (entreprise, nom, poste, adresse, courriel, téléphone) |
| `nopspi_amcrequested` | multiligne 4 000 | | L'autre moyen de conformité demandé par l'exploitant |
| `nopspi_airportscenes` | multiligne 4 000 | | BASA SIP : les scènes d'aéroports canadiens que l'appareil utilisera |
| `nopspi_canadiancompanies` | multiligne 4 000 | | BASA SIP : les entreprises canadiennes qui utiliseront l'appareil |
| `nopspi_applicantlegalname` | texte 200 | | Admissibilité initiale : nom légal du demandeur soumettant la lettre d'intention |
| `nopspi_applicanttype` | choix (local) | | Forme juridique : Société (897630000), Société de personnes, Particulier, Entité gouvernementale, Autre organisation légalement reconnue (897630004) |
| `nopspi_applicantisoperator`, `nopspi_applicantissponsor` | Oui/Non | | Si le demandeur sera l'exploitant nommé sur le certificat du FSTD ; s'il agira comme commanditaire |
| `nopspi_eligibilitycertificate` | choix (local) | | Certificat détenu ou demande active en vertu du TP 9685 rév. 3, par. 2.6 : Certificat d'exploitant privé (RAC partie VI) (897630000), Certificat d'exploitation aérienne (RAC partie VII), Certificat d'exploitation d'unité de formation au pilotage (RAC partie IV), Certificat d'ATO canadien (RAC partie IV), Certificat d'ATO étranger équivalent, Participant au projet pilote d'ATO de Transports Canada, Certification d'organisme de formation de qualification de type, Aucune de ces réponses (897630007) |
| `nopspi_approvedtrainingprogram`, `nopspi_trainingprogram` | Oui/Non ; multiligne 2 000 | | Si le FSTD est destiné à un programme de formation au pilotage approuvé par TC ; programme et autorité d'approbation indiqués |
| `nopspi_useflightcrewtraining`, `nopspi_usepilotproficiencycheck`, `nopspi_useskillsassessment`, `nopspi_uselicenceissuance`, `nopspi_usetyperatingendorsement`, `nopspi_userecencyactivity`, `nopspi_useothercreditactivity` | Oui/Non | | Utilisations réglementaires aux fins de crédit selon le RAC (formation de l'équipage de vol, contrôle de compétence pilote, évaluation des compétences, délivrance de licences, annotation de qualification de type, mise à jour ou qualification, autre crédit RAC parties IV, VI ou VII) |
| `nopspi_qpsappendix` | choix (appendice des QPS) | | Chapitre et appendice QPS du TP 9685 demandés (A à F) |
| `nopspi_currentqpsproposed`, `nopspi_deviationoramcrequested` | Oui/Non | | QPS applicable actuel proposé ; dérogation ou moyen de conformité alternatif demandé |
| `nopspi_managementrepresentative` | texte 200 | | Nom et poste du représentant de la direction du commanditaire |
| `nopspi_qtgincludesobjectivetests`, `nopspi_independentvalidationdata`, `nopspi_operationstaskscompleted`, `nopspi_designatedpilotsqualified` | Oui/Non | | Le QTG comprend les essais objectifs ; données de validation indépendantes proposées ; tâches opérationnelles accomplies ; pilotes désignés qualifiés |
| `nopspi_supportsrecurrentcycle`, `nopspi_recurrentresourcesready`, `nopspi_pathwayconfirmedwithnsep`, `nopspi_declarationconfirmed` | Oui/Non | | Peut soutenir le cycle périodique (6/12 mois) ; ressources disponibles ; voie réglementaire confirmée avec le PNES ; déclaration confirmée |
| `nopspi_ownershipandauthority`, `nopspi_certificateappstatus`, `nopspi_foreigncertificatedetails`, `nopspi_qtgvalidationnotes`, `nopspi_foreignacceptancescope` | multiligne 4 000 | | Précisions conditionnelles : propriété et autorité opérationnelle ; statut de la demande de certificat ; détails du certificat d'ATO étranger ; notes sur la validation du QTG ; portée de l'acceptation étrangère ou BASA/SIP |
| `nopspi_otherapplicanttypedetails` | multiligne 2 000 | | Précisions lorsque le type de demandeur est Autre organisation légalement reconnue : forme juridique et enregistrement légal |

À partir de `nopspi_requestedevaluationdate`, les colonnes représentent les réponses de la lettre d'intention propres à la
demande (le formulaire : `notes/intake/form-spec.md`) : la décision 27 a ajouté les réponses sur la demande
(`nopspi_evaluationroute` à `nopspi_canadiancompanies`), et la décision 39 a ajouté les 32 colonnes d'admissibilité
initiale pour la branche **Nouveau simulateur** (`nopspi_applicantlegalname` à `nopspi_otherapplicanttypedetails`). Les
réponses qui décrivent l'appareil (type d'aéronef, fabricant, type et niveau, emplacement, norme de qualification) ne sont
pas copiées sur la demande : la réception les inscrit sur un nouveau simulateur Proposé et, pour un simulateur connu,
énumère les différences dans Problèmes de réception (`nopspi_intakeissues`).

Les 32 colonnes d'admissibilité initiale (`nopspi_applicantlegalname` à `nopspi_otherapplicanttypedetails`) sont en voie
d'abandon : les réponses se trouvent, à raison d'une ligne par demande, dans [Admissibilité de la demande](#admissibilité-de-la-demande-nopspi_requesteligibility)
(décision 47). Les deux colonnes de fichier de la demande (`nopspi_requestform` et `nopspi_sladocument`) sont aussi en voie
d'abandon : les fichiers sont des [documents de demande](#document-de-demande-nopspi_requestdocument).

Relations : les soumissions QTG, les documents de demande et les messages de demande sont ses enfants ; des évaluations
peuvent pointer vers elle. Sa ligne d'admissibilité est son enfant (une ligne par demande).

## Admissibilité de la demande (`nopspi_requesteligibility`)

Les 32 réponses d'admissibilité initiale (réponses 41 à 72) d'une demande de nouveau simulateur, dans leur propre table
(décision 47). Une ligne par demande : une enfant 1:1 avec une recherche parentale obligatoire `nopspi_requestid` (la
suppression de la demande supprime sa ligne), et une clé secondaire sur cette recherche, de sorte qu'une seconde ligne
pour une même demande est refusée. La réception écrit la ligne après avoir créé la demande, lorsque la demande est pour
un nouveau simulateur ou lorsqu'une des réponses est donnée. Les colonnes gardent les noms et les types qu'avait la
demande (mêmes descriptions), afin que le formulaire et les rapports les lisent sous les mêmes noms. Appartient à l'utilisateur.

| Colonne | Type | Obligatoire | Signification |
| --- | --- | --- | --- |
| `nopspi_name` | texte 20, principale | | Numéro, attribué par Dataverse à la création (ELIG-00001) |
| `nopspi_requestid` | recherche vers demande, parentale | oui | La demande à laquelle appartiennent les réponses ; une ligne par demande |

Les autres colonnes sont les 32 réponses, avec les noms et les types qu'avait la demande (la même liste que plus haut,
de `nopspi_applicantlegalname` à `nopspi_otherapplicanttypedetails`). Une clé secondaire sur la recherche de demande
assure une seule ligne par demande.

La décision 32 se lit maintenant ainsi : chaque question a une colonne sur sa table de réponses (la demande, ou
l'admissibilité de la demande pour les réponses d'admissibilité initiale). Le transfert de données `eligibility` copie
les valeurs existantes de la demande dans les lignes.

Relations : les soumissions QTG sont ses enfants ; des évaluations peuvent pointer vers elle.

## Soumission QTG (`nopspi_qtgsubmission`)

Un QTG soumis pour une demande, et sa révision. Remplace le compteur de révisions de la v1, `cr161_temp`, les
dates extraites des approbations et les cinq emplacements de fichiers MQTG. Appartient à l'utilisateur.

| Colonne | Type | Obligatoire | Signification |
| --- | --- | --- | --- |
| `nopspi_name` | texte 100, principale | | Définie par le flux qtg-review : numéro de demande et numéro de soumission |
| `nopspi_requestid` | recherche vers demande, parentale | oui | La demande ; la soumission est supprimée, partagée et attribuée avec elle |
| `nopspi_number` | nombre entier 1-99 | oui | 1, 2, 3… ; clé secondaire `nopspi_QtgSubmission_requestNumber` (demande + numéro) |
| `nopspi_receivedon` | date seule | oui | Jour d'arrivée du QTG |
| `nopspi_reviewdue` | date seule | | Jour limite de la révision, selon la norme de service |
| `nopspi_reviewerid` | recherche vers utilisateur | | Personne qui le révise |
| `nopspi_outcome` | choix | | Accepté, Modifications requises ; vide tant que la révision est ouverte |
| `nopspi_decidedon` | date seule | | Jour où le résultat a été défini (pour les jours en pause) |
| `nopspi_comments` | multiligne 10 000 | | Commentaires du réviseur |
| `nopspi_appendix` | choix (appendice des QPS) | | L'appendice du TP 9685 que la révision vérifie (A à F) ; le bouton de la liste le définit d'après le simulateur |
| `nopspi_file` | fichier, jusqu'à 1 Go | | Le QTG tel que soumis |

Relations : ses éléments d'examen du QTG sont ses enfants (la liste de la révision).

## Élément d'examen du QTG (`nopspi_qtgreviewitem`)

Un essai objectif des QPS vérifié lors de la révision d'une soumission QTG. Le bouton **Créer la liste d'examen** de
la soumission en ajoute un par essai de son appendice au niveau de son simulateur
([révision du QTG](/docs/fr/internal/nsep/lifecycle/qtg-review/)) ; ensemble, ils forment la matrice de conformité de la
révision. Appartient à l'utilisateur.

| Colonne | Type | Obligatoire | Signification |
| --- | --- | --- | --- |
| `nopspi_name` | texte 450, principale | | L'ID et le titre de l'élément, par exemple `A2A-1.b.4 Normal take-off` ; défini par le bouton |
| `nopspi_submissionid` | recherche vers soumission QTG, parentale | oui | La soumission révisée |
| `nopspi_requirementid` | recherche vers exigence des QPS, restreinte | oui | L'essai vérifié ; clé secondaire avec la soumission, pour qu'un essai n'y figure qu'une fois |
| `nopspi_status` | choix | | Conforme, Conforme avec observation, Non conforme ou preuve insuffisante, Sans objet ; vide jusqu'à l'examen |
| `nopspi_qtgreference` | texte 200 | | Où le QTG présente l'essai (section, page) |
| `nopspi_evidence` | multiligne 4 000 | | Ce que présente le QTG |
| `nopspi_finding` | multiligne 4 000 | | Ce qui manque ou est incorrect, pour l'exploitant |
| `nopspi_order` | nombre entier | | La place de l'essai dans son tableau des QPS, pour trier la liste |

## Formulaire Formulaires GC (`nopspi_gcformsform`)

Le registre des formulaires de Formulaires GC que lit la fonction de synchronisation : une ligne par formulaire, tenue par l'équipe Program
Integration. Appartient à l'organisation.

Les tables Formulaires GC et les documents de demande sont écrits par la fonction de synchronisation Formulaires GC
(`functions/gcforms-sync/`, à venir) ; le flux intake-gcforms définit uniquement la demande associée à un document. La fonction écrit les informations de clé qu'elle lit
dans les étiquettes du secret Key Vault et les résultats de ses exécutions ; elle ne stocke jamais ici de clé ni de réponse.

| Colonne | Type | Obligatoire | Signification |
| --- | --- | --- | --- |
| `nopspi_name` | texte 200, principale | | Le nom du formulaire pour l'équipe |
| `nopspi_formid` | texte 100 | oui | L'identifiant de formulaire Formulaires GC ; clé secondaire `nopspi_GcFormsForm_formId`, donc une ligne par formulaire |
| `nopspi_titleen`, `nopspi_titlefr` | texte 400 | | Le titre du formulaire dans chaque langue, tel que Formulaires GC l'affiche |
| `nopspi_keyvaultsecretname` | texte 127 | oui | Nom du secret Key Vault qui contient la clé API du formulaire ; jamais la clé elle-même |
| `nopspi_active` | Oui/Non, Oui par défaut | | La fonction lit uniquement les formulaires actifs ; l'équipe Program Integration le règle |
| `nopspi_keyid` | texte 100 | | Écrit par la fonction à partir des étiquettes du secret : l'identifiant de la clé, et non le secret |
| `nopspi_keyissuedon` | date seule | | Écrit par la fonction à partir de l'étiquette `issuedOn` du secret |
| `nopspi_rotationperioddays` | nombre entier 30-730 | | Jours entre deux clés ; 365 si vide (le DSL n'a pas de valeur par défaut pour les nombres entiers). La fonction avertit avant l'échéance de la rotation |
| `nopspi_rotationwarnedon` | date seule | | Dernier jour où la fonction a émis un avertissement au sujet de la rotation |
| `nopspi_lastsuccesson` | date et heure, locales à l'utilisateur | | Dernière exécution ayant lu le formulaire sans erreur |
| `nopspi_lastcheckedon` | date et heure, locales à l'utilisateur | | Dernière exécution vide : une exécution n'ayant trouvé aucune nouvelle soumission pour le formulaire, sans erreur |
| `nopspi_lasterror` | multiligne 2 000 | | L'erreur de la dernière exécution en échec ; aucune réponse et aucune donnée personnelle |
| `nopspi_lasterroron` | date et heure, locales à l'utilisateur | | Moment où la dernière erreur a été enregistrée |
| `nopspi_documentelements` | multiligne 2 000 | | Correspondance JSON des éléments de fichier du formulaire : identifiant d'élément vers type de document (`Qtg`, `ModificationSheet`, `SlaAgreement`, `Other`, `CostRecoveryForm`). Écrite à chaque génération d'après le `nopspi_documentkind` des questions de fichier (les entrées des versions antérieures restent). Un fichier provenant d'un élément absent de la liste est `Other`. Une correspondance invalide est ignorée, avec un avertissement dans le résumé de l'exécution, et chaque fichier devient `Other` |

## Soumission Formulaires GC (`nopspi_gcformssubmission`)

Une soumission Formulaires GC déchiffrée, placée en zone de transit par la fonction de synchronisation et transformée en demande par le
flux intake-gcforms. Appartient à l'organisation.

La fonction crée la ligne avec le statut En cours de réception, puis la passe à Reçue, ce qui démarre le flux. Le flux
définit Traitée lorsque la demande existe, ou Échouée avec le motif. Une soumission dont la somme de contrôle échoue reçoit
Intégrité Invalide et Statut Problème, et elle n'est jamais confirmée auprès de Formulaires GC. La fonction supprime les lignes
Traitées, avec leurs réponses, après la période de rétention (90 jours par défaut). Aucun code de confirmation ni aucun élément
de clé n'est conservé.

| Colonne | Type | Obligatoire | Signification |
| --- | --- | --- | --- |
| `nopspi_name` | texte 200, principale | | Définie par la fonction : le nom du formulaire et le nom de la soumission |
| `nopspi_formid` | recherche vers formulaire Formulaires GC, restreindre | oui | Le formulaire ; restriction, pas parentale : la suppression d'un formulaire ne supprime pas ses soumissions en zone de transit |
| `nopspi_gcformid` | texte 100 | oui | L'identifiant de formulaire Formulaires GC, copié depuis le formulaire ; première partie de la clé secondaire |
| `nopspi_submissionname` | texte 100 | oui | Le nom de la soumission Formulaires GC, tel que `01-08-a571` ; deuxième partie de la clé secondaire |
| `nopspi_createdat` | date et heure, locales à l'utilisateur | | L'instant où Formulaires GC a créé la soumission |
| `nopspi_formversion` | nombre entier 1-10 000 | | La version Formulaires GC du formulaire sur laquelle les réponses ont été données |
| `nopspi_answers` | multiligne 1 048 576 | | Les réponses déchiffrées au format JSON, indexées par identifiant d'élément |
| `nopspi_requestid` | recherche vers demande | | La demande créée par la réception à partir de la soumission ; définie par le flux intake-gcforms |
| `nopspi_integrity` | choix : Valide, Invalide | | Indique si les réponses correspondaient à leur somme de contrôle |
| `nopspi_status` | choix : En cours de réception, Reçue, Traitée, Problème, Échouée | oui | Où en est la soumission dans la réception. Un choix simple, et non une raison du statut, afin que la fonction la définisse en une seule mise à jour |
| `nopspi_errortext` | multiligne 4 000 | | L'erreur ou le problème détecté ; jamais le texte des réponses |
| `nopspi_confirmedon` | date et heure, locales à l'utilisateur | | Moment où Formulaires GC a confirmé la soumission |
| `nopspi_attachmentcount` | nombre entier 0-500 | | Nombre de fichiers joints à la soumission |

Clés : `nopspi_GcFormsSubmission_formSubmission` (identifiant de formulaire Formulaires GC + nom de soumission) assure une ligne en zone de transit
par soumission. La fonction crée les lignes en création seule, de sorte qu'une deuxième exécution trouve la ligne au lieu d'en créer une
copie.

## Journal de synchronisation Formulaires GC (`nopspi_gcformssynclog`)

Une ligne par exécution de synchronisation ayant trouvé quelque chose ou échoué, et une par demande « Synchroniser Formulaires GC maintenant ». Appartient à
l'organisation. Le champ Demandé par est la colonne `createdby` standard de la ligne : la personne qui a appuyé sur le bouton, pour une exécution
manuelle.

Le bouton manuel crée une ligne avec le statut Demandée et le déclencheur Manuel ; la fonction la passe à En cours d'exécution, puis à
l'état final. Une exécution qui ne trouve rien et n'échoue sur rien n'écrit aucune ligne. Le flux gcforms-alerts lit les
lignes : les lignes Échouée et Avertissement envoient un courriel à l'équipe Program Integration.

| Colonne | Type | Obligatoire | Signification |
| --- | --- | --- | --- |
| `nopspi_name` | texte 20, principale, numérotation automatique `SYNC-{SEQNUM:6}` | | Attribué par Dataverse à la création |
| `nopspi_trigger` | choix : Minuterie, Manuel | oui | Ce qui a démarré l'exécution |
| `nopspi_formid` | recherche vers formulaire Formulaires GC | | L'unique formulaire demandé pour une exécution manuelle ; vide lorsque l'exécution a lu tous les formulaires |
| `nopspi_status` | choix : Demandée, En cours d'exécution, Réussie, Partielle, Échouée, Ignorée (déjà en cours), Avertissement | oui | Où en est l'exécution ; Ignorée signifie qu'une autre exécution détenait le verrou |
| `nopspi_startedon` | date et heure, locales à l'utilisateur | | Moment où l'exécution a commencé |
| `nopspi_endedon` | date et heure, locales à l'utilisateur | | Moment où l'exécution s'est terminée |
| `nopspi_formsread` | nombre entier 0-100 000 | | Nombre de formulaires actifs lus par l'exécution |
| `nopspi_received` | nombre entier 0-100 000 | | Nombre de nouvelles soumissions valides placées en zone de transit par l'exécution |
| `nopspi_confirmed` | nombre entier 0-100 000 | | Nombre de soumissions confirmées par l'exécution auprès de Formulaires GC |
| `nopspi_problems` | nombre entier 0-100 000 | | Nombre de soumissions signalées comme invalides par Formulaires GC |
| `nopspi_errors` | nombre entier 0-100 000 | | Nombre d'erreurs rencontrées par l'exécution |
| `nopspi_summary` | multiligne 10 000 | | Ce que l'exécution a fait, en lignes courtes ; aucune réponse et aucune donnée personnelle |
| `nopspi_build` | texte 20 | | L'empreinte de la Fonction qui a fait l'exécution (un hachage de son code) |

## Document de demande (`nopspi_requestdocument`)

Fichier reçu avec une demande : depuis Formulaires GC maintenant, depuis les courriels plus tard. Appartient à l'utilisateur. Les documents forment une
table enfant, et non des colonnes Fichier sur la demande : une soumission peut comporter jusqu'à 50 fichiers, et les documents
doivent survivre à la soumission en zone de transit.

La réception par courriel enregistre elle aussi ici le formulaire Word qu'elle reçoit, avec pour source Courriel (le fichier du courriel n'est plus une colonne de la demande). La fonction de synchronisation crée les lignes, et le flux intake-gcforms définit uniquement la demande de chaque ligne. Un fichier que Formulaires GC a marqué comme
potentiellement malveillant, ou dont la somme de contrôle a échoué, n'est pas conservé dans la colonne Fichier : la fonction le place dans
le conteneur de quarantaine privé, et la ligne conserve son nom, sa somme de contrôle et son chemin. La ligne dans Problèmes de réception en informe
le responsable, et l'on demande au requérant d'envoyer de nouveau le fichier.

| Colonne | Type | Obligatoire | Signification |
| --- | --- | --- | --- |
| `nopspi_name` | texte 260, principale | | Le nom du fichier tel qu'envoyé par le requérant |
| `nopspi_requestid` | recherche vers demande, parentale | | La demande avec laquelle le document est arrivé ; la suppression de la demande supprime ses documents |
| `nopspi_submissionid` | recherche vers soumission Formulaires GC | | La soumission d'où il provient ; conservé lorsque la soumission est nettoyée |
| `nopspi_attachmentid` | texte 100 | | L'identifiant de pièce jointe Formulaires GC ; vide pour un fichier provenant d'un courriel |
| `nopspi_kind` | choix : QTG, Fiche de modification, Entente SLA, Autre, Formulaire de recouvrement des coûts signé | oui | L'élément de Formulaires GC dont provient le fichier |
| `nopspi_file` | fichier, jusqu'à 32 Mo, non interrogeable | | Le fichier lui-même ; vide lorsque le fichier a été mis en quarantaine |
| `nopspi_md5` | texte 32 | | Empreinte MD5 du fichier telle qu'envoyée par Formulaires GC ; la fonction vérifie le fichier par rapport à celle-ci |
| `nopspi_sizebytes` | nombre entier 0-2 147 483 647 | | Taille du fichier en octets |
| `nopspi_status` | choix : Stocké, En quarantaine, Échec d'intégrité | oui | Où se trouve le fichier |
| `nopspi_quarantinepath` | texte 400 | | Chemin du fichier dans le conteneur de quarantaine ; uniquement pour les fichiers mis en quarantaine |
| `nopspi_source` | choix : Formulaires GC, Courriel | oui | Comment le fichier est parvenu à NSEP |

Clés : `nopspi_RequestDocument_submissionAttachment` (soumission + identifiant de pièce jointe) assure une ligne par fichier d'une
soumission, de sorte qu'une nouvelle tentative de la fonction n'ajoute pas de copie.

## Message de la demande (`nopspi_requestmessage`)

Le courriel d'un exploitant au sujet d'une demande, avec la lecture qu'en fait l'IA
([assistant IA pour les courriels](/docs/fr/internal/nsep/intake/request-mail/), décision 42, projet pilote).
Appartient à l'utilisateur. Le flux request-mail crée la ligne et écrit la lecture ; l'onglet Messages des exploitants
du formulaire Demande l'affiche. Rien ici ne modifie la demande.

| Colonne | Type | Obligatoire | Signification |
| --- | --- | --- | --- |
| `nopspi_name` | texte 400, principale | | L'objet du courriel |
| `nopspi_requestid` | recherche vers demande, parentale | | La demande nommée par le numéro dans l'objet |
| `nopspi_sender` | texte 320 | | L'adresse de l'expéditeur |
| `nopspi_senderknown` | oui ou non | | Oui quand l'expéditeur est un contact de la demande ou de son simulateur |
| `nopspi_receivedon` | date et heure, heure locale | | Quand la boîte l'a reçu |
| `nopspi_body` | texte multiligne 100 000 | | Le HTML du courriel à partir de sa balise body ; l'onglet l'affiche en texte |
| `nopspi_attachments` | texte multiligne 2 000 | | Les noms des pièces jointes, un par ligne ; l'IA ne les lit pas |
| `nopspi_messageid` | texte 400 | | L'identifiant du courriel dans la boîte |
| `nopspi_assessmentstatus` | choix : En attente, Terminé, Échec | oui | Où en est la lecture par l'IA |
| `nopspi_assessedon` | date et heure, heure locale | | Quand l'IA l'a lu |
| `nopspi_language` | texte 2 | | La langue de l'exploitant : `en` ou `fr` |
| `nopspi_summary` | texte multiligne 4 000 | | Ce que l'exploitant a dit (généré par l'IA) |
| `nopspi_provided` | texte multiligne 4 000 | | Les éléments fournis par le courriel, un par ligne (généré par l'IA) |
| `nopspi_missing` | texte multiligne 4 000 | | Les éléments du dossier toujours manquants, un par ligne (généré par l'IA) |
| `nopspi_questions` | texte multiligne 4 000 | | Les questions posées par l'exploitant, une par ligne (généré par l'IA) |
| `nopspi_suggestedstatus` | texte 100 | | Un libellé de statut suggéré par l'IA, ou vide ; une personne l'applique |
| `nopspi_nextstep` | texte multiligne 2 000 | | Ce que l'équipe du PNES devrait faire ensuite (généré par l'IA) |
| `nopspi_draftreply` | texte multiligne 8 000 | | Une réponse dans la langue de l'exploitant, à revoir et envoyer par une personne |
| `nopspi_confidence` | choix : Élevée, Moyenne, Faible | | Le degré de certitude indiqué par l'IA |
| `nopspi_assessmenterror` | texte 1 000 | | Pourquoi la lecture par l'IA a échoué, le cas échéant |

Conservation : lorsque la variable d'environnement `nopspi_NsepMessageRetentionMonths` est supérieure à 0, le flux de
conservation des messages de demande du PNES supprime un message ce nombre de mois après la fermeture de sa demande (la
demande est inactive et sa dernière modification est antérieure à la date limite), les plus anciens d'abord, au plus 500
par exécution. Le flux s'exécute chaque jour et est créé désactivé, la variable étant à 0 : aucun message n'est supprimé
tant que le service de gestion des documents n'a pas fixé la période (décision 48). Voir [Passation](/docs/fr/internal/nsep/operations/handover/).

Clés : `nopspi_RequestMessage_messageId` (l'identifiant du courriel dans la boîte) ne conserve un courriel qu'une fois.

## Évaluation (`nopspi_evaluation`)

Un événement d'évaluation d'un simulateur (`cr161_nsepcertification` de la v1). Ses évaluateurs sont ses entrées
d'horaire de type Évaluation, une par personne. Appartient à l'utilisateur.

Raison du statut : sous Actif, les étapes de planification reprises de l'ancienne liste de planification : **Planifiée** (date prévisionnelle, aucun
contact encore, 897630000), **Proposée** (date offerte au commanditaire, 897630004), **Provisoire** (date en cours de coordination,
897630005), **Fixée** (dates confirmées, 897630001), **Réservée** (déplacement réservé, 897630006), **En cours**
(897630007) ; sous Inactif, **Terminée** (897630002) et **Annulée** (897630003). Les significations des étapes sont
des valeurs par défaut jusqu'à ce que le gestionnaire NSEP les confirme.

| Colonne | Type | Obligatoire | Signification |
| --- | --- | --- | --- |
| `nopspi_name` | texte 200, principale | | Définie par les flux : identifiant TC, type et début prévu |
| `nopspi_simulatorid` | recherche vers simulateur | oui | L'appareil évalué |
| `nopspi_requestid` | recherche vers demande | | La demande à laquelle elle répond ; vide pour une évaluation périodique |
| `nopspi_type` | choix | oui | Initiale, Périodique, Spéciale |
| `nopspi_plannedstart` | date seule | oui | Premier jour ; source des dates de ses entrées d'horaire |
| `nopspi_plannedend` | date seule | | Dernier jour |
| `nopspi_completedon` | date seule | | Sa définition déclenche evaluation-completed |
| `nopspi_certificatedue` | date seule | | Définie lorsque l'évaluation est terminée, d'après la norme de service Certificat |
| `nopspi_result` | choix Résultat d'évaluation | | Qualifié, Qualifié avec restrictions, Non qualifié |
| `nopspi_noirid` | texte 100 | | L'identifiant de l'activité dans NOIR, conservé en texte (`cr161_noirid` de la v1) |
| `nopspi_traveldays` | nombre entier 0-5 | | Jours de déplacement avant et après : le calendrier dessine une bande et les compte comme occupés |
| `nopspi_originalplannedstart` | date seule | | Premier début prévu avant toute modification ; défini lors de la première modification du début prévu |
| `nopspi_visitid` | texte 50 | | L'identifiant de visite de l'ancien calendrier SharePoint (clé secondaire ; la clé de migration) |
| `nopspi_source` | texte 200 | | Provenance d'une ligne migrée : la liste, ou le fichier planificateur et la version |
| `nopspi_flags` | choix multiple Indicateur d'horaire | | Chevauchement, conflit avec des vacances ou un jour férié, fin de semaine, jour férié ; défini par le flux schedule-check |
| `nopspi_hasissuedreport` | Oui/Non | | Vrai lorsqu'un des rapports de l'évaluation porte une date de délivrance. Défini par le flux « NSEP Evaluation report issued » (le transfert de données `issued-reports` le définit pour les lignes existantes) ; la liste des échéances garde les évaluations où il n'est pas vrai |

Relations : des rapports et des entrées d'horaire pointent vers elle (la suppression d'une évaluation qui en possède est
refusée : annulez-la plutôt).

## Rapport d'évaluation (`nopspi_evaluationreport`)

Le certificat et le rapport d'une évaluation (`nopspi_certificateandreport` de la v1). Appartient à l'utilisateur.

| Colonne | Type | Obligatoire | Signification |
| --- | --- | --- | --- |
| `nopspi_name` | texte 200, principale | oui | Numéro de rapport ou de certificat |
| `nopspi_evaluationid` | recherche vers évaluation | oui | L'évaluation visée par le rapport |
| `nopspi_result` | choix Résultat d'évaluation | | Résultat énoncé dans le rapport |
| `nopspi_issuedon` | date seule | | Jour de délivrance |
| `nopspi_validto` | date seule | | Dernier jour de validité du certificat |
| `nopspi_file` | fichier | | Le rapport et le certificat signés, avec le document du profil de qualification FSTD |
| `nopspi_capabilities` | choix multiple Capacité | | Les capacités que cette évaluation a confirmées (mêmes options que celles du simulateur). Les 38 indicateurs Oui/Non sont en voie d'abandon |

## Entrée d'horaire (`nopspi_scheduleentry`)

Une entrée au calendrier NSEP pour une personne (`nopspi_calendar` de la v1) ; le calendrier de la section 5 de la conception
est une vue de cette table. Appartient à l'utilisateur, afin que les évaluateurs puissent modifier leurs propres entrées.

Raison du statut : **Planifiée** sous Actif, **Annulée** sous Inactif (897630000, 897630001).

| Colonne | Type | Obligatoire | Signification |
| --- | --- | --- | --- |
| `nopspi_name` | texte 200, principale | | Définie par les flux : le nom de l'évaluation, ou le type et la personne |
| `nopspi_type` | choix | oui | Évaluation, Vacances, Jour férié, Réunion, Autre |
| `nopspi_personid` | recherche vers utilisateur | | Personne au calendrier de qui elle figure ; vide pour un jour férié |
| `nopspi_start` | date et heure, locales à l'utilisateur | oui | Début |
| `nopspi_end` | date et heure, locales à l'utilisateur | oui | Fin |
| `nopspi_evaluationid` | recherche vers évaluation | | L'évaluation à laquelle cette personne travaille |
| `nopspi_personlabel` | texte 100 | | Initiales et nom d'un ancien membre qui n'a pas de compte utilisateur ; vide lorsque la personne est un utilisateur |
| `nopspi_source` | texte 200 | | Provenance d'une entrée migrée |
| `nopspi_flags` | choix multiple Indicateur d'horaire | | Chevauchement, conflit avec des vacances ou un jour férié, fin de semaine, jour férié ; défini par le flux schedule-check |

## Modification de plan (`nopspi_planchange`)

Une modification proposée à l'horaire, conservée à l'état de brouillon jusqu'à ce que « Enregistrer les modifications du plan » l'applique. L'ancienne liste de planification fonctionnait
ainsi (les planificateurs modifiaient librement, un bouton appliquait les différences dans Dataverse) ; le calendrier conserve ce comportement avec
ces lignes. Une ligne stocke les valeurs vues par le planificateur, afin que l'application puisse refuser une modification obsolète, et les lignes appliquées
demeurent comme historique de qui a déplacé quoi. Appartient à l'utilisateur.

Raison du statut : **Brouillon** sous Actif (897630000) ; **Appliquée**, **Ignorée**, **Obsolète** (périmée lors de l'application)
sous Inactif (897630001 à 897630003).

| Colonne | Type | Obligatoire | Signification |
| --- | --- | --- | --- |
| `nopspi_name` | texte 200, principale | | Définie par le calendrier : l'évaluation et le type de modification ; pour Création, le nom de la nouvelle entrée |
| `nopspi_evaluationid` | recherche vers évaluation | | L'évaluation visée par la modification ; vide pour une modification à une entrée de vacances, réunion, jour férié ou autre (la suppression d'une évaluation ayant des modifications est refusée) |
| `nopspi_scheduleentryid` | recherche vers entrée d'horaire | | L'entrée visée par la modification, lorsqu'elle porte sur une entrée |
| `nopspi_kind` | choix | oui | Déplacement, Redimensionnement, Affectation, Réaffectation, Désaffectation, Annulation, Création (nouvelle entrée qui n'est pas une évaluation) |
| `nopspi_entrytype` | choix (type d'entrée) | | Le type d'entrée créé par une modification de type Création |
| `nopspi_personid` | recherche vers utilisateur | | Personne à qui va l'entrée |
| `nopspi_newstart`, `nopspi_newend` | date seule | | Premier et dernier jour après la modification |
| `nopspi_previouspersonid` | recherche vers utilisateur | | Personne qui détenait l'entrée au moment de la modification |
| `nopspi_previousstart`, `nopspi_previousend` | date seule | | Premier et dernier jour au moment de la modification |
| `nopspi_newtravel`, `nopspi_previoustravel` | nombre entier 0 à 5 | | Jours de déplacement de chaque côté après la modification (vide lorsque la modification n'y touche pas) et au moment où elle a été faite |
| `nopspi_batchid` | texte 50 | | Identifie l'enregistrement qui a appliqué la modification |
| `nopspi_appliedon` | date et heure, locales à l'utilisateur | | Moment où elle a été appliquée |
| `nopspi_appliedbyid` | recherche vers utilisateur | | Personne qui a enregistré le plan |
| `nopspi_note` | texte 500 | | Motif de la modification |

## Paramètre du calendrier (`nopspi_calendarsetting`)

Les règles du calendrier, stockées en données pour pouvoir être modifiées sans code. Une ligne pour l'organisation ; la page la lit à
l'ouverture. La page peut masquer une action, mais seuls les rôles de sécurité Dataverse peuvent refuser une écriture : une politique **Bloquer** s'applique dans la
page, et le flux schedule-check se contente de poser un indicateur. Appartient à l'organisation.

| Colonne | Type | Obligatoire | Signification |
| --- | --- | --- | --- |
| `nopspi_name` | texte 100, principale | oui | Nom de la ligne |
| `nopspi_planningmode` | choix | | Brouillon (les modifications attendent Enregistrer les modifications du plan, par défaut) ou Immédiat |
| `nopspi_overlappolicy`, `nopspi_weekendpolicy`, `nopspi_holidaypolicy` | choix Politique d'indicateur | | Autoriser, Avertir (par défaut) ou Bloquer lorsque deux entrées se chevauchent, qu'un jour d'évaluation tombe une fin de semaine ou un jour férié |
| `nopspi_maxtraveldays` | nombre entier 0-10 | | Nombre maximal de jours de déplacement de chaque côté d'une évaluation |
| `nopspi_plannerroles` | texte 500 | | Noms des rôles de sécurité autorisés à planifier, séparés par des points-virgules |
| `nopspi_editothersroles` | texte 500 | | Noms des rôles autorisés à modifier les entrées d'autres personnes |
| `nopspi_evaluatorseditownonly` | Oui/Non | | Un évaluateur modifie uniquement les entrées sur sa propre ligne |
| `nopspi_showplaceholders` | Oui/Non | | Afficher les lignes non affectées dans la vue d'équipe |
| `nopspi_defaultview` | choix | | Mois, Semaine, Jour ou Équipe : la vue sur laquelle s'ouvre le calendrier |
| `nopspi_defaultcolourby` | choix | | Évaluation (par défaut), Personne, Statut ou Type : critère de coloration |

## Norme de service (`nopspi_servicestandard`)

Règle d'échéance, lue par les flux au lieu de nombres inscrits en dur dans ceux-ci (`nopspi_servicestandards` de la v1,
SLA 60 et Autre 100, plus les règles de 30 jours codées en dur dans les flux v1 ; valeurs à confirmer par
l'équipe métier, décision ouverte 7). Appartient à l'organisation.

| Colonne | Type | Obligatoire | Signification |
| --- | --- | --- | --- |
| `nopspi_name` | texte 100, principale | oui | Nom de la règle |
| `nopspi_requesttype` | choix Type de demande | | Type de demande auquel elle s'applique ; vide pour tout type |
| `nopspi_deadline` | choix | oui | Évaluation préliminaire, Révision QTG, Évaluation sur place, Certificat |
| `nopspi_sla` | Oui/Non | | S'applique aux demandes assorties d'une SLA |
| `nopspi_workingdays` | nombre entier 0-1000 | oui | Jours ouvrables accordés (fins de semaine et entrées Jour férié sautés) |

## Rétroaction (`nopspi_feedback`)

Un problème, une question ou une idée envoyé par une personne depuis **Signaler un problème** du volet d'aide, avec l'endroit où elle se trouvait (page, enregistrement,
statut). Appartient à l'utilisateur, avec notes ; créé par la personne, répondu par l'équipe Program Integration. Raison du statut : **Nouveau**
et **En cours** (897630000, 897630001) sous Actif, **Répondu** (897630002) sous Inactif. Les colonnes et le
flux qui envoie un courriel à l'équipe figurent dans [Signaler un problème](/docs/fr/internal/nsep/foundation/feedback/).

## Formulaire de réception (`nopspi_intakeform`, `nopspi_intakepage`, `nopspi_intakequestion`, `nopspi_intakechoice`, `nopspi_intakeroute`)

Le formulaire de lettre d'intention sous forme de données. Un administrateur le modifie dans l'application NSEP ; le générateur transforme les lignes en fichier de
formulaire Formulaires GC, un administrateur importe le fichier dans Formulaires GC, et la fonction vérifie les identifiants d'éléments par rapport à Formulaires GC. Appartient à
l'organisation, afin que l'équipe modifie les mêmes lignes. Le flux de réception lit une question d'après son numéro de réponse (`nopspi_answernumber`).

| Table | Ce qu'est une ligne | Les colonnes qui comptent |
| --- | --- | --- |
| Formulaire de réception | un formulaire (ses titres, textes, statut, fichier généré) | `nopspi_status` (Brouillon, Génération demandée, Généré, Vérification demandée, Vérifié dans Formulaires GC, Ne correspond pas à Formulaires GC, Échoué, Modifiée depuis la dernière génération) ; `nopspi_lastelementid` (le plus grand identifiant d'élément attribué, pour n'en réutiliser aucun) ; `nopspi_generatedfile` ; `nopspi_privacyen` et `nopspi_privacyfr` (l'énoncé de confidentialité, requis pour générer) ; `nopspi_saveplan` (écrit à la génération : l'élément d'où chaque numéro de réponse est lu) ; `nopspi_designprints` (écrit à la génération : une empreinte par page, question, option et itinéraire, pour savoir ce qui a changé depuis) ; `nopspi_generatorbuild` (écrit à la génération : l'empreinte de la Fonction qui a généré le fichier) |
| Page de réception | une page, dans l'ordre | `nopspi_groupid` : l'identifiant de la page dans le fichier Formulaires GC, défini une seule fois ; `nopspi_nextpageid` : en voie d'abandon, la page suivante par défaut est un itinéraire sans réponse (l'itinéraire de la page sans réponse) ; `nopspi_goestoreview` sur la dernière page ; `nopspi_exitpage` : une page qui termine le formulaire pour un répondant qui ne peut pas continuer (rien n'est envoyé) ; `nopspi_texten` / `nopspi_textfr` : un texte facultatif en haut de la page, avec son identifiant d'élément Formulaires GC dans `nopspi_textelementid` ; `nopspi_draft` : une page en construction, vérifiée mais non publiée |
| Question de réception | une question sur une page | `nopspi_kind` (court, long, boutons radio, liste déroulante, nombre, date, fichier) ; `nopspi_required` ; `nopspi_answernumber` (quelle réponse de la réception la question remplit, d'après `flows/lib/intake/answer_catalog.json` ; obligatoire sauf pour un fichier) ; `nopspi_elementid` : l'identifiant d'élément Formulaires GC, défini une seule fois et jamais réutilisé ; `nopspi_maxlength` : la limite de caractères d'une réponse courte ou longue (de chiffres pour un nombre), appliquée par Formulaires GC et indiquée dans l'aide ; `nopspi_format` : Adresse courriel ou Numéro de téléphone (Amérique du Nord), vérifié par Formulaires GC ; `nopspi_documentkind` : ce que contient un téléversement (QTG, fiche de modification, entente sur les niveaux de service, autre, formulaire de recouvrement des coûts signé), que la génération inscrit au registre pour classer chaque fichier reçu |
| Choix de réception | une option d'une question à boutons radio ou à liste déroulante | `nopspi_position` : son indice dans l'élément Formulaires GC, utilisé par les acheminements, donc jamais modifié |
| Acheminement de réception | un acheminement à partir d'une page | `nopspi_frompageid` ; `nopspi_onchoiceid` (vide pour l'acheminement par défaut de la page) ; `nopspi_topageid` |

Les colonnes de choix stockent 897630000 plus la position du choix (Généré vaut 897630002, Téléversement de fichier vaut 897630006). Le code et les
flux doivent utiliser ces nombres, et non les positions. Consultez [Générateur de formulaire de réception](/docs/fr/internal/nsep/intake/intake-form-generator/).

Le générateur (validé avant d'écrire le fichier) vérifie que chaque page est accessible depuis la première, que chaque question à boutons radio
et à liste déroulante possède un acheminement pour chaque option ou un acheminement par défaut, que les identifiants d'éléments ne sont pas réutilisés, que les deux langues
sont remplies, et que les positions des choix sont uniques au sein d'une question. Une vérification qui échoue écrit son message dans
`nopspi_problem` et n'écrit aucun fichier.

## Choix globaux

| Choix | Options (valeur) |
| --- | --- |
| `nopspi_requesttype` Type de demande | Nouveau simulateur (897630000), Périodique (897630001), Modification (897630002), Suspension volontaire (897630003), Rétablissement (897630004), Mise à niveau (897630005), Relocalisation (897630006) |
| `nopspi_qualificationlevel` Niveau de qualification | Niveau A, B, C, D (897630000-897630003), Niveau 2 à 7 (897630004-897630009), Niveau 1, MCC, IPC (897630010-897630012) |
| `nopspi_evaluationresult` Résultat d'évaluation | Qualifié (897630000), Qualifié avec restrictions (897630001), Non qualifié (897630002) |
| `nopspi_scheduleflag` Indicateur d'horaire | Chevauchement (897630000), Conflit avec des vacances ou un jour férié (897630001), Fin de semaine (897630002), Jour férié (897630003) |
| `nopspi_flagpolicy` Politique d'indicateur | Autoriser (897630000), Avertir (897630001), Bloquer (897630002) |
| `nopspi_qpsappendix` Appendice des QPS | A Simulateur de vol, avion (897630000), B Simulateur de vol, giravion, C FTD propre au type, avion, D FTD propre au type, giravion, E FTD non propre au type, avion, F FTD non propre au type, giravion (897630005) |

| `nopspi_capability` Capacité | 38 options, de CAT I (897630000) à Fumée (897630037), dans l'ordre de la liste de la colonne Capacités |

Les autres choix appartiennent chacun à une seule colonne et sont numérotés à partir de 897630000 dans l'ordre indiqué ci-dessus.

## Règles que le schéma ne peut pas appliquer

La propriété « obligatoire » de Dataverse comporte un seul niveau par colonne, et le DSL ne comporte pas de règles conditionnelles ; celles-ci sont donc
assurées par les flux et par des règles métier sur les formulaires (à rédiger avec les formulaires, étape 4 de la conception) :

| Règle | Endroit où elle est assurée |
| --- | --- |
| Une entrée d'horaire de type **Évaluation** possède une évaluation. | Règle métier sur le formulaire d'entrée d'horaire (évaluation obligatoire lorsque le type est Évaluation) ; le flux evaluation-schedule crée ces entrées avec la recherche définie. |
| Une entrée d'horaire **Jour férié** n'a aucune personne. | Règle métier sur le formulaire (personne masquée et effacée pour Jour férié) ; calculate-working-days lit les jours fériés sans personne. |
| **Un seul simulateur par identifiant TC.** | Appliquée : la clé secondaire sur `nopspi_tcid`. Les flux de réception recherchent le simulateur par identifiant TC avant d'en créer un Proposé, et la migration charge une ligne par identifiant TC (61 identifiants TC de la v1 sont en double : réglez-les avant le chargement). |
| Une demande **Nouveau simulateur** peut arriver sans identifiant TC (NSEP l'attribue). | Réception : le simulateur Proposé reçoit l'identifiant TC temporaire `NEW-` + le numéro de demande (`NEW-NSEP-00001` : unique, il satisfait donc la clé secondaire), et une ligne dans Problèmes de réception demande au responsable de définir le véritable identifiant TC. |
| Une seule soumission QTG par numéro pour une demande. | Appliquée : la clé secondaire sur demande + numéro ; le flux qtg-review les numérote et applique le plafond de cinq. |
| **Une seule évaluation par identifiant de visite.** | Appliquée : la clé secondaire sur `nopspi_visitid` ; la migration est idempotente par identifiant de visite. |
| Une politique **Bloquer** des paramètres du calendrier. | S'applique dans la page uniquement. Dataverse n'a aucun plugiciel ici, le flux schedule-check ne fait donc que poser un indicateur ; le véritable refus provient des rôles de sécurité. |
| Une seule norme de service par type de demande, SLA et échéance. | Le responsable la maintient ; une colonne Oui/Non ne peut pas faire partie d'une clé secondaire. |
| Les raisons du statut évoluent uniquement selon la section 3 de la conception. | Les flux request-status et qtg-review ; les utilisateurs ne modifient pas le statut à la main. |
