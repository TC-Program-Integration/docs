---
title: "Avis de décision à l'employé"
sidebar:
  label: "Courriel d'avis de décision"
---

`flows/request-decision-notification/flow.py` envoie un courriel uniquement à l'employé demandeur lorsqu'une demande TAN/BDN enregistrée
passe à Approved ou Rejected. Le flux de confirmation à la création et les flux de synchronisation des intérimaires demeurent inchangés.

## Prérequis dans le bac à sable (Sandbox)

Ajoutez une colonne **Ligne de texte simple** (*Single line of text*) sur **TAN BDN Request** ayant le nom logique `nopspi_decisionemailstatus`,
d'une longueur d'au moins 100 caractères. Laissez les lignes existantes vides. Le flux y inscrit le numéro d'état final sous forme de texte après un
envoi réussi ; l'application n'écrit jamais ce marqueur. La vérification du schéma Dataverse de la fonctionnalité inclut cette colonne. Le code source
ne crée pas la colonne dans un environnement.

Confirmez que les choix de statut d'approbation (*Approval Status*) incluent **Approved** et **Rejected**. Si l'environnement utilise **Denied**, modifiez
`REJECTED_LABEL` dans `flows/lib/request_decision/settings.py` avant la compilation. Les numéros de choix sont lus à partir de leurs
libellés anglais, non écrits en dur dans le flux. Vérifiez le nom de jeu d'entités de la demande et la navigation de transport héritée de
`request_confirmation/settings.py` par rapport aux métadonnées du Sandbox.

## Comportement

Un exemple du courriel pour une demande approuvée (noms, identifiants et dates fictifs) :

```text
Objet : Décision TAN-BDN : Approuvée - TR-0001

Votre demande de voyage a reçu une décision finale.

Décision           Approuvée
Demande            TR-0001
Voyageur           Jane Doe
Approbateur        Sam Roe
Dates              du 12 au 14 novembre 2026
Objet              Visite de formation sur le site du simulateur
Transport          Avion
Coûts              1 250,00 CAD (billet d'avion 900,00, indemnité journalière 350,00)
```

- Les événements de modification de demande sont filtrés sur `nopspi_approvalstatus`. La concurrence de traitement est fixée à un.
- Les statuts intermédiaires, les demandes supprimées, les événements périmés et un statut final déjà notifié n'envoient aucun courriel.
- Le courriel Dataverse de l'employé est utilisé en premier, et son courriel enregistré dans le formulaire sert de solution de repli. Un destinataire manquant fait échouer
  l'exécution de façon visible. Le gestionnaire n'est jamais mis en copie.
- Le courriel indique la décision finale, l'identifiant de la demande, le voyageur, l'approbateur sélectionné, le plan, les lieux, les dates,
  le motif, les modes de transport, les coûts et les réponses de suivi. Les valeurs saisies sont échappées en HTML ; les valeurs fausses et zéro restent affichées.
- Le marqueur n'est écrit qu'après la réussite de l'envoi. Sa mise à jour ne redéclenche pas ce flux filtré sur le statut.
  Les échecs d'envoi et les échecs d'écriture du marqueur sont consignés et font échouer l'exécution.

Il s'agit d'une livraison « au moins une fois » (*at-least-once*) : les événements de statut en double sont supprimés par le marqueur, mais un délai d'attente ambigu du service de messagerie,
ou un envoi suivi d'un échec d'écriture du marqueur, peut produire un doublon lors d'une relance manuelle. Vérifiez les Éléments envoyés dans Outlook avant
de relancer cette exécution. Aucune nouvelle tentative automatique d'envoi n'est activée. Les demandes déjà à un statut final ne sont pas traitées rétroactivement.

## Frontière entre l'avis Teams et la décision dans l'application

L'[avis de révision dans Teams](/docs/fr/internal/tan-bdn/request-approvals/) est envoyé uniquement à la personne occupant le poste d'approbateur sélectionné sur la demande
(`nopspi_Approver` vers `nopspi_approvers.nopspi_approvername`). La carte ouvre l'écran de révision de la demande enregistrée dans
l'application ; elle ne peut pas enregistrer une décision. Les approbations natives sont retirées, il n'y a donc aucune décision Teams distincte
à synchroniser.

Les gestionnaires décident dans l'application, avec ses vérifications d'admissibilité et leurs privilèges Dataverse. Ce flux traite le statut
final enregistré et envoie un courriel uniquement à l'employé. L'autorisation côté serveur de l'application et le contrôle des réviseurs simultanés
demeurent des prérequis de déploiement ; un lien d'entrée depuis Teams ne les fournit pas.

## Compilation et tests

`pnpm flows:build` inclut ce flux dans les solutions et les fichiers de liens générés. Associez ses connexions Dataverse et Outlook
après l'importation, et ne l'activez qu'une fois la colonne prérequise créée. Testez une approbation et un rejet sur des demandes
distinctes dans le Sandbox, des modifications sans rapport, des événements en double, un courriel d'employé manquant et un échec d'envoi. Confirmez que seul
l'employé reçoit le courriel et que la confirmation de soumission n'est pas renvoyée.
