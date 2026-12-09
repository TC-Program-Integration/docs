import { useMemo, useState } from "react";
import {
  Alert,
  BacklogList,
  Legend,
  SchedulerCalendar,
  SegmentedControl,
  TeamGrid,
  addDays,
  useLanguage,
  weekStart,
  type DayChange,
  type DayString,
  type LegendItem,
  type OutsideDrop,
  type OutsideItem,
  type SchedulerEvent,
  type SchedulerView,
} from "@tc-program-integration/power-kit/ui";
import { DEMO_EVENTS_EN, DEMO_EVENTS_FR, DEMO_RESOURCES, DEMO_TODAY } from "./sampleData";

interface BacklogEntry extends OutsideItem {
  id: string;
}

export function SchedulerPanel({ initialSub = "calendar" }: { initialSub?: "calendar" | "team" }) {
  const { language } = useLanguage();
  const fr = language === "fr";
  const [mode, setMode] = useState<"calendar" | "team">(initialSub);
  const [events, setEvents] = useState<readonly SchedulerEvent[]>(DEMO_EVENTS_EN);
  const [view, setView] = useState<SchedulerView>("month");
  const [date, setDate] = useState<DayString>(DEMO_TODAY);
  const [from, setFrom] = useState<DayString>(() => weekStart(DEMO_TODAY));
  const [weeks, setWeeks] = useState(2);
  const [selectedId, setSelectedId] = useState<string>();
  const [draggingItem, setDraggingItem] = useState<BacklogEntry | null>(null);
  const [notice, setNotice] = useState("");

  const localizedEvents = useMemo(() => {
    if (language !== "fr") return events;
    const frMap = new Map(DEMO_EVENTS_FR.map((e) => [e.id, e]));
    return events.map((event) => {
      const match = frMap.get(event.id);
      return match ? { ...event, title: match.title, kind: match.kind, status: match.status, flags: match.flags } : event;
    });
  }, [events, language]);

  const backlog: BacklogEntry[] = [
    { id: "b1", title: fr ? "Contoso-3050 Québec" : "Contoso-3050 Quebec", days: 2 },
    { id: "b2", title: fr ? "Visite technique" : "Technical visit", days: 1 },
  ];

  const legendItems: LegendItem[] = [
    { colour: "c1", label: fr ? "Alex Rivera (principal)" : "Alex Rivera (lead)" },
    { colour: "teal", label: fr ? "Maya Patel" : "Maya Patel" },
    { colour: "purple", label: fr ? "Sam Chen" : "Sam Chen" },
  ];

  const handleMoveOrResize = (change: DayChange) => {
    setEvents((prev) =>
      prev.map((event) =>
        event.id === change.id
          ? {
              ...event,
              start: change.start,
              end: change.end,
              resourceIds:
                change.resourceId === undefined
                  ? event.resourceIds
                  : change.resourceId === null
                    ? []
                    : [change.resourceId],
            }
          : event,
      ),
    );
    setNotice(fr ? `Déplacé ${change.id} au ${change.start} → ${change.end}.` : `Moved ${change.id} to ${change.start} → ${change.end}.`);
  };

  const handleDropOutside = (drop: OutsideDrop) => {
    if (!draggingItem) return;
    const created: SchedulerEvent = {
      id: `d-${Date.now()}`,
      title: draggingItem.title,
      start: drop.start,
      end: addDays(drop.start, Math.max(0, draggingItem.days - 1)),
      resourceIds: drop.resourceId ? [drop.resourceId] : ["r1"],
      kind: "Booking",
      status: "Planned",
      colour: "c1",
      travelBefore: 0,
      travelAfter: 0,
      editable: true,
      pending: true,
      flags: [],
    };
    setEvents((prev) => [...prev, created]);
    setDraggingItem(null);
    setNotice(fr ? `Planifié « ${created.title} » le ${drop.start}.` : `Scheduled "${created.title}" on ${drop.start}.`);
  };

  return (
    <div className="pk-demo-stack">
      <div className="pk-demo-inline">
        <SegmentedControl
          id="demo-scheduler-mode"
          label={fr ? "Vue du planificateur" : "Scheduler view"}
          value={mode}
          onChange={setMode}
          options={[
            { value: "calendar", label: fr ? "Calendrier" : "SchedulerCalendar" },
            { value: "team", label: fr ? "Grille d'équipe" : "TeamGrid" },
          ]}
        />
      </div>

      {notice ? <Alert>{notice}</Alert> : null}

      {mode === "calendar" ? (
        <SchedulerCalendar
          events={localizedEvents}
          resources={DEMO_RESOURCES}
          view={view}
          date={date}
          today={DEMO_TODAY}
          selectedId={selectedId}
          outsideItem={draggingItem}
          onNavigate={setDate}
          onViewChange={setView}
          onSelect={setSelectedId}
          onMove={handleMoveOrResize}
          onResize={handleMoveOrResize}
          onDropFromOutside={handleDropOutside}
        />
      ) : (
        <TeamGrid
          events={localizedEvents}
          resources={DEMO_RESOURCES}
          from={from}
          days={weeks * 7}
          today={DEMO_TODAY}
          selectedId={selectedId}
          outsideItem={draggingItem}
          onNavigate={setFrom}
          onWeeks={setWeeks}
          onSelect={setSelectedId}
          onMove={handleMoveOrResize}
          onResize={handleMoveOrResize}
          onDropFromOutside={handleDropOutside}
        />
      )}

      <BacklogList
        label={fr ? "Éléments à glisser dans le calendrier" : "Unscheduled backlog (drag onto calendar)"}
        items={backlog}
        onDragStart={setDraggingItem}
        onDragEnd={() => {
          setDraggingItem(null);
        }}
      />
      <Legend items={legendItems} />
    </div>
  );
}
