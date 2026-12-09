import type {
  BadgeTone,
  DayString,
  Language,
  SchedulerEvent,
  SchedulerResource,
} from "@tc-program-integration/power-kit/ui";

export interface DemoTask {
  id: string;
  name: string;
  team: string;
  cost: number;
  status: "Open" | "Done" | "Late";
}

const TEAMS: Record<Language, readonly string[]> = {
  en: ["Sales", "Support", "Finance"],
  fr: ["Ventes", "Soutien", "Finances"],
};

const STATUSES: readonly DemoTask["status"][] = ["Open", "Done", "Late"];

const STATUS_LABELS: Record<Language, Record<DemoTask["status"], string>> = {
  en: { Open: "Open", Done: "Done", Late: "Late" },
  fr: { Open: "Ouverte", Done: "Terminée", Late: "En retard" },
};

export const STATUS_TONES: Record<DemoTask["status"], BadgeTone> = {
  Open: "accent",
  Done: "success",
  Late: "error",
};

export function statusLabel(status: DemoTask["status"], language: Language): string {
  return STATUS_LABELS[language][status];
}

export function demoTasksFor(language: Language): DemoTask[] {
  const prefix = language === "fr" ? "Tâche" : "Task";
  const teams = TEAMS[language];
  return Array.from({ length: 18 }, (_, i) => ({
    id: `C-${String(i + 1).padStart(3, "0")}`,
    name: `${prefix} ${String(i + 1)}`,
    team: teams[i % teams.length],
    cost: ((i * 37) % 90) + 10,
    status: STATUSES[(i * 7) % STATUSES.length],
  }));
}

export const DEMO_TODAY: DayString = "2026-10-14";

export const DEMO_RESOURCES: readonly SchedulerResource[] = [
  { id: "r1", title: "Alex Rivera" },
  { id: "r2", title: "Maya Patel" },
  { id: "r3", title: "Sam Chen" },
];

export const DEMO_EVENTS_EN: readonly SchedulerEvent[] = [
  {
    id: "e1",
    title: "Contoso-1042 Montreal",
    start: "2026-10-12",
    end: "2026-10-16",
    resourceIds: ["r1"],
    kind: "Booking",
    status: "Planned",
    colour: "c1",
    travelBefore: 1,
    travelAfter: 1,
    editable: true,
    pending: false,
    flags: [],
    initials: "AR",
  },
  {
    id: "e2",
    title: "Site inspection",
    start: "2026-10-13",
    end: "2026-10-15",
    resourceIds: ["r2"],
    kind: "Booking",
    status: "Planned",
    colour: "teal",
    travelBefore: 0,
    travelAfter: 0,
    editable: true,
    pending: true,
    flags: ["Overlap"],
    initials: "MP",
  },
  {
    id: "e3",
    title: "Contoso-2018 Ottawa",
    start: "2026-10-19",
    end: "2026-10-22",
    resourceIds: ["r3"],
    kind: "Booking",
    status: "Planned",
    colour: "purple",
    travelBefore: 1,
    travelAfter: 0,
    editable: true,
    pending: false,
    flags: [],
    initials: "SC",
  },
  {
    id: "e4",
    title: "Holiday",
    start: "2026-10-12",
    end: "2026-10-12",
    resourceIds: [],
    kind: "Holiday",
    status: "Statutory",
    colour: "neutral",
    team: true,
    travelBefore: 0,
    travelAfter: 0,
    editable: false,
    pending: false,
    flags: [],
  },
];

export const DEMO_EVENTS_FR: readonly SchedulerEvent[] = DEMO_EVENTS_EN.map((event) => {
  const frTitles: Record<string, string> = {
    e1: "Contoso-1042 Montréal",
    e2: "Inspection sur site",
    e3: "Contoso-2018 Ottawa",
    e4: "Jour férié",
  };
  return {
    ...event,
    title: frTitles[event.id] ?? event.title,
    kind: event.kind === "Holiday" ? "Jour férié" : "Réservation",
    status: event.status === "Statutory" ? "Férié officiel" : "Planifié",
    flags: event.flags.map((f) => (f === "Overlap" ? "Chevauchement" : f)),
  };
});
