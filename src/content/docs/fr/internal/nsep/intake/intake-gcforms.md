---
title: "Réception Formulaires GC (lettre d'intention)"
sidebar:
  label: "Formulaires GC (lettre d'intention)"
---

> **Pour :** le responsable NSEP et l'équipe d'intégration des programmes. **Résultat :** une lettre d'intention transmise par Formulaires GC devient
> une demande, avec ses documents, les vérifications, l'accusé de réception et l'avis à l'équipe des responsables, comme les autres canaux.

La lettre d'intention arrive par Formulaires GC (décision 17 dans `notes/design/decisions.md`) ; le formulaire Word par courriel constitue l'autre
canal. Une soumission Formulaires GC ne peut pas être lue par un flux : elle est chiffrée, et son API exige un jeton signé. Le travail est donc
scindé en deux :

1. La **Fonction de synchronisation** ([Fonction de synchronisation Formulaires GC](/docs/fr/internal/nsep/gcforms/gcforms-sync/)) lit chaque nouvelle soumission via l'API de Formulaires GC,
   la déchiffre et l'écrit dans la table intermédiaire `nopspi_gcformssubmission` avec le statut **Received**. Elle
   enregistre également les fichiers de la soumission comme documents de demande (`nopspi_requestdocument`).
2. Le **flux** `intake-gcforms` démarre sur cette ligne, associe les réponses à l'objet de réponses partagé et exécute les étapes
   partagées ([Réception : les étapes partagées](/docs/fr/internal/nsep/intake/shared-steps/)).

La Fonction confirme la soumission à Formulaires GC uniquement une fois que la ligne est passée à Received, si bien qu'aucune soumission n'est jamais perdue : si
quoi que ce soit échoue auparavant, Formulaires GC la conserve comme nouvelle (il garde les soumissions pendant 30 jours).

## Le flux

`flows/intake-gcforms/flow.py` (clé `IntakeGcForms`, nom complet « NSEP Intake GC Forms ») est un flux de la solution
NSEP, doté d'un identifiant de flux de travail fixe (défini dans `flows/solution.json`). Sa définition est
`flow.json` (dans le dépôt du projet), générée par `pnpm flows:build`.

1. **Trigger** (Déclencheur) : une ligne intermédiaire est modifiée. Le déclencheur surveille uniquement la colonne `nopspi_status`, de sorte que les autres
   écritures de la Fonction (les réponses, le nombre de pièces jointes) ne déclenchent pas d'exécution.
2. **If_not_received** : met immédiatement fin à l'exécution lorsque la ligne n'est pas au statut **Received**. Une ligne n'est Received qu'une seule fois ; après l'exécution, elle est
   Processed ou Failed, de sorte qu'une seconde modification ne crée pas une seconde demande. Ensuite,
   **Get_current_submission** lit la ligne telle qu'elle est maintenant, et **If_already_requested** termine l'exécution
   en Succeeded lorsque la ligne a déjà une demande ; une nouvelle exécution d'une soumission ne crée donc jamais une seconde demande.
