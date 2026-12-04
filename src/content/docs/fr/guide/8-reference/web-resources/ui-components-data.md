---
title: "Composants UI : listes, tableaux, graphiques, dialogues et onglets"
sidebar:
  label: "Composants UI : données et dialogues"
---

> **Référence.** Suite du kit React dans `packages/power-kit/ui` ; importez depuis `"@ui"`. Les champs de formulaire, la mise en page,
> la barre d'enregistrement et les composants de rétroaction (`Alert`, `Spinner`, `Badge`) se trouvent dans [Composants UI](/docs/fr/guide/8-reference/web-resources/ui-components/).
> Tests dans `test/unit/ui/`.

Dans le gabarit de départ, chaque composant du kit est présenté en direct dans la fonctionnalité d'exemple : lancez `pnpm dev`,
ouvrez Quick task et consultez les onglets « Component showcase » (`src/features/quick-task/page/showcase/`).
Un projet qui a supprimé `quick-task` ([démarrer un nouveau projet](/docs/fr/guide/2-set-up/02-start-a-new-project/))
ne les a plus ; consultez le même dossier dans le gabarit de départ.

Comme le reste du kit, ces composants reçoivent leurs données par props et ne contiennent aucun nom de table : la page charge
les enregistrements (voir l'[API Core](/docs/fr/guide/8-reference/web-resources/core-api/)) et le composant les affiche.

```tsx
import { Chart, type Column, DataTable, Pagination, countBy, paginate } from "@ui";

const columns: Column<Task>[] = [
  { key: "name", header: "Task", sortValue: (t) => t.name },
  { key: "team", header: "Team" },
];
const shown = paginate(tasks, 10, page); // page commence à 1
const byTeam = useMemo(() => countBy(tasks, "team"), [tasks]);
const datasets = useMemo(() => [{ label: "Tasks", data: byTeam.data }], [byTeam]);

<DataTable caption="Tasks" columns={columns} rows={shown} rowKey={(t) => t.id} />
<Pagination total={tasks.length} pageSize={10} page={page} onPage={setPage} />
<Chart type="bar" ariaLabel="Tasks per team" labels={byTeam.labels} datasets={datasets} />
```

## Listes et tableaux

| Composant | Fournit |
|---|---|
| `<DescriptionList items columns>` | Paires libellé/valeur (`<dl>`) pour le sommaire d'un enregistrement. `items` contient des objets `{ label, value }` ; une valeur vide affiche « - ». `columns` vaut 1 (par défaut) ou 2. |
| `<ItemList label items selection selected onSelect onOpen loading emptyText>` | Enregistrements sous forme de liste. `items` contient des objets `{ id, primary, secondary?, badge? }` ; `badge` est un élément quelconque, p. ex. un `<Badge>`. `selection` vaut `"none"` (par défaut), `"single"` ou `"multiple"` ; `selected` contient les identifiants d'éléments. Avec une sélection ou un `onOpen`, la liste est interactive : Haut/Bas/Début/Fin déplacent le focus, Espace ou un clic sélectionne, Entrée ou un double clic appelle `onOpen(id)`. Sans aucun des deux, c'est une liste statique. Affiche un `Spinner` tant que `loading` est vrai. |
| `<DataTable caption columns rows rowKey selectable selected onSelect emptyText>` | Un tableau. Une colonne est `{ key, header, render?, sortValue?, align? }`. Sans `render`, la cellule affiche `row[key]`. Avec `sortValue`, l'en-tête est un bouton qui trie, et inverse le tri au second clic (`aria-sort` indique le sens). `align` vaut `"right"` ou gauche. `selectable` ajoute une case à cocher par ligne et « Tout sélectionner » ; `selected` contient les valeurs `rowKey`. |
| `<Pagination total pageSize page onPage id>` | Précédent / Suivant et « 11-20 sur 25 ». `page` commence à 1. Les boutons sont `#<id>-prev` et `#<id>-next` (`id` par défaut `pager`). Ne découpe pas la liste : utilisez `paginate`. |
| `paginate(items, size, page)`, `pageWindow(total, size, page)` | Les éléments d'une page ; la page (maintenue entre 1 et la dernière), le nombre de pages et la plage d'indices. |
| `sortRows(rows, valueOf, direction, locale?)` | Une copie triée (`direction` vaut `"asc"` ou `"desc"`, `locale` facultatif tel que `"fr-CA"`) : nombres par grandeur, texte selon la locale avec les nombres dans l'ordre (`item 2` avant `item 10`), valeurs vides en dernier dans les deux sens. `DataTable` transmet la locale de la page (`en-CA` ou `fr-CA`). |

## Graphiques

`<Chart type labels datasets ariaLabel title stacked />` trace un graphique avec
[Chart.js](https://www.chartjs.org) sur un canevas.

- `type` vaut `"bar"`, `"line"`, `"pie"` ou `"doughnut"`. `datasets` sont des `{ label, data }` avec un
  nombre par étiquette. Les graphiques à barres et en courbes colorent chaque série ; les diagrammes en secteurs et en anneau colorent chaque
  tranche. `stacked` empile les séries d'un graphique à barres ou en courbes et ne fait rien pour les secteurs et les anneaux.
- `ariaLabel` est obligatoire : le canevas porte `role="img"`, et un tableau masqué contient les mêmes nombres
  pour les lecteurs d'écran.
- Donnez à `labels` et `datasets` une identité stable (`useMemo`, comme ci-dessus) : un nouveau tableau à chaque rendu
  redessine les nombres chaque fois. Un changement de `type`, `title` ou `stacked` reconstruit le graphique.
- L'animation est désactivée lorsque le système de l'utilisateur demande des mouvements réduits.
- `countBy(rows, key, emptyLabel?)` et `sumBy(rows, key, amount, emptyLabel?)` transforment des enregistrements en `{ labels, data }`, une
  entrée par valeur de `key` dans l'ordre de première apparition ; une valeur vide est regroupée sous `emptyLabel` (par défaut `"(none)"`).
  `amount(row)` donne le nombre à additionner pour une ligne.
- **Couleurs et taille.** `--pp-chart-1` ... `--pp-chart-6` (qui se répètent lorsqu'il y a plus de séries ou de
  tranches) et `--pp-chart-height` (280px par défaut) sont des variables CSS ; définissez-les dans le
  `page.css` de la fonctionnalité pour restyler une page. Autres variables du kit utilisées par les composants : `--pp-success`,
  `--pp-warning` et `--pp-surface-alt`, aux côtés de celles dans `packages/power-kit/ui/tokens.css`.
- **Taille de la page.** Seule une page qui affiche un `Chart` empaquette Chart.js (environ 0,4 Mo
  non minifié ; `pnpm build --minify` le réduit). Les autres pages sont inchangées.
- **Tests.** jsdom n'a pas de canevas, donc un test qui rend un `Chart` remplace `chart.js` par un simulacre :
  `test/helpers/fakeChartJs.ts`, utilisé comme dans `test/unit/quick-task.test.tsx`.

## Dialogues et onglets

| Composant | Fournit |
|---|---|
| `<ConfirmDialog open title confirmLabel cancelLabel danger onConfirm onCancel id>` | Une question modale ; la question est passée dans `children`. Le focus commence sur Annuler, Tab reste entre les deux boutons, Échap annule, et le focus revient là où il était à la fermeture du dialogue. Les boutons sont `#<id>-confirm` et `#<id>-cancel` (`id` par défaut `confirm`, libellés par défaut « OK » et « Annuler » / `"Cancel"`). `danger` rend Confirmer rouge. N'affiche rien tant que `open` est faux ; la page possède `open` et ferme le dialogue dans les deux fonctions de rappel. |
| `<Modal open title closeLabel wide id onClose>` | Une fenêtre modale pour tout contenu (une liste, un calendrier, un formulaire), là où `ConfirmDialog` pose seulement une question. Les enfants (`children`) constituent le corps. Le focus se place sur le premier contrôle à l'intérieur (et non sur le bouton de fermeture), Tab et Maj+Tab restent parmi les contrôles du dialogue, Échap et un clic sur l'arrière-plan appellent `onClose`, et le focus revient là où il était à la fermeture. `closeLabel` (facultatif, par défaut `uiStrings[language].close`) est le nom accessible du bouton de fermeture ; `wide` lui donne plus d'espace ; `id` (par défaut `modal`) nomme le titre (`<id>-title`). N'affiche rien tant que `open` est faux ; la page possède `open`. |
| `<SegmentedControl label value options onChange compact showLabel id>` | Un choix parmi quelques options, sous forme de boutons joints avec icônes (comment afficher quelque chose, comment le regrouper). `options` contient `{ value, label, icon }` ; `compact` n'affiche que les icônes (chacune conserve son `label` comme nom accessible). Un groupe radio ARIA : Gauche/Droite et Haut/Bas déplacent le choix, Début et Fin vont aux extrémités, et seul le bouton choisi est un arrêt de tabulation. Utilisez-le pour un choix qui gagne à être vu d'un coup, pas pour des actions. |
| `<SettingsButton />` / `<SettingsDialog open onClose />` | Un bouton d'engrenage pour la rangée du titre (`<Page titleActions={<SettingsButton />}>`) et le dialogue qu'il ouvre : la langue (anglais ou français), le thème (selon le système, clair ou sombre) et l'accessibilité : l'amplitude des mouvements de la page (selon le système, réduit, désactivé), le contraste (selon le système, standard, élevé) et un anneau de focus clavier accentué. Chaque choix s'applique aussitôt et est conservé dans le navigateur (`pp-preferences` ; la langue dans `pp-language`). `mountPage` appelle `startPreferences()`, qui place les choix sur l'élément racine (`data-theme`, `data-motion`, `data-contrast`, `data-focus`) avant le rendu de la page ; le CSS (`theme/theme.css`, `motion/motion-modes.css`) et le code d'animation (`motion/motion.ts`) les lisent. Le thème sombre et le contraste élevé ne sont pas appliqués à l'impression. |
| `useFormFactor()` | `{ narrow, compact, coarse }` pour les quelques aspects que le CSS ne peut décider (quel panneau s'ouvre au départ). `narrow` correspond à un volet sous `SHEET_BELOW` (800 px), `compact` sous `COMPACT_BELOW` (480 px), `coarse` à un doigt ou un stylet. Une ressource web s'exécute dans un iframe, donc la largeur est celle du volet. Le CSS (`ui/responsive/responsive.css`) utilise les mêmes largeurs : cibles tactiles (`--pp-target`, 32 px, 44 px pour un doigt), poignées sans survol, zones sûres, dialogues en feuille sous 600 px, choix à icône seule sous 480 px et `DataTable` en cartes sous 720 px (chaque cellule porte `data-label`). Le texte, les espacements et le remplissage sont fluides (`tokens.css`) ; le propre `page.css` d'une fonctionnalité est compilé en dernier, donc une règle adaptative d'un autre fichier nécessite une classe de plus (telle que `.pp-page`) pour la surcharger. |
| `usePresence(open)` / `useHold(value, live)` / `useLeave(done)` | Ce qui permet à un élément de sortir avec une animation. Un composant rendu uniquement lorsqu'il est ouvert disparaît dès sa fermeture, sans laisser le temps d'animer. `usePresence` retourne `{ mounted, closing }` : affichez l'élément tant que `mounted` est vrai, ajoutez `is-closing` pendant `closing`, et laissez le CSS faire le mouvement. `useHold` conserve le dernier contenu pendant qu'un panneau sort. `useLeave` sert à un élément qui se ferme de lui-même (un avis fugace) : `leave()` démarre la sortie et `done` s'exécute lorsqu'elle est terminée. `exitMs()` est la durée de sortie et `slideMs()` la durée d'un glissement. Avec les mouvements réduits, ou là où le navigateur ne peut l'indiquer (un test), la sortie ne prend aucun temps, donc rien n'attend. |
| `useLeavingList(items, keyOf, scope?)` | Permet à un élément retiré d'une liste de sortir avec une animation. Retourne des valeurs `ListEntry` `{ item, leaving }` : les éléments actuels plus ceux retirés, gardés à leur ancienne place le temps de la sortie. Appliquez `is-leaving` sur une entrée en sortie. `keyOf` donne la clé d'un élément ; un `scope` différent (une nouvelle page ou un filtre) réinitialise la liste, de sorte que rien ne sort à ce moment. Un élément qui revient avant la fin de sa sortie reste simplement en place. |
| `<MenuButton label icon items id>` | Un bouton d'icône qui ouvre un petit menu d'actions occasionnelles. `items` contient `{ id, label, icon, onSelect }`. Un bouton de menu ARIA : le focus va sur le premier élément à l'ouverture, les flèches, Début et Fin déplacent entre les éléments, Échap le ferme et rend le focus, Tab et un appui à l'extérieur le ferment, et un choix le ferme et s'exécute. Également dans `SchedulerEvent` : `alert` (le marqueur rouge ne vise que les entrées nécessitant une action ; absent signifie n'importe quel indicateur) et `initials` (affichées sur la barre). |
| `<Tabs label tabs initial onChange>` | Onglets ; `tabs` contient `{ id, label, content }`, `initial` est l'identifiant de l'onglet affiché en premier (le premier par défaut) et `onChange(id)` est appelé lorsque l'utilisateur change d'onglet. Gauche/Droite (avec bouclage), Début et Fin déplacent le focus. Chaque panneau reste monté (les autres sont masqués), donc ce que l'utilisateur a saisi survit au changement d'onglet. Un onglet est `#<tab id>-tab` et son panneau `#<tab id>-panel`. |

Identifiants : gardez uniques sur la page les identifiants donnés à `Pagination`, `ConfirmDialog` et `Tabs` (ainsi que les identifiants qu'ils en dérivent),
comme les identifiants de champs.

## Planificateur (`packages/power-kit/ui/scheduler`)

Un calendrier de planification pour des entrées sur des journées entières. Il ignore tout de Dataverse : la page possède les
données, la date et la vue, et répond aux fonctions de rappel. Les jours sont des chaînes `"YYYY-MM-DD"` (le
jour de l'heure de l'Est visé par le métier) ; la bibliothèque ne voit jamais que des dates à minuit heure locale, converties dans
une fonction testée (`logic/dates.ts`), afin que l'heure avancée et le fuseau horaire de l'utilisateur ne puissent pas déplacer
une entrée vers un autre jour.

| Composant | Fournit |
|---|---|
| `<SchedulerCalendar events resources splitByPerson view date today selectedId onNavigate onViewChange ...>` | La barre d'outils (Précédent, Suivant, Aujourd'hui, Mois/Semaine/Jour) et le calendrier (React Big Calendar, licence MIT, restylé à partir des jetons `--pp-*`). Contrôlé : ne modifie rien lui-même. `events` sont des `SchedulerEvent` ; `splitByPerson` donne à chaque personne une bande dans les vues semaine et jour. Une barre est un véritable bouton avec un nom accessible (titre, type, statut, jours, En attente, indicateurs). |
| `onMove(change)`, `onResize(change)` | **Clavier :** lorsqu'une barre modifiable a le focus, Gauche et Droite la déplacent d'un jour, Maj avec Gauche ou Droite change son dernier jour, Haut et Bas changent la personne (lorsque `splitByPerson` affiche les personnes) ; les mêmes fonctions de rappel répondent, et le focus revient sur la barre lorsqu'elle est redessinée. Une ligne d'aide sous la barre d'outils l'indique. **Souris :** une entrée a été glissée vers d'autres jours (et, dans une bande de personne, une autre personne), ou son premier ou dernier jour a été étiré. `change` est `{ id, start, end, resourceId? }`. Seules les entrées portant `editable: true` peuvent être glissées. |
| `onSelect(id)`, `onCreateRange(range)` | Une entrée a été cliquée ou activée avec Entrée ou Espace ; des jours vides ont été cliqués ou balayés à la souris (`{ start, end, resourceId? }`). |
| `outsideItem`, `onDropFromOutside(drop)` | Définissez `outsideItem` (`{ title, days }`) pendant que la page glisse un élément depuis l'extérieur ; le dépôt vaut `{ start, end, resourceId? }`. |
| `<TeamGrid events resources from days today selectedId onNavigate onWeeks ...>` | La vue personne par jour : une rangée pour chaque personne, une pour les entrées que personne n'a (« Non attribué ») et une pour les entrées marquées `team: true` comme les jours fériés ; une colonne pour chaque jour (`days` vaut 7, 14 ou 28, à partir du dimanche `from`). Les entrées sont des barres en couloirs avec leurs déplacements en bandes. Mêmes fonctions de rappel que le calendrier : `onSelect`, `onMove`, `onResize`, `onCreateRange` (un clic sur un jour vide d'une rangée), `outsideItem` et `onDropFromOutside`. Une barre peut être glissée vers un autre jour ou une autre personne (un dépôt sur « Non attribué » donne `resourceId: null` ; pendant qu'un élément est glissé, les barres laissent passer le dépôt au jour situé dessous), son premier ou dernier jour peut être étiré par le bord de la barre (`onResize`, jamais au-delà de l'autre bord ; aucun bord sur un côté coupé), ou elle est déplacée et redimensionnée avec les touches fléchées comme dans le calendrier. La position d'une barre provient de classes CSS, et non de styles en ligne. |
| Vues semaine et jour | Les rangées de journée entière contiennent les entrées, et en dessous se trouve la **grille horaire**, de 0:00 à 24:00. `workHours` (`{ start, end }`, par défaut 7 et 17) représente la journée de travail : ses plages portent la classe `pp-sc-work` (la couleur de la page, une ligne au début et à la fin, heures en gras) et le reste `pp-sc-off` (ombré). La grille s'ouvre défilée une heure avant le début du travail, et une ligne sous la barre d'outils explique le sens de l'ombrage. Dans la vue jour avec personnes, chaque personne dispose d'une colonne avec les heures. |
| Mouvement | `scheduler-motion.css` : les barres se soulèvent au survol, une barre en attente s'installe avec une lueur, une barre sélectionnée pulse une fois, la cellule ou le jour où atterrit un dépôt s'illumine, une vue s'estompe à l'apparition lors d'un changement. Le sens n'est jamais porté par le mouvement seul, et avec `prefers-reduced-motion` tout est désactivé. |
| `<Toolbar label view onPrevious onNext onToday onViewChange>` | La propre barre d'outils du calendrier (Précédent, Suivant, Aujourd'hui, Mois/Semaine/Jour) pour une page qui affiche les mêmes entrées d'une autre manière, comme une liste. `step(day, view, direction)` et `rangeLabel(day, view, locale)` donnent le jour suivant et le titre. |
| `<BacklogList label items onDragStart onDragEnd>` | Une liste d'éléments (`{ id, title, days }`) qui peuvent être glissés sur le calendrier. Le glissement n'a pas encore d'équivalent au clavier : donnez à la page un bouton qui fait la même chose. |
| `<Legend items>` | Ce que représente chaque couleur (`{ colour, label }`), plus les indices d'attente, de déplacement et d'indicateur. |

