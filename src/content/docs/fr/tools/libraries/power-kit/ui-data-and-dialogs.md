---
title: "UI : données, graphiques, dialogues et icônes"
sidebar:
  label: "Données, graphiques et dialogues"
---

> **Pour :** afficher des listes, tableaux triables, graphiques Chart.js, dialogues modaux, menus, onglets et contrôles segmentés avec `@tc-program-integration/power-kit/ui`, ainsi que le catalogue complet des 24 icônes SVG.

:::tip[Essayer ces composants en direct]
Testez les tableaux triables, le mode cartes mobile (390 px), les palettes Chart.js, les dialogues et les 24 icônes SVG dans la [Vitrine interactive et galerie UI](/docs/fr/tools/libraries/power-kit/showcase/).
:::

![DataTable triable, ItemList et Pagination sur bureau](../../../../../../assets/power-kit/table-desktop.png)

## Listes, tableaux et pagination (`ui/description-list/`, `ui/item-list/`, `ui/table/`, `ui/pagination/`)

| Export | Signature / comportement |
|---|---|
| `<DescriptionList items columns? />` | Rend une liste `<dl>` de paires `{ label, value }`. Une valeur vide (`null`, `undefined`, `false`, `""`) affiche `"-"`. `columns` vaut `1` (défaut) ou `2`. |
| `<ItemList label items selection? selected? onSelect? onOpen? loading? emptyText? />` | Rend `ListItem[]` (`{ id, primary, secondary?, badge? }`). Affiche `<Spinner />` si `loading`, ou `emptyText` si vide. Avec `selection` (`"single" \| "multiple"`) ou `onOpen`, devient une liste ARIA (`Haut`/`Bas`/`Début`/`Fin`, `Espace` ou clic pour sélectionner, `Entrée` ou double-clic pour `onOpen(id)`). |
| `<DataTable caption columns rows rowKey selectable? selected? onSelect? emptyText? rowProps? />` | Tableau accessible (`Column<Row>`: `{ key, header, render?, sortValue?, align?: "right" }`). Les colonnes avec `sortValue` deviennent triables (`aria-sort`) selon la locale `"fr-CA"` ou `"en-CA"`. Sous `720px`, chaque ligne devient une carte libellée via `td[data-label]`. Les lignes supprimées s'animent en sortie avec `useLeavingList`. |
| `<Pagination id? total pageSize page onPage />` | Barre Précédent / Suivant (`id` par défaut `"pager"`, boutons `#<id>-prev` et `#<id>-next`, base 1). Découpez la liste avec `paginate()`. |
| `paginate(items, pageSize, page)` | Retourne la tranche correspondant à `page` (base 1). |
| `pageWindow(total, pageSize, page)` | Retourne `{ page, pageCount, start, end }`. |
| `sortRows(rows, valueOf, direction, locale?)` | Retourne une copie triée (`"asc" \| "desc"`). Nombres comparés numériquement, textes par locale avec ordre numérique naturel (`item 2` avant `item 10`) et valeurs vides toujours en dernier. |

## Graphiques (`ui/chart/`)

