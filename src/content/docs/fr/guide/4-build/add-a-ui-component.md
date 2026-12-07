---
title: "Ajouter un composant UI"
---

> **Pour :** lorsqu'aucun composant existant ne convient à votre page. **Résultat :** un composant testé dans `packages/power-kit/ui/`, prêt à être utilisé dans n'importe quelle fonctionnalité.

Vérifiez d'abord [composants UI](/docs/fr/guide/8-reference/web-resources/ui-components/) et [listes, tableaux, graphiques, dialogues et onglets](/docs/fr/guide/8-reference/web-resources/ui-components-data/) : un composant de champ, de liste, de tableau, de graphique, de boîte de dialogue ou d'onglet le fait probablement déjà, et la plupart des variantes sont une option (`readOnly`, `extraOptions`, `hint`...). N'ajoutez un composant que lorsque la page a besoin de quelque chose de nouveau que plusieurs pages pourraient utiliser. Un élément utilisé par une seule page appartient uniquement à cette fonctionnalité, dans `page/<part>/` (même forme : un `.tsx` et un `.css`).

`packages/power-kit/ui/` dans le [dépôt power-kit](https://github.com/TC-Program-Integration/power-kit) est la source du kit UI, publiée sous forme de paquet npm `@tc-program-integration/power-kit`. Un composant que chaque projet pourrait utiliser est construit là, puis présenté dans la vitrine du gabarit de départ, et parvient aux projets avec la prochaine version et `pnpm kit:update`. Un projet ne modifie pas le paquet : un composant propre à votre projet va dans votre fonctionnalité (`page/<part>/`), ou dans votre propre dossier `src/` lorsque plusieurs de vos fonctionnalités l'utilisent ([mettre à jour le kit](/docs/fr/guide/7-maintain/update-the-kit/), [renvoyer les modifications du kit](/docs/fr/guide/7-maintain/send-kit-changes-back/)).

Ces étapes sont écrites pour le dépôt power-kit (et, pour la vitrine, le gabarit de départ). Dans votre propre dossier `src/`, les mêmes règles s'appliquent ; importez-le par son chemin relatif plutôt que depuis `@ui`.

## Les règles qu'un composant suit

```mermaid
flowchart LR
  tsx["Name.tsx<br/>un composant fonctionnel :<br/>props en entrée, JSX en sortie, commentaire doc"]
  css["name.css<br/>classes commençant par pp-<br/>couleurs via var(--pp-*)"]
  idx["packages/power-kit/ui/index.ts<br/>l'exportation"]
  page["Une page de fonctionnalité<br/>&lt;Name ... /&gt;"]
  shell["FieldShell + controlA11y<br/>(uniquement pour un champ avec libellé)"]
  css -->|"importé par le .tsx"| tsx
  shell -.-> tsx
  tsx --> idx --> page
```

*Les fichiers d'un composant, et qui les utilise.*

| Règle | Pourquoi |
|---|---|
| Un dossier `packages/power-kit/ui/<name>/` avec `<Name>.tsx` et, s'il a besoin de styles, `<name>.css` | le balisage et l'apparence restent séparés et lisibles |
| Le balisage est en JSX ; les styles uniquement dans le `.css` ; aucun `style={...}`, aucune chaîne HTML | autrement, `test/unit/conventions.test.ts` fait échouer la compilation |
| Les props décrivent ce que le composant affiche ; la page détient l'état | le composant est une fonction de ses props : facile à tester, facile à réutiliser |
| Un champ avec libellé est construit dans `FieldShell` avec `controlA11y` | libellé, indice, indicateur obligatoire, erreur et liaisons `aria-*` sont fournis d'office et ont partout la même apparence |
| Les noms de classes commencent par `pp-` ; les couleurs et l'espacement utilisent `var(--pp-*)` | une fonctionnalité modifie le style d'une page en redéfinissant les variables |
| Aucun nom de table ni de colonne à l'intérieur ; passez-les en props | le kit reste indépendant du projet |
| Un commentaire doc sur chaque fonction, interface et type | ESLint fait échouer la compilation lorsqu'il en manque un |
| Exporter depuis `packages/power-kit/ui/index.ts`, tester dans `test/unit/ui/`, ajouter une ligne à la référence | afin que d'autres le trouvent et qu'il continue de fonctionner |

## Les étapes

1. Écrivez le `.css` (s'il y a lieu) et le `.tsx` ; le `.tsx` importe le `.css`, ce qui indique à la compilation de l'inclure.
2. Exportez-le depuis `packages/power-kit/ui/index.ts`.
3. Montrez-le. Dans le gabarit de départ, ajoutez un panneau à la fonctionnalité d'exemple, dans `src/features/quick-task/page/showcase/`, et listez-le dans les onglets de `Showcase.tsx`. Dans un projet, utilisez-le dans votre propre page ; la fonctionnalité d'exemple ne fait pas partie du kit, si bien que la personne qui révise la demande de tirage ajoute son panneau de présentation dans le gabarit de départ.
4. Testez-le dans `test/unit/ui/<name>.test.tsx`.
5. Ajoutez une ligne à [composants UI](/docs/fr/guide/8-reference/web-resources/ui-components/) (champs, disposition, enregistrement, rétroaction) ou à [listes, tableaux, graphiques, dialogues et onglets](/docs/fr/guide/8-reference/web-resources/ui-components-data/).
6. Vérifiez-le :

```powershell
pnpm type-check
pnpm lint            # les règles des crochets React et d'accessibilité s'exécutent ici
pnpm test            # inclut le test des conventions : aucune chaîne HTML ni style en ligne
pnpm dev             # voyez-le dans une page : http://localhost:5600/?feature=<feature>
```

## Deux exemples complets

Ce sont des exemples pédagogiques, qui ne font pas partie du kit : construisez-les dans une fonctionnalité temporaire pour suivre les étapes, puis supprimez-les ensuite (ils ne vont pas dans la vitrine). Le code est réel : il passe la vérification des types, réussit le linter et ses tests passent. `Notice` est une version simplifiée d'`Alert` du kit.

1. [Un composant d'affichage](/docs/fr/guide/4-build/add-a-ui-component/01-display-component/) : `Notice`, une boîte de message
2. [Un champ](/docs/fr/guide/4-build/add-a-ui-component/02-field/) : `PhoneField`, un champ avec une valeur typée, et un champ qui charge ses options

**Suivant :** [Construire une fonctionnalité](/docs/fr/guide/4-build/build-a-feature/) · [Référence des composants UI](/docs/fr/guide/8-reference/web-resources/ui-components/)
