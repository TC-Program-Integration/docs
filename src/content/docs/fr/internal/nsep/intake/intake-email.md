---
title: "Réception par courriel (formulaire de demande Word)"
sidebar:
  label: "Courriel (formulaire Word)"
---

Un exploitant (ou un membre du personnel) envoie par courriel le formulaire de demande du NSEP, le modèle Word comportant des contrôles de contenu, à la boîte aux lettres partagée,
dans le dossier Pending Requests. Le flux lit le formulaire, associe ses contrôles de contenu à l'objet de réponses de la réception
partagée et exécute les étapes partagées ([Réception : les étapes partagées](/docs/fr/internal/nsep/intake/shared-steps/)) : la demande, l'appareil (un simulateur
Proposed lorsque TC ne le connaît pas encore), les anomalies de réception, l'accusé de réception envoyé à la personne-ressource et l'avis à l'équipe des
responsables. Il enregistre également le fichier Word comme document de demande (source Courriel) de la demande. C'est l'un des deux canaux de réception ; l'autre est
[Réception Formulaires GC](/docs/fr/internal/nsep/intake/intake-gcforms/). Il remplace le flux v1 `GenericEmailtodataversetableV2`, qui créait la
demande à partir du même formulaire.

## Le flux

`flows/intake-email/flow.py` (clé `IntakeEmail`, nom complet « NSEP Intake email ») est un flux de la solution NSEP.
Il possède son propre identifiant de flux de travail fixe (défini dans `flows/solution.json`). Sa définition est
`flow.json` (dans le dépôt du projet), générée par `pnpm flows:build`.

