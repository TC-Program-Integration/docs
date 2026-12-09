---
title: "Construire une fonctionnalité : 2. Règles, champs et assistants de la page"
sidebar:
  label: "Règles, champs et assistants de la page"
---

> Partie 2 de 5 de l'exemple complet dans [Construire une fonctionnalité](/docs/fr/internal/guide/4-build/build-a-feature/).

## 4. Les règles : `logic/rules.ts`

La validation qui n'a besoin ni d'écran ni de Dataverse est une fonction pure, ce qui permet de la tester directement.

```ts
/**
 * @file rules.ts
 * @description Les valeurs et la validation du formulaire Site visit. Fonctions pures sans accès à React,
 * au DOM ni à Dataverse, afin d'être testées directement. Les champs obligatoires sont vérifiés par la
 * page (checkRequired) ; voici les autres règles.
 */

import { SiteVisitConfig as Config } from "../config";

/** Les valeurs recueillies par le formulaire Site visit. */
export interface SiteVisitValues {
  name: string;
  /** aaaa-mm-jj, ou null lorsqu'elle n'est pas définie. */
  visitDate: string | null;
  /** Une valeur d'option de statut, ou null lorsqu'elle n'est pas choisie. */
  status: number | null;
  cancelReason: string;
  /** Identifiants d'utilisateurs système. */
  inspectors: string[];
}

/** Une règle qui a échoué, et le champ sur lequel l'afficher. */
export interface Problem {
  field: "name" | "visitDate" | "cancelReason";
  message: string;
}

/** Vrai lorsque le formulaire doit demander pourquoi la visite a été annulée. */
export function needsReason(status: number | null): boolean {
  return status === Config.statusCancelled;
}

/** Retourne le premier problème relevé dans les valeurs, ou null lorsqu'elles peuvent être enregistrées. */
export function validate(values: SiteVisitValues, today: Date = new Date()): Problem | null {
  if (values.name.length > 100) return { field: "name", message: "The name must be 100 characters or fewer." };
  if (!needsReason(values.status) && values.visitDate && values.visitDate < today.toISOString().slice(0, 10)) {
    return { field: "visitDate", message: "The visit date cannot be in the past." };
  }
  return null;
}
```

Les champs obligatoires ne sont pas ici : `checkRequired` les gère à partir des spécifications de l'étape suivante.

## 5. Les champs : `page/fields.ts`

Chaque champ est décrit une seule fois, sous forme de données. La page l'affiche par son nom et la vérification des champs obligatoires lit la même description.

```ts
/**
 * @file fields.ts
 * @description Les champs du formulaire Site visit sous forme de données. La page les affiche par nom
 * (<Field name="..." />) et la vérification des champs obligatoires lit les mêmes spécifications.
 */

import { checkboxes, choice, date, text } from "@ui";
import { SiteVisitConfig as Config } from "../config";

const { table, columns } = Config.target;

export const fieldSpecs = {
  name: text({ id: "name", label: "Visit name", required: true, maxLength: 100 }),
  visitDate: date({ id: "visitDate", label: "Visit date", required: true }),
  status: choice({ id: "visitStatus", label: "Status", table, column: columns.status, required: true }),
  // Demandé uniquement pour une visite annulée : obligatoire, mais masqué jusque-là.
  cancelReason: text({
    id: "cancelReason",
    label: "Why was it cancelled?",
    rows: 3,
    required: true,
    requiredMessage: "Enter why it was cancelled.",
  }),
  inspectors: checkboxes({
    id: "inspectors",
    label: "Inspectors",
    hint: "Select everyone who takes part.",
    table: Config.inspectors.table,
  }),
};

/** Le nom d'un champ du formulaire. */
export type FieldName = keyof typeof fieldSpecs;
```

- La clé (`name`, `visitDate`...) est la façon dont le reste du code désigne le champ ; `id` est l'identifiant HTML, utilisé par les tests et les messages d'erreur.
- **Les identifiants doivent être uniques sur la page**, et quatre sont déjà réservés par le kit lui-même : `status`, `save`, `openRecord` et `fillTestData`. C'est pourquoi le *champ* statut porte ici l'identifiant `visitStatus`.
- `cancelReason` a `required: true`. Il n'est demandé que pour une visite annulée, ce que décide la page (étape suivante) : un champ qui n'est pas affiché n'est pas obligatoire.

## 6. La page : `page/SiteVisitPage.tsx`

```tsx
/**
 * @file SiteVisitPage.tsx
 * @description La page Site visit : dessine le formulaire avec le kit UI, le valide et enregistre la
 * visite avec ses inspecteurs. Les champs sont dans fields.ts, les noms Dataverse dans config.ts, les règles dans rules.ts.
 */

import { useEffect, useState } from "react";
import { associate, createThen, Metadata, openRecord, readSourceRecord, type SourceRecord } from "@core";
import {
  checkRequired,
  emptyValue,
  Field,
  type FieldValue,
  focusField,
  FormContext,
  type Option,
  Page,
  parseChoice,
  parseDate,
  Row,
  SaveBar,
  type SaveResult,
  Section,
  TestDataBox,
  useSaveBar,
} from "@ui";
import { SiteVisitConfig as Config } from "../config";
import { needsReason, type SiteVisitValues, validate } from "../logic/rules";
import { type FieldName, fieldSpecs } from "./fields";

const { table, columns } = Config.target;
const names = Object.keys(fieldSpecs) as FieldName[];

/** Lit le formulaire pour produire les valeurs utilisées par les règles et la charge utile. */
function toValues(values: Record<FieldName, FieldValue>): SiteVisitValues {
  return {
    name: (values.name as string).trim(),
    visitDate: parseDate(values.visitDate as string),
    status: parseChoice(values.status as string),
    cancelReason: (values.cancelReason as string).trim(),
    inspectors: values.inspectors as string[],
  };
}

/** Associe les valeurs aux colonnes de la table cible. */
async function toPayload(values: SiteVisitValues, source: SourceRecord): Promise<Record<string, unknown>> {
  return {
    [columns.name]: values.name,
    [columns.visitDate]: values.visitDate,
    [columns.status]: values.status,
    [columns.cancelReason]: needsReason(values.status) ? values.cancelReason : null,
    [Config.sourceBinding(source.table)]: await Metadata.recordPath(source.table, source.id),
  };
}
```

---

**Précédent :** [1. Squelette, configuration et schéma](/docs/fr/internal/guide/4-build/build-a-feature/01-scaffold-and-config/) · **Suivant :** [3. Le composant de page et les données simulées](/docs/fr/internal/guide/4-build/build-a-feature/03-page-and-mock-data/)
