import { useMemo, useState } from "react";
import {
  Chart,
  SegmentedControl,
  countBy,
  sumBy,
  useLanguage,
  type ChartType,
} from "@tc-program-integration/power-kit/ui";
import { demoTasksFor, statusLabel } from "./sampleData";

export function ChartsPanel() {
  const { language } = useLanguage();
  const fr = language === "fr";
  const [chartType, setChartType] = useState<ChartType>("bar");

  const tasks = useMemo(
    () => demoTasksFor(language).map((t) => ({ ...t, statusText: statusLabel(t.status, language) })),
    [language],
  );
  const byStatus = useMemo(() => countBy(tasks, "statusText"), [tasks]);
  const byTeam = useMemo(() => sumBy(tasks, "team", (t) => t.cost), [tasks]);
  const statusDatasets = useMemo(() => [{ label: fr ? "Tâches" : "Tasks", data: byStatus.data }], [byStatus, fr]);
  const costDatasets = useMemo(() => [{ label: fr ? "Coût" : "Cost", data: byTeam.data }], [byTeam, fr]);

  const statusTitle = fr ? "Tâches par statut" : "Tasks per status";
  const costTitle = fr ? "Coût par équipe" : "Cost per team";

  return (
    <div className="pk-demo-stack">
      <SegmentedControl
        id="demo-chart-kind"
        label={fr ? "Type de graphique" : "Chart type"}
        showLabel
        value={chartType}
        onChange={setChartType}
        options={[
          { value: "bar", label: fr ? "Barres" : "Bar" },
          { value: "line", label: fr ? "Courbe" : "Line" },
          { value: "doughnut", label: fr ? "Anneau" : "Doughnut" },
        ]}
      />
      <Chart type={chartType} ariaLabel={statusTitle} title={statusTitle} labels={byStatus.labels} datasets={statusDatasets} />
      <Chart type="bar" ariaLabel={costTitle} title={costTitle} labels={byTeam.labels} datasets={costDatasets} />
    </div>
  );
}
