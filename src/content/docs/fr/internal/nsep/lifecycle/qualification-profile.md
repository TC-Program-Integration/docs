---
title: "Profil de qualification"
---

Maintient le document Word **FSTD Qualification Profile** (Profil de qualification FSTD) de chaque rapport d'évaluation en phase avec ses données. Le document appartient au **rapport d'évaluation** (le rapport d'une évaluation d'un simulateur), il est donc propre à chaque évaluation. Lorsque le résultat, la date de délivrance, la date de validité ou les capacités d'un rapport changent, le flux remplit le modèle Word : les capacités proviennent de la colonne Capacités du rapport (ce que l'évaluation a constaté), les champs descriptifs et les contacts proviennent du simulateur de l'évaluation du rapport. Il écrit le document dans la colonne de fichier du rapport, nommé `<ID TC> FSTD Qualification Profile <date de délivrance>.docx`. Rien n'est envoyé par courriel et rien n'est copié vers SharePoint. Ce flux remplace le flux v1 `ExportSimulatorDevicesTemplateFlow` (un bouton sur demande sur l'étape du flux des processus d'affaires qui enregistrait le document dans SharePoint et envoyait le lien par courriel), et recible la section 10 de la spécification v2 du simulateur vers le rapport d'évaluation (section 11 de la spécification).

## Le flux

`flows/qualification-profile/flow.py` (clé `QualificationProfile`, nom complet « NSEP Qualification profile ») est un flux de la solution NSEP. Sa définition est `flow.json` (dans le dépôt du projet), générée à partir du code par `pnpm flows:build`. Les étapes se trouvent dans `flows/lib/qualification_profile/`.

0. **Recherche de choix** (`lookup_for`, les premières actions) : lit les numéros des six rôles de contact depuis la table `stringmap` de l'environnement et arrête l'exécution s'il en manque un (voir [Valeurs dynamiques](#valeurs-dynamiques)).
1. **Déclencheur** (Lorsqu'une ligne est ajoutée ou modifiée) : `nopspi_evaluationreport` ajoutée ou modifiée, filtrée sur le résultat, la date de délivrance, la date de validité et la colonne Capacités du rapport (voir [Déclencheur](#déclencheur)). La colonne de fichier n'en fait pas partie, de sorte que l'écriture du document ne redémarre pas le flux.
2. **Obtenir le rapport** (*Get report*, action Dataverse *Get a row by ID*) : le résultat, la date de délivrance, la date de validité, les capacités et l'identifiant d'évaluation de la ligne déclencheuse.
3. **Obtenir l'évaluation** (*Get evaluation*, action Dataverse *Get a row by ID*) : l'évaluation du rapport, pour son identifiant de simulateur.
4. **Obtenir le simulateur** (*Get simulator*, action Dataverse *Get a row by ID*) : les propres colonnes du simulateur de l'évaluation, avec `$expand` de l'exploitant, du promoteur, de la base de qualification et du type d'aéronef, chacun avec son nom principal.
5. **Lister les contacts** (*List contacts*, action Dataverse *List rows*) : les lignes `nopspi_simulatorcontact` actives du simulateur de l'évaluation, avec leur nom, titre, téléphone, courriel et rôle.
6. **Six filtres de rôle** (*Filter array*, un par rôle de contact : `Contacts_operator_management`, `Contacts_operator_technical`, `Contacts_operator_TC_representative`, `Contacts_sponsor_management`, `Contacts_sponsor_technical`, `Contacts_sponsor_TC_representative`) : les lignes de la liste dont le rôle correspond à ce rôle.
7. **Remplir le profil de qualification** (*Populate qualification profile*, action *Word Online (Business) Create file*, le modèle) : un champ par identifiant de champ du modèle dans la correspondance des champs. Le résultat est le fichier `.docx` rempli.
8. **Écrire le profil de qualification** (*Write qualification profile*, action Dataverse *Update a file or image field*, `UpdateEntityFileImageFieldContent`) : écrit le `.docx` dans `nopspi_file` sur le rapport d'évaluation, sous le nom `<ID TC> FSTD Qualification Profile <date de délivrance>.docx`.

## Déclencheur

| Paramètre | Valeur |
| --- | --- |
| Table | `nopspi_evaluationreport` |
| Message | Ajoutée ou modifiée (`AddedOrModified`) |
| Colonnes de filtre | `nopspi_result`, `nopspi_issuedon`, `nopspi_validto` et `nopspi_capabilities` (`trigger_columns()` dans `fields.py`) |

Les colonnes de filtre sont le résultat, la date de délivrance et la date de validité du rapport, ainsi que la colonne Capacités, dont le modèle affiche les options (les mêmes capacités que celles que la correspondance des champs lit sur le rapport). La colonne de fichier `nopspi_file` n'est jamais une colonne de filtre.

**Les contacts ne démarrent pas le flux.** Les contacts ne sont pas une colonne de filtre (le déclencheur surveille uniquement le rapport), donc une modification apportée uniquement à une ligne de contact ne met pas à jour le document. Les contacts s'affichent lors de la prochaine modification du rapport : pour actualiser le document après la modification d'un contact, modifiez l'une des colonnes surveillées du rapport (par exemple sa date de validité).

## Correspondance des champs

La correspondance des champs est `FIELD_MAP` dans `flows/lib/qualification_profile/fields.py`, indexée par l'identifiant de champ du modèle (la clé `dynamicFileSchema` de l'action Word v1, liée au fichier modèle). Elle est bâtie à partir de quatre tables : `fields_technical.py` (identité, choix, recherches, texte technique, une date et un nombre), `fields_capabilities.py` (les indicateurs Oui/Non, lus depuis le rapport), `fields_memo.py` (lignes de mémo) et `fields_contacts.py` (contacts). La colonne lue par chaque champ est un nom dans `lib.nsep.tables` (`EvaluationReport`, `Simulator` ou `SimulatorContact`), et le `source` du champ indique la ligne d'où il est lu : le rapport (les indicateurs de capacité) ou le simulateur (tout le reste). Les types se trouvent dans `field_types.py` et les expressions qui produisent chaque texte dans `expressions.py`.

