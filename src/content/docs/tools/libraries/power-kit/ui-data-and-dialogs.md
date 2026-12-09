---
title: "UI: data, charts, dialogs & icons"
sidebar:
  label: "Data, charts, dialogs & icons"
---

> **For:** presenting records in lists, tables, charts, modals, tabs, menus, and segmented controls using `@tc-program-integration/power-kit/ui`, plus the full catalog of built-in SVG icons.

:::tip[Try these components live]
Explore sortable tables, mobile 390 px stacked card layouts, Chart.js palettes, dialogs, and all 24 SVG icons in the [Interactive UI showcase & gallery](/docs/tools/libraries/power-kit/showcase/).
:::

![Sortable DataTable, ItemList, and Pagination on desktop](../../../../../assets/power-kit/table-desktop.png)

## Data display & pagination (`ui/description-list/`, `ui/item-list/`, `ui/table/`, `ui/pagination/`)

| Export | Signature / behavior |
|---|---|
| `<DescriptionList items columns? />` | Renders a `<dl>` of `DescriptionItem[]` (`{ label: string; value: ReactNode }`). Renders `"-"` for `null`, `undefined`, `false`, or `""`. `columns` is `1` (default) or `2`. |
| `<ItemList label items selection? selected? onSelect? onOpen? loading? emptyText? />` | Renders `ListItem[]` (`{ id: string; primary: string; secondary?: string; badge?: ReactNode }`). Shows `<Spinner />` while `loading`, or `emptyText` (default kit `"Nothing to show."`) when empty. When `selection !== "none"` (`"single" \| "multiple"`) or `onOpen` is supplied, uses ARIA `role="listbox"` / `role="option"` with `Up`/`Down`/`Home`/`End` navigation, `Space` or click selection, and `Enter` or double-click `onOpen(id)`. |
| `<DataTable caption columns rows rowKey selectable? selected? onSelect? emptyText? rowProps? />` | Accessible data table (`Column<Row>`: `{ key, header, render?, sortValue?, align?: "right" }`). When `sortValue` is set, the column header becomes a toggle button with `aria-sort`. Sorting uses `sortRows` with the current `"en-CA"` or `"fr-CA"` locale. On viewports below `720px`, automatically stacks each row as a labeled card using `td[data-label]`. Removed rows animate out via `useLeavingList`. |
| `<Pagination id? total pageSize page onPage />` | 1-based pager (`id` default `"pager"`, creating `#<id>-prev` and `#<id>-next` buttons) showing `range()` and `pageOf()` in a polite live region. Does not slice arrays itself — pair with `paginate()`. |
| `paginate(items, pageSize, page)` | Returns the slice of `items` for `page` (1-based). |
| `pageWindow(total, pageSize, page)` | Returns `{ page, pageCount, start, end }`, clamping `page` to `1..pageCount`. |
| `sortRows(rows, valueOf, direction, locale?)` | Stable copy sorted by `SortDirection` (`"asc" \| "desc"`). Numbers compare numerically; strings compare with `{ numeric: true, sensitivity: "base" }` (`item 2` before `item 10`). Blank values (`null`, `undefined`, `""`) always sort last in both directions. |

## Charts (`ui/chart/`)

