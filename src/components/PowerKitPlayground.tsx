import { useEffect, useState } from "react";
import {
  LanguageProvider,
  LanguageSwitch,
  Page,
  SegmentedControl,
  SettingsButton,
  setPreferences,
  startPreferences,
  useLanguage,
  type Language,
} from "@tc-program-integration/power-kit/ui";
import { ChartsPanel } from "./playground/ChartsPanel";
import { DataTablePanel } from "./playground/DataTablePanel";
import { DialogsPanel } from "./playground/DialogsPanel";
import { FormPanel } from "./playground/FormPanel";
import { SchedulerPanel } from "./playground/SchedulerPanel";
import "./playground/playground.css";

export type DemoTab = "form" | "table" | "charts" | "dialogs" | "scheduler";

interface PlaygroundMessage {
  type?: string;
  lang?: Language;
  theme?: "light" | "dark";
  contrast?: "standard" | "high";
  strongFocus?: boolean;
  tab?: DemoTab;
}

function readInitialParams() {
  const params = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "");
  const lang: Language = params.get("lang") === "fr" ? "fr" : "en";
  const tabParam = params.get("tab");
  const tab: DemoTab =
    tabParam === "table" || tabParam === "charts" || tabParam === "dialogs" || tabParam === "scheduler"
      ? tabParam
      : "form";
  const theme: "light" | "dark" | undefined =
    params.get("theme") === "dark" ? "dark" : params.get("theme") === "light" ? "light" : undefined;
  const contrast: "standard" | "high" | undefined =
    params.get("contrast") === "high" ? "high" : params.get("contrast") === "normal" ? "standard" : undefined;
  const strongFocus = params.get("focus") === "strong" ? true : params.get("focus") === "normal" ? false : undefined;
  const sub: "calendar" | "team" = params.get("sub") === "team" ? "team" : "calendar";
  const initialModal = params.get("modal") === "open";
  return { lang, tab, theme, contrast, strongFocus, sub, initialModal };
}

function installDemoXrmMock() {
  if (typeof window === "undefined" || typeof (window as { Xrm?: unknown }).Xrm !== "undefined") return;
  Object.assign(window, {
    Xrm: {
      Utility: {
        getGlobalContext: () => ({
          userSettings: {
            userId: "00000000-0000-0000-0000-000000000001",
            userName: "Demo User",
            languageId: 1033,
            roles: { get: () => [] },
          },
          organizationSettings: { uniqueName: "contoso-sandbox" },
          getClientUrl: () => window.location.origin,
        }),
      },
    },
  });
}

function InnerPlayground({
  initialTab,
  initialSub,
  initialModal,
}: {
  initialTab: DemoTab;
  initialSub: "calendar" | "team";
  initialModal: boolean;
}) {
  const { language, setLanguage } = useLanguage();
  const fr = language === "fr";
  const [activeTab, setActiveTab] = useState<DemoTab>(initialTab);

  useEffect(() => {
    const onMessage = (event: MessageEvent<PlaygroundMessage>) => {
      if (event.origin !== window.location.origin || !event.data || event.data.type !== "pk-playground-config") {
        return;
      }
      if (event.data.lang) setLanguage(event.data.lang);
      if (event.data.tab) setActiveTab(event.data.tab);
      const prefPatch: Record<string, unknown> = {};
      if (event.data.theme) prefPatch.theme = event.data.theme;
      if (event.data.contrast) prefPatch.contrast = event.data.contrast;
      if (typeof event.data.strongFocus === "boolean") prefPatch.strongFocus = event.data.strongFocus;
      if (Object.keys(prefPatch).length > 0) {
        setPreferences(prefPatch);
      }
    };
    window.addEventListener("message", onMessage);
    return () => {
      window.removeEventListener("message", onMessage);
    };
  }, [setLanguage]);

  return (
    <div className="pk-demo-shell">
      <Page
        title={{ en: "Contoso Power Kit Showcase", fr: "Vitrine Power Kit Contoso" }}
        titleActions={
          <div className="pk-demo-inline">
            <LanguageSwitch />
            <SettingsButton />
          </div>
        }
      >
        <div className="pk-demo-tabs">
          <SegmentedControl
            id="demo-main-tabs"
            label={fr ? "Section de composants" : "Component group"}
            value={activeTab}
            onChange={setActiveTab}
            options={[
              { value: "form", label: fr ? "Formulaires & SaveBar" : "Form & SaveBar" },
              { value: "table", label: fr ? "Tableaux & Listes" : "DataTable & Lists" },
              { value: "charts", label: fr ? "Graphiques" : "Charts" },
              { value: "dialogs", label: fr ? "Dialogues & Icônes" : "Dialogs & Icons" },
              { value: "scheduler", label: fr ? "Planificateur" : "Scheduler" },
            ]}
          />
        </div>

        {activeTab === "form" ? <FormPanel /> : null}
        {activeTab === "table" ? <DataTablePanel /> : null}
        {activeTab === "charts" ? <ChartsPanel /> : null}
        {activeTab === "dialogs" ? <DialogsPanel initialModal={initialModal} /> : null}
        {activeTab === "scheduler" ? <SchedulerPanel initialSub={initialSub} /> : null}
      </Page>
    </div>
  );
}

export function PowerKitPlayground() {
  const [config] = useState(() => readInitialParams());

  useEffect(() => {
    installDemoXrmMock();
    startPreferences();
    setPreferences({
      theme: config.theme ?? "light",
      contrast: config.contrast ?? "standard",
      strongFocus: config.strongFocus ?? false,
    });
  }, [config]);

  return (
    <LanguageProvider initial={config.lang}>
      <InnerPlayground
        initialTab={config.tab}
        initialSub={config.sub}
        initialModal={config.initialModal}
      />
    </LanguageProvider>
  );
}
