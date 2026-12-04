---
title: "React dans une ressource web"
---

> **Pour :** toute personne qui découvre React dans Power Apps. **Lecture :**
> après [Comment fonctionne le projet](/docs/fr/guide/1-learn/02-how-the-project-works/). **Réponse courte :** une ressource web est un
> fichier statique servi par Dataverse, donc une page React est possible ; cette page explique ce que cela coûte et
> ce que cela ne permet pas.

## Pourquoi ça fonctionne

Dataverse ne se soucie pas du contenu d'une ressource web JavaScript. Il stocke `page.html`,
`page.js` et `page.css`, puis les sert dans un iframe. React, empaqueté dans `page.js`, est simplement un
`page.js` plus volumineux. Rien côté serveur n'intervient : ni Node, ni rendu côté serveur, ni routeur.

```mermaid
flowchart LR
  tsx["Vos fichiers .tsx<br/>composants et crochets"] --> esb["esbuild<br/>compile le JSX, empaquette React,<br/>rassemble le CSS"]
  react["react et react-dom<br/>depuis node_modules"] --> esb
  esb --> js["page.js<br/>un seul fichier, React inclus"]
  esb --> css["page.css<br/>le CSS du kit + celui de la page"]
  html["page.html<br/>une coquille avec &lt;div id=root&gt;"]
  js --> wr["Ressources web<br/>PREFIX_FEATURE_..."]
  css --> wr
  html --> wr
  wr -->|"ouvert par openRecordDialog"| iframe["Iframe de dialogue<br/>React dessine le formulaire dans #root"]
```

*Comment une page React devient des ressources web. La sortie contient les quatre mêmes fichiers que n'importe quelle autre fonctionnalité.*

## Ce que la plateforme limite

| Limite | Ce que cela implique ici |
|---|---|
| Une ressource web est **un fichier plat unique** portant un nom comme `pidev_quick_task_page.js` | Il n'y a ni découpage de code (*code splitting*) ni chargement différé (*lazy loading*) : React et la page forment un seul paquet. |
| Un fichier de ressource web fait **au plus 5 Mo** par défaut | La page pèse environ 0,7 Mo non minifiée (75 Ko compressée avec gzip une fois minifiée). Il y a amplement de place, mais la taille augmente avec chaque bibliothèque ajoutée. |
| La page s'exécute **dans un iframe**, et **Xrm vit dans la fenêtre parente** | La fonction `getXrm()` de `@core` le retrouve, donc le code React ne touche jamais directement à `window.Xrm`. |
| Aucun serveur | Aucun composant serveur, aucun rendu côté serveur, aucun cadre logiciel nécessitant un serveur Node (Next.js, Remix). Un empaqueteur combiné à une bibliothèque côté client est ce qui convient. |
| **Pas d'`eval`** à l'exécution | La compilation de production de React n'en utilise pas. N'ajoutez pas de bibliothèques qui compilent des gabarits dans le navigateur. |
| Seuls **certains types de fichiers** peuvent être téléversés (HTML, JS, CSS, images, SVG, XML...) | Les cartes de correspondance source (*source maps*) ne peuvent pas être publiées, donc les traces d'appels en production pointent dans le paquet compilé. `pnpm build` garde le paquet lisible ; `pnpm build --minify` le réduit, mais rend les traces d'appels illisibles. |

## Comment fonctionne une page en React

Une page décrit à quoi ressemble le formulaire pour l'état courant, et React met à jour les éléments.

| Question | Réponse |
|---|---|
| Où se trouve la réponse à « qu'est-ce que l'utilisateur a choisi ? » | dans l'**état** (*state*) de la page |
| Comment apparaît un champ conditionnel ? | `{show && <Field ... />}`, recalculé à chaque rendu |
| Comment un résultat de recherche obsolète est-il ignoré ? | la fonction de **nettoyage** de l'effet marque le résultat comme obsolète |
| Comment un champ est-il testé ? | par **rôle et nom**, comme le ferait un utilisateur (`getByRole("combobox", { name })`) |
| Que se passe-t-il si vous oubliez de mettre à jour quelque chose ? | rien : l'écran est calculé à partir de l'état |

