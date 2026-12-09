---
title: "Rédiger la documentation"
---

> **Pour :** modifier cette documentation. **Résultat :** une page qui compile sans erreur, avec des liens fonctionnels, dans le menu latéral.

La documentation de tous les projets vit en un seul endroit : le dépôt
[TC-Program-Integration/docs](https://github.com/TC-Program-Integration/docs), présenté sous forme de
site web par [Astro Starlight](https://starlight.astro.build) et
[publié sur GitHub Pages](/docs/fr/internal/guide/7-maintain/publish-the-docs/). Un dépôt de projet n'a pas de
dossier `docs/` propre : une modification apportée à une commande, un paramètre ou un flux met à jour sa page ici, dans
le cadre du même travail.

:::caution[Le site est public]
Le dépôt de documentation et le site sont publics. N'y inscrivez jamais l'adresse d'un environnement, un identifiant d'enregistrement ou
d'abonnement, le nom ou le courriel d'une personne, une clé, ni quoi que ce soit indiquant comment joindre un système.
Désignez les éléments par leur rôle (« l'environnement dev », « l'équipe Program Integration »).
:::

| Commande (dans le dépôt docs) | Ce qu'elle fait |
|---|---|
| `pnpm install` | une seule fois, après le clonage |
| `pnpm dev` | lance le site à `http://localhost:4321/docs/` ; une page sauvegardée s'affiche aussitôt |
| `pnpm check` | vérifie les types, compile le site dans `dist/` et échoue sur tout lien ou toute ancre `#heading` brisés |
| `pnpm preview` | sert le dossier `dist/` compilé exactement comme le fera GitHub Pages |

## Les fichiers

| Fichier | Ce que c'est |
|---|---|
| `src/content/docs/` | les pages anglaises (la langue racine) : `guide/` (le guide partagé), `tools/` (les outils libres publics) et les dossiers internes non répertoriés sous `internal/` (exclus des menus publics, de la recherche et du plan du site) |
| `src/content/docs/fr/` | les pages françaises (la locale `fr`). Une page française porte le même chemin que sa page anglaise, par exemple `fr/guide/1-learn/01-power-platform.md` pour `guide/1-learn/01-power-platform.md`, afin que le sélecteur de langue la trouve. Une page sans version française affiche la version anglaise |
| `sidebar.mjs` | le menu latéral de chaque sujet (un sujet par projet, plus le guide). Les deux langues l'utilisent |
| `astro.config.mjs` | le nom du site, le logo, les sujets et les greffons |
| `src/styles/custom.css` | les couleurs du site |
| `src/assets/`, `public/` | le logo, et les fichiers servis tels quels (`favicon.svg`) |

## Rédiger une page

- Commencez par le frontmatter, puis par une ligne `> **Pour :** ... **Résultat :** ...` :

  ```md
  ---
  title: "Deploy a flow"
  sidebar:
    label: "Deploy"
  ---
  ```

  `title` est le titre principal de la page (ne le répétez pas sous forme `# Title`) ; `sidebar.label` le raccourcit dans le
  menu latéral.
- Une page couvre un seul sujet. Découpez un long guide sous forme `<guide>.md` accompagné de pages `<guide>/01-name.md`.
- Ajoutez chaque nouvelle page à son sujet dans `sidebar.mjs`, par son chemin sans `.md`
  (`"guide/7-maintain/write-the-docs"`). Une page absente de tout sujet fait échouer la compilation.
- Liez d'autres pages par leur chemin sur le site : `[commands](/docs/fr/internal/guide/8-reference/project/commands/)`.
  La compilation vérifie chaque lien et chaque ancre `#heading`.
- Expliquez chaque tâche en un seul endroit et faites-y référence depuis les autres pages.

Les pages sont rédigées en Markdown simple (`.md`). N'utilisez `.mdx` que pour une page qui requiert un composant Starlight, tel
que les cartes sur la page d'accueil.

Une note ou une boîte d'avertissement (un encadré) :

```md
:::note[Prod]
Le même cheminement, avec l'environnement prod.
:::
```

`:::tip`, `:::caution` et `:::danger` fonctionnent de la même manière ; le titre entre crochets est facultatif.

## Diagrammes

Écrivez un diagramme dans un bloc délimité avec le langage `mermaid`. La compilation ne vérifie pas ce qui s'y trouve
à l'intérieur ; une erreur de syntaxe n'apparaît donc que sur la page : inspectez la page avec `pnpm dev`, ou collez le
bloc dans [https://mermaid.live](https://mermaid.live), avant de commiter. Évitez `<` et `>` dans les
libellés (utilisez des mots), et faites des retours à la ligne dans les libellés avec `<br/>`.

## Recherche

La zone de recherche (ou **Ctrl K**) interroge chaque page de chaque projet. Elle est générée avec le site,
de sorte qu'elle fonctionne sur GitHub Pages sans serveur.
