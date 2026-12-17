---
title: "Tester et vérifier"
---

> **Pour :** savoir quel test prouve quoi, les écrire et réussir les vérifications auxquelles chaque modification est soumise. **Résultat :** une modification qui passe sur votre poste et donc en intégration continue.

## Quel test pour quoi

```mermaid
flowchart LR
  subgraph offline["Hors ligne : aucun Dataverse requis"]
    unit["pnpm test<br/>règles, état, noyau, le kit UI et les<br/>chemins de chargement, d'enregistrement et d'erreur de la page (jsdom)"] --> mock["Xrm simulé<br/>et jeux de données"]
    e2e["pnpm test:e2e<br/>un vrai navigateur sur l'aperçu"] --> mock
    flw["pnpm test:flows<br/>flowkit et les vérifications de flux"]
  end
  subgraph real["Un environnement réel : lecture seule"]
    dvt["pnpm test:dataverse<br/>chaque table et colonne dans<br/>schema.ts existe-t-elle ?"] --> pac["pac"] --> dv[("Dataverse")]
  end
```

*Ce avec quoi chaque couche de test communique.*

| Couche | Commande | Prouve | Nécessite |
|---|---|---|---|
| Unitaire | `pnpm test` | règles, état du formulaire, assistants du noyau, composants UI, chemins de chargement, d'enregistrement et d'erreur d'une page | rien |
| Navigateur | `pnpm test:e2e` | la page fonctionne lorsqu'un utilisateur clique dessus dans un vrai navigateur | Microsoft Edge |
| Flux | `pnpm test:flows` | flowkit et les flux se compilent et réussissent leurs vérifications | Python (installé par l'installation initiale) |
| Dataverse | `pnpm test:dataverse` | l'environnement contient chaque table, colonne et choix utilisés par le code | pac connecté |

Placez chaque cas dans la couche la moins coûteuse capable de le prouver : les cas limites et les règles dans les tests unitaires, un parcours utilisateur par page dans le navigateur, les noms dans `schema.ts`. `pnpm check:all` exécute les trois premiers (les tests unitaires avec couverture). `pnpm test:dataverse` s'exécute sur dev après avoir modifié des noms, et sur chaque environnement avant de déployer ([lire des données réelles](/docs/fr/internal/guide/4-build/read-real-data/#3-continuer-à-vérifier-avec-pnpm-testdataverse)).

## Les vérifications

```powershell
pnpm check          # formatage, lint, types, tests unitaires avec couverture, vérifications de flux, compilation de la doc
pnpm test:e2e       # également, lorsqu'une page a changé
```

Les vérifications s'exécutent à trois endroits : le crochet **pre-commit** formate ce que vous avez indexé, le crochet **pre-push** exécute la vérification du formatage et le lint, et l'**intégration continue** (CI) les exécute toutes sur la demande de tirage. L'IC est le point de contrôle : une demande de tirage verte est ce qui compte. `pnpm check` est facultatif en local ; il exécute les mêmes vérifications que l'IC, sauf les tests navigateur.

## Dans ce guide

1. [Écrire des tests](/docs/fr/internal/guide/4-build/test-and-check/01-write-tests/) : les règles, la page sur le simulateur, le navigateur, `schema.ts`, les correctifs de bogues et la couverture
2. [Les vérifications](/docs/fr/internal/guide/4-build/test-and-check/02-the-checks/) : chaque vérification, les crochets Git, l'intégration continue, les commentaires de documentation et quoi faire lorsqu'une vérification échoue

**Suivant :** [Construire une fonctionnalité](/docs/fr/internal/guide/4-build/build-a-feature/) · [Déployer](/docs/fr/internal/guide/6-ship/deploy/)
