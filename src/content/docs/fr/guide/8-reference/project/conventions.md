---
title: "Conventions"
---

> **Référence.** Les règles que suit le code de ce dépôt. Les revues vérifient la conformité à cette page.

## Noms Dataverse

- **Un seul endroit par nom.** Les tables, colonnes, noms de ressources web et valeurs de choix vivent dans le
  `config.ts` de la fonctionnalité. Le code les y lit ; `schema.ts` est construit à partir de là.
- **Ne codez jamais en dur les libellés ou les options de choix.** Chargez-les avec `Metadata.columnOptions`. Lorsque
  le code doit effectuer une comparaison avec une valeur ou un libellé, listez-la dans `schema.ts` (`values`, `labels`) afin que
  `pnpm test:dataverse` détecte tout changement.
- **Les noms de jeux d'entités proviennent des métadonnées** (`Metadata.recordPath`), et non en ajoutant un « s ».
  Les tables personnalisées ont souvent des pluriels particuliers (`pidev_addresses`).
- **Les recherches sont lues via `_<column>_value`** (`readLookup`) **et écrites avec la propriété de
  navigation** (`<Nav>@odata.bind`). La propriété de navigation est sensible à la casse et correspond souvent au
  nom de schéma (`pidev_Manager`, et non `pidev_manager`) ; confirmez-le dans les relations de la table.
- **Le code utilise les noms logiques**, jamais les noms complets.
- **Échappez chaque valeur dans un filtre** avec `odataString`.
- Vérifiez les données réelles avec `pnpm dv:q` avant d'écrire une logique qui en dépend, et ajoutez ces
  cas aux données simulées.

## Noms dans le code

| Élément | Forme | Exemple |
|---|---|---|
| Dossier de fonctionnalité (kebab) ; le nom de ressource web utilise des traits de soulignement | dossier en kebab-case | `site-visit` → `pidev_site_visit_page.html` |
| Global de commande | PascalCase de la fonctionnalité | `SiteVisit.open` |
| Composant de page, configuration | `<Name>Page`, `<Name>Config` | `SiteVisitPage` |
| Fichiers de composants, hooks | `PascalCase.tsx` pour un composant, `useThing.ts` pour un hook | `SaveBar.tsx`, `useSaveBar.ts` |
| Dossier / clé de flux | kebab-case / PascalCase | `flows/overdue-tasks`, `OverdueTasks` |
| Actions de flux | `Verbe_objet`, traits de soulignement | `Find_user`, `Add_row` |

## Code

- TypeScript, strict. `pnpm format:check`, `pnpm lint`, `pnpm type-check` et `pnpm test:coverage` doivent réussir (`pnpm check` les exécute tous) ; `pnpm build` formate, vérifie par lint et vérifie les types d'abord. Voir [Vérifications de la qualité](/docs/fr/guide/4-build/test-and-check/02-the-checks/).
- Python dans `flows/` est formaté avec Black, vérifié par Ruff et passe Pyright en mode strict : aucun `Any`, aucun commentaire `# type: ignore`, `# pyright:` ni `# noqa`. Les données de flux sont typées avec `Json`, `Action` et `Actions` de flowkit. Les dépendances se trouvent dans `pyproject.toml` (gérées avec uv).
- Aucune règle n'est réduite au silence par un commentaire (`eslint-disable`, `@ts-ignore`). `unknown` et le raffinement de type remplacent `any` ; `catch (error)` lit le message avec `errorMessage(error)` du socle `@core`.
- **Aucun fichier ne dépasse 175 lignes** (code, tests, outils et flux ; les pages de documentation, les fichiers de données comme JSON, les fichiers de verrouillage et les sorties générées ne sont pas comptés). Un long fichier est difficile à lire, surtout lorsque plusieurs fonctions renvoient les unes aux autres. Lorsqu'un fichier grandit, déplacez une partie cohérente dans son propre module et importez-la : une page de champs en un fichier par sujet, un long test en un fichier par comportement avec des utilitaires partagés à côté. Sinon, `test/unit/file-length.test.ts` fait échouer la compilation. Les pages de documentation n'ont aucune limite, mais une page qui couvre deux sujets gagne à être scindée en deux.
- Chaque fonction, classe, méthode, interface et alias de type dans `src/` possède un commentaire de documentation, et chaque module, classe, fonction et méthode dans `flows/` possède une docstring. ESLint et Ruff font échouer la compilation s'il en manque un.
- En-tête de fichier : `@file` et `@description` expliquant à quoi sert le fichier. Les commentaires de documentation sur
  les fonctions exportées disent **quand** les utiliser, non comment elles fonctionnent ligne par ligne.
- Les erreurs parviennent à l'utilisateur en mots simples (`error(...)` de la barre d'enregistrement, ou une alerte) et les
  détails vont dans `console.error` avec le nom du module.
- Enregistrement : `createThen` pour tout ce qui comporte des écritures complémentaires. Ne laissez jamais un enregistrement à moitié sauvegardé.
- Les utilitaires de test dans les pages (remplissage de données de test) ne s'affichent que lorsque `isNonProduction()`.
- Le balisage suit ce que font les composants : un `<label>` pour chaque champ, `<button type="button">`,
  erreurs reliées par `aria-describedby`. `eslint-plugin-jsx-a11y` vérifie le reste.