| Type | Affiché comme |
| --- | --- |
| Texte | la colonne telle que stockée |
| Choix | la valeur formatée (libellé) renvoyée par Dataverse avec la colonne du simulateur (le niveau de qualification : « Level A » à « Level 7 ») |
| Recherche | le nom principal de la ligne ciblée (exploitant, promoteur, base de qualification, type d'aéronef) |
| Oui/Non | `Yes` lorsque la colonne est vraie, sinon `No` (également lorsqu'elle est vide) |
| Date | `yyyy-MM-dd`, ou vide lorsque la date n'est pas définie |
| Nombre | le nombre entier sous forme de texte (l'année de fabrication) |
| Capacité | `Yes` lorsque la colonne Capacités du rapport contient l'option, sinon `No` |
| Ligne de liste | ligne N d'une table enfant du simulateur (aéroports, qualifications supplémentaires, restrictions), dans l'ordre de création ; vide lorsque cette ligne n'existe pas |
| Convertible en | les noms des types d'aéronefs vers lesquels le simulateur se convertit (le lien plusieurs-à-plusieurs), séparés par des virgules |
| Contact | le premier contact actif du rôle : son nom, titre, téléphone ou courriel, ou vide lorsqu'il n'y en a aucun |

Le tableau énumère chaque champ du modèle (108) avec sa colonne v1, la colonne v2 qu'il lit et son statut. Le statut est « Mappé » (avec son mode d'affichage) ou « Non mappé » (avec la raison, voir la section suivante).

| Identifiant de champ du modèle | Colonne v1 | Colonne v2 | Statut |
| --- | --- | --- | --- |
| 1693263148 | cr161_serialnumber (TCID) | nopspi_tcid | Mappé : texte |
| 532466672 | cr161_qualificationlevel | nopspi_qualificationlevel | Mappé : libellé du choix |
| 1592963645 | cr161_fstdlocation | nopspi_location | Mappé : texte |
| -1122225870 | cr161_fstdmanufacturer | nopspi_manufacturer | Mappé : texte |
| 799113588 | cr161_operator | nopspi_OperatorId | Mappé : nom de la ligne ciblée |
| 872964397 | nopspi_sponsororgname | nopspi_SponsorId | Mappé : nom de la ligne ciblée |
| 1428846406 | cr161_qualificationbasis | nopspi_QualificationBasisId | Mappé : nom de la ligne ciblée |
| -1149056018 | cr161_aircraftmake | nopspi_AircraftTypeId | Mappé : nom de la ligne ciblée |
| 35400694 | cr161_fadecversion | nopspi_fadecversion | Mappé : texte |
| 107783260 | cr161_hostcomputer | nopspi_hostcomputer | Mappé : texte |
| 172240950 | cr161_requestcategory | none | Non mappé : champ de la demande (cr161_requestcategory) : sur la demande, pas sur le simulateur. |
| 173076010 | cr161_rnpapchtxt | nopspi_evaluationreport: nopspi_rnpapch | Mappé : Yes ou No |
| 268441583 | cr161_catiiitxt | nopspi_evaluationreport: nopspi_catiii | Mappé : Yes ou No |
| 268893360 | cr161_catitxt | nopspi_evaluationreport: nopspi_cati | Mappé : Yes ou No |
| 297429403 | cr161_fmsmodel | nopspi_fmsmodel | Mappé : texte |
| 305825402 | cr161_avionicssuite | nopspi_avionicssuite | Mappé : texte |
| 371505695 | cr161_primarythrust | nopspi_primarythrust | Mappé : texte |
| 373050302 | cr161_proposedevaluationdate | none | Non mappé : champ de la demande (cr161_proposedevaluationdate) : sur la demande, pas sur le simulateur. |
| 412441285 | cr161_tawstxt | nopspi_evaluationreport: nopspi_taws | Mappé : Yes ou No |
| 476578452 | cr161_systemdisplay | nopspi_systemdisplay | Mappé : texte |
| 496544983 | cr161_smoketxt | nopspi_evaluationreport: nopspi_smoke | Mappé : Yes ou No |
| 503475601 | cr161_aerodynamicmodel | nopspi_aerodynamicmodel | Mappé : texte |
| 552432919 | cr161_naaqualificationbasis | nopspi_naaqualificationbasis | Mappé : texte |
| 553278634 | cr161_approach2 | nopspi_approach2 | Mappé : texte |
| 612714001 | cr161_visualgroundsegment | nopspi_visualgroundsegment | Mappé : texte |
| 827176631 | cr161_tcrepresentativephone | nopspi_simulatorcontact: nopspi_phone | Mappé : représentant TC de l'exploitant, téléphone |
| 867262612 | cr161_efbclass | nopspi_efbclass | Mappé : texte |
| 873115513 | cr161_vnavtxt | nopspi_evaluationreport: nopspi_barovnav | Mappé : Yes ou No |
| 880052234 | cr161_airport1 | nopspi_simulatorairport | Mappé : ligne 1 de la table enfant |
| 896172744 | cr161_fstdrestrictions2 | nopspi_simulatorrestriction | Mappé : ligne 2 de la table enfant |
| 904187692 | cr161_sponsortcrepresentativename | nopspi_simulatorcontact: nopspi_name | Mappé : représentant TC du promoteur, nom |
| 967938154 | cr161_smgcstxt | nopspi_evaluationreport: nopspi_smgcs | Mappé : Yes ou No |
| 1023754183 | cr161_fstdrestrictions1 | nopspi_simulatorrestriction | Mappé : ligne 1 de la table enfant |
| 1057284677 | cr161_sponsortcrepresentativetelephone | nopspi_simulatorcontact: nopspi_phone | Mappé : représentant TC du promoteur, téléphone |
| 1072011072 | cr161_sponsortcrepresentativerole | nopspi_simulatorcontact: nopspi_title | Mappé : représentant TC du promoteur, titre |
| 1156417911 | cr161_hudhgstxt | nopspi_evaluationreport: nopspi_hudhgs | Mappé : Yes ou No |
| 1158505907 | cr161_operatorsfstdid | nopspi_operatorfstdid | Mappé : texte |
| 1224565293 | cr161_gpsmodel | nopspi_gpsmodel | Mappé : texte |
| 1276910003 | cr161_wxradartxt | nopspi_evaluationreport: nopspi_wxradar | Mappé : Yes ou No |
| 1306119567 | cr161_rnparapchtxt | nopspi_evaluationreport: nopspi_rnpar | Mappé : Yes ou No |
| 1342668906 | cr161_mgmtrepresentativephone | nopspi_simulatorcontact: nopspi_phone | Mappé : direction de l'exploitant, téléphone |
| 1382439804 | cr161_efbclass | nopspi_efbclass | Mappé : texte |
| 1479725863 | cr161_slachoice | none | Non mappé : champ de la demande (cr161_slachoice) : sur la demande, pas sur le simulateur. |
| 1480808705 | cr161_sponsororganizationaddress | none | Non mappé : adresse de l'organisation du promoteur : provient de la table des entreprises, à ajouter lorsque ses colonnes d'adresse seront connues. |
| 1515416641 | cr161_efistxt | nopspi_evaluationreport: nopspi_efis | Mappé : Yes ou No |
| 1528449974 | cr161_naafstdid | nopspi_naafstdid | Mappé : texte |
| 1619637692 | cr161_technicalrepresentativeemail | nopspi_simulatorcontact: nopspi_email | Mappé : technique de l'exploitant, courriel |
| 1646237608 | cr161_sbastxt | nopspi_evaluationreport: nopspi_sbaswaas | Mappé : Yes ou No |
| 1799019872 | cr161_additionalqualification4 | nopspi_simulatorqualification | Mappé : ligne 4 de la table enfant |
| 1804655949 | cr161_primaryengine | nopspi_primaryengine | Mappé : texte |
| 1826546144 | cr161_alternateenginethrust | nopspi_alternateenginethrust | Mappé : texte |
| 1886518307 | cr161_sponsortechnicalrepresentativename | nopspi_simulatorcontact: nopspi_name | Mappé : technique du promoteur, nom |
| 1970929279 | cr161_mgmtrepresentativeemail | nopspi_simulatorcontact: nopspi_email | Mappé : direction de l'exploitant, courriel |
| 2000994893 | cr161_additionalqualification2 | nopspi_simulatorqualification | Mappé : ligne 2 de la table enfant |
| 2001529844 | cr161_projector | nopspi_projector | Mappé : texte |
| 2080941917 | cr161_circlingapproach | nopspi_evaluationreport: nopspi_circlingapproach | Mappé : Yes ou No |
| -709491773 | cr161_slanumber | none | Non mappé : champ de la demande (cr161_slanumber) : sur la demande, pas sur le simulateur. |
| -986161305 | cr161_tcpilottyperating | nopspi_tcpilottyperating | Mappé : texte |
| -146291187 | cr161_qualificationstandard | none | Non mappé : norme de qualification : le profil décrit le simulateur ; la norme fait partie du nom de la base. |
| -1723586704 | cr161_alternatemeansofcompliancerequested | nopspi_alternatemeansofcompliance | Mappé : texte |
| -1350787515 | cr161_dateofmanufacture | nopspi_yearofmanufacture | Mappé : nombre sous forme de texte |
| -187527723 | cr161_mfgrsidorserno | nopspi_manufacturerserial | Mappé : texte |
| -1553533922 | cr161_alternateengine | nopspi_alternateengine | Mappé : texte |
| -576513465 | cr161_imagegenerator | nopspi_imagegenerator | Mappé : texte |
| -261219630 | cr161_controlloadingsystem | nopspi_controlloadingsystem | Mappé : texte |
| -872065791 | cr161_motionsystem | nopspi_motionsystem | Mappé : texte |
| -312563256 | cr161_convertible | Convertible en (lien) | Mappé : les noms des types d'aéronefs convertibles |
| -1758434582 | cr161_approach1 | nopspi_approach1 | Mappé : texte |
| -519081742 | cr161_airport2 | nopspi_simulatorairport | Mappé : ligne 2 de la table enfant |
| -1756810807 | cr161_airport3 | nopspi_simulatorairport | Mappé : ligne 3 de la table enfant |
| -1293750686 | cr161_organizationaddress | none | Non mappé : adresse de l'organisation de l'exploitant : provient de la table des entreprises, à ajouter lorsque ses colonnes d'adresse seront connues. |
| -351344877 | cr161_mgmtrepresentativename | nopspi_simulatorcontact: nopspi_name | Mappé : direction de l'exploitant, nom |
| -1051073580 | cr161_technicalrepresentativename | nopspi_simulatorcontact: nopspi_name | Mappé : technique de l'exploitant, nom |
| -237168208 | cr161_technicalrepresentativephone | nopspi_simulatorcontact: nopspi_phone | Mappé : technique de l'exploitant, téléphone |
| -493425409 | cr161_tcrepresentativename | nopspi_simulatorcontact: nopspi_name | Mappé : représentant TC de l'exploitant, nom |
| -862593743 | cr161_tcrepresentativerole | nopspi_simulatorcontact: nopspi_title | Mappé : représentant TC de l'exploitant, titre |
| -378244620 | cr161_tcrepresentativeemail | nopspi_simulatorcontact: nopspi_email | Mappé : représentant TC de l'exploitant, courriel |
| -560243874 | cr161_sponsormgmtrepresentativename | nopspi_simulatorcontact: nopspi_name | Mappé : direction du promoteur, nom |
| -1945840812 | cr161_sponsormgmtrepresentativetelephone | nopspi_simulatorcontact: nopspi_phone | Mappé : direction du promoteur, téléphone |
| -1640482557 | cr161_sponsormgmtrepresentativeemail | nopspi_simulatorcontact: nopspi_email | Mappé : direction du promoteur, courriel |
| -488945586 | cr161_sponsortechnicalrepresentativeemail | nopspi_simulatorcontact: nopspi_email | Mappé : technique du promoteur, courriel |
| -553859214 | cr161_sponsortcrepresentativetelephone | nopspi_simulatorcontact: nopspi_phone | Mappé : représentant TC du promoteur, téléphone |
| -698468636 | cr161_sponsortcrepresentativeemail | nopspi_simulatorcontact: nopspi_email | Mappé : représentant TC du promoteur, courriel |
| -930198690 | cr161_naaname | nopspi_naaname | Mappé : texte |
| -1805928661 | nopspi_naarecurrentdue | nopspi_naarecurrentdue | Mappé : yyyy-MM-dd |
| -2034942400 | cr161_naaqualificationlevel | nopspi_naaqualificationlevel | Mappé : texte |
| -1106416557 | cr161_flightcontroldatarev | nopspi_flightcontroldatarevision | Mappé : texte |
| -1876305794 | cr161_enginedatarevision | nopspi_enginedatarevision | Mappé : texte |
| -459812750 | cr161_avionicsstdrev | nopspi_avionicsstandardrevision | Mappé : texte |
| -415784381 | cr161_evstxt | nopspi_evaluationreport: nopspi_evs | Mappé : Yes ou No |
| -1202552415 | cr161_gpsmodel | nopspi_gpsmodel | Mappé : texte |
| -349652709 | cr161_fmsmodel | nopspi_fmsmodel | Mappé : texte |
| -1891643740 | cr161_nvgtxt | nopspi_evaluationreport: nopspi_nvg | Mappé : Yes ou No |
| -1444606564 | cr161_acasiiiver | nopspi_evaluationreport: nopspi_tcas | Mappé : Yes ou No |
| -1041976710 | cr161_catiitxt | nopspi_evaluationreport: nopspi_catii | Mappé : Yes ou No |
| -1290210768 | cr161_lpvtxt | nopspi_evaluationreport: nopspi_lpv | Mappé : Yes ou No |
| -184907413 | cr161_glstxt | nopspi_evaluationreport: nopspi_gls | Mappé : Yes ou No |
| -1276238876 | cr161_ndbtxt | nopspi_evaluationreport: nopspi_ndb | Mappé : Yes ou No |
| -1287422459 | cr161_vordmetxt | nopspi_evaluationreport: nopspi_vordme | Mappé : Yes ou No |
| -352340078 | cr161_autolandtxt | nopspi_evaluationreport: nopspi_autoland | Mappé : Yes ou No |
| -651136693 | cr161_autocoupledapproachtxt | nopspi_evaluationreport: nopspi_autocoupledapproach | Mappé : Yes ou No |
| -2021082872 | cr161_autogoaroundtxt | nopspi_evaluationreport: nopspi_autogoaround | Mappé : Yes ou No |
| -1938741891 | cr161_rolloutguidancetxt | nopspi_evaluationreport: nopspi_rolloutguidance | Mappé : Yes ou No |
| -755901635 | cr161_additionalqualification1 | nopspi_simulatorqualification | Mappé : ligne 1 de la table enfant |
| -1372614308 | cr161_additionalqualification3 | nopspi_simulatorqualification | Mappé : ligne 3 de la table enfant |
| -528185053 | cr161_additionalqualification5 | nopspi_simulatorqualification | Mappé : ligne 5 de la table enfant |
| -2029096889 | cr161_additionalqualification6 | nopspi_simulatorqualification | Mappé : ligne 6 de la table enfant |
| -724367429 | cr161_fstdrestrictions3 | nopspi_simulatorrestriction | Mappé : ligne 3 de la table enfant |

## Contacts

Chaque champ de contact lit le premier contact actif d'un rôle donné, à partir de l'action *List contacts* et de son filtre de rôle. Le champ « role » du modèle affiche le titre du contact (le schéma ne comporte pas de texte de rôle distinct).

| Rôle | Nom | Téléphone | Courriel | Titre (le champ role du modèle) |
| --- | --- | --- | --- | --- |
| Direction de l'exploitant | -351344877 | 1342668906 | 1970929279 | aucun |
| Technique de l'exploitant | -1051073580 | -237168208 | 1619637692 | aucun |
| Représentant TC de l'exploitant | -493425409 | 827176631 | -378244620 | -862593743 |
| Direction du promoteur | -560243874 | -1945840812 | -1640482557 | aucun |
| Technique du promoteur | 1886518307 | aucun (le modèle ne comporte pas de téléphone pour ce rôle) | -488945586 | aucun |
| Représentant TC du promoteur | 904187692 | 1057284677 et -553859214 | -698468636 | 1072011072 |

Les identifiants dans le tableau sont les identifiants de champs du modèle. Un rôle sans contact laisse ses champs vides. Lorsqu'un simulateur a plus d'un contact actif pour un rôle, la première ligne de la liste est affichée.

## Laissés vides volontairement

Sept champs du modèle ne sont pas remplis. Il ne s'agit pas de données du simulateur, donc le flux les laisse vides volontairement :

- **Champs de la demande** (4) : la catégorie, la date d'évaluation proposée, le choix de SLA et le numéro SLA appartiennent à une demande, et non au simulateur. Le profil décrit le simulateur, et le déclencheur est le simulateur. Ils nécessiteraient un flux fondé sur la demande.
- **Norme de qualification** (1) : la norme fait partie du nom de la base de qualification, que le flux affiche (la recherche de la base de qualification).
- **Adresses d'organisation** (2) : les adresses d'organisation de l'exploitant et du promoteur se trouvent sur la table des entreprises. Elles devront être ajoutées lorsque les colonnes d'adresse de cette table seront connues.

## Modèle et fichier

- Modèle : le document Word « FSTD Qualification Profile », soit le modèle v1 `/Powerapps Logic Files/FSTD Template.docx`. L'action Word lit sa source, son lecteur et son fichier à partir de trois variables d'environnement (voir [Valeurs dynamiques](#valeurs-dynamiques)).
- **Valeurs à confirmer** : les valeurs par défaut en développement des trois variables sont copiées de la v1. Elles doivent être confirmées dans chaque environnement après l'importation, avant la première exécution.
- L'action Word est écrite dans `flows/lib/qualification_profile/word.py` avec `connector()` de flowkit : aucun assistant flowkit ne couvre *Word Online (Business) CreateFileItem*.
- Fichier : `nopspi_file` sur `nopspi_evaluationreport` (une colonne de fichier Dataverse), écrit avec `UpdateEntityFileImageFieldContent` (jeu d'entités `nopspi_evaluationreports`, identifiant d'enregistrement tiré de la ligne déclencheuse). La forme est celle de l'écriture de fichier du flux v1 `GenericEmailtodataversetableV2`.
- Nom de fichier : `<ID TC> FSTD Qualification Profile <date de délivrance>.docx`. L'ID TC est celui du simulateur, la date de délivrance est celle du rapport (`yyyy-MM-dd`), ou la date d'aujourd'hui à l'heure de l'Est lorsque le rapport n'a pas de date de délivrance.

## Règles

- Un champ du modèle que la correspondance des champs n'énumère pas est laissé vide dans le document.
- La colonne de fichier et les contacts ne sont pas des filtres du déclencheur : l'écriture du document ne redémarre pas le flux, et une modification d'un contact ne le démarre pas.
- Les capacités proviennent de la colonne Capacités du rapport, afin que le document reflète ce que l'évaluation a constaté. Les champs descriptifs proviennent du simulateur de l'évaluation du rapport.
- Aucun courriel, aucune copie SharePoint, aucun lien de partage. La v1 définissait les propriétés SharePoint, un lien de modification à l'échelle de l'organisation et un courriel à l'inspecteur ; rien de tout cela n'est dans la v2.
- Erreurs : le flux ne comporte aucune gestion d'erreurs propre (aucun courriel n'est envoyé, il n'y a donc aucune liste d'erreurs à signaler).

## Tests

Les tests se trouvent dans `flows/lib/qualification_profile/tests/` et sont exécutés par `pnpm test:flows` (donc par `pnpm check`).

- `test_qualification_profile.py` : le flux réussit les vérifications de flowkit ; le déclencheur (table, message, colonnes de filtre = le résultat, la date de délivrance, la date de validité et les capacités du rapport, jamais la colonne de fichier ni une colonne de contact) ; les lectures dans l'ordre (rapport, évaluation, simulateur, contacts) ; les paramètres `$select` et `$expand` ; le document comporte un champ par champ mappé du modèle (101), les capacités provenant du rapport ; la valeur formatée du niveau de qualification ; les variables du modèle ; l'écriture du fichier dans la colonne de fichier du rapport ; le nom du fichier (ID TC, date de délivrance ou date du jour) ; aucune action de courriel ni de SharePoint ; et la correspondance entre le fichier `flow.json` documenté sur cette page et la compilation. Il vérifie également les variables déclarées, qu'aucun numéro de choix (89763xxxx) n'est écrit en dur, et que la recherche de choix constitue les premières actions du flux.
- `test_field_map.py` : chaque colonne de rapport (`EvaluationReport`, les 42 colonnes du schéma), de simulateur et de contact lue par les champs existe dans `lib.nsep.tables`, et la colonne de nom de chaque recherche est la colonne principale de sa table ; le déclencheur lit uniquement les colonnes du rapport, et le `$select` du simulateur lit uniquement les colonnes du simulateur (jamais le fichier) ; le tableau de correspondance sur cette page énumère les 108 champs du modèle, les 101 champs mappés sont dans `FIELD_MAP`, et les 7 autres sont ceux laissés vides volontairement, chacun avec sa raison.
- `test_rendering.py` : les options de capacité (`Yes` ou `No`, lues depuis le rapport), les lignes de liste (la ligne N dans l'ordre de création), les dates (`yyyy-MM-dd`), le texte numérique et les champs de texte.
- `test_contacts.py` : le filtre de *List contacts* (le simulateur de l'évaluation, actif) et le `$select` ; un filtre de rôle par rôle sur la liste, comparant avec le numéro de rôle recherché ; chaque champ de contact lit la première ligne de son rôle.

## Valeurs dynamiques

Rien de ce qui diffère d'un environnement à l'autre, ni aucun numéro de choix, n'est inscrit en dur dans le flux.

- **Variables lues** : la source, le lecteur et le fichier du modèle, `nopspi_NsepProfileTemplateSource`, `nopspi_NsepProfileTemplateDrive` et `nopspi_NsepProfileTemplateFile` (déclarées dans `flows/lib/nsep/environment.py`, énumérées dans `environment_variables` du flux). L'action Word les lit avec `.expression`. Le flux n'envoie aucun courriel, il ne lit donc ni la boîte aux lettres partagée, ni les liens d'enregistrement, ni l'URL d'environnement.
- **Clés de choix utilisées** : les six rôles de contact, `nopspi_simulatorcontact|nopspi_role|<label>` (Operator management, Operator technical, Operator TC representative, Sponsor management, Sponsor technical, Sponsor TC representative). `lookup_for` s'exécute en premier (`List_Choice_values`, `Select_Choice_values`, `Choice_values` et la vérification), et chaque filtre de rôle compare le rôle du contact à `Choice_values` au moment de l'exécution.
- **Niveau de qualification** : pas une clé. Le document affiche la valeur formatée (libellé) de la colonne `nopspi_qualificationlevel` du simulateur, soit `nopspi_qualificationlevel@OData.Community.Display.V1.FormattedValue` de `Get_simulator`. À confirmer lors de la première exécution en dev que la sortie de l'action *Get a row* de Dataverse porte cette annotation.
- **`statecode`** : les contacts actifs sont lus avec `statecode eq 0` (une valeur système de Dataverse, numérique par conception).

Les noms des tables partagées (chaque colonne de `Simulator` et de `SimulatorContact`, sous son nom de schéma) sont testés dans `flows/lib/nsep/tests/test_simulator_columns.py`.

## Points en suspens

1. **Marque d'aéronef.** Le champ v1 « Aircraft make » est un texte libre. Le simulateur v2 possède une recherche de type d'aéronef, et ce flux affiche son nom. Confirmer que la marque d'aéronef correspond au type d'aéronef, ou ajouter plutôt une colonne de texte. Un simulateur sans type d'aéronef laisse ce champ vide.
2. **Base et norme de qualification.** La « Qualification Basis » v1 correspond à la recherche de base de qualification. La « Qualification Standard » v1 est laissée vide volontairement (voir ci-dessus). La « NAA Qualification Basis » est une colonne de texte.
3. **Champs du modèle v1 en double.** Le modèle v1 imprime certaines colonnes deux fois : la classe EFB, le modèle GPS, le modèle FMS et le téléphone du représentant TC du promoteur. Chaque copie est une ligne du tableau et lit la même colonne.
4. **Année de fabrication et numéro de série du fabricant.** La v1 imprimait la date de fabrication sous forme de texte. Le champ affiche désormais l'année de fabrication v2 (un nombre entier). Le numéro de série du fabricant lit désormais la colonne du numéro de série du fabricant du simulateur (la v1 lisait celle de la demande). Confirmer les deux.
5. **Colonnes de capacité à confirmer.** Le champ « VNAV » du modèle lit la capacité Baro-VNAV du rapport, et son champ « ACAS II/III » lit la capacité TCAS du rapport. Confirmer les deux correspondances. Les capacités du rapport sont celles que définit l'évaluation : confirmer que les indicateurs du modèle proviennent bien du rapport d'évaluation et non du simulateur.
6. **Valeurs provisoires du modèle.** La source, le lecteur et le fichier sont des valeurs v1, à confirmer dans l'environnement v2 (voir « Modèle et fichier »).
7. **Appels Dataverse à confirmer lors de la première exécution en dev.** Vérifier que `GetItem` accepte `$expand` pour les noms de recherche ; que le corps du déclencheur contient `nopspi_evaluationreportid` ; que `GetItem` retourne `_nopspi_evaluationid_value` sur le rapport et `_nopspi_simulatorid_value` sur l'évaluation (tous deux sélectionnés) ; que `List rows` accepte un filtre sur la recherche de simulateur du contact (`_nopspi_simulatorid_value`) et sur `statecode` ; et que `UpdateEntityFileImageFieldContent` accepte l'élément et le nom de fichier tels qu'écrits ici (copiés de la v1).
8. **Identifiants des champs du modèle.** Ils sont liés au fichier modèle. Le téléversement d'une nouvelle version du modèle, ou d'une nouvelle copie, modifie ces identifiants et la correspondance des champs doit alors être reconstruite d'après le nouveau fichier.
9. **Libellés de choix.** Seul le niveau de qualification est un choix dans la correspondance. Son libellé est la valeur formatée que Dataverse renvoie avec la colonne du simulateur, de sorte qu'un nouveau niveau ne nécessite aucun changement dans le flux (le libellé de l'environnement est affiché).
10. **Déclencheur.** Une modification du résultat, de la date de délivrance, de la date de validité ou de la colonne Capacités du rapport démarre le flux. Une modification d'un contact ne le démarre pas (voir [Déclencheur](#déclencheur)). Une modification d'une colonne du simulateur seule ne démarre pas le flux : les champs descriptifs du simulateur sont lus lorsque le rapport change.
11. **Lignes de liste.** Les lignes d'une liste sont lues dans l'ordre de création (`createdon asc`) : la ligne 1 est la première ajoutée au simulateur. Une liste affiche jusqu'au nombre de lignes que le modèle prévoit (trois aéroports, six qualifications supplémentaires, trois restrictions).

## Changements par rapport à la v1

- Le flux v1 était une exportation sur demande à l'étape du flux des processus d'affaires ; ce flux s'exécute à chaque modification du résultat, des dates ou des capacités d'un rapport d'évaluation, et écrit le document sur le rapport plutôt que dans SharePoint.
- Aucun courriel à l'inspecteur, aucun lien de partage, aucune propriété de fichier SharePoint.
- L'action `Update a row` sans champ de la v1 (utilisée pour lire) devient un `GetItem` avec `$expand`.
- Les champs v1 au niveau de la demande (catégorie, date d'évaluation proposée, SLA) ne figurent pas dans ce flux (voir ci-dessus).
