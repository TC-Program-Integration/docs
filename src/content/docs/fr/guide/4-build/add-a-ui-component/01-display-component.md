---
title: "Ajouter un composant UI : 1. Un composant d'affichage"
sidebar:
  label: "Un composant d'affichage"
---

> Partie 1 de 2 de [Ajouter un composant UI](/docs/fr/guide/4-build/add-a-ui-component/). **Exemple :** `Notice`, un message mis en évidence à placer au-dessus ou entre des champs.

**1. L'apparence**, `packages/power-kit/ui/notice/notice.css` :

```css
.pp-notice {
  display: flex;
  gap: 8px;
  padding: 8px 12px;
  border-left: 4px solid var(--pp-accent);
  background: color-mix(in srgb, var(--pp-accent) 8%, var(--pp-surface));
  color: var(--pp-text);
}
.pp-notice.pp-warning {
  border-left-color: var(--pp-error);
  background: color-mix(in srgb, var(--pp-error) 8%, var(--pp-surface));
}
```

**2. Le composant**, `packages/power-kit/ui/notice/Notice.tsx` :

```tsx
/**
 * @file Notice.tsx
 * @description Un message mis en évidence au-dessus ou entre des champs.
 */

import type { ReactNode } from "react";
import "../tokens.css";
import "./notice.css";

/** Les props d'un avis. */
export interface NoticeProps {
  title: string;
  /** L'apparence rouge ; par défaut, l'apparence bleue informative. */
  warning?: boolean;
  children: ReactNode;
}

/** Une boîte de message avec un titre en gras et le message passé dans children. */
export function Notice({ title, warning, children }: NoticeProps) {
  return (
    <div className={warning ? "pp-notice pp-warning" : "pp-notice"} role="status">
      <strong>{title}</strong>
      <span>{children}</span>
    </div>
  );
}
```

Trois choses à retenir : le `.tsx` importe le `.css` (c'est ainsi que la compilation sait qu'il faut l'inclure), les props forment une interface exportée et documentée, et le message est passé dans `children`, de sorte qu'il peut contenir plus que du texte.

**3. Exportez-le**, dans `packages/power-kit/ui/index.ts` :

```ts
export { Notice, type NoticeProps } from "./notice/Notice";
```

**4. Utilisez-le** dans une page, partout où irait une section ou une ligne :

```tsx
<Notice title="Heads up">Offices are closed on Monday.</Notice>
```

**5. Testez-le**, dans `test/unit/ui/notice.test.tsx` :

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Notice } from "@ui";

describe("Notice", () => {
  it("shows a title and a message, red when it is a warning", () => {
    const { rerender } = render(<Notice title="Heads up">Offices are closed on Monday.</Notice>);
    expect(screen.getByRole("status")).toHaveTextContent("Heads upOffices are closed on Monday.");
    expect(screen.getByRole("status")).not.toHaveClass("pp-warning");
    rerender(
      <Notice title="Stop" warning>
        This cannot be undone.
      </Notice>,
    );
    expect(screen.getByRole("status")).toHaveClass("pp-warning");
  });
});
```

**6. Documentez-le** : ajoutez une ligne à [composants UI](/docs/fr/guide/8-reference/web-resources/ui-components/).

---

**Précédent :** [Ajouter un composant UI](/docs/fr/guide/4-build/add-a-ui-component/) · **Suivant :** [2. Un champ](/docs/fr/guide/4-build/add-a-ui-component/02-field/)
