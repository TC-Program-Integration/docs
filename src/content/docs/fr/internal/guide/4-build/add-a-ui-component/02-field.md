---
title: "Ajouter un composant UI : 2. Un champ"
sidebar:
  label: "Un champ"
---

> Partie 2 de 2 de [Ajouter un composant UI](/docs/fr/internal/guide/4-build/add-a-ui-component/). **Exemple :** `PhoneField`, un champ de saisie de numéro de téléphone.

Un champ possède un libellé, un indice, un message d'erreur et une valeur. Le libellé, l'indice et l'erreur proviennent de `FieldShell` ; vous ne fournissez que le contrôle. La page conserve le texte tel que saisi, et `digitsOf` le réduit aux chiffres seulement lorsque la valeur est utilisée, de sorte que `(613) 555-0100` est enregistré comme `6135550100`.

**1. Le composant**, `ui/phone-field/PhoneField.tsx` :

```tsx
/**
 * @file PhoneField.tsx
 * @description Un champ de numéro de téléphone. Le formulaire conserve le texte tel que saisi ; digitsOf() ne renvoie
 * que les chiffres, de sorte que "(613) 555-0100" est enregistré comme "6135550100". Libellé, indice et erreur proviennent de FieldShell.
 */

import { controlA11y, FieldShell } from "../field/FieldShell";

/** Les chiffres d'un numéro de téléphone tel que saisi : "(613) 555-0100" → "6135550100". */
export function digitsOf(text: string): string {
  return text.replace(/\D/g, "");
}

/** Les props d'un champ de téléphone. */
export interface PhoneFieldProps {
  id: string;
  label: string;
  value: string;
  required?: boolean;
  hint?: string;
  error?: string;
  onChange: (value: string) => void;
}

/** Un champ de saisie téléphonique à l'intérieur de l'enveloppe partagée FieldShell. */
export function PhoneField({ id, label, value, required, hint, error, onChange }: PhoneFieldProps) {
  return (
    <FieldShell id={id} label={label} required={required} hint={hint} error={error}>
      <input
        id={id}
        type="tel"
        value={value}
        required={required}
        {...controlA11y(id, hint, error)}
        onChange={(event) => {
          onChange(event.target.value);
        }}
      />
    </FieldShell>
  );
}
```

Il n'y a pas de `.css` ici parce que l'apparence du champ provient du fichier partagé `field/field.css`, que `FieldShell` importe. N'ajoutez un `.css` (et ne l'importez) que lorsque le composant a besoin de ses propres règles.

`FieldShell` reçoit `id`, `label`, `required`, `hint` et `error` du champ. `controlA11y` donne au contrôle les attributs `aria-describedby` (l'indice, puis l'erreur) et `aria-invalid` dont un lecteur d'écran a besoin. Le propre `id` du contrôle doit être le même `id`, afin que le libellé pointe vers lui.

**2. Exportez-le** :

```ts
export { digitsOf, PhoneField, type PhoneFieldProps } from "./phone-field/PhoneField";
```

**3. Utilisez-le.** Un composant qui ne fait pas partie des types de champs intégrés est utilisé directement dans la page, avec l'état de la page :

```tsx
const [phone, setPhone] = useState("");
// ...
<PhoneField id="phone" label="Phone" hint="Digits only are saved." value={phone} required onChange={setPhone} />
// dans la charge utile :  [columns.phone]: digitsOf(phone),
```

(Pour en faire un type de champ que `<Field name="phone" />` peut afficher, ajoutez un type de spécification dans `form/types.ts`, un constructeur dans `form/specs.ts` et un `case` dans `form/Field.tsx`. Ne faites cela que lorsque plusieurs pages en ont besoin.)

**4. Testez-le**, dans `test/unit/ui/phone-field.test.tsx` :

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { digitsOf, PhoneField } from "@ui";

describe("PhoneField", () => {
  /** Un champ téléphone avec son propre état, comme le détiendrait une page. */
  function Harness() {
    const [value, setValue] = useState("");
    return <PhoneField id="phone" label="Phone" hint="Digits only are saved." value={value} onChange={setValue} />;
  }

  it("keeps what the user typed, and digitsOf gives the digits", async () => {
    render(<Harness />);
    await userEvent.type(screen.getByRole("textbox", { name: "Phone" }), "(613) 555-0100");
    expect(screen.getByRole("textbox")).toHaveValue("(613) 555-0100");
    expect(screen.getByRole("textbox")).toHaveAccessibleDescription("Digits only are saved.");
    expect(digitsOf("(613) 555-0100")).toBe("6135550100");
    expect(digitsOf("n/a")).toBe("");
  });
});
```

## Un champ qui charge des données

Un champ dont les options proviennent de Dataverse (comme `choice`) est affiché par `SelectField` à partir d'une spécification dont `load()` lit les options. La page les charge une fois et les passe en `options` ; tant qu'elles valent `undefined`, la liste déroulante est désactivée et affiche « Loading... ». Copiez `SelectField.tsx` et le constructeur `choice` dans `form/specs.ts` comme point de départ.

Exécutez ensuite les vérifications dans [les étapes](/docs/fr/internal/guide/4-build/add-a-ui-component/#les-étapes) et ajoutez une ligne à [composants UI](/docs/fr/tools/libraries/power-kit/ui-forms-and-layout/).

**Suivant :** [Construire une fonctionnalité](/docs/fr/internal/guide/4-build/build-a-feature/) · [Référence des composants UI](/docs/fr/tools/libraries/power-kit/ui-forms-and-layout/)

---

**Précédent :** [1. Un composant d'affichage](/docs/fr/internal/guide/4-build/add-a-ui-component/01-display-component/)