Les utilitaires de jours dont la page a besoin sont exportés avec elle : `addDays`, `daysBetween`, `weekday`, `weekStart`, `monthStart`, `monthEnd`, `rangeOf` et `daysLabel` ; ils agissent sur les chaînes de jours et jamais sur un fuseau horaire.

Un `SchedulerEvent` comporte `id`, `title`, `start` et `end` (tous deux inclus), `resourceIds` (vide
lorsque non attribué), `kind`, `status`, `colour` (`c1` à `c6`, une couleur de catégorie Outlook telle que `blue` ou `dark-red` issue de `scheduler-outlook.css`, ou `neutral`), `travelBefore`,
`travelAfter`, `editable`, `pending` et `flags`. Une entrée en attente est affichée avec une bordure tiretée, un
motif et le mot « En attente » (`Pending`) ; le déplacement (`travelBefore`, `travelAfter`) est affiché sous forme d'extrémités plus claires à bordure tiretée de la même barre que la visite, portant la mention « Déplacement » (`Travel`), sur une seule piste par jour afin que les bords tombent sur les lignes de jours ; `colourTo` (une couleur Outlook) donne à la barre un dégradé de `colour` à `colourTo` ; un indicateur est un « ! »
accompagné des noms d'indicateurs en texte. Le sens n'est jamais porté par la couleur seule.

