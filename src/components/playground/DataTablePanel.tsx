import { useState } from "react";
import {
  Badge,
  DataTable,
  DescriptionList,
  ItemList,
  Pagination,
  Section,
  paginate,
  useLanguage,
  type Column,
  type ListItem,
} from "@tc-program-integration/power-kit/ui";
import { STATUS_TONES, demoTasksFor, statusLabel, type DemoTask } from "./sampleData";

const PAGE_SIZE = 6;

export function DataTablePanel() {
  const { language } = useLanguage();
  const fr = language === "fr";
  const [page, setPage] = useState(1);
  const [selectedTable, setSelectedTable] = useState<string[]>(["C-001"]);
  const [selectedList, setSelectedList] = useState<string[]>([]);
  const [openedId, setOpenedId] = useState("");

  const allTasks = demoTasksFor(language);
  const pagedTasks = paginate(allTasks, PAGE_SIZE, page);

  const columns: Column<DemoTask>[] = [
    { key: "name", header: fr ? "Tâche" : "Task", sortValue: (t) => t.name },
    { key: "team", header: fr ? "Équipe" : "Team", sortValue: (t) => t.team },
    {
      key: "cost",
      header: fr ? "Coût" : "Cost",
      align: "right",
      sortValue: (t) => t.cost,
      render: (t) => (fr ? `${t.cost} $` : `$${t.cost}`),
    },
    {
      key: "status",
      header: fr ? "Statut" : "Status",
      sortValue: (t) => statusLabel(t.status, language),
      render: (t) => <Badge tone={STATUS_TONES[t.status]}>{statusLabel(t.status, language)}</Badge>,
    },
  ];

  const listItems: ListItem[] = pagedTasks.slice(0, 4).map((t) => ({
    id: t.id,
    primary: t.name,
    secondary: `${t.team} · ${t.id}`,
    badge: <Badge tone={STATUS_TONES[t.status]}>{statusLabel(t.status, language)}</Badge>,
  }));

  return (
    <div className="pk-demo-stack">
      <p className="pk-demo-note">
        {fr
          ? "Passez l'aperçu à Mobile (390 px) ci-dessus pour voir DataTable se transformer automatiquement en cartes."
          : "Switch the viewport preset above to Mobile (390px) to see DataTable automatically morph into stacked cards."}
      </p>
      <DataTable
        caption={fr ? "Tâches Contoso" : "Contoso tasks"}
        columns={columns}
        rows={pagedTasks}
        rowKey={(t) => t.id}
        selectable
        selected={selectedTable}
        onSelect={setSelectedTable}
      />
      <Pagination total={allTasks.length} pageSize={PAGE_SIZE} page={page} onPage={setPage} />
      <Section title={fr ? "Liste et fiche descriptive" : "ItemList & DescriptionList"}>
        <ItemList
          label={fr ? "Sélection rapide" : "Quick selection"}
          items={listItems}
          selection="multiple"
          selected={selectedList}
          onSelect={setSelectedList}
          onOpen={setOpenedId}
        />
        <DescriptionList
          columns={2}
          items={[
            { label: fr ? "Lignes sélectionnées" : "Table selection", value: selectedTable.join(", ") || "-" },
            { label: fr ? "Dernier élément ouvert" : "Last opened item", value: openedId || "-" },
          ]}
        />
      </Section>
    </div>
  );
}
