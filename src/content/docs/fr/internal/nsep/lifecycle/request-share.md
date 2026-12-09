---
title: "Partage de demande"
---

Les rôles Evaluator et Reader lisent les demandes à la portée utilisateur (voir [Rôles et accès](/docs/fr/internal/nsep/foundation/roles/), commutateur 1), de sorte qu'un inspecteur ne voit une demande que lorsqu'elle est **partagée** avec lui. Ce flux partage une demande avec son inspecteur dès que le responsable définit ou modifie l'inspecteur. Sans lui, un inspecteur verrait une zone Demandes vide tant que le rôle NSEP All Requests n'aurait pas été activé pour son équipe.

## Le flux

`flows/request-share/flow.py` (clé `RequestShare`, nom complet « NSEP Request share ») est un flux de la solution NSEP. Sa définition est `flow.json` (dans le dépôt du projet), générée par `pnpm flows:build`. Les étapes se trouvent dans `flows/lib/request_share/steps.py` et l'action de partage dans `flows/lib/nsep/sharing.py`.

1. **Déclencheur** : une demande (`nopspi_requests`) est ajoutée ou modifiée, filtrée sur la colonne de l'inspecteur (`nopspi_inspectorid`). Une condition de déclencheur exclut toute demande sans inspecteur.
2. **Partager la demande avec l'inspecteur** (*Share request with inspector*) : l'action Dataverse `GrantAccess` accorde à l'inspecteur les droits **lecture** (*read*) et **ajouter à** (*append to*) sur la demande (le rôle Evaluator peut lire une demande et y joindre une soumission QTG ; aucune modification, suppression ni partage).

Le partage **se propage en cascade** aux soumissions QTG et aux documents de la demande qui existent à ce moment-là (le comportement de partage de ces deux relations est *Cascade* ; vérifié en dev le 2026-11-16). Une soumission QTG ajoutée ultérieurement est partagée avec l'inspecteur par [Révision QTG](/docs/fr/internal/nsep/lifecycle/qtg-review/), car Dataverse ne partage pas automatiquement une ligne ajoutée après le partage. Les évaluations ne sont pas partagées : les rôles Evaluator et Reader lisent les évaluations à la portée organisation.

## Ce qu'il ne fait pas

- **Un inspecteur précédent conserve son accès.** Le flux ne connaît pas l'ancienne valeur (le déclencheur ne fournit que la nouvelle), donc le retrait de l'accès d'une personne qui n'est plus l'inspecteur est une étape manuelle : ouvrez la demande, cliquez sur **Share** (Partager), puis retirez la personne.
- **Les demandes qui ont déjà un inspecteur** ne sont partagées que lorsque leur inspecteur change. Pour partager les demandes existantes, redéfinissez l'inspecteur (ou exécutez un script ponctuel).
- **Les documents ajoutés plus tard**, par la réception Formulaires GC, ne sont pas partagés avec l'inspecteur.
- Les rôles **Lead** et **Integration** lisent à la portée organisation et n'ont pas besoin de partage.

## Connexion et paramètres

Une seule référence de connexion, `nopspi_RequestShareDataverse`. Le flux ne lit aucune variable d'environnement. Le compte propriétaire de la connexion doit être autorisé à partager des demandes (System Administrator, ou un rôle ayant le privilège Share sur la table des demandes) ; une exécution en échec est visible dans l'historique des exécutions et la demande n'est tout simplement pas partagée.

## Tests

`flows/lib/request_share/tests/` vérifie le déclencheur, la condition et l'unique action ; `flows/lib/nsep/tests/test_sharing.py` vérifie la forme de `GrantAccess`, qui a également été vérifiée auprès de l'API Web Dataverse en dev (une ligne partagée avec un utilisateur est relue comme `ReadAccess, AppendToAccess`).
