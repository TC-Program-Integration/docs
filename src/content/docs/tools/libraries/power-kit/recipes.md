---
title: "Recipes & patterns"
sidebar:
  label: "Recipes & patterns"
---

> **For:** external developers adopting `@tc-program-integration/power-kit` (`v2.5.1+`) in any standalone TypeScript or React repository.

## Recipe 1: Standalone `@core` command script (zero React)

Bundle a lightweight ribbon / command-bar library calling `openRecordDialog` and `executeBatch` without installing or bundling React:

```ts
import {
  currentUserHasRole,
  executeBatch,
  openRecordDialog,
} from "@tc-program-integration/power-kit/core";

export function canReview(): boolean {
  return currentUserHasRole("System Administrator", "Case Reviewer");
}

export async function openReviewDialog(formContext: Xrm.FormContext): Promise<void> {
  await openRecordDialog(formContext, "contoso_review_page.html", {
    title: { en: "Quick review", fr: "Revue rapide" },
    width: 55,
    height: 70,
  });
}

export async function closeTasks(ids: readonly string[]): Promise<void> {
  await executeBatch(
    ids.map((id) => ({
      kind: "update",
      table: "task",
      id,
      payload: { statecode: 1, statuscode: 5 },
    })),
  );
}
```

## Recipe 2: Modal dialog form with Dataverse choices, lookups & `SaveBar`

Fetch `Metadata.columnOptions` and active lookup records asynchronously on mount, then call `ready()` only once initial metadata finishes loading (calling `loadFailed(err)` if metadata throws):

```tsx
import { useEffect, useState } from "react";
import { createThen, openRecord, readSourceRecord } from "@tc-program-integration/power-kit/core";
import {
  Field,
  FormContext,
  Page,
  SaveBar,
  checkRequired,
  choice,
  emptyValue,
  focusField,
  lookup,
  mountPage,
  parseChoice,
  parseId,
  text,
  useLanguage,
  useSaveBar,
  useUiStrings,
  type FieldValue,
  type Option,
} from "@tc-program-integration/power-kit/ui";

const specs = {
  topic: text({ id: "topic", label: { en: "Topic", fr: "Sujet" }, required: true }),
  priority: choice({ id: "priority", label: { en: "Priority", fr: "Priorité" }, table: "contoso_case", column: "contoso_priority", required: true }),
  owner: lookup({ id: "owner", label: { en: "Owner", fr: "Responsable" }, table: "systemuser" }),
};

function EscalateDialog() {
  const { language } = useLanguage();
  const strings = useUiStrings();
  const [values, setValues] = useState<Record<string, FieldValue>>({
    topic: emptyValue(specs.topic),
    priority: emptyValue(specs.priority),
    owner: emptyValue(specs.owner),
  });
  const [options, setOptions] = useState<Partial<Record<string, Option[]>>>({});
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});

  const bar = useSaveBar(async () => {
    const check = checkRequired(specs, values, () => true, strings);
    if (check.first) {
      setErrors(check.errors);
      focusField(specs[check.first]);
      return false;
    }
    const source = readSourceRecord();
    const id = await createThen(
      "contoso_escalation",
      {
        contoso_topic: String(values.topic).trim(),
        contoso_priority: parseChoice(String(values.priority)),
        "contoso_CaseId@odata.bind": `/incidents(${source.id})`,
        ...(parseId(String(values.owner)) ? { "ownerid@odata.bind": `/systemusers(${parseId(String(values.owner))})` } : {}),
      },
      async () => {},
    );
    return {
      message: { en: "Escalation logged.", fr: "Escalade enregistrée." },
      open: () => openRecord("contoso_escalation", id),
    };
  });

  const { ready, loadFailed } = bar;
  useEffect(() => {
    Promise.all([specs.priority.load(language), specs.owner.load(language)])
      .then(([priority, owner]) => {
        setOptions({ priority, owner });
        ready();
      })
      .catch(loadFailed);
  }, [language, ready, loadFailed]);

  return (
    <FormContext.Provider
      value={{
        specs,
        values,
        errors,
        options,
        locked: {},
        isVisible: () => true,
        change: (name, value) => {
          setValues((p) => ({ ...p, [name]: value }));
          setErrors((p) => ({ ...p, [name]: undefined }));
        },
      }}
    >
      <Page title={{ en: "Escalate case", fr: "Escalader le dossier" }}>
        <Field name="topic" />
        <Field name="priority" />
        <Field name="owner" />
        <SaveBar bar={bar} />
      </Page>
    </FormContext.Provider>
  );
}

mountPage(<EscalateDialog />);
```