3. **Try_Intake** (une portée), suivie de **Catch_Intake** :
   1. **Parse_answers** : la colonne `nopspi_answers` de la ligne (un objet JSON indexé par l'identifiant d'élément de Formulaires GC), analysée une seule fois. Un exemple fictif de l'objet, avec des identifiants et des valeurs inventés pour l'illustration :

      ```json
      { "1001": "Yes", "1013": "TC-1234", "1008": { "YYYY": 2027, "MM": 3, "DD": 15 } }
      ```
   2. **Answers** : l'objet de réponses partagé. Chaque question est lue par son identifiant d'élément. Les réponses aux choix sont associées à
      leur libellé anglais (le texte du formulaire peut être en anglais ou en français), puis au numéro v2 par la recherche de choix.
      Les règles sont celles des réponses de la lettre d'intention dans `notes/intake/form-spec.md` : la question SLA vaut vrai pour Yes ou Oui, les questions sur l'appareil
      14 à 17 reprennent la réponse de 26 à 29 lorsqu'elles sont vides, et l'identifiant TC correspond à la question 13, sinon 25. La date de réception est le
      champ `createdAt` de la soumission, selon le calendrier à l'heure de l'Est. La date d'évaluation demandée (question 8) arrive de
      Formulaires GC sous forme d'objet, `{"YYYY": 2027, "MM": 3, "DD": 15}`, et est assemblée en texte `yyyy-MM-dd` (nulle lorsqu'il n'y a
      pas de réponse), le format que les étapes partagées comparent et écrivent. Une date qui a reçu une réponse mais qui ne peut pas être lue ajoute une ligne aux anomalies de réception (le demandeur est invité à la fournir), et l'exécution se poursuit. Avant le 2026-11-26, l'objet était transmis tel quel,
      et une soumission comportant une date demandée échouait à `If_requested_date_given`.
   3. **Les étapes partagées**, avec trois options : la vérification propre au canal pour les fichiers signalés, le paragraphe d'accusé de réception pour les
      documents joints, et les deux actions qui s'exécutent avant la vérification des erreurs de courriel.
4. **Failure** (Échec) : lorsqu'une étape avant l'existence de la demande échoue, **Catch_Intake** passe la ligne intermédiaire à **Failed** avec
   seulement l'étape échouée et son code d'erreur (`<étape> : <code>`, sans le message, car un message peut citer des réponses), envoie à
   l'équipe responsable un courriel intitulé **NSEP intake failed** avec un bouton vers l'exécution, puis termine l'exécution en échec (`Failed`).
   Une fois la demande existante, la ligne se termine toujours à **Processed**, afin qu'une demande ne soit jamais créée deux fois.

### Documents

| Étape | Ce qu'elle fait |
|---|---|
| `List_flagged_documents` et la vérification du canal | Pour chaque document de la ligne dont le statut est **Quarantined** (Formulaires GC l'a signalé comme potentiellement malveillant) ou **Integrity failed** (son MD5 ne correspondait pas), ajoute une ligne aux anomalies de réception. Ces lignes se retrouvent dans la demande, l'accusé de réception et l'avis au responsable. |
| `Link_documents` | Après l'avis au responsable : lie chaque document de la ligne à la nouvelle demande (`Bind_document` pour chacun). La Fonction a créé les documents, avec le fichier enregistré dans Dataverse. Un fichier mis en quarantaine ne se trouve pas dans Dataverse : sa ligne contient uniquement le nom, le MD5 et le chemin de quarantaine. |
| `Mark_staging_processed` | Passe la ligne intermédiaire à **Processed** et y lie la demande. |

Un document qui n'a pas pu être lié à la demande ajoute une ligne (son nom de fichier et l'erreur) aux erreurs de l'exécution.
L'exécution se termine alors en échec (`Failed`) avec une seule ligne, **Documents not linked**, qui nomme les fichiers. La demande
et les autres documents sont conservés.

Les deux s'exécutent avant `If_email_errors`, qui demeure la dernière action, et les deux sont ignorées lorsque la chaîne s'est arrêtée avant
`Create_request`.

L'accusé de réception utilise le paragraphe `DOCUMENTS_ATTACHED` : « The documents you attached to the form have been received
with your request. To send comments or other documents, email the shared mailbox with the request number and the TC ID
in the subject line. » Puis le paragraphe S-Filer invite à y déposer le QTG et les autres fichiers volumineux. Le texte français a le
même sens.

## Des questions aux réponses

Le plan d'enregistrement est lu depuis le formulaire d'admission le plus récent du registre : la version générée la plus élevée (`nopspi_version`), puis la plus récente créée.