- **Limites.** La vue semaine affichant les personnes séparément empile une bande par personne (pas de grille horaire : 21 colonnes étroites seraient illisibles) ; la vue personne par jour est `TeamGrid`.
  Une entrée sans personne n'est pas affichée dans une vue ventilée par personne.
- **Un jour du mois chargé.** Lorsque les entrées d'un jour ne tiennent pas, la cellule affiche deux boutons au lieu de « +N de plus » : « Détails (N) » ouvre une courte liste des seules entrées non affichées (un clic en sélectionne une ; Échap ou Fermer la ferme), et « Agrandir » rend le mois entier aussi haut que ses entrées l'exigent, en animant la hauteur et en affichant un bouton « Réduire » au-dessus de la grille. Le cadre correspond au corps, de sorte que la bordure reste autour du mois pendant qu'il grandit. Un mois imprimé est toujours agrandi. La semaine, le jour et `TeamGrid` n'ont pas cette limite : ils s'agrandissent avec leurs entrées.
- **Ne le montez pas dans un panneau d'onglet masqué.** La bibliothèque y mesure une hauteur nulle et n'affiche aucun
  « +N de plus » tant que la fenêtre n'est pas redimensionnée ; `Tabs` garde ses panneaux montés mais masqués.
- **Taille.** Il ajoute environ 256 Ko minifié (79 Ko compressé avec gzip) à une page qui l'affiche ; les autres pages
  sont inchangées. `react-big-calendar` est figé dans `package.json` ; une nouvelle version peut modifier les
  noms de classes que la feuille de style remplace.
- **Tests.** jsdom n'a pas de mise en page, donc la sélection à la souris de la bibliothèque ne peut pas s'exécuter : les tests la simulent, et
  le glisser, le redimensionnement et le dépôt sont vérifiés dans le navigateur.