`<Chart type labels datasets ariaLabel title? stacked? />` renders a [Chart.js](https://www.chartjs.org) canvas (`type: "bar" | "line" | "pie" | "doughnut"`) alongside an accessible `.pp-visually-hidden` HTML table containing identical values for screen readers (`ariaLabel` is required).

- **`datasets`**: `ChartDataset[]` (`{ label: string; data: readonly number[] }`). Bar and line charts colour each series from `--pp-chart-1`…`--pp-chart-6` (wrapping after 6); pie and doughnut charts colour each slice.
- **`stacked`**: stacks series in `"bar"` and `"line"` charts (ignored for `"pie"` and `"doughnut"`).
- **Memoization**: wrap `labels` and `datasets` in `useMemo` so unrelated renders do not trigger unnecessary redraws. Changing `type`, `title`, or `stacked` destroys and recreates the Chart.js instance.
- **Reduced motion & styling**: honours `(prefers-reduced-motion: reduce)`. Height defaults to `--pp-chart-height: 280px`.
- **Bundle size**: only pages importing `Chart` bundle Chart.js (~0.4 MB unminified; noticeably smaller with `--minify`).
- **Aggregators**:
  - `countBy(rows, key, emptyLabel = "(none)")` → `Series` (`{ labels: string[]; data: number[] }`) preserving first-appearance order.
  - `sumBy(rows, key, amount, emptyLabel = "(none)")` → `Series` summing `amount(row)` per group key.

## Dialogs, menus, segmented controls & tabs

![Modal dialog trapping keyboard focus over icon catalog](../../../../../assets/power-kit/dialogs-modal.png)

| Component | Behavior & accessibility |
|---|---|
| `<ConfirmDialog id? open title confirmLabel? cancelLabel? danger? onConfirm onCancel children />` | Modal confirmation (`id` default `"confirm"` creates `#<id>-title`, `#<id>-cancel`, `#<id>-confirm`; default labels `"OK"` and kit Cancel; `danger` styles Confirm red). Focuses Cancel on open, traps `Tab` between the two buttons, cancels on `Escape`, and restores previous focus on close. Uses `usePresence()` for exit transitions. |
| `<Modal id? open title closeLabel? wide? onClose children />` | General-purpose modal dialog (`id` default `"modal"`, `wide` widens container for tables/lists). Moves focus into the first content control (skipping the close button), wraps `Tab`/`Shift+Tab` inside the dialog, closes on `Escape` or backdrop mousedown, and restores focus on close. |
| `<MenuButton label icon items id? />` | Icon trigger (`id` default `"menu"` creates `#<id>` button and `#<id>-menu` popup) for secondary actions (`MenuItemSpec`: `{ id, label, icon?, onSelect }`). Implements ARIA menu keyboard pattern: focuses first menuitem on open, navigates with `ArrowDown`/`ArrowUp`/`Home`/`End`, closes on `Escape` (returning focus), `Tab`, or outside pointerdown. |
| `<SegmentedControl label value options onChange compact? showLabel? id? />` | Joined radio group (`SegmentSpec<Value>`: `{ value, label, icon? }`; IDs `#<id>-<value>`, `id` default `"segmented"`). Implements ARIA roving-tabindex radio group (`ArrowLeft`/`ArrowRight`/`ArrowUp`/`ArrowDown`/`Home`/`End`). `compact` hides button text labels while keeping accessible `aria-label` attributes; below `480px`, `.pp-segment:has(> svg) > span` also hides text automatically. |
| `<Tabs label tabs initial? onChange? />` | Accessible tab list (`TabSpec`: `{ id, label, content }`) rendering `#<id>-tab` and `#<id>-panel`. Supports `ArrowLeft`/`ArrowRight`/`Home`/`End`. Keeps all panels mounted (using `hidden`) so form state inside inactive tabs survives switching. **Note**: do not mount `<SchedulerCalendar />` inside a hidden tab panel (its height measures `0` while hidden). |

## Icons catalog (`ui/icons/icons.tsx`, `ui/icons/icons-more.tsx`)

All 24 Fluent-styled 16×16 SVG icons accept `IconProps` (`SVGProps<SVGSVGElement> & { title?: string }`), inherit `currentColor`, and automatically set `aria-hidden="true"` when decorative (`title` omitted) or `role="img"` with `<title>` when `title` is provided:

| Category | Exported components |
|---|---|
| Calendar & scheduling | `CalendarIcon`, `PeopleTeamIcon`, `PersonIcon`, `TableListIcon`, `TrayIcon`, `AirplaneIcon` |
| Navigation & controls | `AddIcon`, `ArrowCounterclockwiseIcon`, `ChevronDownIcon`, `ChevronLeftIcon`, `ChevronRightIcon`, `DismissIcon`, `FilterIcon`, `MoreIcon`, `SettingsIcon` |
| Status & annotations | `CheckmarkSaveIcon`, `FlagIcon`, `InfoIcon`, `LinesIcon`, `LinkIcon`, `PrintIcon`, `ProhibitedIcon`, `TagIcon`, `WarningTriangleIcon` |

## Example: paged, sortable table & aggregated chart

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
  status: "Open" | "Done";
}

export function TasksDashboard({ tasks }: { tasks: readonly TaskRow[] }) {
  const [page, setPage] = useState(1);
  const shown = paginate(tasks, 10, page);

  const columns: Column<TaskRow>[] = [
    { key: "subject", header: "Subject", sortValue: (r) => r.subject },
    { key: "team", header: "Team", sortValue: (r) => r.team },
    {
      key: "status",
      header: "Status",
      render: (r) => <Badge tone={r.status === "Done" ? "success" : "accent"}>{r.status}</Badge>,
    },
  ];

  const byTeam = useMemo(() => countBy(tasks, "team"), [tasks]);
  const datasets = useMemo(() => [{ label: "Tasks", data: byTeam.data }], [byTeam]);

  return (
    <Tabs
      label="Task views"
      tabs={[
        {
          id: "list",
          label: "Table",
          content: (
            <>
              <DataTable caption="Tasks" columns={columns} rows={shown} rowKey={(r) => r.id} />
              <Pagination total={tasks.length} pageSize={10} page={page} onPage={setPage} />
            </>
          ),
        },
        {
          id: "chart",
          label: "Chart",
          content: (
            <Chart
              type="bar"
              title="Tasks by team"
              ariaLabel="Tasks by team"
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
