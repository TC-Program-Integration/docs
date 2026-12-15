---
title: "The Schedule page (calendar)"
sidebar:
  label: "Schedule page"
---

> **For:** the NSEP lead, the evaluators and the Program Integration team. **Result:** one screen where the team sees
> who evaluates which simulator and when, next to vacations, holidays and meetings, and where the planners change the
> plan. **Nothing is saved until someone presses Save plan changes**: every change is a draft that all planners see.

## What it shows

The page reads the **schedule entries** (`nopspi_scheduleentry`) that touch the days on screen, with the
**evaluation** each belongs to (`nopspi_evaluation`: stage, travel days, simulator). Cancelled entries are not shown.
The interface uses a clean two-tier layout:
- **Command Header (`ScheduleHeader`)**: Date navigation (`<`, `Today`, `>`), the date range label (a button: it opens the **date picker**), layout switcher (**Calendar**, **Team**, **List**), resolution switcher (**Month**, **Week**, **Day**), **Filters** toggle with badge, **Needs a person** drawer toggle, and the primary **New entry** button.
- **Filter popover (`FilterBar` in `FilterDrawer`)**: opens over the page under the header (it takes no room from the calendar; Escape or a click outside closes it) with the person, type, stage, operator, country, city and level pickers in equal columns, the colour scheme selector, an icon button for the legend (the legend shows under the calendar only while it is on) and Clear filters. The quick toggles ("Only entries with a warning", "Only entries with a pending change", "Only mine", "Split by person") are square icon buttons in the header (`FilterToggles`); their words are the tooltip and the accessible name.

