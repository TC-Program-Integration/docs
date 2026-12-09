---
title: "Synchronisation des affectations intérimaires (SharePoint vers Dataverse)"
---

L'équipe de gestion des risques consigne les membres intérimaires dans une liste SharePoint. Un flux Power Automate
planifié copie cette liste dans la table Dataverse `nopspi_actingassignments`, afin que la boîte de dialogue TAN/BDN
et les flux d'approbation sachent qui assure l'intérim d'un poste d'approbateur à une date donnée.

Deux flux tiennent la table à jour : l'un s'exécute chaque jour (et gère les suppressions ainsi que les entrées arrivées à échéance),
l'autre s'exécute chaque fois qu'un élément est créé ou modifié. La boîte de dialogue affiche la personne qui assure l'intérim de
l'approbateur détecté ; elle ne modifie jamais la table des approbateurs (voir « Utilisation dans la boîte de dialogue » dans la partie 3).

Statut : guide de construction, avec les noms de colonnes Dataverse et SharePoint confirmés le 2026-10-07.

```mermaid
flowchart TB
  t["Une fois par jour"] --> today["Aujourd'hui"] --> init["Initialiser Sans correspondance"]
  init --> sp["Obtenir les éléments SharePoint"] --> rows["Lister les lignes synchronisées<br/>dans Dataverse"]
  rows --> loop
  subgraph loop["Pour chaque élément SharePoint"]
    direction TB
    pos["Trouver l'approbateur<br/>par titre de poste"] --> ue["Trouver l'utilisateur par courriel"]
    ue --> found{"Un utilisateur avec<br/>ce courriel ?"}
    found -->|"non"| un["Trouver l'utilisateur par nom complet"]
    un --> found2{"Exactement un utilisateur<br/>avec ce nom ?"}
    found -->|"oui"| ok["Mettre à jour ou créer la ligne<br/>(l'ID SharePoint est la clé)"]
    found2 -->|"oui"| ok
    found2 -->|"non"| nm["Ajouter l'élément à Sans correspondance<br/>avec les détails"]
    pos -->|"aucun approbateur"| nm
  end
  loop --> gone["Lignes dont l'élément SharePoint a disparu"]
  gone --> deact["Les désactiver (ne jamais supprimer)"]
  deact --> fin{"Des éléments sans correspondance ?"}
  fin -->|"oui"| warn["L'exécution réussit, avec un avertissement<br/>énumérant chaque élément"]
  fin -->|"non"| done["L'exécution réussit"]
```

*Une exécution de la synchronisation des intérimaires. Une ligne sans correspondance n'arrête jamais les autres, et seule une erreur d'écriture Dataverse fait échouer l'exécution.*

## Liste source

| Colonne SharePoint | Exemple | Signification |
|---|---|---|
| ID (masquée, intégrée) | 14 | Ne change jamais pour un élément. **Utilisée comme clé de synchronisation.** |
| Title | `A/NMO Chief ` | Libellé saisi à la main. Peu fiable (espaces en trop, `A//NFO`, `A/ANS`). Copié tel quel. |
| Name of Actor | `jane.doe@example.gc.ca` | La personne intérimaire. Associée à un utilisateur Dataverse par courriel ; lorsqu'aucun utilisateur n'a ce courriel, par nom complet (voir « Correspondance d'utilisateur » ci-dessous). |
| Position Title | `Maintenance Chief` | Le poste couvert. Associé à un approbateur (`nopspi_approvers.nopspi_name`). |
| Start Date / End Date | `2026-06-29T04:00:00Z` dans l'exportation CSV, `2026-06-29T00:00:00.0000000` dans le flux | Valeurs de date uniquement (jours civils). Les deux bornes sont incluses (début = fin signifie une journée). |
| Comments | | Copiée telle quelle. |
| Modified | | Non utilisée. Le flux quotidien lit chaque élément à chaque exécution ; le flux sur modification lit uniquement l'élément qui a déclenché le flux. |

## Pourquoi l'ID SharePoint est la clé, et non la date de fin

La même personne assure l'intérim au même poste plusieurs fois (un même *Maintenance Chief* apparaît quatre
fois), et les personnes corrigent les dates après coup. Aucune combinaison de nom, de poste et de dates
n'identifie donc une entrée. L'ID SharePoint le fait.

La date de fin commande toujours le comportement important : elle détermine si une affectation intérimaire est
**à venir**, **en cours** ou **terminée** :

- en cours : date de début ≤ aujourd'hui ≤ date de fin
- terminée : date de fin < aujourd'hui. Le flux désactive la ligne Dataverse (`statecode` Inactif) afin que les recherches
  ne voient que les entrées en cours et à venir.
- Si quelqu'un modifie la date de fin dans SharePoint, l'exécution suivante met à jour la ligne et, lorsque la nouvelle date de fin
  est aujourd'hui ou ultérieure, la réactive.

## Dans ce guide

- [Source, table Dataverse et correspondance des utilisateurs](/docs/fr/internal/tan-bdn/acting-sync/01-data-model/)
- [Démarrage rapide : pousser le flux](/docs/fr/internal/tan-bdn/acting-sync/02-quick-start/)
- [Le flux, dev et prod, et la suite](/docs/fr/internal/tan-bdn/acting-sync/03-flow-and-operation/)