1. **Trigger** (Déclencheur) : `When a new email arrives` sur la boîte aux lettres partagée (`SharedMailboxOnNewEmailV2` d'Office 365, la boîte aux lettres et
   le dossier provenant de leurs variables d'environnement, avec pièces jointes). La condition est qu'un nom de pièce jointe se termine par `.docx` (`notes.docx.pdf` ne démarre
   pas d'exécution). Une exécution par courriel (fractionnement sur la liste des courriels).
2. **Word_attachments** : les pièces jointes dont le nom se termine par `.docx` (sans égard à la casse). Seule la première est
   lue.
3. **Other_attachments** et **Other_attachment_names** : toutes les autres pièces jointes, par nom. Elles ne sont pas lues ; leurs
   noms figurent dans les détails (voir ci-dessous).
4. **Initialize_word_fields** : la variable objet qui contient les contrôles de contenu lus dans le fichier.
5. **Read_word_file** (une portée ; tout ce qui concerne le fichier Word s'y trouve) :
   - **Run_folder_path** : la variable du dossier temporaire suivie de l'identifiant de l'exécution (`workflow()?['run']?['name']`).
   - **Get_word_attachment** : télécharge le premier `.docx` (`GetAttachment_V2`).
   - **Write_word_file_to_temp** : l'écrit dans le dossier d'exécution (sous le nom `request.docx`), dans le OneDrive du propriétaire de la connexion.
     L'écriture crée le dossier : OneDrive Entreprise n'offre aucune opération de création de dossier.
   - **Extract_word_file** : l'extrait dans le dossier d'exécution (destination : le chemin du dossier) avec l'action Extract
     archive de OneDrive (un `.docx` est une archive zip). Le résultat énumère les composants. Lorsqu'un identifiant de fichier était donné en destination, OneDrive créait un dossier
     portant cet identifiant à la racine du lecteur.
   - **Word_parts** : les composants dont le nom contient `document` et se termine par `.xml` (`word/document.xml`).
   - **For_each_word_part**, puis **For_each_content_control** : pour chaque composant, chaque contrôle de contenu (`w:sdt`) fournit sa
     balise (la clé) et son texte (la valeur). La clé est nettoyée comme dans la v1 (points et apostrophes supprimés, espaces remplacés par des
     traits de soulignement). Une case à cocher vaut `true` lorsqu'elle est cochée (☒) et `false` lorsqu'elle est vide (☐). La valeur est inscrite dans
     `Word_fields`. Les boucles s'exécutent une à la fois : elles partagent la variable.
6. **Answers** : l'objet de réponses de la réception partagée (clés dans `flows/lib/intake/answers.py`), construit à partir de
   `Word_fields` et du courriel, selon le tableau ci-dessous.
7. **Les étapes partagées** (`Initialize_intake_issues` à `If_email_errors`), dans l'ordre indiqué sur la page partagée.
8. **Create_request_document** et **Write_request_document_file** : le fichier Word est enregistré comme document de demande
   (`nopspi_requestdocument`) lié à la nouvelle demande, de type Autre et de source Courriel, au statut Stocké. La ligne est
   créée d'abord (son nom est celui du fichier), puis `UpdateEntityFileImageFieldContent` écrit le fichier, tel que reçu dans
   le courriel, dans la colonne Fichier du document. S'exécute une fois `Create_request` réussi, en parallèle avec les étapes
   du simulateur et des courriels qui suivent. La demande n'a plus de colonne de fichier pour le formulaire (en voie d'abandon).
9. **Temp_files** et **Delete_temp_files** : listent le fichier Word copié et les fichiers extraits (pas les dossiers), puis
   suppriment chacun par son identifiant (`DeleteFile`). Ils s'exécutent après **Write_request_document_file** et les envois
   (`If_contact_email_valid`, `Send_lead_notice` et son gestionnaire), quel que soit leur statut (`Succeeded`, `Failed`, `Skipped` ou
   `TimedOut`), de sorte que rien ne s'exécute en parallèle avec eux et qu'une étape en échec nettoie tout de même. Une lecture en échec ignore les étapes
   partagées, et les actions ignorées comptent comme terminées, si bien que les fichiers sont tout de même supprimés. OneDrive Entreprise ne peut pas supprimer
   un dossier (`DeleteFile` sur un identifiant de dossier répond « File not found »), donc le dossier d'exécution vide et ses sous-dossiers `word` et `_rels`
   restent dans le dossier temporaire : videz-le de temps à autre.
10. **If_email_errors** : la dernière action de l'exécution, après la suppression. Lorsqu'un envoi a échoué, elle termine l'exécution en échec (`Failed`),
    en énumérant les échecs. Les étapes partagées ne s'exécutent que lorsque la lecture a réussi ; lorsqu'elle échoue, l'exécution se termine en échec et
    aucune demande n'est créée.

Aucun site SharePoint n'est utilisé. Les fichiers temporaires résident uniquement dans OneDrive, et chaque exécution supprime son propre dossier.

## Le formulaire Word est le contrat

Les **balises** des contrôles de contenu du modèle Word constituent le contrat entre le formulaire et le flux. Chaque réponse est lue
à partir du contrôle dont la balise figure dans `WORD_TAGS` (paramètres). Renommer une balise dans le modèle implique de modifier
`WORD_TAGS` dans la même modification ; une balise non listée est ignorée. Les balises sont celles de la v1 :

| Balise Word (nettoyée) | Clé dans Answers | Règle |
|---|---|---|
| `Operator` | `operator` | texte, le nom de l'exploitant (recherché par nom dans les étapes partagées) |
| `OperatorManagement_Email` | `contact_email` | texte, le courriel de la personne-ressource |
| `SponsorOrgName` | `sponsor` | texte, le nom du promoteur |
| `TCIDNumber`, puis `TCID_Number` | `tc_id` | texte ; la première des deux qui n'est pas vide |
| `Request_Type` | `request_type` | `New Simulator` donne New simulator, `Existing Simulator` donne Recurrent ; tout autre texte reste vide (une anomalie) |
| `SLA` | `sla` | `Yes` ou `true` (ou une case cochée) donne vrai ; sinon faux. L'indicateur SLA de la demande vaut Oui lorsque cette valeur ou l'indicateur SLA de l'exploitant vaut Oui (page partagée, étape 5) |
| `FSTD_Location` | `location` | texte |
| `FSTD_Manufacturer` | `manufacturer` | texte |
| `Qualification_Level` | `qualification_level` | les libellés de la lettre d'intention de Formulaires GC (en anglais ou en français) convertis vers le niveau v2 ; tout autre texte est vide |
| `Qualification_Standard` | `qualification_standard` | texte ; les étapes partagées indiquent « Qualification basis to set » lorsqu'il est fourni |

`contact_name` est la partie de l'adresse de l'expéditeur qui précède le `@` (par exemple `jane.doe` pour jane.doe@example.org),
car le canal courriel n'a pas de champ de nom. Le formulaire Word n'a pas de contrôle de nom de contact.

Les autres clés sans balise sont vides : `contact_phone`, `requested_evaluation_date`, `aircraft_type`,
`type_rating`, `authority_id`, `approval_authority`, `training_changes`, `modification_description` et
`qualification_issue` (le courriel ne comporte aucun contrôle de ce type). Les trois clés Oui/Non (`affects_training`, `impacts_mqtg`,
`dynamics_changes`) valent `false`. `priority` vaut Regular (le formulaire n'en demande aucune ; la même valeur par défaut que la réception Formulaires GC).
`received_on` est la date à l'heure de l'Est du champ `receivedDateTime` du courriel. `details` contient la liste des autres pièces jointes :
`Other attachments: a.pdf, b.xlsx`, ou vide lorsqu'il n'y en a aucune.

Les balises v1 qui n'ont aucune réponse correspondante en v2 ne sont pas lues : `Mfgrs_ID_or_Ser_No` et `SLANumber`.

## Paramètres et espaces réservés

`flows/lib/intake_email/settings.py` :

- L'identifiant du dossier « Pending Requests » est la variable d'environnement `nopspi_NsepIntakeFolderId`. Sa valeur par défaut
  en développement est le dossier de réception de la boîte aux lettres partagée que surveillait le flux de réception v1 (la forme `Id::...`). Chaque
  environnement définit sa propre valeur : copiez-la depuis le sélecteur de dossiers de Power Automate à cet endroit. Le déclencheur surveille le dossier
  désigné par la variable ; celle-ci doit donc pointer vers le dossier Pending Requests avant d'activer le flux.
- Le dossier temporaire est la variable d'environnement `nopspi_NsepIntakeTempFolder` (par défaut `/NSEP intake`) : le
  dossier OneDrive du propriétaire de la connexion destiné aux copies temporaires. Chaque exécution y crée un sous-dossier portant son identifiant d'exécution
  et le supprime à la fin. C'est le OneDrive du propriétaire de la connexion qui est utilisé : utilisez un compte qui demeure dans le
  locataire (la v1 dépendait d'un OneDrive personnel dont le propriétaire avait quitté l'organisation).
- `WORD_TAGS`, `WORD_REQUEST_TYPES`, `WORD_QUALIFICATION_LEVELS` : le contrat de balises ci-dessus. Les deux tableaux de correspondance donnent le
  libellé anglais de chaque type de demande et de chaque niveau ; le numéro provient de la recherche des choix.

Le modèle Word (le formulaire de renseignements généraux sur le FSTD) ne se trouve pas dans ce dépôt ; ses balises de contrôles de contenu forment le contrat ci-dessus. Le modèle est « FSTD General information form.docx », dans Templates > Powerapps Logic Files du site du NSEP (le flux du profil de qualification remplit un autre fichier, « FSTD Template.docx »). Depuis le 2026-12-09, son contrôle « Qualification Level » est une liste déroulante qui offre exactement les libellés anglais de `WORD_QUALIFICATION_LEVELS` (de « Full flight simulator (FFS), Level A » à « Flight training device (FTD), IPC », 13 niveaux) : ce que l'exploitant choisit est ce que le flux reconnaît. Avant, c'était un champ de texte, et un niveau tapé comme « Level D » n'était pas reconnu. Une copie d'un ancien modèle où le texte est l'un de ces libellés fonctionne encore; tout autre texte laisse le niveau vide et ajoute la ligne de problème. Garder la liste déroulante et `WORD_QUALIFICATION_LEVELS` identiques.

Le modèle français, « Formulaire de renseignements généraux sur le FSTD.docx », dans le même dossier, a les mêmes contrôles et les mêmes balises (le flux lit la balise, la langue du texte n'importe donc pas); sa liste déroulante offre les libellés français (de « Simulateur de vol complet (FFS), niveau A » à « Dispositif d'entraînement au vol (FTD), IPC »), que `WORD_QUALIFICATION_LEVELS` associe aussi. Un changement aux contrôles d'un modèle doit être fait dans l'autre.

## Valeurs dynamiques

Le flux lit ces variables d'environnement (déclarées dans `Flow(environment_variables=...)`) : la boîte aux lettres partagée (la boîte aux lettres du
déclencheur et des envois), le courriel de l'équipe des responsables, l'URL de l'environnement et l'identifiant de l'application (ceux de la réception partagée),
l'identifiant du dossier de la boîte aux lettres et le dossier temporaire. Aucun numéro de choix n'est écrit en dur : le flux commence par
`intake_lookup(CHOICE_KEYS)` (`flows/lib/intake/lookup.py`), qui recherche les clés des tableaux de correspondance du fichier Word et les
clés partagées : type de demande (`New Simulator` donne New simulator, `Existing Simulator` donne Recurrent), niveau de qualification
(Level A à Level D, Level 1 à Level 7, MCC et IPC), la priorité par défaut (Regular), ainsi que les clés partagées (le statut
Received, le statut de simulateur Proposed et les textes des types de demandes et des niveaux).

## Règles

- Une exécution démarre pour chaque courriel contenant un fichier dont le nom se termine par `.docx`, quoi qu'il renferme par ailleurs. Seul le premier `.docx` est lu.
- Un formulaire sans type de demande reçoit la ligne d'anomalie des vérifications partagées (« request type missing ») ; la demande est tout de même
  créée, avec les autres réponses.
- Une lecture en échec (le fichier ne peut être extrait, aucun contrôle de contenu) fait échouer l'exécution. Le dossier temporaire est tout de même
  supprimé.
- L'accusé de réception et l'avis au responsable sont les courriels des étapes partagées (voir [réception](/docs/fr/internal/nsep/intake/shared-steps/)).

## Tests

`flows/lib/intake_email/tests/` vérifie : que le flux passe les vérifications de flowkit (avec l'identifiant du dossier de développement comme valeur par défaut) ; l'identifiant du flux de travail et les
connecteurs (aucun SharePoint) ; le déclencheur (boîte aux lettres, dossier, fractionnement, condition `.docx`) ; le premier `.docx` et les
autres pièces jointes ; l'ordre (lecture, puis Answers, puis les étapes partagées) ; le dossier temporaire (nom issu de l'identifiant d'exécution,
supprimé après l'écriture du document de demande et les envois quel que soit leur statut, avec la vérification des erreurs de courriel en dernier) ; le document de demande (`nopspi_requestdocument`, après `Create_request`) ; la
correspondance des balises (les deux balises TCID, les types de demandes, le SLA, le nettoyage des clés, les cases à cocher) ; les boucles d'analyse (une à la fois,
composants `document` uniquement) ; les clés d'Answers (l'ensemble de `lib/intake/answers.py`) ; et que le fichier `flow.json` documenté
correspond à la compilation.

## Points en suspens

- **Premières exécutions en dev (2026-11-25)**, avec un dossier d'essai dans une boîte aux lettres personnelle. Constatés et corrigés :
  - Le premier déploiement a été refusé : le flux utilisait `CreateFolder`, dont le connecteur OneDrive ne dispose pas.
  - L'identifiant de dossier de la variable de boîte aux lettres est l'identifiant REST sous sa forme sécurisée pour les URL (`-` et `_`, et non `/` et `+`). L'identifiant
    copié depuis une adresse Outlook Web comporte un `/`, et le déclencheur échouait chaque minute avec l'erreur « Resource not found for the
    segment ». Le sélecteur de dossiers de Power Automate fournit la bonne forme.
  - La condition du déclencheur lit `body/attachments` (en minuscules, comme dans les requêtes).
  - `receivedDateTime` arrive avec un décalage `+00:00`, que `convertFromUtc` refuse. `formatDateTime(..., 'o')` conserve
    le décalage (la deuxième exécution a également échoué sur ce point) ; il est écrit au format `yyyy-MM-ddTHH:mm:ssZ`, l'heure étant déjà en UTC.
  - L'extraction écrivait dans un dossier racine nommé d'après l'identifiant du fichier, et `DeleteFile` ne peut pas supprimer un dossier (voir l'étape 9).
  La deuxième exécution (après ces correctifs) a écrit, extrait et lu le fichier Word dans le dossier de l'exécution et supprimé les
  fichiers temporaires ; seul Answers a échoué, sur le décalage. La troisième exécution (2026-11-26 01:21 UTC) a réussi de bout en bout :
  demande NSEP-01095 avec son fichier de formulaire, reçue à la date à l'heure de l'Est, les anomalies de réception énumérées, l'accusé de réception
  et l'avis au responsable envoyés.
