---
title: "Tester et vérifier : écrire des tests"
sidebar:
  label: "Écrire des tests"
---

> Partie 1 de 2 de [Tester et vérifier](/docs/fr/internal/guide/4-build/test-and-check/). **Pour :** écrire les tests d'une fonctionnalité ou d'une modification du noyau. **Résultat :** des tests qui s'exécutent hors ligne en quelques secondes.

Chaque fonctionnalité générée possède déjà des tests unitaires et navigateur. Modifiez-les en même temps que la fonctionnalité. L'[exemple complet](/docs/fr/internal/guide/4-build/build-a-feature/04-tests/) en montre une série complète ; les courts exemples ci-dessous utilisent la fonctionnalité `quick-task` du projet.

## 1. Tester les règles

Fonctions pures, sans mise en place :

```ts
it("rejects a due date in the past", () => {
  expect(validate({ ...valid, dueDate: "2020-01-01" }, new Date("2026-10-08")))
    .toEqual({ field: "dueDate", message: "The due date cannot be in the past." });
});
```

Passez « aujourd'hui » en argument au lieu de lire l'horloge, afin que le test ne devienne jamais périmé.

## 2. Tester l'état et la page sur le simulateur

Une page qui dépasse les besoins de `useState` place ses changements d'état dans une fonction simple, un réducteur dans `formState.ts` (voir [fichiers de fonctionnalité](/docs/fr/internal/guide/8-reference/web-resources/feature-files/)). Testez-le comme les règles à la section 1 : appelez-le avec un état et une action, puis vérifiez le nouvel état. Il n'a besoin d'aucun React.

La page est testée en effectuant son rendu et en l'utilisant comme le ferait un utilisateur, avec [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/) et `userEvent` :

```tsx
const dv = installMockDataverse();                    // Xrm sur test/fixtures/mock-data.json
openWithRecord("account", Ids.account);               // comme si elle était ouverte depuis cet enregistrement
render(<QuickTaskPage />);                            // React l'affiche dans jsdom
await waitFor(() => expect(screen.getByRole("button", { name: "Save" })).toBeEnabled());   // chargée

const user = userEvent.setup();
await user.type(document.getElementById("subject")!, "Call back");
await user.click(screen.getByRole("button", { name: "Save" }));
await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Saved."));

expect(dv.writes()).toEqual([
  expect.objectContaining({ type: "createRecord", table: "task", payload: expect.objectContaining({ subject: "Call back" }) }),
]);
```

Couvrez, pour chaque page :

- elle se charge (Save activé, options présentes) ;
- un champ obligatoire ou une règle bloque l'enregistrement, avec le message sous le champ (`#<id>-error`) et aucune écriture ;
- un enregistrement valide écrit la charge utile attendue ;
- une écriture qui échoue affiche l'erreur et permet à l'utilisateur de réessayer : `dv.fail({ createRecord: "Network error" })`.

Habitudes qui gardent les tests React stables :

| À faire | Pourquoi |
|---|---|
| Attendez ce que l'utilisateur attend : `await screen.findBy...`, `await waitFor(() => expect(...))` | la page se charge et enregistre de façon asynchrone ; une vérification faite trop tôt voit l'ancien écran |
| Repérez les contrôles par rôle et nom (`getByRole("combobox", { name: "Status" })`) quand le libellé est simple ; par identifiant (`document.getElementById("visitStatus")`) quand le libellé comporte un symbole | le test échoue alors dans les mêmes cas où un utilisateur ne trouverait pas non plus le contrôle |
| `await user.click(...)`, jamais `fireEvent` | `userEvent` déclenche les mêmes événements qu'un navigateur (`focus`, `input`, `change`) |
| Effectuez le rendu dans `<StrictMode>` dans au moins un test | il exécute les effets deux fois, ce qui repère les effets qui ne peuvent pas être répétés sans risque |
| Ne testez pas React lui-même (qu'un changement d'état redessine l'écran) | testez ce que l'utilisateur voit et ce qui est écrit |

Modifiez les données pour un seul test avec `installMockDataverse((data) => { ... })`.
Tous les assistants : [Dataverse simulé](/docs/fr/internal/guide/8-reference/web-resources/mock-dataverse/#fonctions-daide-aux-tests-unitaires).
`test/setup.ts` démonte ce qu'un test a affiché, de sorte que chaque test démarre sur une page vide.

## 3. Tester le parcours principal dans le navigateur

```ts
const page = new FeaturePage(browserPage, "quick-task");
await page.open({ table: "account", id: "a1000000-0000-0000-0000-000000000001" });   // attend que Save soit activé
await page.fill("subject", "Call back");
await page.select("priority", "High");
await page.click("save");
await expect(page.field("status")).toHaveText(/Saved/);
expect(await page.writes()).toHaveLength(1);
```

Limitez les tests navigateur aux parcours qu'emprunte un utilisateur ; les cas limites appartiennent aux tests unitaires, qui sont plus rapides. En cas d'échec, `test/.results/` contient une capture d'écran et une trace (`pnpm exec playwright show-trace <trace.zip>`), et `test/.report/index.html` le rapport.

## 4. Décrire ce que Dataverse doit posséder

`schema.ts` liste les tables, colonnes, choix, enregistrements et relations sur lesquels s'appuie la fonctionnalité ([format](/docs/fr/internal/guide/8-reference/web-resources/feature-files/#schemats)). Gardez-le en phase avec `config.ts` ; `pnpm test:dataverse` le vérifie par rapport à un environnement réel ([lire des données réelles](/docs/fr/internal/guide/4-build/read-real-data/#3-continuer-à-vérifier-avec-pnpm-testdataverse)).

## 5. Lorsque vous corrigez un bogue

Écrivez d'abord le test qui échoue à cause du bogue, puis corrigez le code. Ne désactivez et ne supprimez jamais un test qui échoue pour obtenir un résultat vert.

## 6. Couverture

`pnpm test:coverage` exécute les tests unitaires avec couverture et échoue lorsqu'elle descend sous le seuil défini dans `vitest.config.mts` (instructions et lignes 90 %, fonctions 90 %, branches 85 %). Tout nouveau code s'accompagne de tests ; lorsque la couverture augmente, relevez le seuil. Après une exécution, `test/.coverage/index.html` indique quelles lignes et branches aucun test n'a atteintes.

---

**Précédent :** [Tester et vérifier](/docs/fr/internal/guide/4-build/test-and-check/) · **Suivant :** [2. Les vérifications](/docs/fr/internal/guide/4-build/test-and-check/02-the-checks/)
