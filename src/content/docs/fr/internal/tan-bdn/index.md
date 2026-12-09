---
title: "TAN/BDN"
sidebar:
  label: "Aperçu"
---

Ce projet regroupe deux éléments construits pour les demandes TAN/BDN :

- **La boîte de dialogue de demande** (`src/features/tan-bdn-request/`). Un bouton « TAN/BDN request » sur les
  formulaires Event Plan, Training Item et Operational Plan ouvre une boîte de dialogue qui crée une demande TAN BDN
  (`nopspi_travelrequests`) liée au plan, au voyageur, à son poste, à l'approbateur et aux modes de transport.
- **Le flux de synchronisation des intérimaires** (`flows/acting-sync-daily/`). Il copie la liste SharePoint Acting Table dans
  Dataverse une fois par jour. Voir [Synchronisation des intérimaires](/docs/fr/internal/tan-bdn/acting-sync/).

Les deux s'appuient sur le gabarit de départ : la documentation générale dans le dossier parent explique le socle, les
composants, les tests et les outils. La boîte de dialogue est dessinée avec **React**.

| Page | Contenu |
|---|---|
| [Comment la boîte de dialogue est bâtie (React)](/docs/fr/internal/tan-bdn/react-architecture/) | les fichiers, l'état du formulaire, le chargement et l'enregistrement, avec schémas |
| [Basculer depuis l'ancienne boîte de dialogue](/docs/fr/internal/tan-bdn/switch-over/) | les nouveaux noms de ressources web et la modification de commande, à faire une fois |
| [Détection de l'approbateur](/docs/fr/internal/tan-bdn/approver-detection/) | comment le champ « Whose approval are you seeking? » est rempli |
| [Synchronisation des intérimaires](/docs/fr/internal/tan-bdn/acting-sync/) | le flux : ce qu'il fait, comment l'importer, ses constats |
| [Avis de révision dans Teams](/docs/fr/internal/tan-bdn/request-approvals/) | cartes privées de révision dans Teams, décisions dans l'application, configuration et reprise |
| [Courriel d'avis de décision](/docs/fr/internal/tan-bdn/request-decision/) | le courriel envoyé à l'employé lorsqu'une demande est approuvée ou rejetée |
| [Page Demandes de voyage (Support)](/docs/fr/internal/tan-bdn/saved-submissions/) | le carrefour des soumissions dans Support : ses onglets, ses fichiers et comment l'installer |

## Les fichiers de la boîte de dialogue

```mermaid
flowchart TB
  cmd["command/index.ts<br/>TanBdnRequest.open"] --> page["page/TanBdnRequestPage.tsx<br/>la mise en page (React)"]
  page --> hook["page/dialog/useTanBdnRequest.ts<br/>chargement, état, enregistrement"]
  hook --> fields["page/dialog/fields/<br/>33 champs sous forme de données"]
  hook --> rules["logic/rules.ts<br/>valeurs, questions de suivi, validation"]
  hook --> plans["logic/plans.ts<br/>les trois tables de plan"]
  hook --> req["logic/request.ts<br/>charge utile et createThen"]
  hook --> appr["logic/approver.ts<br/>et page/dialog/approver-help/"]
  cfg["config.ts<br/>tous les noms Dataverse"] --> plans
  cfg --> req
  cfg --> appr
  cfg --> sch["schema.ts<br/>vérifié par test:dataverse"]
```

*Comment les fichiers de la boîte de dialogue s'articulent. Les noms Dataverse vivent uniquement dans config.ts.*

| Chemin | Rôle |
|---|---|
| `config.ts` | chaque table, colonne, recherche, valeur de choix et constante de règle |
| `logic/plans.ts` | les trois tables de plan : ce qui est lu dans chacune, le type de plan, comment la demande y est reliée |
| `command/index.ts` | le bouton : `TanBdnRequest.open` |
| `page/TanBdnRequestPage.tsx` | le routeur : aiguille entre la boîte de dialogue de création, la vue de lecture et le carrefour |
| `page/dialog/RequestLayout.tsx` | la mise en page : sections, rangées et `<Field name=...>`, dessinés avec le kit UI |
| `page/dialog/fields/` | les 33 champs sous forme de données, dans quatre fichiers par thème (`request`, `travel`, `transport`, `safety`) ; chaque champ fournit son identifiant, son libellé, son indice, son message de champ obligatoire et la provenance de ses options |
| `page/dialog/useTanBdnRequest.ts` | chargement, enregistrement et câblage de tout ce qui suit |
| `page/dialog/formState.ts` | l'état du formulaire et son réducteur ; quelles questions de suivi s'appliquent ; les valeurs typées |
| `page/dialog/load.ts` | ce qui est lu avant l'ouverture du formulaire : plan, voyageur, chaque liste |
| `logic/rules.ts` | les valeurs, quelles questions de suivi s'appliquent, la validation (sans React, sans DOM, sans Dataverse) |
| `logic/request.ts` | les colonnes de la demande, et sa création avec ses modes de transport (annulée si la liaison échoue) |
| `logic/modes.ts` | les cases à cocher des modes de transport, libellées d'après la colonne de nom du mode dans `config.ts` (et non la colonne de nom principal de la table) |
| `logic/approver.ts`, `page/dialog/approver-help/` (`useApproverHelp.ts`, `ApproverHelp.tsx`, `.css`) | détection de l'approbateur, ainsi que l'indice sous le champ et l'infobulle (i) « Comment cela a-t-il été trouvé ? » |
| `page/dialog/testData.ts` | « Fill with test data » en dev et en test |
| `schema.ts` | ce que `pnpm test:dataverse` vérifie dans l'environnement |
| `page/index.tsx`, `page/page.html`, `page/page.css` | monte React dans `#root` de l'enveloppe ; les quelques styles que les composants ne fournissent pas |

Tests : `test/unit/tan-bdn-request/` (règles, charge utile, approbateur, plans, état, données de test, chargement, la page) et
`test/e2e/tan-bdn-request*.spec.ts` (la boîte de dialogue dans l'aperçu).

## Comportement

- Les listes de choix et Oui/Non proviennent des métadonnées de la table de demande ; les postes et les approbateurs proviennent de
  leurs tables respectives (enregistrements actifs uniquement). Une liste dont le chargement échoue est nommée dans la ligne d'état et
  la boîte de dialogue reste utilisable.
- Les questions de suivi n'apparaissent que lorsqu'elles s'appliquent, et sont obligatoires exactement à ce moment : code d'événement
  (voyage international autre qu'inspection et surveillance), titre de la formation (à des fins de formation),
  kilométrage et distance (véhicule personnel), compagnie (coût recouvrable), heures supplémentaires et
  les deux justifications (réponse « Non »).
- Les réponses manquantes sont indiquées sous chaque champ en une fois, et le premier champ concerné reçoit le focus. Les
  règles allant au-delà de « obligatoire » : la date de retour n'est pas antérieure au départ, les montants ne sont pas
  négatifs, et un déplacement en véhicule personnel de moins de 16 km doit utiliser le module 1 de la Directive sur les voyages.

Par exemple, un déplacement de 12 km en véhicule personnel doit utiliser le module 1 de la Directive sur les voyages, car il est sous 16 km. Le même trajet à 20 km n'est pas sous cette limite, donc la règle ne s'y applique pas.
- La demande est créée, puis liée à ses modes de transport en une seule opération. Si la liaison
  échoue, la demande est de nouveau supprimée et la ligne d'état indique que rien n'a été enregistré.

## Captures d'écran

La boîte de dialogue dans l'aperçu local :

![Le dialogue React](../../../internal/tan-bdn/screenshots/new-dialog.png)
