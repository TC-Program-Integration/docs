---
title: "Your first feature: 3. Test it and build the component"
sidebar:
  label: "Test it and build the component"
---

> Part 3 of 6 of [Your first feature](/docs/internal/guide/3-first-feature/first-feature/). Steps 5 and 6.

## Step 5. Tests

The scaffold created `test/unit/callback-request.test.tsx` and `test/e2e/callback-request.spec.ts`
for a task. Rewrite them for a callback request, keeping the French language-switch test.
[Write tests](/docs/internal/guide/4-build/test-and-check/01-write-tests/) explains the tools.

Because every test file must stay at or below the [175-line limit](/docs/internal/guide/8-reference/project/conventions/)
(and the scaffold starts near 150 lines), split the rule tests into
`test/unit/callback-request-rules.test.ts` and keep the schema, page and command tests in
`test/unit/callback-request.test.tsx`. `pnpm first-feature:check` adds up tests across all
`test/unit/callback-request*.test.ts(x)` files (excluding `callback-request-char-counter.test.tsx`).

**Rules, tested directly** (in `test/unit/callback-request-rules.test.ts`, no page, no mock): one test per line, named as a sentence.

| Test | Why it matters |
|---|---|
| a topic of 100 characters is accepted, 101 is not | the boundary, both sides |
| today is accepted as the preferred date, yesterday is not | pass `today` in; never depend on the real clock |
| an Urgent request without a phone is rejected, with a valid phone it is accepted | rule 3 |
| other priorities do not ask for a phone | rule 4 |
| a phone with 6 digits is rejected, with 7 accepted; letters are rejected | the phone check alone |
| notes of 500 characters are accepted, 501 are not | the boundary |

**The page, with the mock Dataverse** (`render`, `userEvent`): the helpers are described in
[Mock Dataverse](/docs/internal/guide/8-reference/web-resources/mock-dataverse/).

| Test | Proves |
|---|---|
| saving without a topic shows "Enter topic." and writes nothing | the required check, no write |
| the phone field appears for Urgent and disappears for another priority | `isVisible` |
| Urgent without a phone shows the phone message | a hidden-then-shown field is required |
| notes over 500 characters turn the counter red and block saving | the component and the rule together |
| a valid request creates the record, with your column names and the contact link | the payload |
| when the create call fails, the error shows and Save works again | rule 7 |

**One browser test** in `test/e2e/callback-request.spec.ts`: open the page from a contact, choose
*Urgent*, fill the topic and phone, save, and read the payload from `page.writes()`. Delete the
scaffold's other tests or rewrite them. `pnpm test:e2e` runs it (it uses Microsoft Edge).

**A test that cannot fail is not a test.** After writing one, break the code on purpose (change `100`
to `101`) and check that the test goes red; then put it back.

## Step 6. The `CharCounter` component

Follow [Add a UI component](/docs/internal/guide/4-build/add-a-ui-component/), which builds two other components step by
step. Yours:

1. `src/features/callback-request/page/char-counter/char-counter.css`: the look. Class names start with `pp-`, colours come from
   `var(--pp-*)`. Muted text normally; the error colour when over the limit.
2. `src/features/callback-request/page/char-counter/CharCounter.tsx`: documented `CharCounterProps`
   with `value: string` and `max: number`. Shows `5 / 500`; over the limit it reads `useLanguage()`
   from `@ui` and adds ` (too long)` in English or ` (trop long)` in French, with the
   over-the-limit style. It announces the change to screen readers (`aria-live="polite"`).
3. Import its stylesheet in it (`import "./char-counter.css";`), as the kit's components do.
4. Use it in the page under the notes field: `<CharCounter value=... max=... />`. The limit is the
   same number the rule uses: export it from `rules.ts` instead of writing 500 twice.
5. `test/unit/callback-request-char-counter.test.tsx`: shows the length and the limit; plain at
   exactly the limit; red and `"too long"` in English (or `"trop long"` in French) one character
   over.

A component only this feature uses stays in the feature. One that several projects need goes to the shared UI kit,
in the [power-kit repository](https://github.com/TC-Program-Integration/power-kit)
([Add a UI component](/docs/internal/guide/4-build/add-a-ui-component/)).

What the component and its test look like (the names are the ones this step gives):

```tsx
import { useLanguage } from "@ui";
import "./char-counter.css";

/** Props for {@link CharCounter}. */
export interface CharCounterProps {
  /** Current text value being counted. */
  value: string;
  /** Maximum allowed length before the counter warns. */
  max: number;
}

/** A character count under a text field: "5 / 500", and "too long" / "trop long" over the limit. */
export function CharCounter({ value, max }: CharCounterProps) {
  const { language } = useLanguage();
  const over = value.length > max;
  const warning = language === "fr" ? " (trop long)" : " (too long)";
  return (
    <p className={over ? "pp-charcount pp-over" : "pp-charcount"} aria-live="polite">
      {value.length} / {max}
      {over ? warning : ""}
    </p>
  );
}
```

```tsx
// test/unit/callback-request-char-counter.test.tsx
import { render, screen } from "@testing-library/react";
import { LanguageProvider } from "@ui";
import { CharCounter } from "../../src/features/callback-request/page/char-counter/CharCounter";

it("is red and says 'too long' one character over the limit", () => {
  const { container } = render(<CharCounter value={"x".repeat(501)} max={500} />);
  expect(container.querySelector(".pp-over")).not.toBeNull();
  expect(screen.getByText(/too long/)).toBeInTheDocument();
});

it("shows the French warning when language is French", () => {
  render(
    <LanguageProvider initial="fr">
      <CharCounter value={"x".repeat(501)} max={500} />
    </LanguageProvider>,
  );
  expect(screen.getByText(/trop long/)).toBeInTheDocument();
});

it("is plain at exactly the limit", () => {
  const { container } = render(<CharCounter value={"x".repeat(500)} max={500} />);
  expect(container.querySelector(".pp-over")).toBeNull();
});
```

The boundary tests prove the rule. Change `>` to `>=` in the component on purpose: the "plain at exactly the limit" test must go red. Put it back.

`pnpm lint` enforces the conventions (a doc comment on every export, no inline `style`, no HTML in
strings). Fix what it reports; the messages say what to do.

**Next:** [The alert flow](/docs/internal/guide/3-first-feature/first-feature/04-alert-flow/).

---

**Previous:** [2. Build it](/docs/internal/guide/3-first-feature/first-feature/02-build/)