Le formulaire Formulaires GC conserve les **mêmes 32 questions, sections et listes de choix** que le formulaire de lettre d'intention
(`notes/intake/form-spec.md`), plus les réponses sur la demande de la décision 27 (33 à 38 — ainsi que 39 présentation
du QTG et 40 contact pour le recouvrement des coûts de la décision 30 — sur les pages Demande et Commentaires), et les
**32 réponses d'admissibilité initiale** de la décision 39 (réponses 41 à 72) posées sur la branche **Nouveau simulateur**
à travers cinq pages : **Applicant Information**, **Other Type** (lorsque le type de demandeur est Autre organisation
légalement reconnue), **Training and Regulatory Credit**, **QPS and QTG Readiness** et **Recurrent Support and
Confirmation**. Chaque question correspond à sa réponse selon `flows/lib/intake_gcforms/questions.py` et
`flows/lib/intake_gcforms/eligibility.py`. Ce qui diffère est la manière de trouver une question : les réponses 41 à 72
sont lues exclusivement depuis le plan d'enregistrement du formulaire (`nopspi_saveplan`, piloté par
`flows/lib/intake/answer_catalog.json`), tandis que les réponses existantes 1 à 40 conservent `ELEMENT_IDS`
(`flows/lib/intake_gcforms/settings.py`) comme solution de repli. Les libellés des choix utilisent
`flows/lib/intake/choices.py` et `flows/lib/intake/eligibility_choices.py`.

Les 32 réponses d'admissibilité initiale ne sont pas écrites sur la demande. Une fois la demande créée, l'étape partagée de
la réception ajoute une ligne d'admissibilité de la demande (`nopspi_requesteligibility`) qui lui est liée, lorsque la
demande concerne un nouveau simulateur ou lorsqu'une de ces réponses est donnée (étape 5a de [Réception : les étapes partagées](/docs/fr/internal/nsep/intake/shared-steps/) ; décision 47).

- **Clé de réponse** : un identifiant d'élément numérique, stable d'une version à l'autre du formulaire.
- **Langue** : bilingue dès la conception, avec texte anglais et français sur chaque élément.
- **Fichiers** : éléments de fichier de 10 Mo chacun (pdf, txt, doc, docx, jpg, jpeg, png, xls, xlsx, csv ; aucun zip), jusqu'à 50
  fichiers dans un ensemble répétitif.
- **Classification** : définie sur le formulaire à **Protégé B**.
- **Confirmation** : la page de confirmation de Formulaires GC et son propre code de reçu. Notre courriel porte le numéro de demande.

Un dossier QTG reçu à la réception est un document de demande. Le responsable crée la soumission QTG (`nopspi_qtgsubmission`) :
la créer dès la réception ferait passer la demande à l'examen QTG avant que le responsable ne l'ait acceptée. Un dossier QTG complet dépasse souvent
10 Mo : il arrive par le canal S-Filer de l'exploitant, comme le demande l'accusé de réception.

## Paramètres et espaces réservés

- `ELEMENT_IDS` : carte d'identifiants conservée comme solution de repli pour les réponses 1 à 40 (la section Simulateur
  partage un même élément entre chaque question Nouveau simulateur et sa comparaison avec un simulateur existant) ; le
  plan d'enregistrement (`nopspi_saveplan`) sur le formulaire de réception est la source principale pour les versions
  générées, et les réponses 41 à 72 (admissibilité initiale, décision 39) n'ont aucune entrée codée en dur dans
  `ELEMENT_IDS` : elles sont lues uniquement depuis le plan d'enregistrement (et valent `null` sur les versions antérieures
  du formulaire). Les identifiants sont vérifiés par rapport au modèle du formulaire après toute reconstruction ; un
  identifiant modifié empêche la lecture des réponses en l'absence de plan d'enregistrement, gardez donc ce dernier à
  jour.
- La colonne `nopspi_DocumentElements` de la ligne du registre (une colonne du registre des formulaires Formulaires GC) : les identifiants des éléments qui sont des éléments de
  fichier, avec le type de document produit par chacun (QTG, fiche de modification, entente sur les niveaux de service, autre,
  formulaire de recouvrement des coûts signé). Cela appartient à la Fonction, et non au flux, et chaque génération l'écrit d'après le
  **Genre de document** des questions de fichier (les entrées des versions antérieures restent) : choisissez le genre sur la question, pas dans la colonne.

