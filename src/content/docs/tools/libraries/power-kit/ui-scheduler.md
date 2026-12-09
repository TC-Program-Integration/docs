---
title: "UI: scheduler & team grid"
sidebar:
  label: "Scheduler & team grid"
---

> **For:** building whole-day resource scheduling views with `<SchedulerCalendar />`, `<TeamGrid />`, `<BacklogList />`, `<Legend />`, `<Toolbar />`, and timezone-safe `"YYYY-MM-DD"` day arithmetic.

`ui/scheduler` is a controlled, Dataverse-agnostic scheduling suite. Your page owns events, resources, active date, and view, and responds to callbacks. All dates crossing the boundary use `"YYYY-MM-DD"` `DayString` calendar strings converted through `logic/dates.ts` so browser time zones and daylight saving transitions never shift an event by a day.

:::tip[Try `SchedulerCalendar` and `TeamGrid` live]
Test month/week/day navigation and backlog drag-and-drop interactively on the **Scheduler** tab of the [Interactive UI showcase & gallery](/docs/tools/libraries/power-kit/showcase/).
:::

![Month view SchedulerCalendar with travel bands, pending state, and Legend](../../../../../assets/power-kit/scheduler-calendar.png)

## Core data types (`ui/scheduler/types.ts`)

| Type | Definition & notes |
|---|---|
| `DayString` | Whole calendar date formatted `"YYYY-MM-DD"` (inclusive boundaries). |
| `SchedulerView` | `"month" \| "week" \| "day"`. |
| `ColourKey` | `"c1" \| "c2" \| "c3" \| "c4" \| "c5" \| "c6" \| OutlookColour \| "neutral"`. `c1`–`c6` follow `--pp-chart-*` tokens; `neutral` styles unassigned/holidays. |
| `OutlookColour` | `"red" \| "orange" \| "peach" \| "yellow" \| "green" \| "teal" \| "olive" \| "blue" \| "purple" \| "maroon" \| "steel" \| "dark-steel" \| "gray" \| "dark-gray" \| "black" \| "dark-red" \| "dark-orange" \| "dark-peach" \| "dark-yellow" \| "dark-green" \| "dark-teal" \| "dark-olive" \| "dark-blue" \| "dark-purple" \| "dark-maroon"`. |
| `SchedulerResource` | `{ id: string; title: string }`. |
| `DayChange` | `{ id: string; start: DayString; end: DayString; resourceId?: string \| null }`. `resourceId` is `null` when dropped onto the `"Unassigned"` row of `TeamGrid`. |
| `DayRange` | `{ start: DayString; end: DayString; resourceId?: string }`. |
| `OutsideItem` | `{ title: string; days: number }` (dragged into calendar/team grid from `BacklogList`). |
| `OutsideDrop` | `{ start: DayString; end: DayString; resourceId?: string }`. |
| `LegendItem` | `{ colour: ColourKey; label: string }`. |

### `SchedulerEvent` fields

| Property | Type | Purpose |
|---|---|---|
| `id` | `string` | Unique identifier of the entry. |
| `title` | `string` | Primary text shown on the bar and in accessible descriptions. |
| `start`, `end` | `DayString` | Inclusive first and last days (single-day entries use the same day). |
| `resourceIds` | `readonly string[]` | Assigned resource IDs (empty when unassigned; multiple for shared bookings or holidays). |
| `kind`, `status` | `string` | Category (e.g. `"Booking"`, `"Leave"`) and status text shown in tooltip and ARIA label. |
| `colour` | `ColourKey` | Bar base colour token. |
| `colourTo?` | `OutlookColour` | When set, draws a gradient bar from `colour` to `colourTo`. |
| `travelBefore`, `travelAfter` | `number` | Number of whole travel days drawn as lighter dashed extensions before/after the main bar. |
| `team?` | `boolean` | When `true`, renders the entry on `TeamGrid`'s team-wide row (for holidays/shared events). |
| `editable` | `boolean` | Controls whether drag, edge resize, and keyboard move/resize are allowed. |
| `pending` | `boolean` | Renders a dashed outline, pattern, and `"Pending"` status indicator. |
| `flags` | `readonly string[]` | Warning labels (`"Overlap"`, `"Weekend"`, etc.) announced to screen readers and shown in details. |
| `alert?` | `boolean` | When set explicitly, controls whether the red warning marker renders (`false` suppresses it for informational flags; when omitted, any non-empty `flags` shows the alert marker). |
| `initials?` | `string` | Short initials rendered directly on the bar so entries remain distinguishable without relying on colour alone. |

## `<SchedulerCalendar />` (`ui/scheduler/SchedulerCalendar.tsx`)

Built around `react-big-calendar` with full keyboard and accessibility support:

| Prop | Type | Notes |
|---|---|---|
| `events` | `readonly SchedulerEvent[]` | Entries to render. |
| `resources` | `readonly SchedulerResource[]` | People/resources shown when `splitByPerson` is enabled. |
| `splitByPerson?` | `boolean` | Shows one band per person in `week` and `day` views (ignored in `month`; unassigned entries do not appear in person-split bands). |
| `view` | `SchedulerView` | Active view (`"month"`, `"week"`, or `"day"`). |
| `date` | `DayString` | Any day inside the displayed range. |
| `workHours?` | `{ start: number; end: number }` | 24-hour working window shaded as `.pp-sc-work` vs `.pp-sc-off` in the hour grid (default `{ start: 7, end: 17 }`, scrolling initially to one hour before start). |
| `today?` | `DayString` | Overrides today highlight and `Today` button target (defaults to local clock date). |
| `hideToolbar?` | `boolean` | Hides the built-in `<Toolbar />` when the host page provides its own header. |
| `allDayOnly?` | `boolean` | Collapses the hour grid in `week`/`day` views when displaying only whole-day bookings. |
| `selectedId?` | `string` | Applies a visible selection ring to the active bar. |
| `onNavigate` | `(day: DayString) => void` | Called when Previous, Next, or Today is clicked. |
| `onViewChange` | `(view: SchedulerView) => void` | Called on view tab switches. |
| `onMove?`, `onResize?` | `(change: DayChange) => void` | Called on pointer drag/resize or keyboard arrows (`Left`/`Right` moves by 1 day, `Shift+Left`/`Shift+Right` resizes end day, `Up`/`Down` moves between people when split). Restores focus to the moved bar across re-renders. |
| `onSelect?` | `(id: string) => void` | Called on bar click or `Enter`/`Space`. |
| `onCreateRange?` | `(range: DayRange) => void` | Called when clicking or dragging across empty days. |
| `outsideItem?`, `onDropFromOutside?` | `OutsideItem \| null`, `(drop: OutsideDrop) => void` | Supports HTML5 drops from `<BacklogList />`. |

