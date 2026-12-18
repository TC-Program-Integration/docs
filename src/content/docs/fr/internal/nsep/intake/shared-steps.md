---
title: "Réception : les étapes partagées"
sidebar:
  label: "Étapes partagées"
---

Chaque canal de réception se termine par les mêmes étapes. Un canal (le courriel Word, `intake-email` ; le canal Formulaires GC,
`intake-gcforms`, voir [Réception Formulaires GC](/docs/fr/internal/nsep/intake/intake-gcforms/)) construit un objet **answers** (réponses), puis exécute ces étapes : les
vérifications, les recherches de l'exploitant, du promoteur, du type d'aéronef et du simulateur, les vérifications propres au canal lorsqu'il en possède, la
demande, le simulateur Proposed (Proposé) lorsque TC ne connaît pas encore l'appareil, les anomalies de réception, l'accusé de réception envoyé à la personne-ressource
et l'avis à l'équipe des responsables. Cette page présente la liste des règles ; le code se trouve dans
`flows/lib/intake/` (sans flux propre, donc sans `flow.json` ici : le flux de chaque canal le génère).

## L'objet answers

Une action Compose nommée `Answers` (`ANSWERS` dans `flows/lib/intake/settings.py`) contient ces clés, qui sont les constantes de
`flows/lib/intake/answers.py`. Les réponses aux choix ont déjà leur valeur v2 ; les réponses Oui/Non sont des booléens ; une réponse
textuelle qui n'a pas été fournie est vide.

| Clé | Signification |
|---|---|
| `received_on` | la date de réception, `yyyy-MM-dd` (heure de l'Est) : la date de soumission du canal, ou vide (auquel cas la date du jour) |
| `operator`, `contact_name`, `contact_email`, `contact_phone` | la personne-ressource (l'exploitant est mis en correspondance avec une entreprise par son nom) |
| `request_type` | le type de demande v2 (`nopspi_requesttype`) ; vide lorsque le libellé est inconnu |
| `priority` | la priorité v2 ; vide lorsque le libellé est inconnu (la demande passe alors à Regular, et est signalée) |
| `requested_evaluation_date` | `yyyy-MM-dd`, ou vide |
| `sponsor` | le nom du promoteur, ou vide |
| `type_rating`, `authority_id`, `approval_authority` | les réponses textuelles de la demande |
| `tc_id` | l'identifiant TC tel que saisi (espaces de début et de fin supprimés par les étapes) |
| `aircraft_type`, `manufacturer`, `qualification_level`, `location` | l'appareil (le simulateur Proposed les reprend) |
| `qualification_standard`, `qualification_issue` | la base de qualification indiquée par le demandeur (texte, ou vide) |
| `affects_training`, `impacts_mqtg`, `dynamics_changes` | booléens |
| `training_changes`, `modification_description`, `details` | les réponses concernant les modifications et les commentaires |
| `sla` | booléen ; l'indicateur SLA de la demande est vrai lorsque cette valeur est vraie ou que l'indicateur SLA de l'exploitant est vrai (voir l'étape 5) |
| clés d'admissibilité initiale (réponses 41–72) | nom légal, type et rôle du demandeur, certificat d'admissibilité, programme de formation et 7 indicateurs de crédit réglementaire, préparation QPS/QTG et notes, qualification des pilotes, soutien périodique et déclaration confirmée (`flows/lib/intake/answers.py`) ; écrites dans la ligne d'admissibilité de la demande (étape 5a) |

## Les étapes, dans l'ordre

Les étapes correspondent aux noms des actions dans le flux. Chaque vérification est un bloc Condition (`If`) : lorsqu'elle échoue, une ligne en anglais est
ajoutée à **Anomalies de réception** (la variable de type tableau `Intake_issues`) et l'exécution continue. Rien ici n'arrête une demande.
Chaque ligne est rédigée en anglais puis en français, « `<English> / <French>` », suivie de « : `<value>` » lorsqu'elle nomme une valeur (par exemple
« Operator not found / Exploitant introuvable : Acme »), afin qu'un responsable puisse la lire dans l'une ou l'autre langue. Les citations ci-dessous indiquent
la moitié anglaise.