- **Plus d'un fichier Word** : seul le premier est lu. Les autres sont énumérés dans les détails ; un deuxième fichier Word
  constituant une véritable demande nécessite son propre courriel.
- **Dossier temporaire et Terminate** : `Delete_temp_files` s'exécute avant la vérification des erreurs de courriel, qui demeure la dernière
  action, afin que les fichiers soient supprimés avant la fin d'une exécution. Les dossiers vides `/NSEP intake/<run id>` restent (aucune opération de
  suppression de dossier) : videz le dossier temporaire de temps à autre.
- **Qualification_Standard** (v1 : la norme de qualification de la demande d'évaluation de nouveau simulateur) est lue sous forme de texte
  et signalée au responsable, comme dans la réception Formulaires GC.
- **Priority** vaut toujours Regular : le formulaire ne comporte aucune question sur la priorité.
- **Received on** correspond à la date à l'heure de l'Est du champ `receivedDateTime` du courriel (le courriel du déclencheur, normalisé en UTC avec
  `formatDateTime(..., 'yyyy-MM-ddTHH:mm:ssZ')`).
- **Boîte aux lettres d'essai** : l'accusé de réception est envoyé à la personne-ressource indiquée dans le formulaire. Effectuez d'abord vos essais avec une boîte aux lettres d'essai comme personne-ressource.