- React : composants fonctionnels uniquement, un composant par fichier (de petits utilitaires peuvent le partager), props sous forme
  d'interface documentée. L'état dont deux composants ont besoin vit dans leur parent. Dérivez des valeurs depuis
  l'état lors du rendu au lieu de les copier dans un état supplémentaire.
- Les effets servent à parler à l'extérieur (Dataverse, le navigateur). Un effet qui fait `await` ignore une
  réponse périmée (`stale()` dans son nettoyage) et énumère chaque valeur utilisée dans son tableau de dépendances ;
  sinon, `react-hooks/exhaustive-deps` fait échouer la compilation.

## Le socle (core)

- Une fonctionnalité n'accède à Dataverse que par `packages/power-kit/core`. Aucun `Xrm.` ni `fetch` dans les fonctionnalités.
- Le socle ne nomme jamais une table du projet.
- Les formulaires sont construits avec les composants de `packages/power-kit/ui` ; le socle n'importe pas React.
- Une fonction utilitaire ou un élément UI utilisé par deux fonctionnalités passe dans le socle, avec un commentaire de documentation indiquant
  quand l'utiliser, un test unitaire, une exportation depuis son `index.ts` et une ligne dans
  [API Core](/docs/fr/guide/8-reference/web-resources/core-api/) ou [Composants UI](/docs/fr/guide/8-reference/web-resources/ui-components/).
- Le balisage est en JSX et les styles se trouvent dans des fichiers `.css` à côté du composant qui les utilise : un dossier par composant UI (`packages/power-kit/ui/<name>/`) ou partie de page. Aucun HTML dans des chaînes, aucun `innerHTML`, aucun `dangerouslySetInnerHTML`, aucun `style={...}`, aucun élément créé à la main (`test/unit/conventions.test.ts` le vérifie).
- Importez le socle et le kit UI via les alias `@core` et `@ui` (voir [Configuration](/docs/fr/guide/8-reference/project/configuration/#alias-dimportation)), et non via `../`. Les fichiers d'un même dossier importent tout de même leurs voisins avec `./`.
- Une fonctionnalité n'importe jamais une autre fonctionnalité ; un élément partagé va dans `packages/power-kit/ui` ou `packages/power-kit/core`.
- La logique pure va dans le dossier `logic/` de la fonctionnalité, p. ex. `logic/rules.ts` (aucun React, aucun DOM, aucun Xrm). Le chargement et les changements d'état qui ne requièrent aucun écran (`load.ts`, `formState.ts`) sont aussi en TypeScript pur, afin d'être testés sans rendu.

## Tests

- Chaque fonctionnalité a des tests unitaires (règles, état, page) et des tests navigateur (les parcours principaux). Le gabarit
  crée les deux ; maintenez-les au vert au fil de vos modifications de la fonctionnalité.
- `test/fixtures/mock-data.json` est modifié en même temps que les tests qui s'y appuient. Pour essayer des choses
  manuellement, modifiez plutôt `tools/preview/mock-data.json`.
- Les tests de page rendent la page et agissent comme un utilisateur (Testing Library) ; ils ne scrutent pas les entrailles de React.
- La correction d'un bogue s'accompagne d'un test qui échouait auparavant.
- Ne sautez jamais ni ne supprimez un test en échec pour passer au vert ; corrigez le code ou l'attente du test.

## Flux

- Un flux par dossier, `flows/<name>/flow.py`, construit avec flowkit ; aucun JSON modifié à la main.
- Chaque écriture est suivie de son `catch()`, et le flux se termine par `terminate_with_list()` si
  quoi que ce soit a échoué, afin que l'exécution s'affiche en échec avec tous les problèmes.
- Les lignes supprimées à la source sont désactivées, et non supprimées.
- Les modifications apportées dans le concepteur sont reportées dans `flow.py` ; sinon, la prochaine poussée les écrasera.

## Git

- Petites validations (commits), un changement chacune, message à l'impératif (« Add the site visit dialog »).
- Une modification d'une commande, d'un paramètre ou d'une fonction met à jour sa page dans `docs/8-reference/` dans le même changement.
- `pnpm check` réussit avant de pousser (le crochet pre-push l'exécute), plus `pnpm test:e2e` lorsqu'une page
  a changé. L'IC exécute les mêmes vérifications.
- `dist/` et `flows/out/` sont des sorties de compilation et ne sont pas validés dans Git. `webresources.links.xml` et
  `flows/flows.links.json` sont validés : l'équipe partage les liens.

## Accès

- Dataverse n'est atteint que par pac, en lecture seule, depuis les outils du projet. Les règles :
  [accès et sécurité](/docs/fr/guide/9-help/access-and-security/).
- Les outils XrmToolBox poussent uniquement vers les environnements de développement et de test ; la production reçoit les changements par
  importation de solution ([Outils XrmToolBox](/docs/fr/guide/8-reference/tools/overview/#règles-de-sécurité-communes)).