### Une fois le formulaire construit

1. Créez le formulaire dans Formulaires GC en tant que **brouillon** (l'API fonctionne sur les brouillons), avec les 32 questions de
   `notes/intake/form-spec.md` et les trois éléments de fichier. Définissez la classification à Protégé B.
2. Créez la clé d'API du formulaire (Paramètres, Intégration API) et remettez-la à l'équipe d'intégration des programmes ; elle l'importe
   avec `pnpm gcforms:key:import` ([Fonction de synchronisation Formulaires GC](/docs/fr/internal/nsep/gcforms/gcforms-sync/), « Rotation des clés »).
3. Lisez le modèle du formulaire (`GET /template`) ou envoyez une soumission d'essai et lisez la ligne intermédiaire : l'identifiant d'élément de chaque
   question va dans `ELEMENT_IDS` ; le genre des éléments de fichier vient du Genre de document des questions, à la génération.
4. Envoyez une soumission d'essai par branche (nouveau simulateur, simulateur existant, réponses en français, avec et sans fichiers) et
   vérifiez les points sous « Points en suspens ».
5. Activez le flux.

## Valeurs dynamiques

Le flux lit les variables d'environnement de la réception partagée (boîte aux lettres partagée, courriel de l'équipe des responsables, URL de l'environnement, identifiant de l'application).
Aucun numéro de choix n'est écrit en dur : le flux commence par `intake_lookup(CHOICE_KEYS)`, qui donne les numéros des types de demandes,
des priorités, des niveaux, des statuts de la table intermédiaire (Received, Processed, Failed) et des statuts de documents (Quarantined,
Integrity failed).

## Tests

`flows/lib/intake_gcforms/tests/` vérifie que le flux passe les vérifications de flowkit (avec des identifiants d'élément vides), l'identifiant du flux de travail,
le déclencheur et sa colonne de filtrage, la garde `If_not_received`, l'ordre (analyse, réponses, étapes partagées), les clés de
réponse (l'ensemble de `lib/intake/answers.py`), que chaque identifiant d'élément est lu, les valeurs de repli, les correspondances anglaises et françaises, qu'aucun
numéro de choix n'est écrit en dur, le chemin d'échec, les documents, et que le `flow.json` documenté correspond à la compilation.
`flows/lib/intake/tests/` prouve également que le `flow.json` de `intake-email` n'a pas changé lorsque les
étapes partagées ont reçu leurs options.

## Points en suspens

Ces hypothèses ont été posées lors de l'écriture du flux. Vérifiez chacune lors de l'exécution en dev :

- **Corps du déclencheur** : le corps du déclencheur Dataverse transporte `nopspi_answers` et `nopspi_createdat` pour la ligne.
- **Terminate dans la portée** : un Terminate à l'intérieur du bloc try met fin à l'exécution avant le catch.
- **`Mark_staging_processed` échoue** : la ligne reste à Received (elle n'est pas Processed), et quelqu'un doit la corriger à la main. Une
  deuxième exécution ne démarre pas d'elle-même, puisque la ligne n'est pas modifiée de nouveau.
- **Formats des réponses** : la question sur la date (8) peut arriver sous forme de texte `yyyy-mm-dd` ou d'objet ; l'identifiant TC peut être une chaîne ou
  un nombre ; une question masquée peut être absente ou vide.
- **Langue des choix** : dans quelle langue une réponse de choix arrive. Les deux tableaux de correspondance sont acceptés.
- **Réponses des éléments de fichier** : la structure de la réponse d'un élément de fichier, et la manière dont une pièce jointe est liée à son élément (pour connaître
  le type de document).
- **Doublons** : un répondant qui envoie le formulaire deux fois obtient deux demandes. Les anomalies de réception ne le signalent pas.
