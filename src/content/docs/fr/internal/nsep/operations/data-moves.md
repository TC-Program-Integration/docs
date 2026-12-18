---
title: "Transferts de données"
---

Les scripts de `scripts/data-moves/` sont des transferts de données ponctuels, dans l'environnement de développement, faits
pour les restructurations de schéma de l'audit de décembre 2026 (décisions 28, 32 et 47 des notes de conception, et les
listes du simulateur). Chacun copie des valeurs existantes vers la nouvelle forme des tables, configure un formulaire, ou
vérifie une chose avant la suppression d'une colonne. Ce ne sont pas des flux : le déploiement ne les exécute pas, et
chacun est lancé à la main, dans l'ordre indiqué plus bas.

## Comment ils s'exécutent

- **Jeton.** `dataverse.mjs`, l'assistant que tous les transferts partagent, obtient un jeton d'accès de l'interface
  Azure CLI (`az account get-access-token --resource <environnement>`) ; connectez-vous donc d'abord avec `az login`.
  L'environnement est la variable `DATAVERSE_URL`, ou à défaut l'environnement de développement que désignent les
  paramètres des flux.
- **Essai à blanc par défaut.** Un transfert affiche chaque écriture et n'écrit rien. Ajoutez `--apply` pour écrire.
- **Idempotent.** Une ligne n'est écrite que si une valeur diffère de celle qu'elle doit avoir ; un second `--apply`
  n'écrit donc rien de nouveau.
- **Vérifications en lecture seule.** `check-keys` et `frequency-check` ne font que lire ; ils n'écrivent rien, avec ou
  sans `--apply`.

```text
node scripts/data-moves/eligibility.mjs            (affiche les écritures)
node scripts/data-moves/eligibility.mjs --apply    (écrit)
```

## Les scripts

| Script | Ce qu'il fait |
| --- | --- |
| `aircraft-types` | Copie les colonnes du registre du type OACI de chaque type d'aéronef sur le type d'aéronef, et met sa source à Manuel. Il ne crée aucune ligne : les lignes du registre viennent de la synchronisation du registre. |
| `capabilities` | Définit les Capacités de chaque simulateur et de chaque rapport d'évaluation à partir de ses 38 colonnes Oui/Non de capacité. Les numéros d'options viennent de `dist/schema.json`. |
| `eligibility` | Copie les 32 réponses d'admissibilité initiale de chaque demande sur sa ligne d'admissibilité de la demande (une ligne par demande, et seulement pour une demande ayant une réponse). |
| `forms-eligibility` | Déplace les sections d'admissibilité initiale vers le formulaire principal de l'admissibilité de la demande, et fait afficher à l'onglet Admissibilité initiale de la demande une sous-grille de sa ligne d'admissibilité. |
| `forms-capabilities` | Sur les formulaires principaux du simulateur et du rapport d'évaluation, la colonne Capacités remplace la section Oui/Non retirée. |
| `forms-simulator-lists` | Sur le formulaire principal du simulateur, les cellules des aéroports, des qualifications supplémentaires, des restrictions et de Convertible affichent une sous-grille de leur nouvelle table ou du lien Convertible en. |
| `request-files` | Crée un document de demande pour chaque fichier qu'une demande possède (le formulaire de demande et le document SLA) et y copie le fichier. La source est Courriel. |
| `simulator-lists` | Transforme les mémos des aéroports, des qualifications supplémentaires et des restrictions (un élément par ligne) en lignes enfants, et le texte des convertibles en liens Convertible en. Les noms qui ne correspondent à aucun type d'aéronef sont affichés pour qu'une personne les corrige. |
| `next-page-routes` | Pour chaque page ayant une page suivante et aucun itinéraire sans réponse, crée cet itinéraire. Une page dont l'itinéraire sans réponse va ailleurs est affichée comme conflit et laissée telle quelle. À lancer avant le déploiement de la fonction de synchronisation Formulaires GC. |
| `issued-reports` | Définit Has an issued report sur chaque évaluation : vrai lorsqu'un de ses rapports a une date de délivrance. |
| `frequency-check` | En lecture seule : compte les simulateurs sans période d'évaluation, par leur ancienne fréquence d'évaluation. |
| `check-keys` | En lecture seule : liste les lignes en double qui empêcheraient la création d'une clé secondaire. |

## L'ordre

1. **Poussée du schéma.** Poussez le schéma vers l'environnement de développement (Schema as Code), afin que les nouvelles
   tables, colonnes et relations existent.
2. **Transferts.** Lancez les transferts, chacun d'abord en essai à blanc, puis avec `--apply` : `aircraft-types`,
   `capabilities`, `eligibility`, `simulator-lists`, `request-files`, `next-page-routes` et `issued-reports`. Lancez
   `check-keys` et `frequency-check` autant de fois que nécessaire.
3. **Formulaires.** Lancez `forms-eligibility`, `forms-capabilities` et `forms-simulator-lists`, chacun en essai à blanc,
   puis avec `--apply`, qui publie aussi les formulaires.
4. **Flux, ressources web et fonction.** Déployez les flux, les ressources web et la fonction de synchronisation
   Formulaires GC.
5. **Suppression.** Supprimez les colonnes retirées, que le schéma signale par « En voie d'abandon » dans leur description,
   une fois que plus rien ne les lit.

:::caution
Avec `--apply`, les transferts écrivent dans l'environnement qu'ils visent. Lisez d'abord la sortie de l'essai à blanc, et
ne les lancez que sur l'environnement de développement.
:::