| Part | What it does |
|---|---|
| A bar | One entry, from its first to its last day. Travel is drawn on the **same bar**: a lighter end before and after the visit, with an airplane icon and the word Travel, on the same row, with its edges on the day lines (the team grid still draws travel as separate bars). A warning triangle icon means a warning; a bar is a button you can reach with Tab and open with Enter or Space. |
| Colour | By **evaluation** (the default): each evaluation gets its own muted [Outlook category colour](#colours), so evaluations are told apart at a glance. Or by person, by stage or by type, where each person, stage or type has one Outlook colour. A toggleable legend names each colour (not shown for the evaluation colouring). Holidays and entries without a person are grey. Colour never carries the meaning alone: the person, type and stage are also in the bar's name for a screen reader. |
| Filters | Person, type, stage, operator, country, city and level (several each; the last four are the simulator of an evaluation, and an entry with no simulator, such as a vacation, is not kept by them), "Only entries with a warning", "Only entries with a pending change", "Only mine". The Filters badge counts each filter that is on once. |
| Backlog Drawer | The **Needs a person** drawer slides in from the left or collapses into the header toggle, maximizing calendar grid space. From 800 px wide it is exactly as tall as the calendar (it follows the dock too), and its list scrolls inside it. |
| Detail Flyout | Selecting a bar opens an ergonomic slide-over sheet from the right with its type, person, days, travel, evaluation, simulator, operator, stage and each warning with its reason. The person, evaluation, simulator and operator are links that open their records; one that is not known is plain text. |
| Show people separately | Week and day views: one band for each person. An entry with no person (a holiday, an unassigned evaluation) cannot be drawn there, and the page says how many are left out. |
| Hours | The week and day views focus on all-day planning resolution under the all-day rows that hold the entries. The government working day, **7:00 to 17:00** (`workHours` in the feature's `config.ts`), is highlighted. |
| Icons | All visual cues use clean, accessible Microsoft Fluent-style SVG icons (airplane, warning triangle, people, tray, calendar, arrows); emojis are strictly disallowed across UI and code. |

The view, the day, the colouring and the filters are kept in the page's address, so a link sent to a colleague opens the
same screen. The count at the top ("6 entries, Nov 1 to Dec 5, 2026") is read out by screen readers when a load
finishes. A failed load shows the reason and **Try again**; the old entries stay on screen.

### Colours

The colours are the Outlook category colours (the manager asked for the same ones as in Outlook), in muted tones. Colouring by evaluation is the default of the page and of the setting's **Default colouring** (option Evaluation, added 2026-11-25); a setting row that leaves the colouring empty also colours by evaluation. The tone of an evaluation is worked out from its id, so it is the same on every load and for every user.

**Changing a colour.** Select an entry: its detail has a **Colour** section with the 25 Outlook colours as swatches, for whatever the calendar is coloured by (the person, the stage, the type or the evaluation of that entry). Pick one and every bar of that person, stage, type or evaluation changes at once, in the calendar, the team grid, the list legend and the legend. **Use the default colour** puts that one back and **Reset all colours** drops every choice. A choice belongs to the person who made it and is **kept in their browser** (not in Dataverse), so colleagues keep their own; sharing a choice between planners would need a column in the calendar setting.

### Crowded days in the month

The whole month is always on screen: on load, every week of the month and the weekday heads fit the window with no scrolling, on a phone too, and the calendar never grows past the window (there is no Expand). The header is one row (dates, layout and view, actions) that wraps under itself when the window is narrow; below 1360 px the layout choices show only their icons, below 1240 px New entry shows only its plus, below 1200 px the backlog button shows only its count, and in a window shorter than 760 px the paddings shrink. The calendar fills the window from where it starts down to the bottom edge, less the room of the plan dock while it is shown, so the dock never covers the last week. It follows the window when it is resized, when the dock comes and goes, and when the month has five weeks instead of six.

Where a day has more entries than fit its cell, the cell shows a **+N** button (N is how many are left out; its tooltip and its name for a screen reader say "Show the N more entries of Thursday, Nov 5"). It opens a short list of only the entries that are not drawn: a click selects one; Escape or Close shuts it; it opens to the left in the last columns and upward in the last rows. Nothing is hidden without this button. How many entries fit depends on the height of the window (about three or four on a phone). A **printed** month is the one place that grows: it shows every entry, because paper cannot scroll or click. The week, day and team views grow with their entries and have no such button.

### Going to a date

The month heading ("November 2026") is a button that opens a calendar dialog: a month and a year to choose, the days of that month, and **Today**. Picking a day goes to it (the view stays). The grid works with the arrow keys (a day or a week), Page Up and Page Down (a month) and Home and End (the week).

## Planning: drafts and Save

A planner changes an evaluation entry in one of two ways, and both make the same **draft**:

- **Drag** the bar to other days (a move), drag its edge (a resize), or, in a week or day view with people shown
  separately, drop it on another person's band (a reassign).
- **Keyboard**: Tab to a bar; **Left** and **Right** move it by a day, **Shift with Left or Right** changes its last day, and **Up** and **Down** give it to the previous or next person when people are shown separately. Each press is a draft, and a polite announcement says what it does and how to take it back. The focus stays on the bar.
- **Form** (also for a screen reader): select the bar, then use **Change the plan** in the detail panel: choose the person
  and the first and last day, and, for an evaluation, the **travel days** each side (0 to 5), and press **Add to plan**;
  the detail card closes and the draft appears in the plan changes.
  A change of the travel days is a resize that also carries the new travel; saving writes it on the evaluation, and
  refuses it if the travel changed since. **Cancel this entry** proposes a cancel.

A draft is a row of `nopspi_planchange`, so it survives a refresh and every planner sees it. On the calendar it is drawn
the way it will be saved, with a dashed edge, a pattern and the word **Pending**; flags are worked out on the plan as
proposed. The plan changes are a card that **floats at the bottom of the window** whenever there are drafts, so they are
never out of sight: **Plan changes (n)** with **Save plan changes**, **Undo last change** and **Discard all** beside the
title and a **View changes** button. View changes opens a dialog with each draft in a sentence ("TC-123 moves from Nov 3
to 4 to Nov 10 to 11"), who made it and when, and a **Discard** button. While something is dragged the card steps aside (it fades and lets the pointer through), so a drop near the
bottom lands on the calendar. **Undo last change** discards what the last drag or form made; **Discard all** drops every draft.
**Putting an entry back where it is stored** (by a drag, the arrow keys or the form) is not a new change: the pending change
(of the days, or of the person) is dropped and the page says "Back where it was". Of several drafts that change the same thing (the days of one evaluation, the person of
one entry), the latest counts; **Discard** removes all of them.

**Save plan changes** reads each affected evaluation and its entries back from Dataverse, then writes, in **one atomic
batch**: the evaluation's planned start and end, every Evaluation entry of it (08:00 to 17:00 Eastern on the new days), the
person of reassigned entries, cancelled entries (state Inactive, status Cancelled) and the drafts (status Applied, with a
batch id, the time and who saved). If anything fails, nothing is saved and the page says so; the drafts stay. A draft whose
**previous** values no longer match what is stored (someone else changed the days or the person after the draft was made) is
**not applied**: it is marked Stale and the page names the evaluations. The flows (`evaluation-schedule`,
`schedule-entry-moved`) find the values already equal and write nothing.

## Messages and motion

- **Toasts.** A message floats at the top right and slides in. After a proposal it says what the draft does and that nothing is
  saved yet, with an **Undo last change** button; it closes by itself after 9 seconds. A success
  (saved, back where it was) closes after 6 seconds. A warning or an error stays until its close button is pressed. The
  messages are also announced to a screen reader.
- **Feel.** Bars lift when the pointer is over them; a bar that becomes pending settles in with a glow; a selected bar pulses
  once; the day or cell a drop would land on lights up; a view fades in when it is switched; panels ease in; the calendar dims
  while it reloads; buttons answer a press. Nothing carries meaning by movement alone (the dashed edge, the word Pending and
  the sentences do), and with the system setting "reduce motion" everything just appears.

## What the page shows, and what it leaves out

These choices keep the page readable when there is a lot on it.

- **Colours of people** never use red, orange, yellow, peach or maroon, because on this page those mean a warning, an error or a
  pending change. They stay available in the colour picker of the entry. Each bar also shows the person's **initials** when the
  colour is by person, so people can be told apart without the colour.
- **The red warning marker** on a bar is only for what needs action (**Overlap**, **Clash**). A **Weekend** or **Holiday** among an
  entry's days is a note: it is read out with the entry, shown in its detail and in the list's **Warnings** column.
- **Travel** is a quiet hatched band beside the entry, in the entry's own row and lane, with the airplane; the word shows only
  where there are three or more days of room.
- **The header** has the dates on the left, then how to show the schedule (Calendar, Team or List; Month, Week or Day; Group by in
  the list), **Filters**, **Needs a person**, the one filled button **New entry**, and a **More actions** menu with **Copy link**
  and **Print**.
- **The line above the schedule** says how many entries are shown and for which days. In a month it says "in the weeks shown",
  because the grid shows whole weeks and so more days than the month in the heading.
- **The list** has no Person column when it is grouped by person and no Pending column (the tag says it); the sort arrow of each
  column can always be seen.
- **The team view** says under each name how many of the working days shown have an entry ("3 of 10 days booked", with a small
  meter), and has no **Everyone** row when no holiday is in the days shown.
- **Words:** an action keeps its name. **Add to plan** puts a change in the plan, **Undo** takes back the last one, **Discard** removes
  one that is waiting, and **Revert** puts back a change that was saved.
- **Motion:** new people get **Reduced** animations: things move only to answer what you do (a dialog opening, a bar sliding to its
  new place, a group folding), quickly and once.
## Screens and devices

The page is built to be used with a mouse on a laptop, with a finger or a pen on a Surface or a tablet, and with a thumb on a
phone. A web resource runs in an iframe, so everything below follows the width of the pane the page is in, not of the device.

- **Fluid sizes.** Text, gaps and the page padding grow smoothly with the width (text 14 px on a 360 px phone, 16 px on a 1920 px
  desktop), between fixed limits. The formulas are in `tokens.css`.
- **800 px and up** (laptop, Surface, tablet on its side): the backlog is a column beside the calendar and the detail is a
  flyout on the right.
- **Below 800 px**: the backlog and the detail are **sheets that slide up from the bottom** over the page, the backlog starts
  closed, the header is stacked, the dock and the toasts use the whole width, and the list becomes **cards** (one for each
  entry, with the column names in front of the values; the headings are buttons that still sort).
- **Below 600 px**: dialogs are sheets from the bottom.
- **Below 480 px**: the choices with an icon and a word (Show as, Group by) show only the icon; the word is its tooltip and its name.
- **When the header has no room**: if the list's Group by row would push a part of the header onto another line, Group by becomes one button that looks like its chosen button (icon, name and a chevron) and opens the same choices as a vertical menu. It goes back to the row once the window is wider than it was then.
- **Team view**: the names stay in view while the days scroll sideways; the name and day columns are fluid.
- **Touch** (a finger or a pen): every button, choice and field is 44 px high instead of 32 px, the grips on bars are
  always shown and bigger, fields use 16 px text so a phone does not zoom in, and nothing waits for a hover.
- **Screens with a notch or a home bar**: the page, the sheets, the dock and the toasts stay clear of them. The month is
  as tall as what is left of the window below the header, 12 px short of its bottom edge, less the room the plan dock
  takes while it is shown, so it is all in view on load. It never gets shorter than 240 px; a very short window scrolls
  instead. On a phone the header is two short lines and the status line (the count of entries) is read out but not
  drawn.
- **Dragging** with the mouse (and the pen, where the browser allows it) is a shortcut. On a touch screen use **Plan** on an
  evaluation or the form in the detail: it makes the same changes.
## Display settings

The **gear** at the right end of the title row opens **Settings**. Every choice applies at once and is kept in this browser.

- **Language**: English or Français.
- **Theme**: Match system, Light or Dark. Printing is always light.
- **Accessibility**:
  - **Animations**: Match system, Reduced (the same changes, but quick, once and one at a time) or Off (every change at once; the
    loading spinner still turns, and the countdown bar of a message that closes by itself steps instead of shrinking). If the system asks for reduced motion, the page honours it whatever is chosen here.
  - **Contrast**: Match system, Standard or High (black on white, darker borders and colours; in the dark theme, white on black).
  - **Keyboard focus: Strong outline** draws a thick ring with a halo around the control the keyboard is on.
- **Reset to defaults** goes back to following the system in everything.

"Match system" follows the operating system as it changes, with no reload.
## Finding the plan changes

A pending change is drawn where it is: a dashed bar in the calendar and the team grid, and a tinted row with a **Pending
change** tag in the list. The list shows every pending change, whatever the days on show. In the calendar and the team grid
a change can be on days other than the ones shown, so the dock says how many (**2 changes on other days**) with a button
**Show nearest change**, which moves to the first change after the period shown, else the last one before it. In the dialog that
lists the changes, each has a **Show** button: it closes the dialog, goes to the change's days and selects its entry.

## Recent changes and Revert

Under the plan changes, **Recent changes (n)** (a closed list) shows the latest 20 saved changes: what changed, who saved it and
when. **Revert** proposes a new draft that puts the previous values back (a move or resize goes back to the earlier days; a
reassign goes back to the earlier person; an assign takes the person off again; an unassign gives the person back). Nothing
changes until that draft is saved, and Save refuses it as stale if the entry changed again after the save being reverted.
Changes that cannot be reverted here, a cancelled entry and a created entry, have no button. The history of the changes stays in
`nopspi_planchange` (status Applied, with the batch id, the time and who saved).

The close button beside the list hides it until the next change is saved; then it comes back with every recent change. The
choice is kept in the browser, per person and device.

## The backlog: evaluations that need a person

The panel **Needs a person (n)** on the left lists the active evaluations from today on, in planned order, that have no
schedule entry or only an entry without a person (50 at a time; **Show more** reads the next 50). **Search** keeps those whose
name, simulator or stage contains every word typed. An evaluation leaves the list as soon as an assignment is drafted for it,
and stays out once it has a person.

The panel's **Backlog filters** button (the header's **Filters** is for the calendar) opens more ways to narrow the list, on top of the search and each combined with the others: **Stage** (chips; any of the chosen), **Simulator**, **Operator**, **Evaluation type** (Initial, Recurrent, Special), **City**, **Level**, **Month** (the month the evaluation starts in; the months of the list), **Starts within** (any time, 30 or 90 days) and **Length** (1 day, 2-3 days, 4 or more). Each choice is a select with the values of the list, as the simulator's is. The panel says how many of the evaluations are shown, and **Clear filters** removes them all. The count in the title is the number shown.
- **Drag** an evaluation onto a person's band in the week or day view (choose **Show people separately**). The person under
  the drop is the person assigned; the evaluation keeps its planned days. Dropped where no person can be read (the month
  view, or people not shown separately), the page says how to give one and proposes nothing.
- **Drag** an evaluation onto a person's group in the list grouped by person (or onto the band of a person with no entries in view): the same assign draft.
- **Plan** (the keyboard path) selects it in the detail panel; choose the person, and the days if they should change, and press
  **Add to plan**.

Either way it is an **assign** draft, drawn as a pending bar on the person's band. On Save, an evaluation that already has an
entry without a person gets the person on that entry; one with no entry gets a **new Evaluation entry** (named after the
evaluation, 08:00 to 17:00 Eastern on its days). A draft is refused as stale if the person already has an entry on that
evaluation by then.
## Vacations, meetings, holidays and other entries

These are planned like evaluation entries, and are drafts too:

- **New entry** (the button above the filters, or picking empty days on the calendar) opens a dialog: type (vacation, meeting,
  holiday or other, named from the type's choices), person (a holiday has none; the signed-in user is offered first), first and
  last day, and an optional name (otherwise "Vacation - Ana Lopez"). It adds a **create** draft; Save creates the entry on those
  days, 08:00 to 17:00 Eastern.
- **Move, resize, reassign, cancel** work from the bar or from **Change the plan**, as for an evaluation. A move **keeps the
  hours** of the entry (a meeting at 10:00 stays at 10:00 on the new day). A holiday cannot be given to a person.
- A draft of such an entry has no evaluation (`nopspi_planchange.evaluation` is empty). Save refuses it as stale if the entry's
  days or person changed, or if it was cancelled, after the draft was made.

## Settings

The page reads the one row of `nopspi_calendarsetting` when it opens (see the data model); with no row, or if it cannot be
read, it uses the defaults of the schema. A change takes effect the next time the page loads.

| Setting | What the page does |
|---|---|
| Planning mode | **Draft** (default): changes wait for Save plan changes. **Immediate**: each change is saved at once, in the same atomic way, and the page says so. |
| Overlap, weekend and holiday policies | Each is **Allow**, **Warn** or **Block**. Before a change is stored the page works out the warnings it would **add** (those already there do not count). Allow: nothing is said. Warn: a dialog lists them and asks to continue. Block: the change is refused with the reason and nothing is stored. The overlap policy also covers a clash with a vacation or a holiday. Block applies in the page only; the flows only flag. |
| Planner roles | Roles that may plan. Empty means everybody who can open the page. Someone else sees the schedule and the plan, a line saying they cannot change it, and no buttons. |
| Edit-only-own-entries and the roles that may edit others | When evaluators may change only their own entries, only those roles may move, resize, reassign or cancel the entries of other people. An entry with no person can be changed by any planner. |
| Show placeholders | When off, the entries with no person are not drawn (they stay in the backlog). |
| Default view and colouring | What the page starts on when the address does not say. **Team** starts as the week with people shown separately, until the team grid exists. |

The page can hide an action, but only the security roles of Dataverse can refuse a write. The maximum travel days setting is not used by the page: the plan form allows 0 to 5, the most the schema allows.

## Team view

**Show as: Team** draws a row for each person and a column for each day, over **1, 2 or 4 weeks** (**Weeks shown**, kept in the
address), starting on the Sunday of the day you are on. Above the people is a row **Everyone** for the entries that belong to
everybody (the holidays); below them a row **Unassigned** for the entries nobody has. Entries are bars in lanes (a busy day
makes its row taller), with travel as lighter bands. It plans the same way as the calendar:

- **Drag** a bar to another day, to another person (a move and a reassign), or onto **Unassigned** (takes the person off). The
  day you grab the bar by is the day that lands on the target. Drop an evaluation from **Needs a person** on a person's row
  and a day to assign it. A bar can be dropped on a day another bar covers: while you drag, the bars let the drop through to
  the day under them.
- **Drag an edge**: the first or the last day of a bar you may edit has an edge you can drag to another day (a resize). The
  last day never goes before the first. A bar cut off at the edge of the days shown has no edge on the cut side; the keyboard
  and the plan form do the same.
- **Click an empty day** of a row to open the new entry dialog on that day and that person.
- **Keyboard**: Tab to a bar; Left and Right move it, Shift with them changes its last day, Up and Down change the person.
- The filters, the colouring, the detail, the drafts and Save are the same as in the calendar. The list of people is the people
  with an entry in what was loaded, plus you, until the NSEP roles exist.

## List, link and print

- **Show as** (Calendar, Team, List) and, in the list, **Group by** (No grouping, Person, Month, Type, Stage, Operator, Location) are rows of joined buttons with icons: one is chosen, the arrow keys move the choice. In a header with no room, Group by is one button with a menu (see the widths above): the focus goes to the chosen item, the arrow keys, Home and End move, Escape closes it. **Copy link** and **Print** are icon buttons (their words are the tooltip). Every button of the header is 32 px high.
- **Show as: List** draws the entries on the days shown as a table (entry, type, person, first and last day, stage, warnings,
  pending), sortable by any column, with the same filters, the same selection and the same Previous, Next and Today as the
  calendar. **Group by** person, month, type, stage, operator or location puts a heading and a count over each group. Operator and location come from the simulator of the evaluation (location is the city and province, then the country); an entry with none of them is in a group named **Unknown operator** or **Unknown location**, which is listed last. Selecting an entry opens its
  detail. Export goes through the Dataverse grid of the entries.
- **Copy link** puts the address of this exact view (view, day, filters, colouring, layout) on the clipboard. Where the
  browser refuses the clipboard in the app's frame, the page shows the link to copy by hand. The address is the page's own: it
  opens the page, not the model-driven app around it.
- **Print** prints the calendar or the list on the whole sheet, without the filters, the backlog, the buttons and the detail.

## Giving an entry to a person in the list

In the list grouped by person, an evaluation from **Needs a person** can be dragged onto a person's group, and so can a row of the list. Either way the drop lands on the group (the heading and its table). It makes the same
plan change as a drag in the calendar: an assign when the entry had no one, a reassign when it had someone else. The change is
checked against the settings, shown in the plan dock, and saved or taken back like any other. While a row is
dragged, the groups that can take it show a dashed edge, the one under the pointer lights up, and people with no entries in view
get a band to drop on, so anyone can be chosen. Holidays, entries still to be created, and rows the user may not change cannot be
dragged. A group can be folded with its heading, and "Collapse all" folds them all; a folded group still takes a drop. Dragging is
a shortcut: the same change is made from the entry's detail card without a mouse.
## Open in calendar (the buttons)

| Location | Table | Command | What it opens |
|---|---|---|---|
| Form | `nopspi_evaluation` | `Schedule.open`, parameter `PrimaryControl` | the calendar, week view, on the week of the evaluation's planned start (the current week when it has none) |
| Grid | `nopspi_evaluation` | `Schedule.openAll`, no parameter | the calendar, week view, on the current week |
| Form | `nopspi_scheduleentry` | `Schedule.copyEntry`, parameter `PrimaryControl` | **Copy entry**: a new entry with the same type, start, end and evaluation, and no person (see below) |

Both are in the library `nopspi_schedule_command.js` with the enable rule `Schedule.canOpen` (no parameter), which shows the
button to the roles **NSEP Lead**, **NSEP Evaluator**, **NSEP Reader** and **NSEP Integration** (`buttonRoles` in the
feature's `config.ts`). The rule only hides the button; what the page shows and what it lets the user plan are decided by
Dataverse privileges and the calendar setting. The page opens as a full page, not a dialog. A command can pass any part of
the address (`view`, `date`, `person`, `type`, ...) in the page's `data` parameter; the page reads it like the address and
then writes its own address, so a link copied afterwards is the usual one.

`pnpm build` writes the buttons to `dist/deploy.json`; the [Command Buttons
tool](/docs/tools/plugins/command-buttons/) creates them in the app. Register them as for
[Sync GC Forms](/docs/internal/nsep/gcforms/gcforms-sync-button/): push the web resources, publish the buttons, reload the app, open an evaluation
and press **Open in calendar**; sign in as a user without any of the roles and check the button is not shown.

## A new entry on an evaluation (the form's OnLoad)

Several inspectors on one evaluation are one schedule entry each. So that adding each one only takes the person, the
schedule entry main form runs `Schedule.onEntryLoad` (same library, OnLoad, "Pass execution context as first parameter"
on). On a new entry that has an evaluation (as when **New Schedule entry** is pressed in the evaluation's schedule
entries), it reads the evaluation's planned start and end and fills in:

| Column | Value |
|---|---|
| Type | Evaluation, when empty |
| Start | 08:00 Eastern on the planned start, when empty |
| End | 17:00 Eastern on the planned end (the planned start when there is no end), when empty |

These are the times the [evaluation schedule flow](/docs/internal/nsep/calendar/evaluation-schedule/) keeps entries on, so the flow does not move the
new entry, and when the evaluation's planned dates change later every inspector's entry moves with them. When the
evaluation is changed on the new entry, the dates follow it unless the user changed them. A saved entry is never changed.
An evaluation that cannot be read, or has no planned start, leaves the dates for the user to type. The dates come from
`logic/entryDefaults.ts`; the handler is `command/entryForm.ts`.

Dataverse cannot map the dates itself (a relationship mapping): the planned dates are date only and an entry's start
and end are a date and time. The handler is registered in the form's FormXml (no CLI path for forms yet), and is
published with the table.

**Copy entry** on a schedule entry (`command/copyEntry.ts`) opens a new entry with the same type, the exact start and
end (hours changed by hand included) and the same evaluation, and leaves the person, flags and name empty: pick the
other inspector and save. The copied dates are not empty, so the OnLoad above leaves them as they are. The button has no
enable rule; a user who cannot create entries is stopped by Dataverse when saving.

:::note
A date read from the form in a command or form script is a `Date` of the app's window, not of the script's frame, so
`instanceof Date` is false for it. The scripts test it with `asDate` (`command/entryForm.ts`). Before this,
**Open in calendar** always opened on the current week.
:::

## Days

Dataverse stores the start and end of an entry in UTC. The page turns them into the **Eastern calendar day**
(`America/Toronto`), so every user sees the same day whatever the time zone of their browser. A month shows whole weeks
(Sunday to Saturday), so it also shows days of the neighbouring months; the page loads five more days each side for the
travel bands.

## Warnings

The page checks the entries it has loaded (the flow `schedule-check` will do the same for changes made anywhere else).
Only **evaluation** entries are flagged:

| Warning | When |
|---|---|
| Overlap | Another entry of the same person (not a vacation) touches the days, travel included. Entries of the same evaluation do not count. |
| Vacation or holiday | A vacation of the person, or a holiday, touches the days, travel included. |
| Weekend | A Saturday or a Sunday is among the evaluation days (travel days do not count). |
| Holiday | A holiday is among the evaluation days. |

The flags the flows stored on the entry or the evaluation are shown too. Warnings are shown, never as pop-ups.

## Limits of this version

- There is no settings page: the settings row is edited in the app's own form (a decision, see [Calendar: roles and app
  setup](/docs/internal/nsep/calendar/calendar-setup/)).
- **People** are those who have an entry in what was loaded. The list of users with an NSEP role comes with the roles
  (they do not exist in dev yet; the roles, the site map and the onboarding are in [Calendar: roles and app
  setup](/docs/internal/nsep/calendar/calendar-setup/)). The planner roles of the setting hide the planning controls; only Dataverse privileges refuse
  a write.
- A load asks for at most 1,000 entries; if there are more, the page says so and asks to narrow the period.
- The simulator facts (operator, city, country, level) come with the evaluations: the evaluation read expands its
  simulator ($expand on the lookup, only those columns), so a load asks no extra query and the facts show with the entries. The
  airport of a simulator is not read: it is a list of several lines, not a value a filter can pick.
- The page and the calendar are in English and French (the language switch of the app; `strings.ts`, `strings-plan-fr.ts`
  and the kit's `scheduler/strings.ts`). The French is a first translation with the words the schema already uses
  (alerte, étape, brouillon, jour férié); a French-speaking colleague should read it before go-live. Entry types and
  stages are the labels Dataverse returns in the user's language. Dates follow the language (`fr-CA`).

## For developers

`src/features/schedule/`: `config.ts` (every table, column and stored choice value; `test/unit/schedule-names.test.ts`
checks them against `schema/`), `logic/` (no React: the pure rules - Eastern days, ranges, flags, filters, the simulator facts, the list's groups and the address, colours and calendar
entries, `plan.ts` (what a drag proposes, which drafts count, drafts drawn over the entries), `applyPlan.ts`, `policy.ts`,
`settings.ts`, `created.ts` - and the Dataverse reads and writes: `load.ts`, `drafts.ts`, `apply.ts` (Save), `history.ts`,
`backlogLoad.ts`, `settingsLoad.ts`), `page/` (the React side: `SchedulePage.tsx`, `LayoutSwitch.tsx`, `PlanToolbar.tsx`
and the other components; `page/hooks/` with the state and actions - `useSchedule`, `usePlanning`, `useBacklog`,
`useBacklogPlan`, `useSettings`, `useEntryDialog` and the others; `page/panels/` with the backlog, detail, pending and
history panels; `page/dialogs/` with `EntryDialog.tsx`), `strings.ts`. The calendar itself is the kit's `SchedulerCalendar` ([UI: scheduler & team grid](/docs/tools/libraries/power-kit/ui-scheduler/)).
`command/index.ts` is the command bar entry point (the buttons above).
The page is the web resource `nopspi_schedule_page.html`; the site map entry in the app comes with the app and site map
in Schema as Code.
