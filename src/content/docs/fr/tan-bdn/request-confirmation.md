---
title: "Courriel de confirmation de demande"
---

Lorsqu'une demande de voyage TAN-BDN est créée, le demandeur reçoit un courriel qui la confirme. La boîte de dialogue
l'indique après l'enregistrement (« Request created; a confirmation email is on its way. »). Le courriel est envoyé par un
flux, et non par la boîte de dialogue : le navigateur ne peut pas envoyer de courriel, et le flux s'exécute dans Power Automate sur
le même environnement Dataverse.

## Le flux

`flows/request-confirmation/flow.py` (clé `RequestConfirmation`) est un flux dans la solution TAN-BDN.
Sa définition est `flow.json` (dans le dépôt du projet), générée par `pnpm flows:build`.

1. **Déclencheur** : une ligne est ajoutée à `nopspi_travelrequests`.
2. **Attendre** une minute. La boîte de dialogue enregistre d'abord la demande puis lie ses modes de transport
   ensuite, si bien que les modes ne sont pas encore présents lorsque la ligne apparaît.
3. **Trouver la demande** : la demande est lue de nouveau, avec ses modes de transport et les noms complets affichés de
   son poste et de son approbateur (les valeurs de recherche). Une demande qui a été supprimée parce que ses modes n'ont pas pu
   être liés n'existe plus, donc rien n'est envoyé.
4. Si la demande est présente :
   1. **Trouver l'employé** : l'enregistrement `systemuser` du demandeur. Il s'agit d'une liste avec un filtre, de sorte qu'une recherche manquante
      donne une réponse vide, et non une exécution en échec. Le poste et l'approbateur ne sont pas lus dans leurs
      tables respectives : la ligne de demande (étape 3) porte leurs noms.
   2. **Destinataire** : l'adresse du demandeur dans Dataverse (`internalemailaddress`). Le courriel saisi dans
      le formulaire (`emailaddress`) n'est utilisé que lorsque le `systemuser` n'en a pas, car ce champ peut être
      modifié.
   3. **Envoyer un courriel** (Outlook, depuis la boîte aux lettres du propriétaire du flux), avec deux nouvelles tentatives. Un échec d'envoi est consigné
      et l'exécution se termine en échec (`Failed`) avec le motif, comme le font les autres flux de ce projet.

## Ce que dit le courriel

- **Objet** : `TAN-BDN request received - <request name>`
- **Mise en page** : un bandeau d'en-tête bleu marine (« TAN-BDN », « Travel request received ») au-dessus d'une carte blanche, construit à partir de
  tableaux avec styles en ligne afin qu'Outlook de bureau le rende tel que conçu. Le HTML est construit dans
  `flows/lib/request_confirmation/email.py`.
- **Corps** : le nom du demandeur, une ligne indiquant que la demande a été créée et envoyée à l'approbateur pour
  révision, une pastille d'état « Request Created », puis un tableau de détails : le nom de la demande, le poste et
  l'approbateur (tous deux affichés par les noms complets de leur recherche, lus depuis la ligne de demande), les modes de
  transport (`None` lorsqu'il n'y en a aucun), les dates de départ et de retour (par exemple « November 12, 2026 »)
  et l'heure de soumission.
- **Pied de page** : « This is an automated message from TAN-BDN. No reply is needed. »

Le courriel est envoyé uniquement au demandeur. L'approbateur n'est pas mis en copie.

Un exemple, avec des noms et des dates fictifs. La mise en page et la formulation viennent du flux, pas de ce texte :

```text
Objet : Demande TAN-BDN reçue - TR-0001

Jane Doe, votre demande de voyage a été créée et envoyée à l'approbateur pour examen.
Statut : Demande créée

Nom de la demande  TR-0001
Poste              Agente de programme
Approbateur        Sam Roe
Transport          Avion, Véhicule personnel
Départ             12 novembre 2026
Retour             14 novembre 2026
Soumise            10 novembre 2026, 14 h 32

Ceci est un message automatique de TAN-BDN. Aucune réponse n'est requise.
```

## Noms à confirmer avant l'importation

Le flux est vérifié et compilé avec les outils du projet, mais il ne peut pas être exécuté contre Dataverse depuis
ici. Confirmez ces éléments dans l'environnement (avec pac ou les métadonnées de la table) avant d'importer la solution.
Ils se trouvent dans `flows/lib/request_confirmation/settings.py` :

| Paramètre | Valeur utilisée | Pourquoi il faut le vérifier |
|---|---|---|
| `REQUEST_SET` | `nopspi_travelrequestses` | Le nom de jeu d'entités n'est consigné nulle part dans le dépôt. |
| `MODE_NAVIGATION` | le nom de schéma de la relation | Utilisé pour développer les modes de transport sur la demande. |

Un mauvais nom fait échouer l'étape Find dès la première exécution, donc une soumission de test le révèle immédiatement.

Le poste et l'approbateur ne sont pas recherchés dans leurs propres tables. Leurs colonnes de recherche sur la demande
(`_nopspi_position_value`, `_nopspi_approver_value`) sont sélectionnées avec la demande, et le courriel affiche
leurs valeurs formatées (les noms affichés).

## L'adresse courriel sur la demande

La table de demande comporte deux colonnes de courriel, et une seule est saisie :

- **`emailaddress`** (« Email Address ») est le courriel saisi. La boîte de dialogue écrit ici le courriel du formulaire, et
  le flux l'utilise lorsque le demandeur n'a pas d'adresse Dataverse.
- **`nopspi_email`** est une colonne calculée par formule, `Text(nopspi_Employee.preferredemailcode)`. Dataverse la calcule
  lui-même, ignore ce que la page écrit et chaque ligne affiche le texte `preferredemailcode`. Elle ne
  peut pas être modifiée sur place, et rien ne la lit. Le flux ne l'utilise pas.

:::note
La correspondance de colonne de la page est `email: "emailaddress"` dans `src/features/tan-bdn-request/config.ts`.
:::

## Où le flux s'arrête

- Une demande n'est pas confirmée deux fois : le déclencheur se déclenche une seule fois, à l'ajout de la ligne.
- Si le flux ne trouve pas la demande (elle a été supprimée parce que ses modes ne se sont pas liés), il ne fait rien.
- Le courriel suit la création, non l'approbation. Rien dans le flux n'attend une approbation.

## Tests

`flows/lib/request_confirmation/tests/test_request_confirmation.py` vérifie la structure du flux : le
déclencheur, l'attente, la garde sur la demande, l'ordre des destinataires, les nouvelles tentatives, la gestion des échecs,
la mise en page en ligne du courriel (aucun bloc style, aucune classe, une carte de 600px, la valeur de repli None pour le transport), et que le fichier `flow.json` documenté correspond à ce que construit le code. Exécuté par `pnpm test:flows`, et donc par
`pnpm check`.
