---
title: "Synchronisation des affectations intérimaires (SharePoint vers Dataverse) : Source, table Dataverse et correspondance des utilisateurs"
sidebar:
  label: "Source, table Dataverse et correspondance des utilisateurs"
---

> Partie 1 sur 3 de [Synchronisation des affectations intérimaires (SharePoint vers Dataverse)](/docs/fr/internal/tan-bdn/acting-sync/).

## Table Dataverse

`nopspi_actingassignments` possède déjà tout ce dont la synchronisation a besoin (vérifié en dev le 2026-10-23 avec une
requête en lecture seule). Elle contient 15 lignes munies d'ID SharePoint. Quatorze ont été créées le 2026-10-08 par le
compte du développeur, lors des premières exécutions de synchronisation. Une ligne (ID SharePoint 33, « Doe, Jane ») a été saisie
à la main par un autre utilisateur le même jour, et n'a pas de poste. La synchronisation
met à jour sur place les lignes qu'elle a créées, de sorte qu'elle ne les duplique pas.

| Colonne | Type | Remplie depuis |
|---|---|---|
| `nopspi_sharepointitemid` | Nombre entier, clé de synchronisation | ID |
| `nopspi_position` | Recherche vers `nopspi_approvers` | Position Title (correspondance exacte de nom) |
| `nopspi_actor` | Recherche vers utilisateur | Name of Actor (correspondance par courriel) |
| `nopspi_startdate` / `nopspi_enddate` | Date uniquement | Start Date / End Date |
| `nopspi_actingassignment` | Nom principal | `<Position Title> - <nom complet de l'utilisateur>`, comme aujourd'hui, p. ex. `TDG Inland - Szent-Imrey, Orsolya (TC/TC)` |
| `statecode` / `statuscode` | État | Date de fin (voir ci-dessus) |

Les sept valeurs de Position Title dans la liste (ANS Chief, Flight Ops Chief, Foreign Ops Chief,
Maintenance Chief, Program Integration Manager, TDG Coastal, TDG Inland) ont un approbateur portant ce
nom exact, de sorte que la correspondance par poste fonctionne telle quelle.

Constats dans les données actuelles (dev, 2026-10-23) :
- Les 15 lignes sont inactives. Chaque date de fin est antérieure à aujourd'hui, donc l'exécution quotidienne les a désactivées, comme prévu.
- La seule ligne sans poste est « Doe, Jane » (ID SharePoint 33). Son nom n'a pas de titre de poste.
- Aucun utilisateur Dataverse n'a le courriel `john.smith@example.gc.ca`, et aucun ne se nomme « John Smith »
  (le plus proche, « John Alexander Smith », a un autre courriel). Une entrée ANS Chief pour cette personne
  ne peut donc pas être appariée : elle va dans la liste Sans correspondance, et sa ligne active existante, le cas échéant, est
  désactivée. Corriger le courriel dans SharePoint ou le nom dans Dataverse est le seul moyen de l'apparier.

## Correspondance d'utilisateur

Une personne dans la liste SharePoint peut avoir un courriel qu'aucun utilisateur Dataverse ne possède (l'entrée ANS Chief pour
`john.smith@example.gc.ca` en est un exemple). Le flux résout donc l'intérimaire en deux étapes :

1. **Par courriel** : l'utilisateur dont `internalemailaddress` égale le courriel de la personne.
2. **Par nom**, uniquement lorsqu'aucun utilisateur n'a ce courriel : l'utilisateur dont `fullname` égale le
   nom complet affiché de la personne, et seulement si exactement un utilisateur porte ce nom. Deux utilisateurs portant le même nom comptent comme
   sans correspondance, afin qu'une ligne ne soit jamais rattachée à la mauvaise personne.

Si les deux échouent, la ligne est ignorée et ajoutée à la liste « Not matched » (sans correspondance). L'exécution réussit tout de même ; la
liste apparaît comme avertissement dans l'historique d'exécution (la sortie `Warning_not_matched`), avec, pour chaque ligne :
l'ID de l'élément, le poste, le nom et le courriel de la personne, et le nombre d'utilisateurs trouvés par nom
(`no user with this email, and 0 with this name`). Corrigez le courriel dans SharePoint ou l'utilisateur dans
Dataverse et la prochaine exécution quotidienne reprendra la ligne.

Une ligne de cet avertissement, avec des valeurs fictives :

```text
Non associé : élément 42, poste « Program lead », personne « Jane Doe » <jane.doe@example.org>, aucun utilisateur avec ce courriel, et 0 avec ce nom
```

Dans `flows/lib/acting_sync/steps/find_approver_and_user.py`, les recherches sont `find_user_by_email` et `find_user_by_name` ; l'action
Composer `Matched_user` conserve la ligne choisie et `Matched_by` indique `email`, `name` ou `none`.

---

**Précédent :** [Synchronisation des affectations intérimaires (SharePoint vers Dataverse)](/docs/fr/internal/tan-bdn/acting-sync/) · **Suivant :** [Démarrage rapide : pousser le flux](/docs/fr/internal/tan-bdn/acting-sync/02-quick-start/)
