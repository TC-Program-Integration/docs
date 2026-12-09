---
title: "Environnement d'exercice"
---

> **Pour :** le responsable, l'équipe d'intégration de programmes et l'équipe NSEP. **Résultat :** un environnement où chacun peut essayer l'application NSEP sur des données réalistes sans conséquence, ainsi qu'un court exercice par rôle pour l'apprendre.

## Quel environnement

À choisir avec le responsable. Ce ne doit pas être un environnement où s'effectue du vrai travail :

| Environnement | Usage actuel | Comme environnement d'exercice |
|---|---|---|
| dev | Développement et essais ; contient les données migrées et des lignes de test | Possible pour une première séance ; les modifications peuvent y être annulées par les développeurs, mais des flux et des déploiements y tournent aussi |
| acc | Contient les données actuellement utilisées (la première application NSEP) | **Non**, à moins que les données utilisées ne soient déplacées ailleurs d'abord |
| un nouvel environnement test | aucun | Idéal : une copie servant uniquement à la formation |

Une fois choisi, ajoutez son hôte à `practiceHosts` dans `src/features/next-step/config.ts` (comme `"practice"`) : chaque formulaire y affiche alors « Ceci est l'environnement d'exercice : ce qui est fait ici ne compte pas comme du vrai travail. » ([Prochaine étape sur les formulaires](/docs/fr/internal/nsep/foundation/next-step/)).

## Chargement

Utilisez la voie de migration ([Migration](/docs/fr/internal/nsep/operations/migration/)) : une exportation CMT de la source, `pnpm migrate`, et une importation CMT par une personne, avec les flux d'évaluation et de demande **désactivés** pendant l'importation. Pour l'exercice, un sous-ensemble suffit (`pnpm migrate --subset 20`) : quelques simulateurs, des demandes dans chaque statut, des évaluations dans les prochains mois et quelques congés.

Ensuite :

1. Importez la solution NSEP et le paquet des flux ; activez les flux avec les connexions de l'environnement d'exercice et réglez les variables d'environnement de sorte que les courriels soient envoyés à une boîte de test, jamais aux exploitants.
2. Ajoutez les utilisateurs des participants dans les quatre équipes ([Rôles et accès](/docs/fr/internal/nsep/foundation/roles/)).
3. Publiez l'application.

Pour recommencer à zéro, exécutez la même importation : elle remet les lignes à leur état exporté (les identifiants sont fixes). Les lignes créées pendant l'exercice demeurent ; supprimez-les par une vue si elles gênent.

## Exercices

Environ 20 minutes chacun, réalisés en binôme. Chacun commence à partir de **Mon travail** (*My work*).

**Responsable** (*Lead*)

1. Ouvrez une demande depuis **Décision requise** (*Needs a decision*). Lisez sa barre Prochaine étape (*Next step*) et ses Problèmes de réception (*Intake issues*).
2. Définissez le responsable et l'inspecteur, puis acceptez la demande (Waiting for QTG). Observez l'apparition de la date préliminaire.
3. Ouvrez **En retard** (*Overdue*) depuis Mon travail et dites ce que chaque demande attend.
4. Dans le Calendrier, planifiez une évaluation depuis **Personne requise** (*Needs a person*), puis cliquez sur **Save plan changes** (Enregistrer les modifications du plan).

**Évaluateur** (*Evaluator*)

1. Ouvrez **QTG à réviser** (*QTG to review*). Définissez le résultat à Changes required, ajoutez un commentaire et enregistrez.
2. Ajoutez la soumission 2 sur la demande, puis acceptez-la.
3. Dans **Mes 14 prochains jours** (*My next 14 days*), ouvrez une évaluation ; définissez le résultat (*Result*) et la date d'achèvement (*Completed on*) ; vérifiez les dates du simulateur.

**Intégration de programmes** (*Program Integration*)

1. Ouvrez **Problèmes Formulaires GC** (*GC Forms problems*) ; corrigez une soumission en échec et remettez-la à Received.
2. Envoyez un **Signaler un problème** (*Report a problem*) depuis n'importe quelle page, puis répondez-y depuis **Commentaires ouverts** (*Open feedback*).

**Tout le monde**

1. Appuyez sur **Aide** (*Help*) sur trois pages ; ouvrez le **Glossaire** (*Glossary*) et **En provenance des anciens outils** (*Coming from the old tools*).
2. Trouvez, sans demander, où se trouve maintenant une colonne de l'ancien suivi.
