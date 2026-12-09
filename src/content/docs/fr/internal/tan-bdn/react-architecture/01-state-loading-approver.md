---
title: "Comment la boîte de dialogue est bâtie (React) : État, chargement et approbateur"
sidebar:
  label: "État, chargement et approbateur"
---

> Partie 1 sur 2 de [Comment la boîte de dialogue est bâtie (React)](/docs/fr/internal/tan-bdn/react-architecture/).

## Un seul état, un seul réducteur

Les 33 valeurs, les options chargées, les messages d'erreur et les champs verrouillés vivent dans un seul objet,
modifié par une seule fonction (`formReducer` dans `formState.ts`) :

```mermaid
flowchart LR
  user["L'utilisateur saisit ou choisit"] -->|"change(name, value)"| act["action : update"]
  loaded["Fin du chargement"] -->|"options, plan, traveller"| act
  test["Remplir avec des données de test"] -->|"valeurs aléatoires"| act
  act --> red["formReducer<br/>1. fusionner les valeurs<br/>2. effacer les erreurs des champs modifiés<br/>3. effacer les suivis qui ne s'appliquent plus"]
  red --> st[("FormState<br/>values, options, errors, locked")]
  st --> render["Les champs se redessinent<br/>les champs masqués disparaissent"]
  st --> save["L'enregistrement lit les valeurs<br/>toRequestValues(state)"]
```

*Chaque modification emprunte le même chemin, si bien qu'une réponse de suivi ne peut jamais survivre à sa question.*

L'étape 3 explique pourquoi l'ancienne règle « un champ masqué n'est ni demandé ni enregistré » ne nécessite aucun code dans les
composants : lorsque *Is overtime expected?* passe à *No*, le réducteur vide *Estimated overtime
hours* dans la même étape, et `visibility(state)` indique que le champ n'est pas affiché. Les deux comportements sont testés
sans React dans `test/unit/tan-bdn-request/form-state.test.ts`.

## Chargement

À l'ouverture de la boîte de dialogue, un seul effet dans `useTanBdnRequest` exécute `readSource()` puis
`load(source)`. Les trois lectures s'exécutent en parallèle ; tout échec sur le plan ou l'utilisateur fait échouer la page,
tandis qu'une liste qui ne peut pas être chargée ne produit qu'un avertissement.

```mermaid
sequenceDiagram
  participant E as useTanBdnRequest (effet)
  participant L as load.ts
  participant D as Dataverse
  participant S as État du formulaire
  participant B as Barre d'enregistrement
  E->>L: readSource()
  L-->>E: table et id du plan (lève une erreur si table inconnue)
  E->>B: info("Loading the plan details...")
  par ensemble
    E->>L: charger les options
    L->>D: métadonnées et enregistrements de chaque liste
    E->>L: charger le voyageur
    L->>D: l'enregistrement de l'utilisateur
    E->>L: lire le plan
    L->>D: l'enregistrement du plan
  end
  L-->>E: options, traveller, plan, problems
  E->>S: update (values, options, locks)
  alt une liste a échoué
    E->>B: error("Some options could not be loaded: ...")
  else tout est chargé
    E->>B: info("Plan details loaded.")
  end
  E->>B: ready() active Enregistrer
  Note over S: le poste et les options sont maintenant définis,<br/>la détection de l'approbateur démarre donc
```

*Tant que les options ne sont pas arrivées, chaque liste déroulante affiche « Loading... » et est désactivée.*

## Trouver l'approbateur

`useApproverHelp` est un effet qui dépend du poste. Chaque fois que le poste change, il
interroge `detectApprover` (logique pure) et applique la réponse ; la fonction de nettoyage marque une recherche précédente
plus lente comme périmée afin qu'elle ne puisse pas écraser une recherche plus récente.

```mermaid
stateDiagram-v2
  [*] --> Waiting
  Waiting --> Detecting: options chargées, ou le poste change
  Detecting --> Found: l'approbateur figure dans la liste
  Detecting --> Inactive: approbateur trouvé mais absent de la liste
  Detecting --> NotFound: aucun approbateur
  Detecting --> Failed: la recherche a levé une erreur
  Found --> Detecting: le poste change
  Inactive --> Detecting: le poste change
  NotFound --> Detecting: le poste change
  Failed --> Detecting: le poste change
  Waiting --> UserChose: l'utilisateur choisit un approbateur
  Found --> UserChose: l'utilisateur choisit un approbateur
  Inactive --> UserChose: l'utilisateur choisit un approbateur
  NotFound --> UserChose: l'utilisateur choisit un approbateur
  Failed --> UserChose: l'utilisateur choisit un approbateur
  UserChose --> [*]: la détection ne le remplace plus jamais
```

*Chaque état correspond à une ligne d'indice différente sous le champ. La trace derrière l'icône (i) explique comment l'approbateur a été trouvé ; voir [Détection de l'approbateur](/docs/fr/internal/tan-bdn/approver-detection/).*

---

**Précédent :** [Comment la boîte de dialogue est bâtie (React)](/docs/fr/internal/tan-bdn/react-architecture/) · **Suivant :** [Enregistrement et correspondance des tests avec les fichiers](/docs/fr/internal/tan-bdn/react-architecture/02-saving-and-tests/)
