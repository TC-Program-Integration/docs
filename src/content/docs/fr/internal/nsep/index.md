---
title: "NSEP"
sidebar:
  label: "Aperçu"
---

> **Pour :** toute personne qui travaille sur NSEP v2 — responsables, évaluateurs, administrateurs, équipe Program Integration et développeurs.
> **Résultat :** vous savez comment les sous-systèmes de NSEP s'articulent et quelle page répond à quelle question.

Ces pages documentent les tables NSEP v2, les rôles de sécurité, les flux, l'intégration avec Formulaires GC, le calendrier de planification et la migration depuis la v1. Pour les guides génériques du Power Platform Starter (configuration, construction de fonctionnalités, `flowkit` et outils), consultez [Commencer ici](/docs/fr/internal/guide/).

## Sous-systèmes

```mermaid
flowchart TD
  NSEP["NSEP v2"]
  FOUND["Fondation<br/>modèle de données, rôles, volet d'aide, flux partagés"]
  INTAKE["Réception<br/>étapes partagées, courriel, Formulaires GC, générateur de formulaires"]
  GCFORMS["Synchronisation Formulaires GC<br/>Azure Function, bouton de synchronisation, configuration d'accès"]
  LIFECYCLE["Demandes et évaluations<br/>statut, partage, QTG, achèvement, profil, échéances"]
  CALENDAR["Calendrier et planification<br/>page Calendrier, configuration, flux de synchronisation et de vérification"]
  OPS["Migration et passation<br/>migration v1, importation d'historique, passation"]

  NSEP --> FOUND
  NSEP --> INTAKE
  NSEP --> GCFORMS
  NSEP --> LIFECYCLE
  NSEP --> CALENDAR
  NSEP --> OPS
```

### [Fondation](/docs/fr/internal/nsep/foundation/data-model/)

