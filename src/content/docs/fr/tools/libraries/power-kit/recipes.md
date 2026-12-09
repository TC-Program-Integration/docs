---
title: "Recettes et modèles"
sidebar:
  label: "Recettes et modèles"
---

> **Pour :** développeurs externes intégrant `@tc-program-integration/power-kit` (`v2.5.1+`) dans un dépôt TypeScript ou React indépendant du socle de départ.

## Recette 1 : Script de commande `@core` autonome (sans React)

Empaquetez un script de barre de commandes appelant `openRecordDialog` et `executeBatch` sans embarquer React :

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

## Recette 2 : Dialogue modal avec choix, lookup Dataverse et `SaveBar`

Chargez `Metadata.columnOptions` et vos enregistrements actifs au montage, puis appelez `ready()` uniquement une fois le chargement réussi (ou `loadFailed(err)` en cas d'échec) :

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

## Recette 3 : Tableau de bord pleine page

Ouvrez une ressource web via `openPage("contoso_dashboard.html")` (avec `../ClientGlobalContext.js.aspx` dans `<head>`) combinant `DataTable`, `Chart`, `Pagination`, `SettingsButton` et `LanguageSwitch` :

```tsx
import { useMemo, useState } from "react";
import { Chart, DataTable, LanguageSwitch, mountPage, Page, Pagination, SettingsButton, countBy, paginate, type Column } from "@tc-program-integration/power-kit/ui";

interface WorkItem { id: string; title: string; stage: string; }

function DashboardPage({ rows }: { rows: readonly WorkItem[] }) {
  const [page, setPage] = useState(1);
  const visible = paginate(rows, 10, page);
  const byStage = useMemo(() => countBy(rows, "stage"), [rows]);
  const datasets = useMemo(() => [{ label: "Éléments", data: byStage.data }], [byStage]);
  const columns: Column<WorkItem>[] = [
    { key: "title", header: "Titre", sortValue: (r) => r.title },
    { key: "stage", header: "Étape", sortValue: (r) => r.stage },
  ];

  return (
    <Page title="Vue des opérations" titleActions={<><LanguageSwitch /><SettingsButton /></>}>
      <Chart type="bar" ariaLabel="Éléments par étape" labels={byStage.labels} datasets={datasets} />
      <DataTable caption="File active" columns={columns} rows={visible} rowKey={(r) => r.id} />
      <Pagination total={rows.length} pageSize={10} page={page} onPage={setPage} />
    </Page>
  );
}

mountPage(<DashboardPage rows={[]} />);
```

## Recette 4 : Projet unilingue (anglais seul ou autre langue)

Chaque propriété `label`, `title` ou `placeholder` accepte soit `{ en, fr }` soit **une simple chaîne `string`** :

- Passez directement des chaînes simples : `text({ id: "topic", label: "Topic", required: true })`, `<Page title="Callbacks" />`.
- Omettez `<LanguageSwitch />` et `<SettingsButton />` (ou passez `<LanguageProvider initial="en">`).
- Si vous ciblez une troisième langue (ex. espagnol), fournissez explicitement `requiredMessage`, `cancelLabel`, `confirmLabel` et `emptyText`.

## Recette 5 : Aperçu navigateur local sans Dataverse

Pour développer localement avec `vite dev` hors Power Apps, injectez un léger bouchon `window.Xrm` sous `import.meta.env.DEV` avant `mountPage()` :

```tsx
if (import.meta.env.DEV && typeof window.Xrm === "undefined") {
  Object.assign(window, {
    Xrm: {
      Utility: {
        getGlobalContext: () => ({
          userSettings: { userId: "00000000-0000-0000-0000-000000000001", userName: "Dev", languageId: 1036, roles: { get: () => [] } },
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

## Recette 6 : Déployer sans XrmToolBox

1. Préfixez de façon cohérente les fichiers générés (`contoso_callback_page.html`, `contoso_callback_page.js`, `contoso_callback_page.css`).
2. Conservez les références relatives `<link rel="stylesheet" href="contoso_callback_page.css" />` et `<script src="contoso_callback_page.js" defer></script>`.
3. Importez-les dans le même dossier/préfixe sous **Power Apps > Solutions** (ou via `pac solution pack` + `pac solution import`), puis cliquez sur **Publier toutes les personnalisations**.