- **Crowded month days**: When events exceed cell height, cells display `"Details (N)"` (opening an overflow popover of hidden entries) and `"Expand"` / `"Collapse"` (growing the month grid smoothly while keeping borders aligned). Printed month views always expand all rows automatically.
- **Hidden tab warning**: Do not mount `<SchedulerCalendar />` inside a hidden `<Tabs />` panel while hidden (`hidden` measures zero cell height and prevents overflow detection until resize).
- **Bundle impact**: Adds ~256 KB minified (~79 KB gzipped) via `react-big-calendar`, isolated only to pages importing `SchedulerCalendar`.

## `<TeamGrid />` (`ui/scheduler/team/TeamGrid.tsx`)

![TeamGrid person-by-day horizontal timeline with utilization bars and BacklogList](../../../../../assets/power-kit/scheduler-teamgrid.png)

Person-by-day horizontal timeline grid (`7`, `14`, or `28` days starting from `from`):

| Prop | Type | Notes |
|---|---|---|
| `events`, `resources`, `today`, `hideToolbar`, `selectedId`, `onNavigate`, `onSelect`, `onMove`, `onResize`, `onCreateRange`, `outsideItem`, `onDropFromOutside` | Same as `SchedulerCalendar` | Shares identical callback payloads; dragging onto the `"Unassigned"` row passes `resourceId: null`. |
| `from` | `DayString` | First day column rendered (Sunday of the starting week). |
| `days` | `number` | Horizon length: `7`, `14`, or `28` days (1, 2, or 4 weeks). |
| `onWeeks` | `(weeks: number) => void` | Called when clicking the 1 / 2 / 4 week switcher in `<TeamToolbar />`. |

Renders dedicated rows for team-wide (`team: true`) events (omitted if none exist), each resource in `resources` order, and an `"Unassigned"` row when needed, positioning bars and travel bands exclusively with CSS classes rather than inline styles.

## Supporting components & day helpers

| Export | Usage |
|---|---|
| `<Toolbar label view onPrevious onNext onToday onViewChange />` | Standalone header bar pairing Previous/Next/Today buttons, a polite range heading, and `Tabs` for Month/Week/Day. |
| `<BacklogList label items onDragStart onDragEnd />` | Draggable list of `T extends OutsideItem & { id: string }`. Always pair with an accessible keyboard form because HTML5 drag-and-drop has no native keyboard equivalent. |
| `<Legend items />` | Accessible list combining colour swatches (`items: LegendItem[]`) with sample badges for Pending, Travel, and Flagged states. |
| `useSchedulerStrings()` | Returns `{ text: SchedulerStrings; locale }` in `"en"` / `"fr"`. |
| `addDays(day, count)`, `daysBetween(start, end)` | Pure UTC-backed day addition and signed difference (`end - start`). |
| `weekday(day)`, `weekStart(day, firstDay = 0)` | Day of week (`0 = Sunday`) and week start `"YYYY-MM-DD"`. |
| `monthStart(day)`, `monthEnd(day)`, `step(day, view, dir)` | First/last day of month and clamped view stepping (`dir` is `1` or `-1`). |
| `rangeOf(day, view, firstDay = 0)`, `rangeLabel(day, view, locale, firstDay = 0)`, `daysLabel(start, end, locale)` | Compute view date bounds and localized range headings/spans via `Intl.DateTimeFormat(..., { timeZone: "UTC" })`. |

## Example

```tsx
import { useState } from "react";
import {
  Legend,
  SchedulerCalendar,
  step,
  type SchedulerEvent,
  type SchedulerResource,
  type SchedulerView,
} from "@tc-program-integration/power-kit/ui";

const resources: SchedulerResource[] = [
  { id: "u1", title: "Alex Rivera" },
  { id: "u2", title: "Samira Patel" },
];

export function TeamSchedule({ initialEvents }: { initialEvents: SchedulerEvent[] }) {
  const [events, setEvents] = useState(initialEvents);
  const [view, setView] = useState<SchedulerView>("month");
  const [date, setDate] = useState("2026-11-04");

  return (
    <>
      <SchedulerCalendar
        events={events}
        resources={resources}
        splitByPerson
        view={view}
        date={date}
        onNavigate={setDate}
        onViewChange={setView}
        onMove={(change) => {
          setEvents((prev) =>
            prev.map((e) =>
              e.id === change.id
                ? {
                    ...e,
                    start: change.start,
                    end: change.end,
                    resourceIds: change.resourceId ? [change.resourceId] : e.resourceIds,
                  }
                : e,
            ),
          );
        }}
      />
      <Legend
        items={[
          { colour: "blue", label: "Site visit" },
          { colour: "teal", label: "Follow-up" },
        ]}
      />
    </>
  );
}
```
