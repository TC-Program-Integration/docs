---
title: "Comment la boîte de dialogue est bâtie (React) : Enregistrement et correspondance des tests avec les fichiers"
sidebar:
  label: "Enregistrement et correspondance des tests avec les fichiers"
---

> Partie 2 sur 2 de [Comment la boîte de dialogue est bâtie (React)](/docs/fr/internal/tan-bdn/react-architecture/).

## Enregistrement

`useSaveBar` gère l'état des boutons ; la page fournit uniquement ce que signifie *enregistrer* :

```mermaid
sequenceDiagram
  actor U as Utilisateur
  participant P as useTanBdnRequest.save
  participant R as checkRequired / validate
  participant Q as createRequest (logic/request.ts)
  participant D as Dataverse
  U->>P: clique sur Soumettre
  P->>R: champs obligatoires affichés, puis règles
  alt quelque chose manque ou est invalide
    R-->>P: messages et premier champ concerné
    P-->>U: erreurs sous les champs, focus sur le premier, rien n'est écrit
  else valide
    P->>Q: createRequest(values, context, onProgress)
    Q->>D: créer la demande
    Q->>D: lier les modes de transport
    Q->>D: marquer l'approbation prête après la réussite des modes
    alt la liaison ou la préparation échoue
      Q->>D: supprimer la demande à nouveau
      Q-->>P: Nothing was saved: ... (raison)
      P-->>U: Saving failed: ... , Enregistrer est de nouveau activé
    else liée
      Q-->>P: le nouvel identifiant
      P-->>U: Request created, avec un bouton Ouvrir la demande
    end
  end
```

*Enregistrer reste désactivé après une réussite, afin que la demande ne puisse pas être créée deux fois.*

La dernière écriture définit `nopspi_teamsapprovalid` à `ready` : le signal destiné à
l'[avis de révision dans Teams](/docs/fr/internal/tan-bdn/request-approvals/). La colonne de texte facultative doit exister, et l'employé
doit être autorisé à l'écrire, avant le déploiement de cette version de l'application. Le flux d'avis la remplace par `notifying`,
puis `notified`. Un échec d'écriture de l'état prêt constitue un échec d'enregistrement, avec la même annulation qu'un échec de liaison des modes de transport.

## Correspondance des tests avec les fichiers

| Test | Couvre |
|---|---|
| `test/unit/tan-bdn-request/rules.test.ts`, `request.test.ts`, `approver-plans.test.ts` | la logique pure |
| `form-state.test.ts` | le réducteur, la visibilité et les valeurs typées |
| `test-data.test.ts` | les réponses aléatoires respectent toujours les règles |
| `load.test.ts` | ce que le chargement lit et signale |
| `loading.test.tsx`, `form.test.tsx` (assistants dans `pageHelpers.tsx`) | toute la boîte de dialogue dans jsdom : chargement, approbateur, suivis, enregistrement, annulation |
| `test/unit/ui/*.test.ts(x)` | le kit UI |
| `test/e2e/tan-bdn-request*.spec.ts` | la boîte de dialogue dans un vrai navigateur sur l'aperçu (assistants dans `test/e2e/helpers/tanBdn.ts`) |

**Suivant :** [Détection de l'approbateur](/docs/fr/internal/tan-bdn/approver-detection/) · [Composants UI](/docs/fr/tools/libraries/power-kit/ui-forms-and-layout/) · [Écrire des tests](/docs/fr/internal/guide/4-build/test-and-check/)

---

**Précédent :** [État, chargement et approbateur](/docs/fr/internal/tan-bdn/react-architecture/01-state-loading-approver/)
