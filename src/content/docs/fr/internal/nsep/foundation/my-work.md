---
title: "Mon travail"
sidebar:
  label: "Mon travail (page d'accueil)"
---

> **Pour :** l'équipe NSEP et toute personne qui assure la maintenance de l'application. **Résultat :** l'application s'ouvre sur **Mon travail**, une page de cartes qui
> indiquent ce qui attend la personne connectée, selon son rôle, chacune avec ses premières lignes et un lien vers la liste complète.

## Ce que voit l'utilisateur

- **Nouveautés** (*What's new*) : les points de la version la plus récente, tout en haut, jusqu'à ce que la personne les ferme. La fermeture conserve l'identifiant
  de la version dans le navigateur, de sorte que la version suivante s'affiche de nouveau. Toutes les versions figurent dans le guide **Nouveautés** du volet d'aide.
- **Les cartes** des rôles de la personne. Chacune affiche un compteur (jusqu'à 50, puis « 50+ »), les cinq premières lignes (un clic ouvre
  l'enregistrement) et **Tout afficher**, qui ouvre la liste complète. Une carte sans élément l'indique en une phrase.
- **Actualiser** relit chaque carte ; **Aide** (le point d'interrogation) ouvre le volet d'aide sur Mon travail.

| Carte | Qui | Lit | Tout afficher ouvre |
|---|---|---|---|
| Nécessite une décision | Lead | Demandes à Reçue | vue Nécessite une décision |
| En retard | Lead | Demandes ouvertes dont la prochaine date d'échéance est antérieure à aujourd'hui | vue Demandes en retard |
| Aucun inspecteur | Lead | Demandes ouvertes sans inspecteur | vue Demandes ouvertes |
| Nécessite une personne | Lead | Le carnet en attente du Calendrier : évaluations à partir d'aujourd'hui sans personne | le Calendrier |
| Modifications de plan en attente | Lead | Modifications de plan à Brouillon | vue Modifications en attente |
| Mes demandes | Lead, Evaluator | Demandes ouvertes dont la personne est responsable ou inspecteur | vue Mes demandes ouvertes |
| QTG à réviser | Evaluator | Soumissions QTG sans résultat dont le réviseur est la personne | vue Soumissions QTG à réviser |
| Mes 14 prochains jours | Evaluator | Les entrées d'horaire de la personne pour les deux prochaines semaines | le Calendrier |
| Problèmes Formulaires GC | Integration | Soumissions Formulaires GC à Problème ou Échouée | vue Problèmes en premier |
| Exécutions de synchronisation à vérifier | Integration | Exécutions de synchronisation Échouée ou Avertissement des 7 derniers jours | vue Exécutions récentes |
| Rétroactions ouvertes | Integration | Rétroactions à Nouveau ou En cours ([Signaler un problème](/docs/fr/internal/nsep/foundation/feedback/)) | la vue par défaut |
| Évaluation à échéance | Lead, Reader | Simulateurs actifs dont la prochaine évaluation est due d'ici 90 jours | vue Évaluation à échéance |

Les rôles sont les rôles de sécurité de la personne, y compris ceux de ses équipes (`currentUserRoles`) : NSEP Lead, NSEP Evaluator,
NSEP Reader, NSEP Integration ([Rôles et accès](/docs/fr/internal/nsep/foundation/roles/)). Une personne qui n'en possède aucun (un administrateur) voit toutes les
cartes. Une carte dont la personne ne peut pas lire la table est masquée ; tout autre échec affiche « Cette carte n'a pas pu être chargée » et **Réessayer**.
La page ne fait que lire.

## Où se trouvent les éléments

`src/features/my-work/` : les noms, rôles, statuts et identifiants de vues dans `config.ts` ; les cartes dans `logic/requestCards.ts`
et `logic/teamCards.ts` (chacune étant une requête Web API construite à partir de la date du jour et de l'utilisateur), leur structure dans `logic/cardTypes.ts` ;
le chargement dans `logic/load.ts` ; Tout afficher dans `logic/navigate.ts` ; Nouveautés dans `content/releases.ts` et
`logic/whatsNew.ts`. Tests : `test/unit/my-work-cards.test.ts`, `test/unit/my-work.test.tsx`, `test/e2e/my-work.spec.ts`.

**Ajoutez une version** en haut de `content/releases.ts`, avec un nouvel identifiant, dans les deux langues : Mon travail l'affiche de nouveau à tout le monde,
et le volet d'aide la répertorie.

## Déployer

1. Téléversez `nopspi_my_work_page.html`, `nopspi_my_work_page.js` et `nopspi_my_work_page.css` avec Web Resources
   Manager.
2. Dans le plan de site, la première zone **Home** (Accueil), groupe **Home** (Accueil), sous-zone **My work** (Mon travail) : une sous-zone
   de ressource web pointant vers `nopspi_my_work_page.html`. Comme elle est première, c'est la page sur laquelle l'application s'ouvre. Publiez l'application.

En dev, le plan de site est modifié via la Web API. Comme le reste de l'application (formulaires, vues, plan de site), il vit
en dev et parvient en test et en production avec la solution NSEP exportée de dev; il n'est pas conservé dans le dépôt.
