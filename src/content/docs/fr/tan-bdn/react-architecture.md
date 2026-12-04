---
title: "Comment la boîte de dialogue est bâtie (React)"
---

> **Pour :** toute personne qui modifie la boîte de dialogue TAN/BDN. **Résultat :** vous savez quel fichier ouvrir pour
> tout changement et comment les données circulent entre eux. Contexte sur React dans une ressource web :
> [React dans une ressource web](/docs/fr/guide/1-learn/03-react-in-web-resources/).

La boîte de dialogue comporte 33 champs répartis en sept sections, avec des questions de suivi, un approbateur trouvé pour
l'utilisateur, et un enregistrement qui écrit une demande ainsi que ses modes de transport. Elle est découpée de sorte que **seuls
deux fichiers dessinent quelque chose** ; tout le reste est du TypeScript pur.

## Les fichiers

```mermaid
flowchart TB
  subgraph draw["Dessine (React)"]
    page["page/dialog/RequestLayout.tsx<br/>la mise en page : sections, rangées, &lt;Field name=...&gt;"]
    help["page/dialog/approver-help/ApproverHelp.tsx<br/>l'indice et l'infobulle (i)"]
    kit["packages/power-kit/ui<br/>Field, SaveBar, Page, Section, Row, TestDataBox"]
  end
  subgraph behave["Gère le comportement (hooks)"]
    hook["page/dialog/useTanBdnRequest.ts<br/>chargement, enregistrement, câblage de tout"]
    ahook["page/dialog/approver-help/useApproverHelp.ts<br/>détection de l'approbateur"]
    sb["packages/power-kit/ui useSaveBar<br/>Enregistrement..., Enregistré, Échec de l'enregistrement"]
  end
  subgraph plain["TypeScript pur (sans React)"]
    fields["page/dialog/fields/<br/>les 33 champs sous forme de données"]
    state["page/dialog/formState.ts<br/>réducteur, visibilité, valeurs typées"]
    load["page/dialog/load.ts<br/>lit le plan, l'utilisateur, les options"]
    td["page/dialog/testData.ts<br/>réponses valides aléatoires"]
    logic["logic/<br/>rules, plans, request, approver"]
    core["packages/power-kit/core<br/>Xrm, Web API, métadonnées, createThen"]
  end
  page --> hook
  page --> kit
  page --> help
  hook --> ahook
  hook --> sb
  hook --> state
  hook --> load
  hook --> td
  hook --> logic
  state --> fields
  state --> logic
  load --> fields
  load --> core
  logic --> core
  ahook --> logic
```

*Les flèches pointent vers ce qu'un fichier utilise. La frontière qui compte : rien dans le groupe du bas n'importe React.*

| Fichier | Rôle | Le modifier quand |
|---|---|---|
| `page/dialog/fields/` | Chaque champ sous forme de données, dans quatre fichiers par thème (`request`, `travel`, `transport`, `safety`) réunis par `index.ts` : `id`, libellé, indice, message de champ obligatoire, provenance des options | un champ est ajouté, renommé ou reformulé |
| `page/dialog/RequestLayout.tsx` | La mise en page : quel champ se trouve dans quelle section et quelle rangée | un champ est déplacé ou une section est ajoutée |
| `page/dialog/formState.ts` | L'état du formulaire, le réducteur, les champs de suivi qui s'appliquent, les valeurs typées | une question de suivi est ajoutée ou sa condition change |
| `page/dialog/useTanBdnRequest.ts` | Charge la page, valide, enregistre | les étapes de chargement ou d'enregistrement changent |
| `page/dialog/load.ts` | Lit le plan, le voyageur et chaque liste d'options | quelque chose de nouveau doit être lu avant l'ouverture du formulaire |
| `page/dialog/approver-help/` | L'indice et l'infobulle, ainsi que le hook qui détecte l'approbateur | l'indice de l'approbateur change |
| `page/dialog/testData.ts` | « Fill with test data » pour dev et test | un nouveau champ a besoin d'une valeur d'exemple |
| `logic/rules.ts` | Les valeurs typées, les suivis qui s'appliquent, les règles de validation (sans React) | une règle métier change |
| `logic/request.ts`, `plans.ts`, `approver.ts` | La charge utile et l'annulation, les trois tables de plan, les règles d'approbateur | le modèle de données change |
| `config.ts`, `schema.ts` | Tous les noms Dataverse ; ce que l'environnement doit posséder | une table ou une colonne est renommée |

## Les champs sont des données

Un champ est décrit une seule fois, dans `fields/travel.ts`, `fields/request.ts`, etc. :

```ts
travelType: choice({
  id: "travelType",
  label: "Travel type",
  table, column: c.travelType,
  required: true,
  placeholder: "Select a travel type",
}),
```

et dessiné par son nom dans la mise en page :

```tsx
<Row>
  <Q name="purposeOfTravel" />
  <Q name="travelType" />
</Row>
```

La vérification des champs obligatoires lit les mêmes spécifications, de sorte qu'un champ ne peut pas être affiché comme obligatoire et vérifié comme
facultatif. `Q` est `Field` dont `name` est typé comme `keyof typeof fieldSpecs` : un nom mal orthographié provoque une
erreur de compilation, et non un espace vide à l'écran.

## Dans ce guide

- [État, chargement et approbateur](/docs/fr/tan-bdn/react-architecture/01-state-loading-approver/)
- [Enregistrement et correspondance des tests avec les fichiers](/docs/fr/tan-bdn/react-architecture/02-saving-and-tests/)