## Recipe 3: Full-page standalone Dataverse dashboard

Open a web resource via `openPage("contoso_dashboard.html")` (including `../ClientGlobalContext.js.aspx` in `<head>`) and combine `DataTable`, `Chart`, `Pagination`, `SettingsButton`, and `LanguageSwitch`:

```tsx
import { useMemo, useState } from "react";
import { Chart, DataTable, LanguageSwitch, mountPage, Page, Pagination, SettingsButton, countBy, paginate, type Column } from "@tc-program-integration/power-kit/ui";

interface WorkItem { id: string; title: string; stage: string; }

function DashboardPage({ rows }: { rows: readonly WorkItem[] }) {
  const [page, setPage] = useState(1);
  const visible = paginate(rows, 10, page);
  const byStage = useMemo(() => countBy(rows, "stage"), [rows]);
  const datasets = useMemo(() => [{ label: "Items", data: byStage.data }], [byStage]);
  const columns: Column<WorkItem>[] = [
    { key: "title", header: "Title", sortValue: (r) => r.title },
    { key: "stage", header: "Stage", sortValue: (r) => r.stage },
  ];

  return (
    <Page title="Operations overview" titleActions={<><LanguageSwitch /><SettingsButton /></>}>
      <Chart type="bar" ariaLabel="Work items by stage" labels={byStage.labels} datasets={datasets} />
      <DataTable caption="Active queue" columns={columns} rows={visible} rowKey={(r) => r.id} />
      <Pagination total={rows.length} pageSize={10} page={page} onPage={setPage} />
    </Page>
  );
}

mountPage(<DashboardPage rows={[]} />);
```

## Recipe 4: Using `power-kit` in an English-only (or custom-locale) project

Every `label`, `title`, and `placeholder` prop accepts either `{ en, fr }` **or a plain `string`**. If your app is single-language:

- Pass plain strings to `text({ id: "topic", label: "Topic", required: true })`, `<Page title="Callbacks" />`, and `useSaveBar(...)` (`{ message: "Saved." }`).
- Omit `<LanguageSwitch />` and `<SettingsButton />` (or pass `<LanguageProvider initial="en">` manually if mounting custom sub-trees without `mountPage`).
- Note that built-in kit validation fallbacks (`uiStrings.en` / `uiStrings.fr`) switch solely between `"en"` and `"fr"`; supply explicit `requiredMessage`, `cancelLabel`, `confirmLabel`, or `emptyText` props when targeting a third locale such as Spanish or German.

## Recipe 5: Local browser preview without a live Dataverse org

External teams running `vite dev` locally outside Power Apps can inject a lightweight `window.Xrm` mock behind `import.meta.env.DEV` before calling `mountPage()`:

```tsx
if (import.meta.env.DEV && typeof window.Xrm === "undefined") {
  Object.assign(window, {
    Xrm: {
      Utility: {
        getGlobalContext: () => ({
          userSettings: { userId: "00000000-0000-0000-0000-000000000001", userName: "Dev User", languageId: 1033, roles: { get: () => [] } },
          organizationSettings: { uniqueName: "local-dev" },
          getClientUrl: () => "http://localhost:5173",
        }),
        getEntityMetadata: async () => ({ EntitySetName: "contoso_callbacks", PrimaryIdAttribute: "contoso_callbackid", PrimaryNameAttribute: "contoso_topic" }),
        retrieveMultipleRecords: async () => ({ entities: [] }),
      },
      Navigation: { openAlertDialog: async (d: { text: string }) => alert(d.text), openErrorDialog: async (e: { message: string }) => console.error(e) },
      WebApi: {
        createRecord: async () => ({ id: crypto.randomUUID(), entityType: "contoso_callback" }),
        retrieveMultipleRecords: async () => ({ entities: [] }),
      },
    },
  });
}
```

## Recipe 6: Deploying bundled web resources without XrmToolBox

1. Configure your solution prefix consistently on every output file (`contoso_callback_page.html`, `contoso_callback_page.js`, `contoso_callback_page.css`).
2. Keep `<link rel="stylesheet" href="contoso_callback_page.css" />` and `<script src="contoso_callback_page.js" defer></script>` relative to `contoso_callback_page.html`.
3. Upload all built files inside the same folder/prefix in Power Apps **Solutions** (or include them inside an unpacked solution's `WebResources/` directory and deploy via `pac solution pack` + `pac solution import`), then click **Publish all customizations**.
