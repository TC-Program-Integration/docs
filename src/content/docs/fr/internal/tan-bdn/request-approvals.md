---
title: "Avis de révision dans Teams et décisions dans l'application"
sidebar:
  label: "Avis de révision dans Teams"
---

> **Pour :** installer l'avis de révision TAN/BDN. **Résultat :** l'approbateur sélectionné reçoit une carte Teams
> privée, ouvre la demande dans l'application et y prend sa décision.

Teams sert uniquement de surface de notification. Il n'y a aucune approbation native dans la liste Approbations de Teams, aucune action
Approuver ou Rejeter dans Teams, et aucun flux en attente du gestionnaire. Chaque décision est enregistrée par les contrôles de décision de l'application ;
le [courriel de décision à l'employé](/docs/fr/internal/tan-bdn/request-decision/) est un flux distinct.

## Ce qui se passe

1. L'application enregistre une demande et ses choix de transport. Son ultime étape `createThen` écrit `ready` dans
   `nopspi_teamsapprovalid`. Un échec d'écriture des modes de transport ou de l'état prêt déclenche la même annulation. La colonne
   de texte facultative et le privilège d'écriture de l'employé sur celle-ci sont des prérequis.
2. **TAN-BDN Teams review notification** démarre lors d'une modification de cette colonne avec la valeur `ready`. Il relit la
   demande, exige le statut Request Created et ignore les demandes supprimées, déjà décidées, déjà réclamées et
   déjà notifiées. Il ne traite pas rétroactivement les lignes existantes lors de son activation.
3. Il trouve la personne occupant le poste d'approbateur sélectionné : un poste actif, un utilisateur actif et une adresse courriel
   interne Dataverse. L'auto-notification échoue avant toute écriture. Il ne choisit ni le gestionnaire d'annuaire de l'employé
   ni un substitut intérimaire.
4. Il construit une carte adaptative privée du robot Flow avec les réponses enregistrées dans les deux langues et un bouton URL
   **Review in app / Examiner dans l'application**. Les guillemets et les sauts de ligne sont sérialisés via un objet JSON ;
   le texte saisi est échappé pour Markdown. Lorsque la carte complète dépasse une limite prudente de 24 Ko (UTF-8), un résumé
   libellé renvoie vers les réponses dans l'application.
5. Il écrit `notifying`, publie la carte sans attendre, écrit `notified` et se termine. Le marqueur demeure réclamé en cas
   d'erreur ambiguë, afin qu'une relance ordinaire n'envoie pas silencieusement une deuxième carte.
6. Le bouton ouvre la page de demande à l'intérieur de l'application pilotée par modèle avec un paramètre `data` encodé,
   `mode=review&id=<request id>` : la vue enregistrée dotée des contrôles de décision, et non le formulaire de table ni un nouveau formulaire de demande.
   Le lien ne contient aucun paramètre de décision, et son ouverture n'écrit jamais de décision.
7. La vue enregistrée charge l'enregistrement courant et vérifie l'admissibilité de l'utilisateur connecté. Les gestionnaires admissibles et
   les approbateurs sélectionnés voient Approuver (*Approve*) et Refuser (*Deny*) ; l'employé ne peut pas approuver sa propre demande. L'application vérifie de nouveau l'admissibilité
   avant d'enregistrer le statut et le booléen Approved. Une demande déjà décidée n'affiche aucun bouton de décision. Un enregistrement manquant,
   invalide ou inaccessible affiche une erreur.
8. Le flux de courriel de décision à l'employé réagit au statut final. Le flux de notification n'envoie pas de courriel à l'employé et
   n'écrit pas les champs de décision.

La carte est un instantané de la soumission, et non un statut en direct. Elle n'est ni mise à jour ni retirée après une décision. Un ancien
lien charge le statut actuel ; une carte peut arriver après une décision prise entre la lecture du flux et son envoi.

## Sécurité et concurrence

Le lien n'accorde aucun accès et ne transporte aucun justificatif d'identité. Dataverse applique toujours les privilèges d'enregistrement et de champ de l'utilisateur.
L'application vérifie la relation de gestionnaire direct ou d'approbateur sélectionné, le statut en attente et l'auto-approbation
dans le navigateur ; cela ne constitue pas une frontière d'autorisation côté serveur. Transférer une carte ne doit accorder ni accès
ni droit de décision : vérifiez-le avec des comptes de test.

Il n'existe aucune opération atomique de comparaison et d'échange (*compare-and-set*) si deux réviseurs décident simultanément. Des règles métier côté serveur, une API personnalisée ou une
mise à jour conditionnelle validée sont nécessaires avant de garantir le premier arrivé ou une autorisation fondée sur les relations
en dehors de cette page. L'aperçu local ne peut pas prouver l'application des rôles Dataverse.

## Migration depuis le prototype d'approbation native

:::caution
Laissez les deux anciens flux infonuagiques désactivés jusqu'à l'installation des nouvelles définitions et des fichiers de l'application. N'activez pas les anciennes
définitions natives « Créer une approbation » ou de traitement des réponses : elles appartiennent à la conception remplacée.
:::

- La notification remplace **TAN-BDN Create Teams approval** en conservant le même identifiant de flux (fixé dans le source du flux),
  clé `RequestApprovalCreate`, dossier `flows/request-approval-create/`. Son nouveau nom est
  **TAN-BDN Teams review notification**. Mettez à jour le flux existant ; ne créez pas un second expéditeur.
- **TAN-BDN Process Teams approval response** est retiré. Son code source conserve son identifiant de flux, mais ne comporte plus qu'un déclencheur
  manuel et une opération sans effet. Laissez-le désactivé. Sa mise à jour supprime l'ancien déclencheur automatique ; il ne lit ni ne modifie jamais les lignes
  d'approbation natives.
- La colonne de texte `nopspi_teamsapprovalid` est réutilisée, aucune nouvelle colonne n'est donc requise. Son nom ne décrit plus son
  contenu : `ready`, `notifying`, puis `notified`. Les anciens identifiants natifs et les marqueurs `creating` ne sont jamais lus comme `ready`. Ne
  les effacez pas en masse ; réconciliez toute véritable approbation native en attente avant de réinitialiser une demande de test.
- La variable d'activation conserve son nom, **TAN BDN Teams approvals enabled** (`nopspi_TeamsApprovalsEnabled`). Elle
  contrôle désormais l'envoi des notifications. Sa valeur par défaut reste la chaîne `false`.
- L'expéditeur n'utilise plus la référence de connexion Approvals. D'autres flux peuvent encore l'utiliser ; ne la supprimez pas, ni
  la référence Dataverse de l'ancien flux de réponse, sans vérification. Une nouvelle référence de connexion Microsoft Teams est nécessaire.

## Installation dans le bac à sable (Sandbox)

1. Confirmez que la colonne de texte `nopspi_teamsapprovalid` comporte au moins 100 caractères et que les utilisateurs peuvent y écrire. Laissez le
   flux de notification désactivé et la variable d'activation à `false`.
2. Exécutez `pnpm flows:build`. Cela écrit les fichiers JSON mis à jour, les liens et les archives zip de solution non gérée dans `flows/out/` ; cela ne modifie
   rien dans le nuage. Importez dans la solution existante, ou mettez à jour les flux liés avec Flows as Code.
3. Définissez ces références de connexion dans cette solution :

   | Référence | Connexion |
   | --- | --- |
   | `nopspi_RequestApprovalCreateDataverse` | une connexion Dataverse autorisée dans le Sandbox |
   | `nopspi_RequestApprovalCreateTeams` | une connexion Microsoft Teams autorisée à publier des cartes du robot Flow |

   Lors d'une mise à jour via XrmToolBox, créez d'abord la référence de connexion Teams avec ce nom logique si l'outil
   ne le fait pas. L'importation de la solution générée l'inclut ; associez la connexion après l'importation. Vérifiez que le
   locataire autorise l'application Teams Workflows (robot Flow) pour les destinataires.
4. Définissez **TAN BDN model driven app URL** (`nopspi_TanBdnAppUrl`) sur l'URL HTTPS de l'application se terminant par
   `main.aspx?appid=<app id>`. Les autres paramètres de requête et les fragments sont refusés.
5. Définissez **TAN BDN review web resource** (`nopspi_TanBdnReviewWebResource`) sur la page HTML de demande publiée qui
   prend en charge le mode révision. La valeur par défaut est `nopspi_tan_bdn_request_page.html`, compilée dans `dist/`. Elle peut être remplacée par le HTML distinct de la
   page Support, lorsque son paquet mis à jour est également déployé. Lors d'une mise à jour via XrmToolBox, ajoutez d'abord cette
   variable d'environnement texte à la solution si elle manque ; la solution générée l'inclut.
6. Compilez et publiez les fichiers de l'application avant d'envoyer des cartes : `node tools/build.mjs` écrit la page standard dans `dist/`
   avec son `webresources.links.xml` ; `pnpm build:support-travel` écrit la page Support distincte dans `tools/.out/`.
   Les deux points d'entrée reconnaissent `mode=review`. Publiez avec Web Resources Manager dans le même Sandbox.
7. Mettez à jour l'expéditeur et les définitions de réponse retirées. Vérifiez l'action Teams de l'expéditeur : **Post card in a chat or
   channel**, robot Flow, conversation avec le robot Flow, le destinataire tiré du courriel de l'utilisateur sélectionné, le message issu de la carte de
   révision. Il ne doit y avoir aucune action d'approbation native ni aucune action d'attente de réponse.
8. Confirmez les noms de table et de jeu d'entités, la navigation de relation et le choix Request Created par rapport aux
   métadonnées du Sandbox ; les tests locaux utilisent des données fictives.
9. Testez l'URL de révision de l'application avec une demande de test et un compte gestionnaire de test : elle doit ouvrir cette demande avec les
   contrôles de décision, et l'ouverture seule ne doit rien écrire.
10. Confirmez que le flux de courriel de décision à l'employé est configuré. Définissez la valeur actuelle de la variable d'activation à `true`, puis
    activez uniquement **TAN-BDN Teams review notification**, et soumettez une nouvelle demande de test. Les lignes déjà à `ready` ne
    démarrent pas le flux lorsque le paramètre change ; en rejouer une est une étape volontaire.

L'ancien flux de réponse reste désactivé. Aucun identifiant d'approbation native ni autorisation Graph n'est requis.

## Tests d'acceptation

- Soumettez une demande avec modes de transport, guillemets, sauts de ligne, valeurs zéro et fausses. L'approbateur sélectionné reçoit une
  carte bilingue privée, un lien de révision fonctionnel et chaque réponse d'une demande de taille normale.
- Approuvez et refusez dans l'application sur des demandes distinctes : le statut final et le booléen sont enregistrés, et seul l'employé
  reçoit le courriel de décision. Ouvrir la carte seule n'écrit rien.
- Une demande très volumineuse reçoit un résumé libellé, et l'application contient toujours toutes les réponses.
- Rouvrez le lien après une décision : il affiche le statut courant sans boutons de décision. Essayez un lien transféré en tant
  qu'utilisateur non concerné et en tant qu'employé, ainsi qu'une demande manquante, supprimée ou inaccessible.
- Rejouez un événement `ready` après un envoi réussi : `notified` empêche l'envoi d'une deuxième carte. Un approbateur manquant ou inactif, un
  courriel manquant et l'auto-sélection échouent avant la réclamation et l'envoi.
- Provoquez un échec de publication et un échec d'écriture du marqueur : l'exécution échoue visiblement, conserve la réclamation pour réconciliation et ne
  renvoie pas la carte.
- Testez la connexion et le lien profond depuis Teams sur les clients qu'utilisent les gestionnaires.
- Avant la mise en production, établissez l'autorisation côté serveur et le comportement en cas de réviseurs simultanés pour l'enregistrement de l'application, ainsi que
  les licences Dataverse et Teams.

## Reprise

Pour une ligne à `notifying`, vérifiez l'exécution en échec et le clavardage Teams du destinataire avant de réessayer. Une publication suivie d'un
échec d'écriture du marqueur, ou un délai d'attente après publication, peut laisser une carte envoyée. Si la carte existe, passez la demande à `notified` ;
ne la renvoyez pas. Si elle n'a pas été envoyée, un opérateur peut remettre `ready` pour cette demande en attente. Ne réinitialisez jamais une réclamation
automatiquement, et n'écrasez pas un ancien identifiant d'approbation native sans le réconcilier.

La concurrence du déclencheur est fixée à un pour l'expéditeur déployé ; ce n'est pas un verrou entre copies ou autres automatisations. N'installez qu'un
seul expéditeur. Désactiver la variable d'activation arrête les exécutions ultérieures ; cela ne peut pas rappeler une carte déjà publiée.

## Paramètres et fonctions

Les utilitaires se trouvent dans `flows/lib/request_approval/` (le dossier conserve son ancien nom ; ils publient des cartes de révision et ne
créent jamais d'approbations natives).

| Paramètre | Contrat |
| --- | --- |
| `APPROVAL_COLUMN` | `nopspi_teamsapprovalid` (ancien nom) ; texte facultatif, longueur d'au moins 100 |
| `READY`, `SENDING`, `SENT` | `ready`, `notifying`, `notified` ; aucun identifiant d'approbation native n'est stocké |
| `ENABLED` | la variable chaîne `nopspi_TeamsApprovalsEnabled`, valeur par défaut `false` ; seul `true` envoie |
| `APP_URL` | `nopspi_TanBdnAppUrl` : l'URL HTTPS de l'application se terminant par `main.aspx?appid=<app id>`, rien après |
| `REVIEW_RESOURCE` | `nopspi_TanBdnReviewWebResource` : le HTML de révision publié ; par défaut `nopspi_tan_bdn_request_page.html` |
| Table, jeu, clé de demande | `nopspi_travelrequests`, `nopspi_travelrequestses`, `nopspi_travelrequestsid` |
| Jeu, clé, personne d'approbateur | `nopspi_approverses`, `nopspi_approversid`, `_nopspi_approvername_value` |
| Destinataire | `internalemailaddress` de la personne active du poste actif sélectionné ; l'auto-sélection ou l'absence de courriel échoue |

L'URL de l'application est la valeur de `nopspi_TanBdnAppUrl`. Elle se termine par `main.aspx?appid=` suivi de l'identifiant de l'application, sans rien après. Une valeur fictive :

```text
https://contoso.crm3.dynamics.com/main.aspx?appid=00000000-0000-0000-0000-000000000000
```
| Taille de carte | la carte complète jusqu'à 32 000 caractères base64 (au plus 24 000 octets UTF-8), sinon un résumé libellé |

| Fonction | Rôle |
| --- | --- |
| `markApprovalReady(id)`, `createRequest(...)` | une fois les liens de transport réussis, écrit le marqueur prêt à l'intérieur de l'annulation |
| `guarded(actions, initializers)` | vérification d'activation, variables et signalement d'un échec d'envoi, d'écriture ou de portée |
| `find_request()`, `eligible()` | lit la ligne enregistrée ; exige Request Created et le marqueur prêt ; ignore les lignes supprimées, réclamées et notifiées |
| `routing_steps()` | destinataire, vérifications du courriel et de l'URL, modes de transport et URL de révision encodée |
| `review_card(details)`, `card_steps()` | la carte adaptative (un objet JSON) avec un bouton OpenUrl, complète ou résumée |
| `post_card()` | `PostCardToConversation` de Teams, robot Flow, clavardage privé ; aucune nouvelle tentative ni attente automatique |
| `send_steps()`, `create_steps()` | vérifier, réclamer, publier, marquer notifié, dans cet ordre |
| `safe(expression)`, `approval_details()` | les réponses bilingues échappées pour Markdown, en conservant faux et zéro |
| `RequestEntry()` | achemine `mode=review` avant le contexte de nouvel enregistrement ; les modes affichage, création et carrefour restent inchangés |
| `ReviewRequestPage()` | charge une demande enregistrée, laisse l'autorisation aux vérifications de l'application, rafraîchit après une décision |

La colonne de demande et les marqueurs de préparation dans `TanBdnConfig` correspondent aux paramètres Python, et la colonne figure dans la
vérification de schéma Dataverse de l'application : modifiez les marqueurs dans les deux langages ensemble.

Références Microsoft :
[cartes Teams sans attente et boutons URL](https://learn.microsoft.com/en-us/power-automate/overview-adaptive-cards),
[connecteur Teams](https://learn.microsoft.com/en-us/connectors/teams/),
[paramètres de données des ressources web HTML](https://learn.microsoft.com/en-us/power-apps/developer/model-driven-apps/webpage-html-web-resources).
