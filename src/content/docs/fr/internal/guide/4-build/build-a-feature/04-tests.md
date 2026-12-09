---
title: "Construire une fonctionnalité : 4. Tests"
sidebar:
  label: "Tests"
---

> Partie 4 de 5 de l'exemple complet dans [Construire une fonctionnalité](/docs/fr/internal/guide/4-build/build-a-feature/).

## 8. Tests

Les tests unitaires (`test/unit/site-visit.test.tsx`) couvrent, dans cet ordre d'importance : les règles, le comportement de la page (ce qui s'affiche, ce qui est refusé, ce qui est écrit) et le chemin d'échec. Les tests de page utilisent React Testing Library : ils effectuent le rendu de la page et l'utilisent comme le ferait un utilisateur.

```tsx
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { Metadata } from "@core";
import { validate } from "../../src/features/site-visit/logic/rules";
import { SiteVisitPage } from "../../src/features/site-visit/page/SiteVisitPage";
import { schema } from "../../src/features/site-visit/schema";
import { Ids, installMockDataverse, type MockDataverse, openWithRecord } from "../helpers/mockDataverse";

const valid = { name: "Hangar 3", visitDate: null, status: 1, cancelReason: "", inspectors: [] };

describe("site-visit rules", () => {
  it("accepts a name and a status alone", () => {
    expect(validate(valid)).toBeNull();
  });

  it("rejects a visit date in the past", () => {
    expect(validate({ ...valid, visitDate: "2020-01-01" }, new Date("2026-10-08"))?.field).toBe("visitDate");
  });

  it("lets a cancelled visit keep a past date", () => {
    expect(validate({ ...valid, status: 3, visitDate: "2020-01-01" }, new Date("2026-10-08"))).toBeNull();
  });
});

describe("site-visit schema", () => {
  beforeEach(() => installMockDataverse());

  it("has the Cancelled option and the inspectors relationship in the mock data", async () => {
    const options = await Metadata.columnOptions("pidev_sitevisit", "pidev_status");
    expect(options.map((option) => Number(option.value))).toContain(3);
    await expect(Metadata.manyToMany(schema.relationships![0].schemaName)).resolves.toBeTruthy();
  });
});

describe("site-visit page", () => {
  let dv: MockDataverse;
  const field = (id: string) => document.getElementById(id) as HTMLInputElement & HTMLSelectElement;
  const save = () => screen.getByRole("button", { name: "Save" });
  const status = () => screen.getByRole("status");

  /** Remplit les champs nécessaires à toute visite. */
  async function fillVisit(user: ReturnType<typeof userEvent.setup>, statusValue: string) {
    await user.type(field("name"), "Hangar 3");
    await user.type(field("visitDate"), "2030-01-01");
    await user.selectOptions(field("visitStatus"), statusValue);
  }

  beforeEach(async () => {
    dv = installMockDataverse();
    openWithRecord("account", Ids.account);
    render(<SiteVisitPage />);
    await waitFor(() => expect(save()).toBeEnabled());
  });

  it("asks for the reason only when the status is Cancelled", async () => {
    const user = userEvent.setup();
    expect(field("cancelReason")).toBeNull();
    await user.selectOptions(field("visitStatus"), "3");
    expect(field("cancelReason")).toBeInTheDocument();
  });

  it("does not save a cancelled visit without a reason", async () => {
    const user = userEvent.setup();
    await fillVisit(user, "3");
    await user.click(save());
    await waitFor(() => expect(field("cancelReason-error")).toHaveTextContent("Enter why it was cancelled."));
    expect(dv.writes()).toEqual([]);
  });

  it("creates the visit linked to the account, then links the inspectors", async () => {
    const user = userEvent.setup();
    await fillVisit(user, "1");
    await user.click(screen.getByRole("checkbox", { name: "Sam Inspector" }));
    await user.click(save());
    await waitFor(() => expect(status()).toHaveTextContent("Saved."));
    expect(dv.writes().map((write) => write.type)).toEqual(["createRecord", "Associate"]);
    expect(dv.writes()[0].payload).toMatchObject({
      pidev_name: "Hangar 3",
      pidev_status: 1,
      "pidev_Account@odata.bind": `/accounts(${Ids.account})`,
    });
  });

  it("deletes the visit again when linking the inspectors fails", async () => {
    const user = userEvent.setup();
    dv.fail({ Associate: "Link failed" });
    await fillVisit(user, "1");
    await user.click(screen.getByRole("checkbox", { name: "Sam Inspector" }));
    await user.click(save());
    await waitFor(() => expect(status()).toHaveTextContent("Nothing was saved"));
    expect(dv.writes().map((write) => write.type)).toEqual(["createRecord", "Associate", "deleteRecord"]);
  });
});
```

- `render(<SiteVisitPage />)` dessine la page dans jsdom ; les tests attendent que Save soit activé, ce qui indique que le chargement est terminé.
- Les contrôles sont repérés ici par leurs identifiants ; `screen.getByRole("checkbox", { name: "Sam Inspector" })` en trouve un selon ce que voit l'utilisateur.
- `userEvent` saisit, clique et sélectionne comme un utilisateur. Tout ce qui modifie l'écran est attendu avec `waitFor` ou `findBy...`.

Le test navigateur (`test/e2e/site-visit.spec.ts`) pilote la vraie page dans un navigateur connecté à l'aperçu, pour le parcours principal :

```ts
import { expect, test } from "@playwright/test";
import { FeaturePage } from "./helpers/featurePage";

/** La page Site visit dans l'aperçu local, sur test/fixtures/mock-data.json. */
test.describe("site-visit", () => {
  let page: FeaturePage;

  test.beforeEach(async ({ page: browserPage }) => {
    page = new FeaturePage(browserPage, "site-visit");
    await page.open({ table: "account", id: "a1000000-0000-0000-0000-000000000001" });
  });

  test("loads the status options from the table metadata", async () => {
    await expect(page.field("visitStatus").locator("option")).toHaveText([
      "Select an option",
      "Planned",
      "Done",
      "Cancelled",
    ]);
  });

  test("asks for the reason only for a cancelled visit", async () => {
    await expect(page.field("cancelReason")).toBeHidden();
    await page.select("visitStatus", "Cancelled");
    await expect(page.field("cancelReason")).toBeVisible();
  });

  test("creates the visit linked to the account", async () => {
    await page.fill("name", "Hangar 3");
    await page.fill("visitDate", "2030-01-01");
    await page.select("visitStatus", "Planned");
    await page.click("save");
    await expect(page.field("status")).toHaveText(/Saved/);
    const [write] = await page.writes();
    expect(write.type).toBe("createRecord");
    expect(write.payload).toMatchObject({
      pidev_name: "Hangar 3",
      "pidev_Account@odata.bind": "/accounts(a1000000-0000-0000-0000-000000000001)",
    });
  });
});
```

Pour en savoir plus sur les tests, y compris le rôle de chaque couche : [tester et vérifier](/docs/fr/internal/guide/4-build/test-and-check/).

---

**Précédent :** [3. Le composant de page et les données simulées](/docs/fr/internal/guide/4-build/build-a-feature/03-page-and-mock-data/) · **Suivant :** [5. Bouton et compilation](/docs/fr/internal/guide/4-build/build-a-feature/05-button-and-build/)