1. **Initialize_intake_issues** et **Initialize_email_errors** : deux tableaux vides.
2. **Checks** (`If_contact_email_not_well_formed`, `If_contact_name_missing`, `If_request_type_missing`,
   `If_tc_id_not_valid`, et `If_requested_date_given` contenant `If_requested_date_not_after_today`) :
   - le courriel de la personne-ressource contient un `@` suivi d'un point ;
   - le nom de la personne-ressource et le type de demande sont présents (un libellé de type de demande inconnu reste vide, il est donc signalé) ;
   - l'identifiant TC, lorsqu'il est fourni, comporte de 1 à 6 chiffres après suppression des espaces ;
   - la date d'évaluation demandée, lorsqu'elle est fournie, est postérieure à la date du jour (heure de l'Est).
   - **If_priority_not_recognised** : la priorité est vide (le libellé est inconnu) : « Priority not recognised ». La
     demande passe alors à Regular.
   - **If_qualification_basis_to_set** : la norme ou le numéro de publication est fourni : « Qualification basis to set : `<standard>`
     `<issue>` » (le responsable choisit la base de qualification).
3. **Find_operator** : liste les entreprises dont le nom est égal à la réponse de l'exploitant (espaces de début et de fin supprimés), au plus 2 résultats (`top 2`). Introuvable :
   « Operator not found : `<answer>` ». Deux résultats ou plus : « Several operators match : `<answer>` », et la demande n'est liée à
   aucun des deux. **Find_sponsor** fait de même pour le promoteur (« Several sponsors match ») ; un promoteur vide n'est pas signalé.
4. **Find_simulator** : liste les lignes de `nopspi_simulators` dont l'identifiant TC est égal à l'identifiant TC sans espaces, au plus 1 résultat (`top 1`), avec le nom de son
   type d'aéronef développé (pour la comparaison). Un identifiant TC invalide ne déclenche aucune recherche.
   **Find_aircraft_type** : recherche le type d'aéronef par son nom, au plus 2 résultats (`top 2`), à chaque exécution. Deux résultats ou plus : « Several aircraft types match :
   `<answer>` », et aucun type d'aéronef n'est lié.
   **Les vérifications propres au canal** (l'option `channel_checks`, voir Options de canal) interviennent ici, après les recherches et
   avant la création de la demande.
5. **Create_request** : ajoute la ligne dans `nopspi_requests`, sans `statecode` (le statut Received la rend active) : les
   réponses dans leurs colonnes respectives ; la date de réception issue de `received_on`, sinon la date du jour (heure de l'Est) ; la priorité Regular si elle est vide
   ou inconnue ; la date d'évaluation demandée (vide si non fournie) ; le `statuscode` Received ; les liaisons vers l'exploitant, le promoteur et
   le simulateur lorsqu'ils ont été trouvés (un nom partagé par deux entreprises n'est pas lié). **SLA** : Oui lorsque la réponse `sla` est
   vraie ou, lorsque l'exploitant a été trouvé une seule fois, lorsque `nopspi_sla` de l'entreprise vaut Oui (la colonne de la table des entreprises de NOIR) ;
   une valeur nulle dans l'un ou l'autre cas équivaut à Non. Le champ SLA de la demande vaut Oui ou Non, jamais vide.
5a. **If_request_eligibility** et **Create_request_eligibility** : après `Create_request`, la réception ajoute une ligne
   `nopspi_requesteligibility` liée à la nouvelle demande, avec les 32 réponses d'admissibilité initiale (réponses 41 à 72)
   dans leurs colonnes ; chaque texte est tronqué à la limite de sa colonne. La ligne n'est ajoutée que lorsque la demande
   concerne un nouveau simulateur ou lorsqu'une de ces réponses est donnée. La demande ne conserve aucune de ces réponses
   (décision 47) : la ligne est leur seul emplacement, et il y a au plus une ligne par demande.
6. **If_no_simulator** (lorsqu'aucun simulateur n'a été trouvé) :
   - **Create_simulator** : une ligne dans `nopspi_simulators` avec le `statuscode` Proposed et sans `statecode`, l'identifiant TC (la réponse
     lorsqu'elle est valide, sinon `NEW-` suivi du numéro de demande, par exemple `NEW-NSEP-00001`), le constructeur, l'emplacement, le niveau de qualification,
     et les liaisons vers le type d'aéronef et l'exploitant lorsqu'ils ont été trouvés ;
   - **Update_request_simulator** : lie le simulateur de la demande à la nouvelle ligne ;
   - les lignes « New simulator created as Proposed » et, avec un identifiant TC temporaire, « Set the real TC ID on simulator
     NEW-… ».

   **If_existing_simulator** : lorsqu'un simulateur a été trouvé et que le type de demande n'est pas New simulator, le constructeur,
   l'emplacement, le niveau de qualification et le type d'aéronef sont comparés à ceux du simulateur. Une réponse fournie qui
   diffère (sans tenir compte de la casse ni des espaces) ajoute une ligne telle que `Manufacturer / Constructeur : form / formulaire "A", record / fiche "B"`. Le niveau de qualification
   est comparé selon son numéro de choix et affiché selon son nom de niveau en anglais (le texte correspondant au numéro de la réponse) et le
   texte d'affichage du simulateur (la valeur formatée du niveau), et le type d'aéronef selon son nom. Le simulateur n'est pas modifié. Une réponse
   vide ne constitue pas une différence.
7. **Write_intake_issues** : lorsqu'il y a des lignes d'anomalie, la colonne `nopspi_intakeissues` de la demande les reçoit, une par ligne.
8. **If_contact_email_valid** → **Send_acknowledgement** : lorsque le courriel de la personne-ressource est bien formé, l'accusé de réception
   bilingue (anglais, un filet horizontal, puis français) est envoyé à la personne-ressource depuis la boîte aux lettres partagée. Objet :
   `NSEP request received / Demande reçue par le NSEP – <number>`. Le paragraphe destiné aux demandes comportant des anomalies de réception
   est dans les deux langues. La phrase relative à l'entente sur les niveaux de service (les titulaires d'un SLA envoient l'entente signée par courriel à la boîte aux lettres partagée, en mentionnant le
   numéro de demande) est également dans les deux langues. Après le paragraphe des anomalies vient la liste des éléments du « dossier complet » de la demande,
   choisie selon le type de demande et le parcours d'évaluation indiqués dans les réponses (voir
   [The package lists](/docs/fr/internal/nsep/lifecycle/request-status/#les-listes-de-dossier-complet)) ; le paragraphe S-Filer invite à y déposer le QTG
   et les autres fichiers volumineux ; chaque langue se termine par la signature du responsable. Le texte correspond à la section « Acknowledgement email »
   de `notes/intake/form-spec.md`, dans `flows/lib/intake/acknowledgement.py`.

   Le nom de l'exploitant, l'identifiant TC et chaque ligne d'anomalie sont échappés en HTML dans l'accusé de réception et
   dans l'avis au responsable (`html_text` dans `flows/lib/nsep/email_layout.py`, l'unique assistant partagé par les flux), de sorte
   qu'une valeur contenant `<`, `&` ou un guillemet s'affiche comme du texte.
9. **Send_lead_notice** : envoyé à la variable de l'équipe des responsables du NSEP (`nopspi_NsepLeadTeamEmail`), objet `New request <number> - <type> / Nouvelle demande <number> -
   <type>` (anglais, puis français), contenant le lien vers la demande, l'exploitant, l'identifiant TC et les lignes d'anomalies sous forme de liste (ou « No
   intake issues »).
10. **If_email_errors** : lorsqu'un envoi a échoué (son gestionnaire d'erreurs l'a consigné dans Email errors), l'exécution se termine en échec (`Failed`)
    en énumérant les échecs, après les deux envois et leurs gestionnaires. C'est la dernière action de l'exécution. Un canal peut insérer ses
    propres actions juste avant (le canal par courriel y écrit le fichier du formulaire de demande et y supprime son dossier temporaire).

Chaque envoi passe par `send_from_shared_mailbox` dans `lib/nsep` (avec deux nouvelles tentatives) et est enveloppé dans un bloc `catch`.

## Options de canal

Un canal appelle `intake_steps()` (`flows/lib/intake/steps/__init__.py`) avec ses propres options. Chaque option reprend par défaut
le comportement actuel du courriel de réception, de sorte qu'un canal qui n'en transmet aucune obtient les mêmes actions.

| Option | Valeur par défaut | Ce qu'elle fait |
|---|---|---|
| `before_errors` | aucune | Les propres actions du canal qui s'exécutent avant la vérification des erreurs de courriel, laquelle demeure la dernière action. Cette vérification attend chacune d'entre elles quel que soit son statut. Le courriel de réception y écrit son fichier de formulaire de demande et y supprime son dossier temporaire. |
| `channel_checks` | aucune | Les propres actions de vérification du canal. Chacune ajoute des lignes au tableau des anomalies de réception à l'aide de `add_issue`. Elles s'exécutent après les recherches et avant `Create_request`, de sorte que leurs lignes figurent dans la demande, dans le paragraphe des anomalies de l'accusé de réception et dans l'avis au responsable. Une vérification de canal lit les réponses et les recherches, pas la demande. |
| `documents_paragraph` | `DOCUMENTS_BY_EMAIL` | Le paragraphe relatif aux documents utilisé par l'accusé de réception. `DOCUMENTS_BY_EMAIL` invite la personne-ressource à envoyer commentaires et documents par courriel à la boîte aux lettres partagée (le texte actuel). `DOCUMENTS_ATTACHED` indique que les documents joints au formulaire ont été reçus et demande d'envoyer les suivants par courriel (Formulaires GC). Les deux sont suivis du paragraphe S-Filer et se trouvent dans `flows/lib/intake/acknowledgement.py`. |

## Paramètres et espaces réservés

- `flows/lib/intake/settings.py` : les noms des variables, les noms des actions lues par les règles, `MAX_TC_ID_DIGITS = 6` et
  le préfixe `NEW-`.
- `flows/lib/intake/choices.py` : les libellés anglais et français des types de demandes, des priorités, des réponses Oui/Non,
  des niveaux de qualification, des parcours d'évaluation, des utilisations de l'appareil et des engagements relatifs au QTG, chacun associé à son
  libellé anglais, ainsi que le texte anglais de chaque niveau et type de demande. Partagé par tous les canaux de formulaire.
- `flows/lib/intake/lookup.py` : la recherche de choix par laquelle chaque exécution commence (voir Valeurs dynamiques ci-dessous).
- Le libellé des courriels se trouve dans `flows/lib/intake/acknowledgement.py` (l'accusé de réception) et `texts.py` (son objet, le
  paragraphe des anomalies et l'avis au responsable). Les mentions « reference to confirm » de `notes/intake/form-spec.md` sont conservées dans
  le texte jusqu'à leur confirmation par l'équipe.
- La demande reçoit les réponses sur la demande des décisions 27 et 30 (parcours d'évaluation, utilisation de
  l'appareil, engagement relatif au QTG, présentation du QTG, contact pour le recouvrement des coûts, moyens de
  conformité équivalents, scènes d'aéroport canadiennes et entreprises canadiennes pour la BASA SIP) ainsi que les
  32 réponses d'admissibilité initiale de la décision 39 (`flows/lib/intake/answers.py` et `eligibility_choices.py`) vont
  à la ligne d'admissibilité de la demande, et non à la demande (étape 5a). Un
  canal ou type de demande qui ne les demande pas les laisse vides ; le fichier Word du canal courriel n'en demande
  aucune.

## Valeurs dynamiques

Aucune valeur d'environnement ni aucun numéro de choix n'est écrit en dur dans ces étapes. Le flux déclare les variables qu'il lit
(`INTAKE_ENVIRONMENT_VARIABLES` dans `flows/lib/intake/settings.py`, plus celles propres au canal) :

- `nopspi_NsepSharedMailbox` : l'expéditeur de l'accusé de réception et de l'avis au responsable, ainsi que l'adresse écrite dans le
  texte de l'accusé de réception.
- `nopspi_NsepLeadTeamEmail` : le destinataire (`To`) de l'avis au responsable (la boîte aux lettres partagée jusqu'à ce que l'adresse de groupe existe).
- `nopspi_NsepEnvironmentUrl` et `nopspi_NsepAppId` : le lien vers l'enregistrement dans l'avis au responsable
  (`environment_record_link`).

Chaque exécution commence par `intake_lookup(keys)` (`lookup.py`) : la recherche des choix correspondant aux clés utilisées par les étapes partagées (le
statut Received, la priorité Regular, le simulateur Proposed, les types de demandes et les niveaux affichés par les textes) ainsi que les
clés propres au canal, vérifiées une seule fois. Les étapes lisent ensuite les numéros avec `value()` et `value_expr()`, un tableau de correspondance de libellés
avec `label_choice()` (le libellé anglais, puis le numéro), et reconvertissent un numéro en texte avec `choice_text()`. Une
clé manquante met fin à l'exécution en échec (`ChoiceValueMissing`).

## Points en suspens

- **Liaisons nulles (`Null binds`).** Une recherche qui n'a rien trouvé est écrite comme une liaison nulle. Vérifier lors de la première exécution en développement que Dataverse
  l'accepte à la création ; sinon, les liaisons nécessiteront une mise à jour distincte.
- **Objet de l'avis au responsable** est désormais bilingue (anglais, puis français). Les notes indiquent que les courriels destinés au personnel ont un objet en français ;
  l'équipe confirmera l'ordre.
- **La priorité** et le **type de demande** qui ne sont pas reconnus sont signalés, et non devinés. L'équipe confirmera qu'on demande à nouveau au demandeur
  plutôt que de laisser le responsable choisir une valeur.
- **Les dates provenant du formulaire** sont lues telles qu'elles arrivent. Une date qui n'est pas au format `yyyy-MM-dd` fait échouer la vérification
  « postérieure à aujourd'hui » de l'exécution ; vérifier le format sur la soumission d'essai.
