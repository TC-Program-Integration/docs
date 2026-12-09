---
title: "Détection de l'approbateur"
---

Le champ « Whose approval are you seeking? » est rempli automatiquement pour l'utilisateur et demeure modifiable.

## Règles

```mermaid
flowchart TD
  start["Un poste est sélectionné"] --> pm{"Le poste possède-t-il<br/>un gestionnaire ?"}
  pm -->|"oui"| a1["Utiliser cet approbateur<br/>source : poste"]
  pm -->|"non"| bu["Partir de la division de l'utilisateur"]
  bu --> q{"Existe-t-il un approbateur actif<br/>gérant cette division ?"}
  q -->|"oui"| a2["Utiliser cet approbateur<br/>source : division"]
  q -->|"non"| par{"Une division parente existe,<br/>non encore visitée,<br/>sous la limite de niveaux ?"}
  par -->|"oui"| up["Passer à la division parente"] --> q
  par -->|"non"| none["Laisser le champ vide<br/>l'indice demande à l'utilisateur de choisir"]
  a1 --> inl{"Dans la liste des<br/>approbateurs actifs ?"}
  a2 --> inl
  inl -->|"oui"| sel["Le sélectionner et afficher l'indice"]
  inl -->|"non"| inact["Laisser vide<br/>indice : l'approbateur n'est pas actif"]
```

*Comment le champ est rempli. Le choix personnel de l'utilisateur l'emporte toujours par la suite.*

1. **Poste.** Si le poste sélectionné (`cr161_trainingpositions`) possède un gestionnaire
   (`nopspi_manager`), cet approbateur est utilisé.
2. **Division.** Sinon, on recherche l'approbateur actif (`nopspi_approvers`) dont le service géré (*Department Managed*,
   `nopspi_departmentmanaged`) correspond à la division de l'utilisateur. S'il n'y en a aucun, la division parente est
   essayée, puis son parent, jusqu'à `approverDetection.maxBusinessUnitLevels` (10) niveaux. Une
   division déjà visitée arrête le parcours, de sorte qu'une boucle dans la hiérarchie ne peut pas bloquer la boîte de dialogue.
3. **Rien trouvé.** Le champ est laissé vide et l'indice demande à l'utilisateur de choisir.

Tous les noms de colonnes se trouvent dans `approverDetection` dans `src/features/tan-bdn-request/config.ts`.

## Qui est affiché

- **La personne.** Chaque option de la liste indique le poste et la personne qui l'occupe, par exemple
  `TDG Inland - Orsolya Szent-Imrey`, lus depuis la colonne de personne de l'approbateur
  (`approverPersonColumn`, `nopspi_approvername`). Un approbateur sans personne associée est affiché par son
  poste seul. Les options sont construites par `loadApproverOptions` (`logic/approverOptions.ts`).
- **Qui assure l'intérim.** Une fois l'approbateur trouvé, `findActing` (`logic/acting.ts`) recherche une ligne active
  dans `nopspi_actingassignments` pour cet approbateur couvrant la date du jour (jour de début ≤ aujourd'hui ≤ jour de fin ;
  une date de fin vide reste ouverte ; la date de début la plus récente l'emporte). S'il en existe une, l'indice ajoute
  `Currently acting: <name> until <end day>.` et la trace reçoit une ligne. La table des approbateurs n'est jamais
  modifiée, si bien que lorsque l'entrée prend fin ou est désactivée par la synchronisation des intérimaires, l'indice disparaît simplement.
  Si les lignes d'intérim ne peuvent pas être lues, l'approbateur reste sélectionné et la trace le mentionne.
  Voir [Synchronisation des affectations intérimaires](/docs/fr/internal/tan-bdn/acting-sync/).

## Code

| Élément | Responsabilité |
|---|---|
| `detectApprover(position, businessUnitId)` (`logic/approver.ts`) | Exécute les règles. Retourne `{ approver: { id, source, acting? } \| null, trace }`, où `source` vaut `"position"` ou `"businessUnit"`, `acting` indique qui remplace l'approbateur aujourd'hui, et `trace` contient une phrase simple par recherche. Sans React ni DOM. |
| `useApproverHelp` (`page/approver-help/useApproverHelp.ts`) | Un effet qui détecte l'approbateur chaque fois que le poste change, le sélectionne, conserve l'indice et la trace, et s'arrête dès que l'utilisateur a choisi. Une détection plus récente rend une détection plus ancienne et plus lente caduque. |
| `ApproverHelp` (`page/approver-help/ApproverHelp.tsx`) | Dessine l'indice sous le libellé du champ et l'infobulle (i). |
| `useTanBdnRequest` | Indique au hook quand la page a fini de charger (les listes et le voyageur), lui transmet le poste et la liste des approbateurs, et appelle `markChosen()` quand l'utilisateur choisit un approbateur ou que les données de test en remplissent un. |

## Comportement dans la boîte de dialogue

| Situation | Sélection | Indice |
|---|---|---|
| Gestionnaire du poste trouvé | cet approbateur | `ApproverHints.fromPosition` |
| Trouvé via la division | cet approbateur | `ApproverHints.fromBusinessUnit` |
| Trouvé, mais absent de la liste des approbateurs actifs | vide | `ApproverHints.inactive` |
| Rien trouvé | vide | `ApproverHints.notFound` |
| Quelqu'un assure l'intérim pour l'approbateur aujourd'hui | cet approbateur | l'indice ci-dessus plus `Currently acting: …` |
| Une recherche a échoué | inchangée | `ApproverHints.failed` |
| L'utilisateur a choisi un approbateur | conservé, jamais remplacé ensuite | `ApproverHints.chosenByUser` |

L'icône (i) à côté de l'indice est une infobulle (« How was this found? »). Le survol ou le focus clavier affiche les lignes de trace, par exemple :

```
Position "Inspector" has no manager set.
Your business unit "Inland Ops" has no active approver.
Parent unit "National Operations" is managed by "National Ops Director".
Selected "National Ops Director".
```

Si le poste change pendant qu'une détection est encore en cours, seul le résultat le plus récent est appliqué : le nettoyage de l'effet marque le précédent comme périmé. Les états sont représentés dans [Comment la boîte de dialogue est bâtie](/docs/fr/internal/tan-bdn/react-architecture/01-state-loading-approver/#trouver-lapprobateur).

## Vérification

- Tests unitaires : `test/unit/tan-bdn-request/approver-plans.test.ts` (règles) et `loading.test.tsx`
  (l'indice et le comportement dans la boîte de dialogue), `acting.test.ts` (qui assure l'intérim) et
  `approver-options.test.ts` (le nom de la personne dans la liste) ; tests de navigateur dans `test/e2e/tan-bdn-request*.spec.ts`.
- Dans un navigateur : `pnpm dv:preview`, puis changez le poste.
- Contre dev : `pnpm dv:q tools/queries/position-managers.xml`, `approvers.xml` et
  `my-business-unit.xml` affichent les données lues par les règles.