| Page | Contenu |
|---|---|
| [Modèle de données](/docs/fr/internal/nsep/foundation/data-model/) | Toutes les tables Dataverse, colonnes, choix globaux et règles inter-tables de NSEP v2 dans `schema/` |
| [Rôles et accès](/docs/fr/internal/nsep/foundation/roles/) | Les quatre rôles de sécurité NSEP, la matrice des privilèges et les deux interrupteurs de visibilité d'administration |
| [Le bouton d'aide et son volet](/docs/fr/internal/nsep/foundation/help-pane/) | Aide bilingue dans un volet latéral pour les tables NSEP, rédaction des rubriques et déploiement du bouton de commande |
| [Module de flux partagé](/docs/fr/internal/nsep/foundation/shared-flow-module/) | Utilitaires de `flows/lib/nsep/` : jeux d'entités des tables, clés de choix dynamiques, variables d'environnement, courriel, dates, liens |
| [Calculer les jours ouvrables](/docs/fr/internal/nsep/foundation/calculate-working-days/) | Flux enfant qui ajoute des jours ouvrables en sautant les fins de semaine et les jours fériés de Dataverse |

### [Réception](/docs/fr/internal/nsep/intake/shared-steps/)

| Page | Contenu |
|---|---|
| [Réception : les étapes partagées](/docs/fr/internal/nsep/intake/shared-steps/) | Vérifications de validation partagées, recherches d'entreprise et d'appareil, création de simulateur proposé et avis |
| [Courriel de réception (formulaire de demande Word)](/docs/fr/internal/nsep/intake/intake-email/) | Canal de réception par boîte aux lettres partagée qui lit les contrôles de contenu Word et appelle les étapes partagées de réception |
| [Réception Formulaires GC (lettre d'intention)](/docs/fr/internal/nsep/intake/intake-gcforms/) | Flux qui lit les soumissions en zone de transit de Formulaires GC, fait correspondre les réponses et exécute les étapes partagées de réception |
| [Générateur de formulaire de réception](/docs/fr/internal/nsep/intake/intake-form-generator/) | Éditeur et générateur de lettre d'intention piloté par Dataverse pour les définitions JSON de Formulaires GC |

### [Synchronisation Formulaires GC](/docs/fr/internal/nsep/gcforms/gcforms-sync/)

| Page | Contenu |
|---|---|
| [Fonction de synchronisation Formulaires GC](/docs/fr/internal/nsep/gcforms/gcforms-sync/) | Azure Function qui récupère, déchiffre et place en zone de transit les soumissions, gère les erreurs et assure la rotation des clés |
| [Synchroniser Formulaires GC maintenant : le bouton et sa boîte de dialogue](/docs/fr/internal/nsep/gcforms/gcforms-sync-button/) | Bouton de barre de commandes et boîte de dialogue permettant de déclencher une synchronisation immédiate de Formulaires GC et de suivre son journal |
| [Configuration d'accès à Formulaires GC](/docs/fr/internal/nsep/gcforms/gcforms-access/) | Azure Key Vault, stockage, réseautage privé, identité gérée et configuration de l'utilisateur d'application Dataverse |

### [Demandes et évaluations](/docs/fr/internal/nsep/lifecycle/request-status/)

| Page | Contenu |
|---|---|
| [Statut de la demande](/docs/fr/internal/nsep/lifecycle/request-status/) | Fait avancer les demandes au fil des changements de statut, calcule les dates d'échéance, crée les évaluations et met à jour les simulateurs |
| [Partage de demande](/docs/fr/internal/nsep/lifecycle/request-share/) | Partage une demande avec l'inspecteur qui y est affecté lorsque l'accès de profondeur utilisateur est actif |
| [Révision QTG](/docs/fr/internal/nsep/lifecycle/qtg-review/) | Définit les dates d'échéance de révision QTG, envoie les avis aux réviseurs, consigne l'acceptation et partage les nouvelles soumissions |
| [Évaluation terminée](/docs/fr/internal/nsep/lifecycle/evaluation-completed/) | Clôt les évaluations terminées, met à jour les dates de certification des simulateurs et ouvre les suivis de certificat |
| [Profil de qualification](/docs/fr/internal/nsep/lifecycle/qualification-profile/) | Génère et met à jour le document Word du profil de qualification FSTD de chaque rapport d'évaluation |
| [Échéances](/docs/fr/internal/nsep/lifecycle/deadlines/) | Courriel récapitulatif du matin en semaine énumérant les demandes, QTG, certificats et indicateurs en retard ou à venir |

### [Calendrier et planification](/docs/fr/internal/nsep/calendar/schedule-page/)

| Page | Contenu |
|---|---|
| [La page Calendrier](/docs/fr/internal/nsep/calendar/schedule-page/) | Calendrier de planification interactif, modifications de plan en brouillon, vue d'équipe, carnet en attente, avertissements et boutons de commande |
| [Calendrier : rôles et configuration de l'application](/docs/fr/internal/nsep/calendar/calendar-setup/) | Configuration manuelle dans le portail des créateurs pour les rôles du calendrier, la ligne de paramètres, le plan de site et l'intégration des utilisateurs |
| [Calendrier d'évaluation](/docs/fr/internal/nsep/calendar/evaluation-schedule/) | Garde les entrées d'horaire d'évaluation synchronisées lorsque les dates prévues ou le statut d'une évaluation changent |
| [Entrée d'horaire déplacée](/docs/fr/internal/nsep/calendar/schedule-entry-moved/) | Met à jour les dates prévues d'une évaluation lorsqu'une personne déplace son entrée au calendrier |
| [Vérification de l'horaire](/docs/fr/internal/nsep/calendar/schedule-check/) | Évalue les indicateurs de chevauchement, de conflit avec des vacances ou un jour férié, de fin de semaine et de jour férié sur les entrées d'horaire |

### [Migration et passation](/docs/fr/internal/nsep/operations/migration/)

| Page | Contenu |
|---|---|
| [Migration de la v1 (acc) vers la v2](/docs/fr/internal/nsep/operations/migration/) | Flux de travail `pnpm migrate` et règles de transfert des simulateurs, évaluations et demandes v1 au moyen de CMT |
| [Importation d'historique](/docs/fr/internal/nsep/operations/import-history/) | Importe les calendriers historiques depuis SharePoint et les planificateurs Excel et les prévisualise localement |
| [Passation : connexions et propriétaires des flux](/docs/fr/internal/nsep/operations/handover/) | Références de connexion, copropriété et procédure de changement de compte afin que les flux survivent aux mouvements de personnel |

## Consultation rapide

| Je dois... | Lire |
|---|---|
| Consulter une table, une colonne ou un choix Dataverse | [Modèle de données](/docs/fr/internal/nsep/foundation/data-model/) |
| Configurer les rôles de sécurité ou activer les interrupteurs de visibilité | [Rôles et accès](/docs/fr/internal/nsep/foundation/roles/) |
| Configurer ou dépanner la fonction Azure Formulaires GC | [Fonction de synchronisation Formulaires GC](/docs/fr/internal/nsep/gcforms/gcforms-sync/) |
| Approvisionner les autorisations Azure et Dataverse pour Formulaires GC | [Configuration d'accès à Formulaires GC](/docs/fr/internal/nsep/gcforms/gcforms-access/) |
| Modifier les questions de la lettre d'intention et publier vers Formulaires GC | [Générateur de formulaire de réception](/docs/fr/internal/nsep/intake/intake-form-generator/) |
| Comprendre comment les demandes progressent vers les évaluations | [Statut de la demande](/docs/fr/internal/nsep/lifecycle/request-status/) |
| Vérifier comment le modèle Word du profil de qualification FSTD fait correspondre les champs | [Profil de qualification](/docs/fr/internal/nsep/lifecycle/qualification-profile/) |
| Utiliser ou configurer le calendrier d'évaluation NSEP | [La page Calendrier](/docs/fr/internal/nsep/calendar/schedule-page/) |
| Configurer les zones du plan de site du calendrier et intégrer des utilisateurs | [Calendrier : rôles et configuration de l'application](/docs/fr/internal/nsep/calendar/calendar-setup/) |
| Migrer les données v1 ou importer des calendriers historiques | [Migration de la v1 (acc) vers la v2](/docs/fr/internal/nsep/operations/migration/) |
| Transférer les connexions et la copropriété des flux | [Passation](/docs/fr/internal/nsep/operations/handover/) |
