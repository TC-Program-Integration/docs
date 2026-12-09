---
title: "Votre première fonctionnalité : 3. Tester et construire le composant"
sidebar:
  label: "Tester et construire le composant"
---

> Partie 3 de 6 de [Votre première fonctionnalité](/docs/fr/internal/guide/3-first-feature/first-feature/). Étapes 5 et 6.

## Étape 5. Tests

Le squelette a créé `test/unit/callback-request.test.tsx` et `test/e2e/callback-request.spec.ts`
pour une tâche. Réécrivez-les pour une demande de rappel, en conservant le test de bascule vers le français.
[Écrire des tests](/docs/fr/internal/guide/4-build/test-and-check/01-write-tests/) explique les outils.

Comme chaque fichier de test doit rester à ou sous la [limite de 175 lignes](/docs/fr/internal/guide/8-reference/project/conventions/)
(et que le squelette commence près de 150 lignes), séparez les tests de règles dans
`test/unit/callback-request-rules.test.ts` et gardez les tests de schéma, de page et de commande
dans `test/unit/callback-request.test.tsx`. `pnpm first-feature:check` additionne les tests dans tous
les fichiers `test/unit/callback-request*.test.ts(x)` (à l'exclusion de `callback-request-char-counter.test.tsx`).

**Règles, testées directement** (dans `test/unit/callback-request-rules.test.ts`, aucune page, aucune simulation) : un test par ligne, nommé comme une phrase.

| Test | Pourquoi c'est important |
|---|---|
| un sujet de 100 caractères est accepté, 101 ne l'est pas | la limite, des deux côtés |
| aujourd'hui est accepté comme date préférée, hier ne l'est pas | passez `today` en paramètre ; ne dépendez jamais de l'horloge réelle |
| une demande Urgent sans téléphone est rejetée, avec un téléphone valide elle est acceptée | règle 3 |
| les autres priorités ne demandent pas de téléphone | règle 4 |
| un téléphone de 6 chiffres est rejeté, avec 7 il est accepté ; les lettres sont rejetées | la vérification du téléphone isolée |
| des notes de 500 caractères sont acceptées, 501 ne le sont pas | la limite |

**La page, avec le Dataverse simulé** (`render`, `userEvent`) : les utilitaires sont décrits dans
[Dataverse simulé](/docs/fr/internal/guide/8-reference/web-resources/mock-dataverse/).

| Test | Prouve |
|---|---|
| enregistrer sans sujet affiche `"Enter topic."` et n'écrit rien | la vérification des champs requis, aucune écriture |
| le champ téléphone apparaît pour Urgent et disparaît pour une autre priorité | `isVisible` |
| Urgent sans téléphone affiche le message du téléphone | un champ masqué puis affiché est obligatoire |
| des notes de plus de 500 caractères font passer le compteur au rouge et bloquent l'enregistrement | le composant et la règle ensemble |
| une demande valide crée l'enregistrement, avec vos noms de colonnes et le lien du contact | la charge utile |
| lorsque l'appel de création échoue, l'erreur s'affiche et Enregistrer fonctionne de nouveau | règle 7 |

**Un test navigateur** dans `test/e2e/callback-request.spec.ts` : ouvrez la page depuis un contact, choisissez
*Urgent*, remplissez le sujet et le téléphone, enregistrez et lisez la charge utile depuis `page.writes()`. Supprimez les
autres tests du squelette ou réécrivez-les. `pnpm test:e2e` l'exécute (il utilise Microsoft Edge).

**Un test qui ne peut pas échouer n'est pas un test.** Après en avoir écrit un, cassez le code exprès (remplacez `100`
par `101`) et vérifiez que le test passe au rouge ; puis remettez la bonne valeur.

## Étape 6. Le composant `CharCounter`

Suivez [Ajouter un composant UI](/docs/fr/internal/guide/4-build/add-a-ui-component/), qui construit deux autres composants étape par
étape. Le vôtre :

1. `src/features/callback-request/page/char-counter/char-counter.css` : l'apparence. Les noms de classes commencent par `pp-`, les couleurs proviennent de
   `var(--pp-*)`. Texte atténué normalement ; la couleur d'erreur en cas de dépassement de limite.
2. `src/features/callback-request/page/char-counter/CharCounter.tsx` : interface `CharCounterProps` documentée avec `value: string` et `max: number`.
   Affiche `5 / 500` ; au-delà de la limite, il lit `useLanguage()` depuis `@ui` et ajoute ` (too long)` en anglais ou ` (trop long)` en français, avec le style de dépassement de limite. Il
   annonce le changement aux lecteurs d'écran (`aria-live="polite"`).
3. Importez-y sa feuille de style (`import "./char-counter.css";`), comme le font les composants du kit.
4. Utilisez-le dans la page sous le champ des notes : `<CharCounter value=... max=... />`. La limite est le
   même nombre que celui utilisé par la règle : exportez-le depuis `rules.ts` au lieu d'écrire 500 deux fois.
5. `test/unit/callback-request-char-counter.test.tsx` : affiche la longueur et la limite ; normal exactement à la limite ;
   rouge et `"too long"` en anglais (ou `"trop long"` en français) un caractère au-dessus.

Un composant que seule cette fonctionnalité utilise reste dans la fonctionnalité. Un composant dont plusieurs projets ont
besoin va dans le kit UI partagé, dans le [dépôt power-kit](https://github.com/TC-Program-Integration/power-kit)
([Ajouter un composant UI](/docs/fr/internal/guide/4-build/add-a-ui-component/)).

Le composant et son test ressemblent à ceci (les noms sont ceux de cette étape) :

```tsx
import { useLanguage } from "@ui";
import "./char-counter.css";

/** Propriétés de {@link CharCounter}. */
export interface CharCounterProps {
  /** Texte dont on compte les caractères. */
  value: string;
  /** Longueur maximale autorisée avant l'avertissement. */
  max: number;
}

/** Un compteur de caractères sous un champ texte : « 5 / 500 », et « too long » / « trop long » au-delà de la limite. */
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

it("est rouge et affiche 'too long' à un caractère au-delà de la limite", () => {
  const { container } = render(<CharCounter value={"x".repeat(501)} max={500} />);
  expect(container.querySelector(".pp-over")).not.toBeNull();
  expect(screen.getByText(/too long/)).toBeInTheDocument();
});

it("affiche l'avertissement en français lorsque la langue est le français", () => {
  render(
    <LanguageProvider initial="fr">
      <CharCounter value={"x".repeat(501)} max={500} />
    </LanguageProvider>,
  );
  expect(screen.getByText(/trop long/)).toBeInTheDocument();
});

it("reste neutre à la limite exacte", () => {
  const { container } = render(<CharCounter value={"x".repeat(500)} max={500} />);
  expect(container.querySelector(".pp-over")).toBeNull();
});
```

Les tests aux limites prouvent la règle. Changez `>` en `>=` dans le composant, volontairement : le test « neutre à la limite exacte » doit passer au rouge. Remettez-le ensuite.

`pnpm lint` applique les conventions (un commentaire de documentation sur chaque exportation, aucun `style` en ligne, aucun HTML dans les
chaînes). Corrigez ce qu'il signale ; les messages indiquent quoi faire.

**Suivant :** [Le flux d'alerte](/docs/fr/internal/guide/3-first-feature/first-feature/04-alert-flow/).

---

**Précédent :** [2. Construire](/docs/fr/internal/guide/3-first-feature/first-feature/02-build/)