Les éléments conservent leurs identifiants (`#subject`, `#status`, `#save`), que les tests navigateur et l'aperçu utilisent pour trouver les
contrôles.

## Ce qui reste en dehors de React

Le code qui ne dessine rien est du TypeScript pur, sans aucune importation de React :

| Dossier | Pourquoi il n'utilise pas React |
|---|---|
| `packages/power-kit/core/` | Xrm, API Web, métadonnées, enregistrement avec annulation, navigation. Un test échoue s'il importe React. |
| `src/features/<name>/logic/` | Règles et charges utiles (*payloads*). Les fonctions pures constituent le code le plus facile à tester et à déplacer. |
| `src/features/<name>/page/load.ts`, `formState.ts`, `testData.ts` | Chargement et transitions d'état en tant que fonctions sur des données simples ; les composants ne font que les appeler. Une petite fonctionnalité n'a aucun de ces fichiers ; une plus grande les ajoute. |

## Ce qui n'a pas été retenu, et pourquoi

| Option | Pourquoi pas |
|---|---|
| **PCF** (Power Apps component framework) | Le bon outil pour un contrôle personnalisé qui remplace un champ ou une grille *à l'intérieur* d'un formulaire. Ce projet ouvre un dialogue depuis un bouton de commande, ce qu'une ressource web fait avec beaucoup moins d'empaquetage. |
| **Vue, Svelte, Solid** | Ils s'empaquettent de la même façon. React a été choisi pour son écosystème et ses outils de test ; la structure ici (état, spécifications, crochets) se transpose directement. |
| **Une bibliothèque d'état** (Redux, Zustand) | Une boîte de dialogue contient un seul formulaire. `useReducer` suffit, et un réducteur est une fonction pure testée sans React. |
| **Une bibliothèque UI** (Fluent UI, MUI) | Elles ajoutent des centaines de Ko et leur propre style. Le petit kit dans `packages/power-kit/ui/` s'harmonise avec l'application pilotée par modèle grâce à quelques variables CSS. |
| **Vite** | esbuild empaquette déjà les ressources web en une seule étape ; le serveur de développement de Vite ne connaît ni les noms `PREFIX_feature_` ni le Xrm simulé. |

## Règles des crochets (*hooks*) en pratique

React impose deux règles que le linter (`eslint-plugin-react-hooks`) fait respecter, de sorte que la compilation échoue si elles
sont enfreintes :

1. **Appelez les crochets au niveau supérieur d'un composant ou d'un crochet**, jamais à l'intérieur d'un `if`, d'une boucle ou d'une fonction de rappel.
2. **Listez tout ce qu'un effet utilise** dans son tableau de dépendances, afin qu'il s'exécute à nouveau lorsque cela change.

La boîte de dialogue d'exemple possède un seul effet, celui qui lit Dataverse à l'ouverture de la page. Tout
effet qui attend une réponse suit le même modèle, que vous pouvez copier :

```tsx
useEffect(() => {
  let current = true;
  const stale = () => !current;       // une fonction, pour qu'elle soit relue après chaque await
  void (async () => {
    const result = await somethingSlow();
    if (stale()) return;              // la page a changé entre-temps : ignorer cette réponse
    setState(result);
  })();
  return () => { current = false };   // nettoyage : s'exécute avant le prochain effet et au démontage
}, [dependencies]);
```

**Suivant :** [Installer et se connecter](/docs/fr/guide/2-set-up/01-install/) · [Construire une fonctionnalité](/docs/fr/guide/4-build/build-a-feature/) · [Composants UI](/docs/fr/guide/8-reference/web-resources/ui-components/)