`<Chart type labels datasets ariaLabel title? stacked? />` affiche un graphique [Chart.js](https://www.chartjs.org) (`type: "bar" | "line" | "pie" | "doughnut"`) accompagné d'un tableau HTML `.pp-visually-hidden` exposant les mêmes chiffres aux lecteurs d'écran (`ariaLabel` obligatoire) :

- **`datasets`** : `ChartDataset[]` (`{ label: string; data: readonly number[] }`). Les barres/lignes utilisent `--pp-chart-1`…`--pp-chart-6` par série ; les secteurs/anneaux par tranche.
- **`stacked`** : empile les séries sur `"bar"` et `"line"` (ignoré sur `"pie"` et `"doughnut"`).
- **Mémoïsation** : passez des références stables via `useMemo` pour `labels` et `datasets`. Un changement de `type`, `title` ou `stacked` reconstruit le graphique.
- **Taille et mouvement** : hauteur par `--pp-chart-height` (`280px` par défaut) ; animations coupées si `(prefers-reduced-motion: reduce)` ; Chart.js n'est empaqueté que sur les pages qui importent `Chart` (~0,4 Mo non minifié).
- **Agrégation** :
  - `countBy(rows, key, emptyLabel = "(none)")` → `Series` (`{ labels: string[]; data: number[] }`).
  - `sumBy(rows, key, amount, emptyLabel = "(none)")` → `Series`.

## Dialogues, menus, contrôles segmentés et onglets

![Fenêtre modale piégeant le focus au-dessus du catalogue d'icônes](../../../../../../assets/power-kit/dialogs-modal.png)

| Composant | Comportement et accessibilité |
|---|---|
| `<ConfirmDialog id? open title confirmLabel? cancelLabel? danger? onConfirm onCancel children />` | Dialogue modal de confirmation (`id` défaut `"confirm"`, générant `#<id>-title`, `#<id>-cancel`, `#<id>-confirm` ; `danger` stylise Confirm en rouge). Place le focus sur Annuler, confine `Tab` aux deux boutons, annule sur `Échap` et restaure le focus précédent à la fermeture. |
| `<Modal id? open title closeLabel? wide? onClose children />` | Fenêtre modale polyvalente (`id` défaut `"modal"`, `wide` élargit le cadre). Déplace le focus sur le premier contrôle du corps, confine `Tab`/`Shift+Tab`, ferme sur `Échap` ou clic extérieur et restaure le focus précédent. |
| `<MenuButton label icon items id? />` | Déclencheur icône (`id` défaut `"menu"`, boutons `#<id>` et `#<id>-menu`) ouvrant des `MenuItemSpec[]` (`{ id, label, icon?, onSelect }`). Gère `FlècheBas`/`FlècheHaut`/`Début`/`Fin`, `Échap`, `Tab` et clic extérieur. |
| `<SegmentedControl label value options onChange compact? showLabel? id? />` | Groupe radio ARIA joint (`SegmentSpec<Value>`: `{ value, label, icon? }`, boutons `#<id>-<value>`). Navigation `Gauche`/`Droite`/`Haut`/`Bas`/`Début`/`Fin`. Sous `480px`, `.pp-segment:has(> svg) > span` masque automatiquement le libellé tout en conservant le nom accessible. |
| `<Tabs label tabs initial? onChange? />` | Onglets ARIA (`TabSpec`: `{ id, label, content }`, identifiants `#<id>-tab` et `#<id>-panel`). Navigation `Gauche`/`Droite`/`Début`/`Fin`. Chaque panneau reste monté dans le DOM (avec `hidden`), sauf `<SchedulerCalendar />` qui ne doit pas être monté dans un panneau masqué. |

## Catalogue des icônes (`ui/icons/icons.tsx`, `ui/icons/icons-more.tsx`)

Les 24 icônes SVG 16×16 acceptent `IconProps` (`SVGProps<SVGSVGElement> & { title?: string }`), héritent de `currentColor` et appliquent automatiquement `aria-hidden="true"` lorsque `title` est omis, ou `role="img"` avec `<title>` lorsqu'il est fourni :

| Catégorie | Composants exportés |
|---|---|
| Calendrier et planification | `CalendarIcon`, `PeopleTeamIcon`, `PersonIcon`, `TableListIcon`, `TrayIcon`, `AirplaneIcon` |
| Navigation et actions | `AddIcon`, `ArrowCounterclockwiseIcon`, `ChevronDownIcon`, `ChevronLeftIcon`, `ChevronRightIcon`, `DismissIcon`, `FilterIcon`, `MoreIcon`, `SettingsIcon` |
| États et annotations | `CheckmarkSaveIcon`, `FlagIcon`, `InfoIcon`, `LinesIcon`, `LinkIcon`, `PrintIcon`, `ProhibitedIcon`, `TagIcon`, `WarningTriangleIcon` |

## Exemple : tableau paginé et graphique agrégé

```tsx
import { useMemo, useState } from "react";
import {
  Badge,
  Chart,
  DataTable,
  Pagination,
  Tabs,
  countBy,
  paginate,
  type Column,
} from "@tc-program-integration/power-kit/ui";

interface TaskRow {
  id: string;
  subject: string;
  team: string;
  status: "Ouverte" | "Terminée";
}

export function TasksDashboard({ tasks }: { tasks: readonly TaskRow[] }) {
  const [page, setPage] = useState(1);
  const shown = paginate(tasks, 10, page);

  const columns: Column<TaskRow>[] = [
    { key: "subject", header: "Sujet", sortValue: (r) => r.subject },
    { key: "team", header: "Équipe", sortValue: (r) => r.team },
    {
      key: "status",
      header: "Statut",
      render: (r) => <Badge tone={r.status === "Terminée" ? "success" : "accent"}>{r.status}</Badge>,
    },
  ];

  const byTeam = useMemo(() => countBy(tasks, "team"), [tasks]);
  const datasets = useMemo(() => [{ label: "Tâches", data: byTeam.data }], [byTeam]);

  return (
    <Tabs
      label="Vues des tâches"
      tabs={[
        {
          id: "list",
          label: "Tableau",
          content: (
            <>
              <DataTable caption="Tâches" columns={columns} rows={shown} rowKey={(r) => r.id} />
              <Pagination total={tasks.length} pageSize={10} page={page} onPage={setPage} />
            </>
          ),
        },
        {
          id: "chart",
          label: "Graphique",
          content: (
            <Chart
              type="bar"
              title="Tâches par équipe"
              ariaLabel="Tâches par équipe"
              labels={byTeam.labels}
              datasets={datasets}
            />
          ),
        },
      ]}
    />
  );
}
```
